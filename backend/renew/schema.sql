-- Anonymous daily count only. No files, customer data or prompts.
create table fratelli_visits.image_quota(
 cairo_day date primary key,
 attempts smallint not null check(attempts between 1 and 10)
);
alter table fratelli_visits.image_quota enable row level security;
revoke all on fratelli_visits.image_quota from public,anon,authenticated;
create function fratelli_visits.reserve_image() returns integer
language sql volatile security invoker set search_path='' as $$
 insert into fratelli_visits.image_quota as q(cairo_day,attempts)
 values ((clock_timestamp() at time zone 'Africa/Cairo')::date,1)
 on conflict (cairo_day) do update set attempts=q.attempts+1 where q.attempts<10
 returning attempts::integer
$$;
revoke execute on function fratelli_visits.reserve_image() from public,anon,authenticated;
