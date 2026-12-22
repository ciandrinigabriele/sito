-- Base dati privata per Stripe Checkout e Invoicing.
-- Eseguire questo file nel SQL Editor di Supabase prima di attivare l'endpoint.

create table if not exists public.stripe_orders (
  id uuid primary key,
  idempotency_key uuid not null unique,
  offer_code text not null check (offer_code ~ '^[a-z0-9][a-z0-9_-]{1,63}$'),
  customer_email text check (customer_email is null or char_length(customer_email) between 5 and 200),
  livemode boolean not null default false,
  status text not null default 'pending' check (status in (
    'pending',
    'checkout_open',
    'processing',
    'paid',
    'payment_failed',
    'partially_refunded',
    'refunded',
    'canceled'
  )),
  stripe_checkout_session_id text unique,
  stripe_checkout_url text,
  stripe_payment_intent_id text,
  stripe_customer_id text,
  stripe_invoice_id text,
  currency text check (currency is null or char_length(currency) = 3),
  amount_total integer check (amount_total is null or amount_total >= 0),
  refunded_amount integer check (refunded_amount is null or refunded_amount >= 0),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stripe_orders_session_idx
  on public.stripe_orders (stripe_checkout_session_id);

create index if not exists stripe_orders_payment_intent_idx
  on public.stripe_orders (stripe_payment_intent_id);

create index if not exists stripe_orders_customer_idx
  on public.stripe_orders (stripe_customer_id);

alter table public.stripe_orders enable row level security;
revoke all on table public.stripe_orders from anon, authenticated;

create table if not exists public.stripe_webhook_events (
  stripe_event_id text primary key,
  event_type text not null check (char_length(event_type) between 3 and 120),
  livemode boolean not null,
  object_id text,
  status text not null default 'processing' check (status in ('processing', 'processed', 'failed')),
  error_code text,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists stripe_webhook_events_received_idx
  on public.stripe_webhook_events (received_at desc);

alter table public.stripe_webhook_events enable row level security;
revoke all on table public.stripe_webhook_events from anon, authenticated;

comment on table public.stripe_orders is
  'Riconcilia gli ordini interni con Checkout, PaymentIntent, Customer e Invoice Stripe. Accesso solo server.';

comment on table public.stripe_webhook_events is
  'Registro idempotente degli eventi Stripe; non memorizza il payload completo per minimizzare i dati.';
