-- BOKADO · esquema de Supabase. Pégalo completo en Supabase > SQL Editor > Run.
create table if not exists public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '',
  rol text not null default 'user' check (rol in ('user','premium')),
  restaurante text default '',
  terminos_version text, terminos_fecha timestamptz,
  creado timestamptz not null default now()
);
create table if not exists public.comentarios (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  restaurante text not null check (restaurante ~ '^[\w-]+__[\w-]+$'),
  nombre text not null, aspecto text not null default 'General',
  calificacion int not null check (calificacion between 1 and 5),
  texto text not null check (char_length(texto) between 5 and 600),
  creado timestamptz not null default now()
);
create index if not exists comentarios_rest on public.comentarios(restaurante, creado desc);
create table if not exists public.anuncios (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  restaurante text not null default '',
  titulo text not null check (char_length(titulo) between 3 and 60),
  texto text default '' check (char_length(texto) <= 200),
  imagen text not null, enlace text default '', categoria text default 'todas',
  hasta date not null, creado timestamptz not null default now()
);

-- Al registrarse se crea el perfil (SIEMPRE como 'user'; Premium solo lo asignas tú desde el panel)
create or replace function public.nuevo_perfil() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles(id, nombre, terminos_version, terminos_fecha)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'nombre',''), 60), new.raw_user_meta_data->>'terminos_version', nullif(new.raw_user_meta_data->>'terminos_fecha','')::timestamptz);
  return new;
end $$;
drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users for each row execute function public.nuevo_perfil();

alter table public.perfiles enable row level security;
alter table public.comentarios enable row level security;
alter table public.anuncios enable row level security;

create policy "ver mi perfil" on public.perfiles for select using (auth.uid() = id);
create policy "ver comentarios" on public.comentarios for select using (true);
create policy "comentar (solo user)" on public.comentarios for insert to authenticated
  with check (uid = auth.uid() and exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'user'));
create policy "borrar mi comentario" on public.comentarios for delete to authenticated using (uid = auth.uid());
create policy "ver anuncios vigentes" on public.anuncios for select using (hasta >= current_date or uid = auth.uid());
create policy "publicar (solo premium)" on public.anuncios for insert to authenticated
  with check (uid = auth.uid() and exists (select 1 from public.perfiles p where p.id = auth.uid() and p.rol = 'premium'));
create policy "borrar mi anuncio" on public.anuncios for delete to authenticated using (uid = auth.uid());
-- El rol de perfiles NO se puede editar desde el sitio (no hay política de update): nadie puede volverse Premium solo.

-- Para crear un restaurante Premium: crea el usuario en Authentication > Users y luego ejecuta:
-- update public.perfiles set rol='premium', nombre='Nombre del restaurante', restaurante='Nombre del restaurante' where id = '<uuid del usuario>';
