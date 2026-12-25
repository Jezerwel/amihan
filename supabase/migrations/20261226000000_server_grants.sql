-- The server's access to its own tables and functions, stated here because new Supabase projects no longer grant it by
-- themselves. Only the secret key's role: the public API still reaches nothing. Safe to run where the access exists.
grant select, insert, update, delete on public.stays, public.blocks, public.destination_settings, public.app_settings,
  public.staff, public.request_attempts to service_role;
grant execute on function public.expire_requests(), public.add_staff_block(text, date, date, text, uuid),
  public.create_booking_request(text, date, date, int, text, text, text, text, text, int, text),
  public.replace_channel_blocks(text, text, jsonb) to service_role;
