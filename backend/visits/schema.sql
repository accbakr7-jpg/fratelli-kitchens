create schema fratelli_visits;
revoke all on schema fratelli_visits from public,anon,authenticated;
create table fratelli_visits.managers(user_id uuid primary key);
create table fratelli_visits.requests(
 id uuid primary key default gen_random_uuid(),
 token_hash text not null unique,
 payload_hash text not null,
 origin_hash text not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 version integer not null default 1,
 customer text not null check(char_length(customer) between 2 and 90),
 phone text not null check(phone ~ '^[+]?[0-9]{8,15}$'),
 city text not null check(char_length(city) between 2 and 100),
 project text not null check(char_length(project) between 1 and 120),
 brief text not null check(char_length(brief)<=10000),
 preferred date not null,
 period smallint not null check(period between 0 and 3),
 state text not null default 'pending' check(state in ('pending','confirmed','cancelled','completed')),
 scheduled date, slot smallint check(slot between 1 and 3),
 team text not null default '' check(length(team)<=70),
 note text not null default '' check(length(note)<=600),
 check(state not in ('confirmed','completed') or (scheduled is not null and slot is not null and trim(team)<>'')));
create unique index team_slot on fratelli_visits.requests(scheduled,slot,lower(trim(team))) where state='confirmed';
create index request_time on fratelli_visits.requests(created_at desc);
create table fratelli_visits.changes(
 request_id uuid not null references fratelli_visits.requests(id) on delete cascade,
 version integer not null, changed_at timestamptz not null default now(), actor uuid not null,
 state text not null, scheduled date, slot smallint, team text not null,
 primary key(request_id,version));
alter table fratelli_visits.managers enable row level security;
alter table fratelli_visits.requests enable row level security;
alter table fratelli_visits.changes enable row level security;
revoke all on all tables in schema fratelli_visits from public,anon,authenticated;
