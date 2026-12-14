create table fratelli_visits.portal (
 request_id uuid primary key references fratelli_visits.requests(id) on delete cascade,
 revision integer not null check (revision > 0),
 sealed text not null check (length(sealed) between 40 and 48000),
 updated_at timestamptz not null default now()
);
alter table fratelli_visits.portal enable row level security;
revoke all on fratelli_visits.portal from public, anon, authenticated;
