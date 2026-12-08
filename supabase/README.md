# Supabase Setup

1. Create a Supabase project.
2. Enable Email auth, and optionally Google/Apple providers.
3. Run `schema.sql` in SQL editor.
4. Copy project URL and anon key into `apps/mobile/.env`.
5. Copy project URL and service role key into `server/.env` for trusted match persistence.
6. For production, restrict CORS and use server-side RPC/service-role writes for match records.

## Notes
- Mobile client uses anon key only.
- Server should use service role key; never ship service role key to mobile.
- Add Storage buckets for original art/audio/level config as needed.
