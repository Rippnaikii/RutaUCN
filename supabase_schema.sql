-- ============================================================================
-- RutaUCN - Migración aplicada en Supabase (referencia en repositorio)
-- Compatible con public.usuarios(id uuid) y public.viajes(id uuid)
-- ============================================================================

alter table public.usuarios
  add column if not exists nombre text not null default '',
  add column if not exists telefono text not null default '';

alter table public.viajes
  add column if not exists origen text not null default 'Campus Guayacán UCN',
  add column if not exists punto_encuentro text not null default 'Estacionamientos Ingeniería UCN',
  add column if not exists cupos_totales integer not null default 3;

create table if not exists public.reservas (
  id uuid primary key default gen_random_uuid(),
  viaje_id uuid not null references public.viajes(id) on delete cascade,
  pasajero_id uuid not null references public.usuarios(id) on delete cascade,
  estado text not null default 'confirmada' check (estado in ('confirmada', 'finalizada', 'cancelada')),
  created_at timestamptz not null default now(),
  constraint reservas_viaje_pasajero_unique unique (viaje_id, pasajero_id)
);

create index if not exists idx_viajes_conductor_id on public.viajes(conductor_id);
create index if not exists idx_viajes_estado_hora on public.viajes(estado, hora);
create index if not exists idx_reservas_viaje_id on public.reservas(viaje_id);
create index if not exists idx_reservas_pasajero_id on public.reservas(pasajero_id);

alter table public.reservas enable row level security;

create policy "reservas_select_related" on public.reservas
  for select to authenticated
  using (
    (select auth.uid()) = pasajero_id
    or exists (
      select 1 from public.viajes v
      where v.id = viaje_id and v.conductor_id = (select auth.uid())
    )
  );

create policy "reservas_insert_own" on public.reservas
  for insert to authenticated
  with check ((select auth.uid()) = pasajero_id);

create policy "reservas_update_related" on public.reservas
  for update to authenticated
  using (
    (select auth.uid()) = pasajero_id
    or exists (
      select 1 from public.viajes v
      where v.id = viaje_id and v.conductor_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = pasajero_id
    or exists (
      select 1 from public.viajes v
      where v.id = viaje_id and v.conductor_id = (select auth.uid())
    )
  );

create or replace function public.reservar_viaje(p_viaje_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_viaje record;
  v_reserva_id uuid;
  v_nuevos_cupos integer;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión para reservar.';
  end if;

  select * into v_viaje from public.viajes where id = p_viaje_id for update;
  if not found then
    raise exception 'El viaje ya no existe.';
  end if;

  if v_viaje.conductor_id = v_uid then
    raise exception 'No puedes reservar un cupo en tu propio viaje.';
  end if;

  if v_viaje.estado not in ('activo', 'disponible') or v_viaje.cupos <= 0 then
    raise exception 'Este viaje ya no tiene cupos disponibles.';
  end if;

  if exists (
    select 1 from public.reservas
    where viaje_id = p_viaje_id and pasajero_id = v_uid and estado <> 'cancelada'
  ) then
    raise exception 'Ya tienes un cupo reservado en este viaje.';
  end if;

  insert into public.reservas (viaje_id, pasajero_id, estado)
  values (p_viaje_id, v_uid, 'confirmada')
  on conflict (viaje_id, pasajero_id)
  do update set estado = 'confirmada', created_at = now()
  returning id into v_reserva_id;

  v_nuevos_cupos := v_viaje.cupos - 1;

  update public.viajes
  set
    cupos = v_nuevos_cupos,
    estado = case when v_nuevos_cupos <= 0 then 'lleno' else 'activo' end
  where id = p_viaje_id;

  return jsonb_build_object(
    'reserva_id', v_reserva_id,
    'viaje_id', p_viaje_id,
    'cupos_restantes', v_nuevos_cupos
  );
end;
$$;

revoke all on function public.reservar_viaje(uuid) from public;
grant execute on function public.reservar_viaje(uuid) to authenticated;

create or replace function public.cancelar_reserva(p_reserva_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_reserva record;
begin
  if v_uid is null then
    raise exception 'Debes iniciar sesión.';
  end if;

  select * into v_reserva from public.reservas where id = p_reserva_id for update;
  if not found or v_reserva.pasajero_id <> v_uid then
    raise exception 'Reserva no encontrada.';
  end if;

  if v_reserva.estado = 'cancelada' then
    return;
  end if;

  update public.reservas set estado = 'cancelada' where id = p_reserva_id;

  update public.viajes
  set
    cupos = least(cupos + 1, 4),
    estado = case when estado = 'lleno' then 'activo' else estado end
  where id = v_reserva.viaje_id and estado in ('activo', 'lleno');
end;
$$;

revoke all on function public.cancelar_reserva(uuid) from public;
grant execute on function public.cancelar_reserva(uuid) to authenticated;
