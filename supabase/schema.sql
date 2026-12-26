-- ============================================================
-- For Sony — схема БД Supabase.
-- Запусти целиком в Supabase → SQL Editor → New query → Run.
-- Скрипт идемпотентный: его можно запускать повторно.
-- ============================================================

-- ---------- Таблицы ----------

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  partner1_id uuid references public.profiles(id) on delete cascade,
  partner2_id uuid references public.profiles(id) on delete cascade,
  invite_code text unique not null,
  relationship_start date default current_date,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- couple_id = null  → общая идея, видна всем парам (стартовый набор)
create table if not exists public.date_ideas (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) on delete cascade,
  title text not null,
  description text,
  category text not null default 'general',
  emoji text default '✨',
  created_by uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create table if not exists public.swipes (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid references public.date_ideas(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  direction text not null check (direction in ('left', 'right')),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(idea_id, user_id)
);

create table if not exists public.planned_dates (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) on delete cascade,
  idea_id uuid references public.date_ideas(id) on delete set null,
  title text not null,
  description text,
  date timestamp with time zone not null,
  location text,
  notes text,
  checklist jsonb not null default '[]'::jsonb,
  status text default 'planned', -- 'planned', 'completed', 'cancelled'
  created_by uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) on delete cascade,
  title text not null,
  description text,
  emoji text default '🎟️',
  is_used boolean default false,
  used_by uuid references public.profiles(id),
  used_at timestamp with time zone,
  created_by uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- ---------- Вспомогательные функции ----------

create or replace function public.my_couple_id()
returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.couples
  where partner1_id = auth.uid() or partner2_id = auth.uid()
  limit 1
$$;

create or replace function public.my_partner_id()
returns uuid
language sql stable security definer set search_path = public as $$
  select case when partner1_id = auth.uid() then partner2_id else partner1_id end
  from public.couples
  where partner1_id = auth.uid() or partner2_id = auth.uid()
  limit 1
$$;

grant execute on function public.my_couple_id() to authenticated;
grant execute on function public.my_partner_id() to authenticated;

-- ---------- RLS ----------

alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.date_ideas enable row level security;
alter table public.swipes enable row level security;
alter table public.planned_dates enable row level security;
alter table public.coupons enable row level security;

-- profiles
drop policy if exists "Профили видны всем авторизованным" on public.profiles;
create policy "Профили видны всем авторизованным" on public.profiles
  for select using (auth.role() = 'authenticated');
drop policy if exists "Пользователь обновляет свой профиль" on public.profiles;
create policy "Пользователь обновляет свой профиль" on public.profiles
  for update using (auth.uid() = id);
drop policy if exists "Пользователь вставляет свой профиль" on public.profiles;
create policy "Пользователь вставляет свой профиль" on public.profiles
  for insert with check (auth.uid() = id);

-- couples (создание и вступление идут через функции create_couple / join_couple)
drop policy if exists "Партнёры видят свою пару" on public.couples;
create policy "Партнёры видят свою пару" on public.couples
  for select using (auth.uid() = partner1_id or auth.uid() = partner2_id);
drop policy if exists "Создатель пары вставляет" on public.couples;
create policy "Создатель пары вставляет" on public.couples
  for insert with check (auth.uid() = partner1_id);
drop policy if exists "Партнёр может обновить (принять приглашение)" on public.couples;
create policy "Партнёр может обновить (принять приглашение)" on public.couples
  for update using (auth.uid() = partner1_id or auth.uid() = partner2_id);

-- date_ideas
drop policy if exists "Партнёры видят идеи" on public.date_ideas;
create policy "Партнёры видят идеи" on public.date_ideas
  for select using (couple_id is null or couple_id = public.my_couple_id());
drop policy if exists "Партнёры создают идеи" on public.date_ideas;
create policy "Партнёры создают идеи" on public.date_ideas
  for insert with check (couple_id = public.my_couple_id() and created_by = auth.uid());
drop policy if exists "Партнёры удаляют свои идеи" on public.date_ideas;
create policy "Партнёры удаляют свои идеи" on public.date_ideas
  for delete using (created_by = auth.uid());

-- swipes: свои + партнёра (нужно, чтобы показать «It's a match!»)
drop policy if exists "Партнёры видят свайпы" on public.swipes;
drop policy if exists "Свайпы: чтение" on public.swipes;
create policy "Свайпы: чтение" on public.swipes
  for select using (user_id = auth.uid() or user_id = public.my_partner_id());
drop policy if exists "Свайпы: вставка" on public.swipes;
create policy "Свайпы: вставка" on public.swipes
  for insert with check (user_id = auth.uid());
drop policy if exists "Свайпы: удаление своих" on public.swipes;
create policy "Свайпы: удаление своих" on public.swipes
  for delete using (user_id = auth.uid());

-- planned_dates
drop policy if exists "Партнёры видят запланированные" on public.planned_dates;
drop policy if exists "Партнёры создают запланированные" on public.planned_dates;
drop policy if exists "Партнёры обновляют запланированные" on public.planned_dates;
drop policy if exists "Партнёры удаляют запланированные" on public.planned_dates;
drop policy if exists "Свидания пары" on public.planned_dates;
create policy "Свидания пары" on public.planned_dates
  for all using (couple_id = public.my_couple_id())
  with check (couple_id = public.my_couple_id());

-- coupons
drop policy if exists "Партнёры видят купоны" on public.coupons;
drop policy if exists "Партнёры создают купоны" on public.coupons;
drop policy if exists "Партнёры обновляют купоны" on public.coupons;
drop policy if exists "Партнёры удаляют купоны" on public.coupons;
drop policy if exists "Купоны пары" on public.coupons;
create policy "Купоны пары" on public.coupons
  for all using (couple_id = public.my_couple_id())
  with check (couple_id = public.my_couple_id());

-- ---------- Триггер: профиль при регистрации ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- Триггер: матч свайпов → свидание в календаре ----------

create or replace function public.check_match_and_create_date()
returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_couple public.couples;
  v_partner uuid;
begin
  if new.direction <> 'right' then
    return new;
  end if;

  select * into v_couple from public.couples
  where partner1_id = new.user_id or partner2_id = new.user_id
  limit 1;
  if not found then
    return new;
  end if;

  v_partner := case when v_couple.partner1_id = new.user_id
                    then v_couple.partner2_id else v_couple.partner1_id end;
  if v_partner is null then
    return new;
  end if;

  if exists (
    select 1 from public.swipes
    where idea_id = new.idea_id and user_id = v_partner and direction = 'right'
  ) and not exists (
    select 1 from public.planned_dates
    where couple_id = v_couple.id and idea_id = new.idea_id and status = 'planned'
  ) then
    insert into public.planned_dates (couple_id, idea_id, title, description, date, created_by)
    select v_couple.id, d.id, d.title, d.description, now() + interval '7 days', new.user_id
    from public.date_ideas d
    where d.id = new.idea_id;
  end if;

  return new;
end;
$$;

drop trigger if exists on_swipe_created on public.swipes;
create trigger on_swipe_created
  after insert on public.swipes
  for each row execute procedure public.check_match_and_create_date();

-- ---------- Триггер: стартовые купоны для новой пары ----------

create or replace function public.seed_coupons_for_couple()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.coupons (couple_id, title, description, emoji)
  values
    (new.id, 'Массажик', '10 минуток, дальше платно нахерс', '💆'),
    (new.id, 'Я готовлю няму на выбор', 'Выбираешь блюдо — я готовлю (только если я, то с гпт)', '🍳'),
    (new.id, 'Играем в игру в роблоксе которую ты выберешь', 'ну фу'),
    (new.id, 'Веду тебя в мак', 'ура нямка'),
    (new.id, 'Смузи', 'Если хорошо попросишь, то 2',),
    (new.id, 'Я мою посуду сегодня', 'Так уж и быть', '🧹'),
    (new.id, 'Я убираю кроватку', 'Но максимум 2 раза за день', '🎁');
  return new;
end;
$$;

drop trigger if exists on_couple_created on public.couples;
create trigger on_couple_created
  after insert on public.couples
  for each row execute procedure public.seed_coupons_for_couple();

-- ---------- Функции создания / вступления в пару ----------

create or replace function public.create_couple()
returns public.couples
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_code text;
  v_couple public.couples;
  v_tries int := 0;
begin
  if v_uid is null then
    raise exception 'Нужно войти в аккаунт';
  end if;
  if exists (select 1 from public.couples where partner1_id = v_uid or partner2_id = v_uid) then
    raise exception 'У тебя уже есть пара';
  end if;

  -- на случай, если профиль не создался триггером
  insert into public.profiles (id, email, name)
  select u.id, u.email, coalesce(u.raw_user_meta_data->>'name', split_part(u.email, '@', 1))
  from auth.users u where u.id = v_uid
  on conflict do nothing;

  loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    begin
      insert into public.couples (partner1_id, invite_code)
      values (v_uid, v_code)
      returning * into v_couple;
      exit;
    exception when unique_violation then
      v_tries := v_tries + 1;
      if v_tries > 10 then
        raise;
      end if;
    end;
  end loop;

  return v_couple;
end;
$$;

create or replace function public.join_couple(p_code text)
returns public.couples
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_couple public.couples;
begin
  if v_uid is null then
    raise exception 'Нужно войти в аккаунт';
  end if;

  select * into v_couple from public.couples
  where invite_code = trim(p_code)
  for update;

  if not found then
    raise exception 'Код не найден';
  end if;
  if v_couple.partner1_id = v_uid then
    raise exception 'Это твой собственный код — отправь его партнёру';
  end if;
  if exists (select 1 from public.couples where partner1_id = v_uid or partner2_id = v_uid) then
    raise exception 'У тебя уже есть пара';
  end if;
  if v_couple.partner2_id is not null then
    raise exception 'Эта пара уже заполнена';
  end if;

  update public.couples set partner2_id = v_uid
  where id = v_couple.id
  returning * into v_couple;

  return v_couple;
end;
$$;

grant execute on function public.create_couple() to authenticated;
grant execute on function public.join_couple(text) to authenticated;

-- ---------- Realtime ----------

do $$
begin
  begin
    alter publication supabase_realtime add table public.planned_dates;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.coupons;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.couples;
  exception when duplicate_object then null;
  end;
end $$;

-- ---------- Seed: стартовые идеи свиданий (общие для всех пар) ----------

insert into public.date_ideas (couple_id, title, description, category, emoji)
select null, v.title, v.description, v.category, v.emoji
from (values
  ('Приготовить пиццку вместе', 'я буду делать завозики, а ты готовить, например буду кидать суфле в кипяток <3', 'home', '🍕'),
  ('Устроить домашний кинотеатр с попкорном', 'Плед, гирлянда, попкорн и фильм, который давно откладывали (Волк с Уолл Стрит или ничего)', 'home', '🍿'),
  ('Прогулка по ночному городу с кофе', 'Взять кофе с собой и гулять без маршрута, пока не надоест', 'city', '🌃'),
  ('Свидание по местам, где мы были', 'Пройти по местам нашей истории и вспомнить, как всё начиналось', 'city', '🗺️'),
  ('Вечер роблокса', 'чисто роблокс, няма и ты', 'home', '🎲'),
  ('Мини пикник', 'Плед, нямки и никуда не спешить', 'city', '🧺'),
  ('Готовишь мне наполеон', 'обязательно поделиться с Оксаной Александровной', 'home', '👩‍🍳'),
  ('Взять газяву и хрумки и пойти смотреть закат', 'Найти место повыше, взять газву и хрумки ОБЯЗАТЕЛЬНО', 'romantic', '🌇'),
  ('Устроить спа вечер дома', 'Маски, массаж, свечи и спокойная музыка (либо фриендли таг, либо биг бейби тейп, либо ничего)', 'romantic', '🧖'),
  ('Пойти гулять в центр', 'ну типа идеи кончились йоу банальный илья да', 'city', '🖼️'),
  ('Газ в кино', 'фильм выбираю я йоу очевидно', 'crazy', '🍹'),
  ('Едем в картинг и я раскладываюсь об отбойник', 'а потом ты', 'crazy', '📸'),
  ('Написать письма себе в будущее', 'Написать друг другу письма и договориться, когда их открыть', 'romantic', '✉️'),
  ('Научи меня шить', 'Потом сошьем Кузиной и Сене смерительные рубашки', 'romantic', '🧩'),
  ('Выбирать квартирки на ЦИАНе', 'Вместе плакать над тем что 40 квадратов стоят 70к в месяц без паркинга, зато 5 минут до метро <3', 'crazy', '💃')
) as v(title, description, category, emoji)
where not exists (
  select 1 from public.date_ideas d where d.couple_id is null and d.title = v.title
);
