-- Cloud backup and sync (optional; the app works fully on the device without it).
--
-- No accounts and no email: a device makes a random 20-character sync code (Crockford
-- base32, 100 bits) and the code alone opens its vault. Only sha256(code) is stored, and the
-- table is reachable only through the functions below (RLS on, no policies, no grants).
-- Each vault holds the app's whole learner state (profile nicknames and progress) as JSON,
-- with a revision number for optimistic concurrency: a push names the revision it was merged
-- from and fails if another device pushed first; the app then pulls, merges and pushes again.

create table public.sync_vaults (
  id text primary key, -- hex sha256 of the sync code
  data jsonb not null,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.sync_vaults enable row level security;
revoke all on public.sync_vaults from anon, authenticated;

create function public.sync_vault_id(p_code text) returns text
language plpgsql immutable set search_path = '' as $$
begin
  if p_code is null or p_code !~ '^[0-9A-HJKMNP-TV-Z]{20}$' then
    raise exception 'invalid sync code' using errcode = '22023';
  end if;
  return encode(extensions.digest(p_code, 'sha256'), 'hex');
end $$;

-- {rev, data}, or null when no vault has this code.
create function public.sync_pull(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('rev', v.rev, 'data', v.data)
  from public.sync_vaults v where v.id = public.sync_vault_id(p_code);
$$;

-- {ok: true, rev} when stored; {ok: false, rev: <current>} when p_base_rev is stale
-- (0 means "create a new vault").
create function public.sync_push(p_code text, p_data jsonb, p_base_rev bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  vid text := public.sync_vault_id(p_code);
  cur bigint;
begin
  if jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 1000000 then
    raise exception 'sync data must be an object under 1 MB' using errcode = '22023';
  end if;
  select rev into cur from public.sync_vaults where id = vid for update;
  if cur is null then
    if p_base_rev <> 0 then
      return jsonb_build_object('ok', false, 'rev', 0);
    end if;
    insert into public.sync_vaults (id, data) values (vid, p_data) on conflict (id) do nothing;
    if not found then
      return jsonb_build_object('ok', false, 'rev', -1); -- created concurrently: pull again
    end if;
    return jsonb_build_object('ok', true, 'rev', 1);
  end if;
  if cur <> p_base_rev then
    return jsonb_build_object('ok', false, 'rev', cur);
  end if;
  update public.sync_vaults set data = p_data, rev = cur + 1, updated_at = now() where id = vid;
  return jsonb_build_object('ok', true, 'rev', cur + 1);
end $$;

-- Deletes the vault; true when one existed.
create function public.sync_forget(p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.sync_vaults where id = public.sync_vault_id(p_code);
  return found;
end $$;

revoke execute on function public.sync_vault_id(text) from public, anon, authenticated;
revoke execute on function public.sync_pull(text) from public;
revoke execute on function public.sync_push(text, jsonb, bigint) from public;
revoke execute on function public.sync_forget(text) from public;
grant execute on function public.sync_pull(text) to anon, authenticated;
grant execute on function public.sync_push(text, jsonb, bigint) to anon, authenticated;
grant execute on function public.sync_forget(text) to anon, authenticated;
