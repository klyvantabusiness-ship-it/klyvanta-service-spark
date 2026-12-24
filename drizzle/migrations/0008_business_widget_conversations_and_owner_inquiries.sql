CREATE TABLE public.widget_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  preview text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX widget_conversations_business_recent_idx ON public.widget_conversations (business_id, last_message_at DESC);
GRANT SELECT ON public.widget_conversations TO authenticated;
GRANT ALL ON public.widget_conversations TO service_role;
ALTER TABLE public.widget_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read own business conversations" ON public.widget_conversations
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT id FROM public.businesses WHERE owner_id = (SELECT auth.uid())));

CREATE TABLE public.widget_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.widget_conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX widget_messages_conversation_idx ON public.widget_messages (conversation_id, created_at);
GRANT SELECT ON public.widget_messages TO authenticated;
GRANT ALL ON public.widget_messages TO service_role;
ALTER TABLE public.widget_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read own business messages" ON public.widget_messages
  FOR SELECT TO authenticated
  USING (conversation_id IN (
    SELECT c.id FROM public.widget_conversations c
    WHERE c.business_id IN (SELECT id FROM public.businesses WHERE owner_id = (SELECT auth.uid()))
  ));

CREATE INDEX IF NOT EXISTS customer_inquiries_business_recent_idx ON public.customer_inquiries (business_id, created_at DESC);
CREATE INDEX IF NOT EXISTS businesses_owner_id_idx ON public.businesses (owner_id);

ALTER POLICY "Admins read customer inquiries" ON public.customer_inquiries
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR business_id IN (SELECT id FROM public.businesses WHERE owner_id = (SELECT auth.uid()))
  );
ALTER POLICY "Admins read customer inquiries" ON public.customer_inquiries RENAME TO "Admins and owning business read inquiries";
ALTER POLICY "Admins update inquiry status" ON public.customer_inquiries
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR business_id IN (SELECT id FROM public.businesses WHERE owner_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR business_id IN (SELECT id FROM public.businesses WHERE owner_id = (SELECT auth.uid()))
  );
ALTER POLICY "Admins update inquiry status" ON public.customer_inquiries RENAME TO "Admins and owning business update inquiry status";