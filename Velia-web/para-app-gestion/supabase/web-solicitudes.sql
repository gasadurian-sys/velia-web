-- Velia · solicitudes que llegan desde el formulario de velia.uy
-- Pegar en Supabase → SQL Editor → Run. Se puede volver a ejecutar sin perder datos.
-- La función notificar-ticket (con la service key) es la única que escribe aquí;
-- el formulario público no tiene acceso directo a la tabla.

create table if not exists public.solicitudes_web (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  tipo          text not null check (tipo in ('presupuesto','problema','consulta')),
  nombre        text not null,
  empresa       text,
  email         text not null,
  telefono      text,
  zona          text,
  categoria     text,
  prioridad     text,
  mensaje       text not null,
  origen        text,
  ip_hash       text,
  ticket_id     bigint,
  ticket_numero text,
  error         text,
  atendida      boolean not null default false
);

create index if not exists solicitudes_web_fecha on public.solicitudes_web (created_at desc);
create index if not exists solicitudes_web_email on public.solicitudes_web (email, created_at);
create index if not exists solicitudes_web_ip    on public.solicitudes_web (ip_hash, created_at);

alter table public.solicitudes_web enable row level security;
revoke all on public.solicitudes_web from anon, authenticated;
grant select, update (atendida) on public.solicitudes_web to authenticated;

drop policy if exists "equipo ve solicitudes web" on public.solicitudes_web;
create policy "equipo ve solicitudes web" on public.solicitudes_web
  for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.rol in ('admin','tecnico')));

drop policy if exists "equipo marca solicitudes web" on public.solicitudes_web;
create policy "equipo marca solicitudes web" on public.solicitudes_web
  for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.rol in ('admin','tecnico')))
  with check (true);

-- Para ver las últimas solicitudes:
-- select created_at, tipo, nombre, email, ticket_numero, error from public.solicitudes_web order by created_at desc limit 50;
