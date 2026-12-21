-- Save the Date · respuestas de los invitados
-- Ejecutar en Supabase → SQL Editor. Es idempotente.

create table if not exists public.save_the_date_rsvps (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 120),
  email       text check (email is null or char_length(email) <= 160),
  attending   text not null check (attending in ('yes', 'no', 'maybe')),
  guests      smallint not null default 1 check (guests between 1 and 10),
  message     text check (message is null or char_length(message) <= 1000),
  source      text not null default 'web' check (source in ('web', 'api'))
);

create index if not exists save_the_date_rsvps_created_at_idx
  on public.save_the_date_rsvps (created_at desc);

alter table public.save_the_date_rsvps enable row level security;

-- Los invitados (anon) solo pueden AÑADIR respuestas: nunca leerlas, editarlas ni borrarlas.
-- Las respuestas se consultan desde el panel de Supabase (o con la service key).
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'save_the_date_rsvps' and policyname = 'rsvp insert anon'
  ) then
    create policy "rsvp insert anon"
      on public.save_the_date_rsvps
      for insert
      to anon, authenticated
      with check (true);
  end if;
end $$;

grant insert on public.save_the_date_rsvps to anon, authenticated;

-- Vista cómoda para revisar el recuento desde el SQL Editor.
create or replace view public.save_the_date_summary
with (security_invoker = true) as
select
  attending,
  count(*)            as respuestas,
  sum(guests)         as personas
from public.save_the_date_rsvps
group by attending;

revoke all on public.save_the_date_summary from anon, authenticated;
