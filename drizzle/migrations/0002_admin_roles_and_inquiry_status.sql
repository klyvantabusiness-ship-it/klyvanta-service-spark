create type public.app_role as enum ('admin', 'moderator', 'user');
create type public.inquiry_status as enum ('new', 'contacted', 'completed');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'christiancarrawell123@gmail.com'
on conflict do nothing;

alter table public.customer_inquiries add column status public.inquiry_status not null default 'new';
create index customer_inquiries_status_created_idx on public.customer_inquiries (status, created_at desc);
create index customer_inquiries_created_idx on public.customer_inquiries (created_at desc);
grant update (status) on public.customer_inquiries to authenticated;

drop policy "Owners read customer inquiries" on public.customer_inquiries;
create policy "Owners and admins read customer inquiries" on public.customer_inquiries
  for select to authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    or (select public.has_role((select auth.uid()), 'admin'))
  );
create policy "Owners and admins update inquiry status" on public.customer_inquiries
  for update to authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    or (select public.has_role((select auth.uid()), 'admin'))
  )
  with check (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
    or (select public.has_role((select auth.uid()), 'admin'))
  );