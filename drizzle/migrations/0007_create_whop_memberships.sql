CREATE TABLE public.whop_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  whop_membership_id text NOT NULL UNIQUE,
  whop_user_id text,
  whop_member_id text,
  email text,
  user_id uuid,
  product_id text NOT NULL,
  variant_id text,
  status text NOT NULL,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  current_period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX whop_memberships_user_id_idx ON public.whop_memberships (user_id);
CREATE INDEX whop_memberships_email_idx ON public.whop_memberships (email);
GRANT SELECT ON public.whop_memberships TO authenticated;
GRANT ALL ON public.whop_memberships TO service_role;
ALTER TABLE public.whop_memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view their own Whop membership"
  ON public.whop_memberships FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));