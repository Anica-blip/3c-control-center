-- 3C Control Center - table lock-down: public.webchat_notification_counts -> owner only (is_owner())
-- Rollback: rollback/20261201100102_table_webchat_notification_counts_owner_only_rollback.sql
-- Removes every existing rule on the table, then adds four owner-only rules for signed-in users.
-- The dashboard (src/webchatcomponent) reads and writes this table as the signed-in owner; nothing else uses it.

DO $m$
DECLARE p record;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'webchat_notification_counts' LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, 'webchat_notification_counts');
  END LOOP;
END
$m$;

ALTER TABLE public.webchat_notification_counts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_select_webchat_notification_counts" ON public.webchat_notification_counts FOR SELECT TO authenticated USING ((SELECT public.is_owner()));
CREATE POLICY "owner_insert_webchat_notification_counts" ON public.webchat_notification_counts FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_owner()));
CREATE POLICY "owner_update_webchat_notification_counts" ON public.webchat_notification_counts FOR UPDATE TO authenticated USING ((SELECT public.is_owner())) WITH CHECK ((SELECT public.is_owner()));
CREATE POLICY "owner_delete_webchat_notification_counts" ON public.webchat_notification_counts FOR DELETE TO authenticated USING ((SELECT public.is_owner()));
