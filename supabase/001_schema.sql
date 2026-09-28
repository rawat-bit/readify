-- ==========================================================
-- Readify schema (Phase 3)
-- ==========================================================

-- ---------- Enums (fixed allowed values) ----------
create type public.user_role as enum ('user', 'admin');
create type public.order_status as enum
  ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');

-- ---------- Helper: updated_at automatically update ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  full_name text,
  email text,
  role public.user_role not null default 'user',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format
    check (username ~ '^[A-Za-z0-9_]{3,30}$')
);

-- username case-insensitive unique ("Rahul" aur "rahul" same maane jayenge)
create unique index profiles_username_unique on public.profiles (lower(username));

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ---------- Auto-create profile on signup ----------
-- Role hamesha 'user' hi set hota hai. Signup form se role kabhi nahi liya jata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text;
begin
  v_username := nullif(trim(new.raw_user_meta_data ->> 'username'), '');
  if v_username is null then
    v_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;

  insert into public.profiles (id, username, full_name, email, role)
  values (
    new.id,
    v_username,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    new.email,
    'user'
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- books ----------
create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  author text not null check (char_length(trim(author)) > 0),
  description text,
  price numeric(10,2) not null check (price >= 0),
  category text,
  isbn text unique
    check (isbn is null or isbn ~ '^([0-9]{10}|[0-9]{9}X|[0-9]{13})$'),
  cover_url text,
  stock integer not null default 0 check (stock >= 0),
  rating numeric(2,1) check (rating is null or (rating >= 0 and rating <= 5)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger books_set_updated_at
before update on public.books
for each row execute function public.set_updated_at();

-- ---------- cart_items ----------
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  quantity integer not null check (quantity > 0 and quantity <= 20),
  created_at timestamptz not null default now(),
  constraint cart_items_user_book_unique unique (user_id, book_id)
);

-- ---------- wishlist ----------
create table public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint wishlist_user_book_unique unique (user_id, book_id)
);

-- ---------- orders ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  total_amount numeric(10,2) not null check (total_amount >= 0),
  status public.order_status not null default 'pending',
  shipping_address jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- ---------- order_items ----------
-- price yahan "us waqt ki price" hai, taaki baad mein book ki price badle
-- to purane orders na badlein.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  price numeric(10,2) not null check (price >= 0),
  created_at timestamptz not null default now(),
  constraint order_items_order_book_unique unique (order_id, book_id)
);

-- ---------- Indexes (fast search/filter/join) ----------
create index books_category_idx   on public.books (category);
create index books_title_idx      on public.books (lower(title));
create index books_author_idx     on public.books (lower(author));
create index books_price_idx      on public.books (price);
create index books_rating_idx     on public.books (rating);
create index books_created_at_idx on public.books (created_at desc);

create index cart_items_user_idx   on public.cart_items (user_id);
create index cart_items_book_idx   on public.cart_items (book_id);
create index wishlist_user_idx     on public.wishlist (user_id);
create index wishlist_book_idx     on public.wishlist (book_id);
create index orders_user_idx       on public.orders (user_id);
create index orders_status_idx     on public.orders (status);
create index orders_created_at_idx on public.orders (created_at desc);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_book_idx  on public.order_items (book_id);

-- ---------- RLS ON (policies Phase 4 mein). Abhi koi API access nahi. ----------
alter table public.profiles    enable row level security;
alter table public.books       enable row level security;
alter table public.cart_items  enable row level security;
alter table public.wishlist    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;