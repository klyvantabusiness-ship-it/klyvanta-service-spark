ALTER TABLE public.subscriptions ADD COLUMN scheduled_price_id text;
ALTER POLICY "Customers can view their own subscription" ON public.subscriptions
  USING ((select auth.uid()) = user_id);