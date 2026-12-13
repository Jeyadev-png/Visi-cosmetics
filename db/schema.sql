create table if not exists products (
  id serial primary key,
  slug text unique not null,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists images (
  id serial primary key,
  mime text not null,
  data bytea not null
);
create table if not exists variants (
  id serial primary key,
  product_id int not null references products(id),
  name text not null,
  color text not null,
  price int not null check (price >= 100),
  stock int not null check (stock >= 0),
  image_id int references images(id),
  active boolean not null default true,
  unique (product_id, name)
);
create table if not exists orders (
  id serial primary key,
  token uuid unique not null default gen_random_uuid(),
  idem uuid unique not null,
  name text not null,
  phone text not null,
  email text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  method text not null check (method in ('cod','online')),
  status text not null check (status in ('pending','placed','shipped','delivered','cancelled')),
  paid boolean not null default false,
  subtotal int not null,
  shipping int not null,
  total int not null,
  rzp_order_id text unique,
  rzp_payment_id text,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists orders_status_idx on orders (status, created_at);
create index if not exists orders_phone_idx on orders (phone);
create table if not exists order_items (
  id serial primary key,
  order_id int not null references orders(id) on delete cascade,
  variant_id int not null references variants(id),
  label text not null,
  price int not null,
  qty int not null check (qty > 0)
);
create table if not exists admins (
  id serial primary key,
  email text unique not null,
  hash text not null
);
create table if not exists sessions (
  id text primary key,
  admin_id int not null references admins(id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists rate_limits (
  key text primary key,
  count int not null,
  reset_at timestamptz not null
);
alter table variants add column if not exists code text not null default '';
alter table variants add column if not exists sku text not null default '';
alter table variants add column if not exists finish text not null default '';
alter table variants add column if not exists blurb text not null default '';
alter table variants add column if not exists tint text;
alter table variants add column if not exists sheen text;
alter table orders add column if not exists area text not null default '';
alter table orders add column if not exists landmark text not null default '';
create table if not exists messages (
  id serial primary key,
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists messages_open_idx on messages (handled, created_at);

create table if not exists customers (
  id serial primary key,
  phone text unique,
  email text,
  google_sub text unique,
  name text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists customers_email_idx on customers (lower(email)) where email is not null;
create table if not exists customer_sessions (
  id text primary key,
  customer_id int not null references customers(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists customer_sessions_exp on customer_sessions (expires_at);
alter table orders add column if not exists customer_id int references customers(id);
create index if not exists orders_customer_idx on orders (customer_id, created_at desc);
alter table customers add column if not exists password_hash text;

create table if not exists subscribers (
  id serial primary key,
  email text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists subscribers_email_idx on subscribers (lower(email));
alter table orders add column if not exists courier text not null default '';
alter table orders add column if not exists tracking_no text not null default '';
alter table orders add column if not exists tracking_url text not null default '';
alter table orders add column if not exists invoice_sent boolean not null default false;
create table if not exists password_resets (
  token_hash text primary key,
  customer_id int not null references customers(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists password_resets_customer_idx on password_resets (customer_id);
