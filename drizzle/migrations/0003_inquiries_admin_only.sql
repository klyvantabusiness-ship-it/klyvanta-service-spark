drop policy "Owners and admins read customer inquiries" on public.customer_inquiries;
drop policy "Owners and admins update inquiry status" on public.customer_inquiries;
create policy "Admins read customer inquiries" on public.customer_inquiries
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update inquiry status" on public.customer_inquiries
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
revoke all on public.customer_inquiries from anon;