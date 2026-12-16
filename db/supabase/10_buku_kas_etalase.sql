-- Apply after the LabaLokal base schema in db/supabase/.
create table if not exists public.cash_entries (
  business_id uuid not null references public.businesses(id) on delete cascade,
  request_id uuid not null,
  entry_date date not null,
  kind text not null check (kind in ('sale', 'expense')),
  label text not null check (length(label) between 1 and 180),
  menu_id uuid references public.menu_items(id) on delete set null,
  channel text not null check (channel in ('langsung','antar')),
  quantity integer not null check (quantity between 1 and 10000),
  unit_price bigint not null check (unit_price between 1 and 1000000000),
  unit_cost numeric not null check (unit_cost >= 0),
  fee_pct numeric not null check (fee_pct between 0 and 100),
  created_at timestamptz not null default now(),
  primary key (business_id, request_id)
);
create index if not exists cash_entries_period on public.cash_entries(business_id,entry_date desc);
alter table public.cash_entries enable row level security;
drop policy if exists owner_entries on public.cash_entries;
create policy owner_entries on public.cash_entries to authenticated
  using (business_id in (select id from public.businesses where owner_id = (select auth.uid())))
  with check (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    and ((kind = 'expense' and menu_id is null and quantity = 1 and fee_pct = 0 and unit_cost = 0)
      or (kind = 'sale' and exists (
        select 1 from public.menu_items m where m.id = cash_entries.menu_id
        and m.business_id = cash_entries.business_id and m.active
      )))
  );
revoke all on public.cash_entries from public, anon, authenticated;
grant select, insert on public.cash_entries to authenticated;

alter table public.businesses add column if not exists store_slug text unique
  check (store_slug ~ '^[a-z0-9][a-z0-9-]{2,59}$');
alter table public.businesses add column if not exists store_phone text
  check (store_phone ~ '^[1-9][0-9]{7,14}$');
alter table public.menu_items add column if not exists published boolean not null default false;
alter table public.menu_items add column if not exists published_price numeric(12,2)
  check (published_price > 0);
