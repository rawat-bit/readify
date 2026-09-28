-- ==========================================================
-- Readify security (Phase 4): admin check, grants, RLS, storage
-- ==========================================================

-- ---------- Admin check (database decide karta hai, browser nahi) ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- Order status: sirf allowed transitions ----------
create or replace function public.enforce_order_status_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    if not (
      (old.status = 'pending'   and new.status in ('confirmed', 'cancelled')) or
      (old.status = 'confirmed' and new.status in ('shipped', 'cancelled')) or
      (old.status = 'shipped'   and new.status = 'delivered')
    ) then
      raise exception 'Invalid order status change: % to %', old.status, new.status;
    end if;
  end if;
  return new;
end;
$$;

create trigger orders_status_transition
before update on public.orders
for each row execute function public.enforce_order_status_transition();

-- ---------- Grants (table/column level permissions) ----------
-- Pehle sab hata do, phir sirf zaroori permissions do.
revoke all on public.profiles, public.books, public.cart_items,
              public.wishlist, public.orders, public.order_items
  from anon, authenticated;

-- books: sab padh sakte hain. Likhne ki permission sirf RLS ke through admin ko milegi.
grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;

-- profiles: user sirf 3 columns badal sakta hai. 'role' kabhi nahi.
grant select on public.profiles to authenticated;
grant update (username, full_name, avatar_url) on public.profiles to authenticated;

-- cart: user sirf quantity update kar sakta hai
grant select, insert, delete on public.cart_items to authenticated;
grant update (quantity) on public.cart_items to authenticated;

-- wishlist
grant select, insert, delete on public.wishlist to authenticated;

-- orders: user sirf padh sakta hai. Admin sirf status update kar sakta hai.
-- Orders banana Phase 7 mein ek safe database function se hoga.
grant select on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

-- order_items: sirf padhna
grant select on public.order_items to authenticated;

-- ---------- profiles policies ----------
create policy "profiles: read own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: admin read all"
  on public.profiles for select to authenticated
  using (public.is_admin());

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------- books policies ----------
create policy "books: public read"
  on public.books for select to anon, authenticated
  using (true);

create policy "books: admin insert"
  on public.books for insert to authenticated
  with check (public.is_admin());

create policy "books: admin update"
  on public.books for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "books: admin delete"
  on public.books for delete to authenticated
  using (public.is_admin());

-- ---------- cart_items policies ----------
create policy "cart: read own"
  on public.cart_items for select to authenticated
  using (user_id = (select auth.uid()));

create policy "cart: insert own"
  on public.cart_items for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "cart: update own"
  on public.cart_items for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "cart: delete own"
  on public.cart_items for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------- wishlist policies ----------
create policy "wishlist: read own"
  on public.wishlist for select to authenticated
  using (user_id = (select auth.uid()));

create policy "wishlist: insert own"
  on public.wishlist for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "wishlist: delete own"
  on public.wishlist for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------- orders policies ----------
create policy "orders: read own"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()));

create policy "orders: admin read all"
  on public.orders for select to authenticated
  using (public.is_admin());

create policy "orders: admin update"
  on public.orders for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- order_items policies ----------
create policy "order_items: read own"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

create policy "order_items: admin read all"
  on public.order_items for select to authenticated
  using (public.is_admin());

-- ---------- Storage: book-covers bucket ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'book-covers', 'book-covers', true,
  2097152,  -- 2 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Public bucket hai, isliye image URL bina policy ke khulta hai.
-- Hum SELECT policy sirf admin ko dete hain, taaki koi files ki list na nikal sake.
create policy "covers: admin select"
  on storage.objects for select to authenticated
  using (bucket_id = 'book-covers' and public.is_admin());

create policy "covers: admin insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'book-covers'
    and public.is_admin()
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  );

create policy "covers: admin update"
  on storage.objects for update to authenticated
  using (bucket_id = 'book-covers' and public.is_admin())
  with check (
    bucket_id = 'book-covers'
    and public.is_admin()
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  );

create policy "covers: admin delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'book-covers' and public.is_admin());