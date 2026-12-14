-- Append-only stage snapshots. Never return the private actor or internal visit details.
create table fratelli_visits.progress_log(
 request_id uuid not null references fratelli_visits.requests(id) on delete cascade,
 revision integer not null check(revision>0),
 actor uuid not null,
 milestones date[] not null check(cardinality(milestones) between 0 and 6),
 estimated date,
 recorded_at timestamptz not null default now(),
 primary key(request_id,revision)
);
alter table fratelli_visits.progress_log enable row level security;
revoke all on fratelli_visits.progress_log from public,anon,authenticated;

create function fratelli_visits.timeline(rid uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('dates',milestones,'estimated',estimated,'revision',revision)
 from fratelli_visits.progress_log where request_id=rid order by revision desc limit 1
$$;
revoke execute on function fratelli_visits.timeline(uuid) from public,anon,authenticated;

create function fratelli_visits.advance(rid uuid, staff uuid, expected integer, target integer, eta date)
returns integer language plpgsql security invoker set search_path='' as $$
declare
 prev fratelli_visits.progress_log%rowtype;
 today date := (now() at time zone 'Africa/Cairo')::date;
 days date[];
 current_stage integer;
begin
 if not exists(select 1 from fratelli_visits.managers where user_id=staff) then
   raise insufficient_privilege;
 end if;
 perform 1 from fratelli_visits.requests where id=rid and state='completed' for update;
 if not found then return 0; end if;
 select * into prev from fratelli_visits.progress_log where request_id=rid order by revision desc limit 1;
 days := coalesce(prev.milestones,'{}'::date[]);
 current_stage := cardinality(days);
 if expected is distinct from coalesce(prev.revision,0) or target is null or
    target not between 0 and 6 or abs(target-current_stage)>1 or
    (target=current_stage and eta is not distinct from prev.estimated)
 then return 0; end if;
 if target in (0,6) then eta:=null; end if;
 if eta is not null and (eta<today or eta>today+730) then return 0; end if;
 if target>current_stage then days:=array_append(days,today);
 elsif target<current_stage then days:=days[1:target]; end if;
 insert into fratelli_visits.progress_log(request_id,revision,actor,milestones,estimated)
 values(rid,expected+1,staff,days,eta);
 return expected+1;
end $$;
revoke execute on function fratelli_visits.advance(uuid,uuid,integer,integer,date) from public,anon,authenticated;
