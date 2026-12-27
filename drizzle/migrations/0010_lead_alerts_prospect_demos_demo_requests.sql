ALTER TABLE public.businesses
  ADD COLUMN notification_email text,
  ADD COLUMN is_prospect_demo boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT businesses_notification_email_length CHECK (notification_email IS NULL OR char_length(notification_email) <= 255);

ALTER TABLE public.customer_inquiries
  ADD COLUMN alert_status text,
  ADD CONSTRAINT customer_inquiries_alert_status_check CHECK (alert_status IS NULL OR alert_status IN ('sent', 'failed', 'skipped'));

CREATE OR REPLACE VIEW public.public_business_info WITH (security_barrier = true) AS
  SELECT id, name, information, is_demo, widget_accent_color, is_prospect_demo
  FROM public.businesses;

ALTER POLICY "Create own business" ON public.businesses
  WITH CHECK (
    (owner_id = (SELECT auth.uid()))
    AND (NOT is_demo)
    AND ((NOT is_prospect_demo) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  );

ALTER POLICY "Edit own business" ON public.businesses
  WITH CHECK (
    (owner_id = (SELECT auth.uid()))
    AND (NOT is_demo)
    AND ((NOT is_prospect_demo) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  );

CREATE TABLE public.demo_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text NOT NULL,
  website text NOT NULL,
  email text NOT NULL,
  alert_status text CHECK (alert_status IS NULL OR alert_status IN ('sent', 'failed', 'skipped')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.demo_requests TO authenticated;
GRANT ALL ON public.demo_requests TO service_role;
ALTER TABLE public.demo_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read demo requests" ON public.demo_requests
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE INDEX demo_requests_created_at_idx ON public.demo_requests (created_at DESC, id);