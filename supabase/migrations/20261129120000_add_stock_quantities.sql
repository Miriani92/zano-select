-- How many pieces the shop has. Entered by hand in the dashboard (Table Editor).
-- The app still reads product_sizes.in_stock; it moves to these columns in a later step.

-- Sized products: one quantity per size.
alter table public.product_sizes
  add column stock integer not null default 0 check (stock >= 0);

-- One-size products only (no product_sizes rows). Leave empty for sized products.
alter table public.products
  add column stock integer check (stock >= 0);
