-- A guest's ID is uploaded while they still fill in the request form (docs/adr/0004). Until the request is sent, a row
-- here stands for it. The row's id is a secret that only that form knows: it is the one way to store, delete or attach
-- the file. The row goes when the file is attached or removed, so neither can happen after the other.
create table public.waiting_ids (
  id uuid primary key default gen_random_uuid(),
  -- where the file goes in the private bucket; Staff see this path in signed links, so it says nothing about `id`
  id_path text not null unique,
  -- the file is stored and checked
  ready boolean not null default false,
  created_at timestamptz not null default now()
);
create index waiting_ids_by_age on public.waiting_ids (created_at);
alter table public.waiting_ids enable row level security;

-- room for one file in a place's folder, or null when this connection asked for p_limit in the last hour. One at a time
-- per connection, so many calls at once cannot pass the limit.
create function public.start_waiting_id(p_folder text, p_ip_hash text, p_limit int) returns uuid
language plpgsql as $$
declare
  result uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));
  if (select count(*) from public.request_attempts where ip_hash = p_ip_hash and at > now() - interval '1 hour') >= p_limit then
    return null;
  end if;
  insert into public.request_attempts (ip_hash) values (p_ip_hash);
  insert into public.waiting_ids (id_path) values (p_folder || '/' || gen_random_uuid()) returning id into result;
  return result;
end;
$$;

-- a Booking request with the ID its form uploaded, all or nothing: when the nights are taken, the ID keeps waiting and
-- the request does not count. Refused when this connection sent p_limit requests in the last hour.
create function public.request_with_waiting_id(
  p_waiting_id uuid, p_destination text, p_check_in date, p_check_out date, p_guests int, p_guest_name text, p_email text,
  p_phone text, p_arrival_time text, p_note text, p_estimated_total int, p_ip_hash text, p_limit int
) returns public.stays
language plpgsql as $$
declare
  path text;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));
  if (select count(*) from public.request_attempts where ip_hash = p_ip_hash and at > now() - interval '1 hour') >= p_limit then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  insert into public.request_attempts (ip_hash) values (p_ip_hash);
  delete from public.waiting_ids where id = p_waiting_id and ready returning id_path into path;
  if path is null then
    raise exception 'id_gone' using errcode = 'P0001';
  end if;
  return public.create_booking_request(p_destination, p_check_in, p_check_out, p_guests, p_guest_name, p_email, p_phone,
    p_arrival_time, p_note, p_estimated_total, path);
end;
$$;

revoke all on function public.start_waiting_id(text, text, int) from public, anon, authenticated;
revoke all on function public.request_with_waiting_id(uuid, text, date, date, int, text, text, text, text, text, int, text, int) from public, anon, authenticated;
grant select, insert, update, delete on public.waiting_ids to service_role;
grant execute on function public.start_waiting_id(text, text, int),
  public.request_with_waiting_id(uuid, text, date, date, int, text, text, text, text, text, int, text, int) to service_role;
