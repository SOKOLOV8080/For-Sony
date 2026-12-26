# For Sony 💜

Веб-приложение для пар: свайп идей свиданий, общий календарь, купоны и счётчик «дней вместе».

**Стек:** Vite · React 18 · TypeScript · Tailwind CSS v4 · Framer Motion · Zustand · Supabase (Postgres + Auth + Realtime) · Vercel

## 1. Настройка Supabase

1. Создай проект на [supabase.com](https://supabase.com).
2. Открой **SQL Editor → New query**, вставь содержимое `supabase/schema.sql` и нажми **Run**.
   Скрипт создаёт таблицы, RLS-политики, триггеры, функции `create_couple` / `join_couple`,
   включает Realtime и добавляет 15 стартовых идей. Стартовые купоны создаются автоматически для каждой новой пары.
3. **Обновление 2 (фото, аватарки, картинки идей):** выполни ещё и `supabase/migration_002.sql` — тем же способом, один раз. Он добавляет таблицу воспоминаний, хранилище фото и права доступа. **`schema.sql` повторно запускать не нужно**: он вернёт стартовые идеи, которые ты переименовал.
4. **Authentication → Providers → Email**: для подарка удобно выключить *Confirm email* —
   иначе после регистрации придётся подтверждать почту по ссылке.
5. **Project Settings → API**: скопируй `Project URL` и `anon public` ключ.

## 2. Запуск локально

```bash
npm install
cp .env.example .env     # впиши VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY
npm run dev
```

Сборка для продакшена: `npm run build`.

## 3. Пуш на GitHub

```bash
git init
git add .
git commit -m "Initial commit: For Sony"
git branch -M main
git remote add origin https://github.com/<твой-логин>/for-sony.git
git push -u origin main
```

`.env` в `.gitignore` — ключи в репозиторий не попадут.

## 4. Деплой на Vercel

1. [vercel.com](https://vercel.com) → **Add New → Project** → выбери репозиторий `for-sony`.
2. Framework Preset определится как **Vite** (build: `npm run build`, output: `dist`).
3. В **Environment Variables** добавь `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY`.
4. **Deploy**. В Supabase → **Authentication → URL Configuration** укажи адрес сайта в *Site URL*.

## Как это работает

- Один человек регистрируется → **Создать пару** → получает 6-значный код.
- Второй регистрируется → **Ввести код партнёра** → оба попадают в приложение.
- Когда оба свайпают вправо одну идею, триггер в БД создаёт свидание в календаре (через 7 дней, время можно изменить).
- Свидания и купоны синхронизируются между устройствами через Realtime.
- Купон, созданный тобой, активирует партнёр. Стартовые купоны доступны обоим.

## Структура

```
src/
  components/   UI-компоненты, TabBar, модалки, карточки
  hooks/        useAuth, useCouple, useRealtime
  lib/          supabase, utils, categories
  pages/        AuthScreen, CoupleSetup, Generator, Calendar, Coupons, Profile
  store/        Zustand store
  types/        типы данных
supabase/schema.sql
```

## Картинки идей

У идеи есть колонка `image_url`. Если она заполнена, на карточке показывается это фото, иначе рисуется
иллюстрация с иконкой по смыслу идеи. Свою идею с фото можно добавить прямо в приложении (кнопка «+» на вкладке «Идеи»),
а для готовых идей вставь ссылку на картинку в `image_url` в Table Editor.

## iPhone: как поставить приложение на экран «Домой»

1. Открой адрес сайта (после деплоя на Vercel) в **Safari**.
2. Нажми «Поделиться» → **На экран «Домой»** → «Добавить».
3. Приложение появится с иконкой сердечка и будет открываться на весь экран, без адресной строки.

Важно: добавлять нужно именно из Safari (не из Chrome и не из встроенного браузера мессенджера).
Если бесплатный проект Supabase неделю простаивает, он «засыпает» — в дашборде нажми **Restore project**.
