-- ==========================================================
-- Readify shopping (Phase 7): add_to_cart, create_order, stock restore
-- ==========================================================

-- Wishlist: user_id ab database khud set karega (login wale user ka)
alter table public.wishlist alter column user_id set default auth.uid();

-- Cart mein direct insert band. Ab sirf add_to_cart() function se add hoga.
revoke insert on public.cart_items from authenticated;

-- ---------- add_to_cart: stock check ke saath ----------
create or replace function public.add_to_cart(p_book_id uuid, p_quantity integer default 1)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_stock integer;
  v_existing integer;
  v_new integer;
begin
  if v_user is null then
    raise exception 'Please log in first.';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 20 then
    raise exception 'Quantity must be between 1 and 20.';
  end if;

  select stock into v_stock from public.books where id = p_book_id;
  if not found then
    raise exception 'This book is no longer available.';
  end if;
  if v_stock <= 0 then
    raise exception 'This book is out of stock.';
  end if;

  select quantity into v_existing
  from public.cart_items
  where user_id = v_user and book_id = p_book_id;

  v_new := coalesce(v_existing, 0) + p_quantity;
  if v_new > 20 then
    raise exception 'You can buy at most 20 copies of a book.';
  end if;
  if v_new > v_stock then
    raise exception 'Only % in stock.', v_stock;
  end if;

  insert into public.cart_items (user_id, book_id, quantity)
  values (v_user, p_book_id, v_new)
  on conflict (user_id, book_id) do update set quantity = excluded.quantity;
end;
$$;

revoke execute on function public.add_to_cart(uuid, integer) from public, anon;
grant execute on function public.add_to_cart(uuid, integer) to authenticated;

-- ---------- create_order: safe, atomic order creation ----------
create or replace function public.create_order(p_shipping jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_order_id uuid;
  v_total numeric(10,2) := 0;
  v_count integer := 0;
  v_item record;
  v_name text;
  v_phone text;
  v_line1 text;
  v_line2 text;
  v_city text;
  v_state text;
  v_pin text;
begin
  if v_user is null then
    raise exception 'Please log in to place an order.';
  end if;
  if p_shipping is null or jsonb_typeof(p_shipping) <> 'object' then
    raise exception 'Shipping address is required.';
  end if;

  v_name  := trim(coalesce(p_shipping ->> 'full_name', ''));
  v_phone := trim(coalesce(p_shipping ->> 'phone', ''));
  v_line1 := trim(coalesce(p_shipping ->> 'address_line1', ''));
  v_line2 := trim(coalesce(p_shipping ->> 'address_line2', ''));
  v_city  := trim(coalesce(p_shipping ->> 'city', ''));
  v_state := trim(coalesce(p_shipping ->> 'state', ''));
  v_pin   := trim(coalesce(p_shipping ->> 'pincode', ''));

  if char_length(v_name) not between 2 and 80 then
    raise exception 'Enter a valid full name.';
  end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then
    raise exception 'Enter a valid 10-digit mobile number.';
  end if;
  if char_length(v_line1) not between 5 and 150 then
    raise exception 'Enter a valid address (5-150 characters).';
  end if;
  if char_length(v_line2) > 150 then
    raise exception 'Address line 2 is too long.';
  end if;
  if char_length(v_city) not between 2 and 60 then
    raise exception 'Enter a valid city.';
  end if;
  if char_length(v_state) not between 2 and 60 then
    raise exception 'Enter a valid state.';
  end if;
  if v_pin !~ '^[1-9][0-9]{5}$' then
    raise exception 'Enter a valid 6-digit PIN code.';
  end if;

  insert into public.orders (user_id, total_amount, status, shipping_address)
  values (
    v_user, 0, 'pending',
    jsonb_build_object(
      'full_name', v_name,
      'phone', v_phone,
      'address_line1', v_line1,
      'address_line2', v_line2,
      'city', v_city,
      'state', v_state,
      'pincode', v_pin
    )
  )
  returning id into v_order_id;

  -- Cart ki books lock karo, current price aur stock database se lo
  for v_item in
    select c.book_id, c.quantity, b.title, b.price, b.stock
    from public.cart_items c
    join public.books b on b.id = c.book_id
    where c.user_id = v_user
    order by c.book_id
    for update of b
  loop
    if v_item.stock <= 0 then
      raise exception '"%" is out of stock. Please remove it from your cart.', v_item.title;
    end if;
    if v_item.quantity > v_item.stock then
      raise exception 'Only % in stock for "%". Please reduce the quantity.', v_item.stock, v_item.title;
    end if;

    insert into public.order_items (order_id, book_id, quantity, price)
    values (v_order_id, v_item.book_id, v_item.quantity, v_item.price);

    update public.books set stock = stock - v_item.quantity where id = v_item.book_id;

    v_total := v_total + (v_item.price * v_item.quantity);
    v_count := v_count + 1;
  end loop;

  if v_count = 0 then
    raise exception 'Your cart is empty.';
  end if;

  update public.orders set total_amount = v_total where id = v_order_id;
  delete from public.cart_items where user_id = v_user;

  return v_order_id;
end;
$$;

revoke execute on function public.create_order(jsonb) from public, anon;
grant execute on function public.create_order(jsonb) to authenticated;

-- ---------- Order cancel hone par stock wapas ----------
create or replace function public.restore_stock_on_cancel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.books b
    set stock = b.stock + oi.quantity
    from public.order_items oi
    where oi.order_id = new.id and b.id = oi.book_id;
  end if;
  return new;
end;
$$;

revoke execute on function public.restore_stock_on_cancel() from public, anon, authenticated;

create trigger orders_restore_stock
after update of status on public.orders
for each row execute function public.restore_stock_on_cancel();