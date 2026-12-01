-- Rollback for 20261201100101_table_webchat_email_accounts_owner_only.sql
-- Restores the rule on public.webchat_email_accounts exactly as read on 1 Dec 2026, before the lock-down (open to anyone with the public key).

DROP POLICY IF EXISTS "owner_select_webchat_email_accounts" ON public.webchat_email_accounts;
DROP POLICY IF EXISTS "owner_insert_webchat_email_accounts" ON public.webchat_email_accounts;
DROP POLICY IF EXISTS "owner_update_webchat_email_accounts" ON public.webchat_email_accounts;
DROP POLICY IF EXISTS "owner_delete_webchat_email_accounts" ON public.webchat_email_accounts;

CREATE POLICY "webchat_email_accounts_basic_access" ON public.webchat_email_accounts AS PERMISSIVE FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
