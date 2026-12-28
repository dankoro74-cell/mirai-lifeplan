-- One versioned private document per authenticated user. Demo/public pages use localStorage only.
begin;
create table public.lifeplan_documents (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  payload jsonb not null,
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  constraint lifeplan_payload_shape check (
    jsonb_typeof(payload) = 'object'
    and payload ? 'schema' and payload->'schema' = '1'::jsonb
    and payload ? 'years' and jsonb_typeof(payload->'years') = 'object'
    and payload ? 'selected' and jsonb_typeof(payload->'selected') = 'number'
    and octet_length(payload::text) <= 5000000
  )
);
alter table public.lifeplan_documents enable row level security;
revoke all on public.lifeplan_documents from public, anon, authenticated;
grant select, delete on public.lifeplan_documents to authenticated;
grant insert (payload), update (payload) on public.lifeplan_documents to authenticated;
create policy own_select on public.lifeplan_documents for select to authenticated using ((select auth.uid()) = user_id);
create policy own_insert on public.lifeplan_documents for insert to authenticated with check ((select auth.uid()) = user_id);
create policy own_update on public.lifeplan_documents for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_delete on public.lifeplan_documents for delete to authenticated using ((select auth.uid()) = user_id);
create function public.lifeplan_touch_revision() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.lifeplan_touch_revision() from public, anon, authenticated;
create trigger lifeplan_revision before update on public.lifeplan_documents for each row execute function public.lifeplan_touch_revision();
commit;
