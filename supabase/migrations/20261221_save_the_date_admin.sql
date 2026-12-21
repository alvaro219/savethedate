-- Save the Date · acceso de administración (/admin)
-- Ejecutar en Supabase → SQL Editor después de 20261221_save_the_date_rsvps.sql. Es idempotente.
--
-- Después:
--   1. Authentication → Users → Add user → Create new user (email + contraseña, "Auto Confirm User").
--   2. Añade ese email a la lista de administradores:
--        insert into public.save_the_date_admins (email) values ('tu-email@ejemplo.com');

-- Lista de emails con acceso a /admin. Nadie puede leerla desde la web (RLS sin políticas).
create table if not exists public.save_the_date_admins (
  email       text primary key check (email = lower(email)),
  created_at  timestamptz not null default now()
);

alter table public.save_the_date_admins enable row level security;
revoke all on public.save_the_date_admins from anon, authenticated;

-- ¿El usuario que ha iniciado sesión es administrador?
-- security definer: puede consultar la lista aunque el usuario no tenga permiso sobre ella.
create or replace function public.is_save_the_date_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.save_the_date_admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_save_the_date_admin() from public, anon;
grant execute on function public.is_save_the_date_admin() to authenticated;

-- Los administradores pueden leer y borrar respuestas. Los invitados siguen pudiendo solo insertar.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'save_the_date_rsvps' and policyname = 'rsvp select admin') then
    create policy "rsvp select admin" on public.save_the_date_rsvps
      for select to authenticated using (public.is_save_the_date_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'save_the_date_rsvps' and policyname = 'rsvp delete admin') then
    create policy "rsvp delete admin" on public.save_the_date_rsvps
      for delete to authenticated using (public.is_save_the_date_admin());
  end if;
end $$;

grant select, delete on public.save_the_date_rsvps to authenticated;
