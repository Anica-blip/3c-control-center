-- Rollback for 20261201100102_table_webchat_notification_counts_owner_only.sql
-- Restores the rule on public.webchat_notification_counts exactly as read on 1 Dec 2026, before the lock-down (open to anyone with the public key).

DROP POLICY IF EXISTS "owner_select_webchat_notification_counts" ON public.webchat_notification_counts;
DROP POLICY IF EXISTS "owner_insert_webchat_notification_counts" ON public.webchat_notification_counts;
DROP POLICY IF EXISTS "owner_update_webchat_notification_counts" ON public.webchat_notification_counts;
DROP POLICY IF EXISTS "owner_delete_webchat_notification_counts" ON public.webchat_notification_counts;

CREATE POLICY "webchat_notification_counts_basic_access" ON public.webchat_notification_counts AS PERMISSIVE FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
