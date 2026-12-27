-- =============================================================================
-- Promote an existing Supabase Auth user to Admin
-- Replace 'you@example.com' with the Google/email address after first sign-in.
-- Note: The user must sign out and sign back in once so their JWT refreshes
--       with `app_metadata.role = 'admin'`.
-- =============================================================================

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'you@example.com';

update public.profiles
set role = 'admin'
where email = 'you@example.com';

-- Verify promotion:
select id, email, role
from public.profiles
where email = 'you@example.com';
