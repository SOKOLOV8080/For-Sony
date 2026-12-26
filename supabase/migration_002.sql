-- ============================================================
-- For Sony — миграция 002: картинки идей, воспоминания, аватарки, обложка пары.
-- Запусти ОДИН раз в Supabase → SQL Editor → New query → Run.
-- Данные (в том числе твои правки идей) не затрагиваются.
-- Скрипт идемпотентный: повторный запуск безопасен.
-- ============================================================

-- ---------- Новые колонки ----------

alter table public.date_ideas add column if not exists image_url text;
alter table public.couples add column if not exists cover_url text;

-- ---------- Воспоминания (фото со свиданий) ----------

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  date_id uuid references public.planned_dates(id) on delete set null,
  image_url text not null,
  storage_path text not null,
  caption text,
  taken_at date not null default current_date,
  created_by uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table public.memories enable row level security;

drop policy if exists "Воспоминания пары" on public.memories;
create policy "Воспоминания пары" on public.memories
  for all using (couple_id = public.my_couple_id())
  with check (couple_id = public.my_couple_id());

-- Партнёры могут редактировать идеи, которые создали сами
drop policy if exists "Партнёры обновляют свои идеи" on public.date_ideas;
create policy "Партнёры обновляют свои идеи" on public.date_ideas
  for update using (created_by = auth.uid()) with check (created_by = auth.uid());

-- ---------- Права доступа (в новых проектах Supabase их нужно выдавать явно) ----------

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------- Realtime ----------

do $$
begin
  begin
    alter publication supabase_realtime add table public.memories;
  exception when duplicate_object then null;
  end;
end $$;

-- ---------- Storage: бакеты ----------
-- Бакеты публичные: файл открывается по ссылке, но имена файлов — случайные
-- (uuid), так что угадать ссылку нельзя. Записывать могут только участники пары.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars',  'avatars',  true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('memories', 'memories', true, 8388608, array['image/jpeg','image/png','image/webp']),
  ('ideas',    'ideas',    true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------- Storage: политики ----------
-- avatars:  путь  <user_id>/...
-- memories: путь  <couple_id>/...
-- ideas:    путь  <couple_id>/...

drop policy if exists "fs_avatars_insert" on storage.objects;
create policy "fs_avatars_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "fs_avatars_update" on storage.objects;
create policy "fs_avatars_update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "fs_avatars_delete" on storage.objects;
create policy "fs_avatars_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "fs_memories_insert" on storage.objects;
create policy "fs_memories_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = public.my_couple_id()::text);
drop policy if exists "fs_memories_update" on storage.objects;
create policy "fs_memories_update" on storage.objects for update to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = public.my_couple_id()::text);
drop policy if exists "fs_memories_delete" on storage.objects;
create policy "fs_memories_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = public.my_couple_id()::text);

drop policy if exists "fs_ideas_insert" on storage.objects;
create policy "fs_ideas_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'ideas' and (storage.foldername(name))[1] = public.my_couple_id()::text);
drop policy if exists "fs_ideas_delete" on storage.objects;
create policy "fs_ideas_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'ideas' and (storage.foldername(name))[1] = public.my_couple_id()::text);

-- Обложка пары лежит в бакете memories по пути <couple_id>/cover-*.jpg
-- (читать публичные файлы можно без политик select, т.к. бакеты public).
-- бл забыл чё ещё пояснить надо было то
-- ну похер короче