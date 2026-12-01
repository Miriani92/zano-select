-- Checkout: orders paid outside the app. Courier orders are paid by bank
-- transfer; pickup orders are paid in the store by cash or card.

-- in_stock now follows stock, so there is only one value to edit.
alter table public.product_sizes drop column in_stock;
alter table public.product_sizes
  add column in_stock boolean generated always as (stock > 0) stored;

-- Address a user chose to save at checkout.
alter table public.profiles
  add column city text check (char_length(city) <= 80),
  add column street text check (char_length(street) <= 200);

create type public.fulfilment_method as enum ('courier', 'pickup');
create type public.payment_method as enum ('bank_transfer', 'cash_in_store', 'card_in_store');
create type public.order_status as enum ('new', 'confirmed', 'shipped', 'delivered', 'cancelled');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  -- Shown to the customer and used as the bank transfer reference.
  number bigint generated always as identity (start with 1001) unique,
  -- The order record stays when the account is deleted.
  user_id uuid references auth.users (id) on delete set null,
  status public.order_status not null default 'new',
  method public.fulfilment_method not null,
  payment public.payment_method not null,
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (phone ~ '^5[0-9]{8}$'),
  city text check (char_length(city) <= 80),
  street text check (char_length(street) <= 200),
  note text check (char_length(note) <= 500),
  goods_total numeric(10, 2) not null check (goods_total > 0),
  delivery_fee numeric(10, 2) not null check (delivery_fee >= 0),
  total numeric(10, 2) generated always as (goods_total + delivery_fee) stored,
  created_at timestamptz not null default now(),
  check ((method = 'courier') = (payment = 'bank_transfer')),
  check (method = 'pickup' or (city is not null and street is not null))
);

create index orders_user_created_idx on public.orders (user_id, created_at desc);

-- A copy of each product as it was sold.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  size_label text not null default '', -- '' = one size
  brand text not null,
  name_ka text not null,
  name_en text not null,
  image_path text,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0)
);

create index order_items_order_idx on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Read only. Orders are created by place_order and changed from the dashboard.
create policy "Users read their own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users read their own order items"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

-- Turns the cart into an order in one transaction: prices and delivery are
-- worked out here, stock goes down, and the ordered lines leave the cart.
-- Sold-out lines stay in the cart. Errors are raised as short codes.
create function public.place_order(
  p_method public.fulfilment_method,
  p_payment public.payment_method,
  p_name text,
  p_phone text,
  p_city text,
  p_street text,
  p_note text,
  p_expected_total numeric
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_order uuid := gen_random_uuid();
  v_goods numeric(10, 2) := 0;
  v_fee numeric(10, 2) := 0;
  v_count integer := 0;
  v_stock integer;
  v_sized boolean;
  v_city text := nullif(btrim(p_city), '');
  v_street text := nullif(btrim(p_street), '');
  line record;
  v_items jsonb := '[]'::jsonb;
begin
  if v_user is null then
    raise exception 'not_signed_in';
  end if;

  -- One order at a time per user, so the limit below can't be raced.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  -- Unpaid orders hold stock, so one account can't keep reserving more.
  if (select count(*) from public.orders
      where user_id = v_user and status = 'new') >= 3 then
    raise exception 'too_many_open_orders';
  end if;

  -- A fixed order of rows avoids deadlocks between shoppers.
  for line in
    select c.product_id, c.size_label, c.quantity,
           p.brand, p.name_ka, p.name_en, p.price, p.image_paths[1] as image_path
    from public.cart_items c
    join public.products p on p.id = c.product_id and p.is_active
    where c.user_id = v_user
    order by c.product_id, c.size_label
    for update of c
  loop
    select exists (
      select 1 from public.product_sizes s where s.product_id = line.product_id
    ) into v_sized;

    v_stock := null;
    if line.size_label = '' then
      if not v_sized then
        select p.stock into v_stock from public.products p
        where p.id = line.product_id for update;
      end if;
    else
      select s.stock into v_stock from public.product_sizes s
      where s.product_id = line.product_id and s.label = line.size_label
      for update;
    end if;

    -- Sold out: not ordered, stays in the cart.
    continue when coalesce(v_stock, 0) = 0;

    if v_stock < line.quantity then
      raise exception 'insufficient_stock';
    end if;

    if line.size_label = '' then
      update public.products set stock = stock - line.quantity
      where id = line.product_id;
    else
      update public.product_sizes set stock = stock - line.quantity
      where product_id = line.product_id and label = line.size_label;
    end if;

    v_goods := v_goods + line.price * line.quantity;
    v_count := v_count + 1;
    v_items := v_items || to_jsonb(line);
  end loop;

  if v_count = 0 then
    raise exception 'empty_cart';
  end if;

  -- Keep in step with src/shared/config/store.ts.
  if p_method = 'courier' and v_goods < 200 then
    v_fee := 8;
  end if;

  -- Never place an order for a different amount than the customer saw.
  if p_expected_total is distinct from v_goods + v_fee then
    raise exception 'total_changed';
  end if;

  insert into public.orders (
    id, user_id, method, payment, name, phone, city, street, note,
    goods_total, delivery_fee
  ) values (
    v_order, v_user, p_method, p_payment, btrim(p_name), p_phone,
    case when p_method = 'courier' then v_city end,
    case when p_method = 'courier' then v_street end,
    nullif(btrim(p_note), ''), v_goods, v_fee
  );

  insert into public.order_items (
    order_id, product_id, size_label, brand, name_ka, name_en, image_path,
    unit_price, quantity
  )
  select v_order, i.product_id, i.size_label, i.brand, i.name_ka, i.name_en,
         i.image_path, i.price, i.quantity
  from jsonb_to_recordset(v_items) as i(
    product_id uuid, size_label text, quantity integer, brand text,
    name_ka text, name_en text, price numeric, image_path text
  );

  delete from public.cart_items c
  using public.order_items o
  where o.order_id = v_order and c.user_id = v_user
    and c.product_id = o.product_id and c.size_label = o.size_label;

  return v_order;
end;
$$;

revoke execute on function public.place_order from public, anon;
grant execute on function public.place_order to authenticated;

-- Cancelling an order (in the dashboard) puts its pieces back in stock.
create function public.handle_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'cancelled' then
    raise exception 'A cancelled order cannot be reopened: its stock was already returned.';
  end if;

  if new.status = 'cancelled' then
    update public.product_sizes s set stock = s.stock + i.quantity
    from public.order_items i
    where i.order_id = new.id and i.size_label <> ''
      and s.product_id = i.product_id and s.label = i.size_label;

    update public.products p set stock = coalesce(p.stock, 0) + i.quantity
    from public.order_items i
    where i.order_id = new.id and i.size_label = '' and p.id = i.product_id;
  end if;

  return new;
end;
$$;

create trigger orders_status_change
  before update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.handle_order_status_change();
