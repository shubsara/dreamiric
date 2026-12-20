ALTER TABLE public.subscriptions
  ADD COLUMN provider text NOT NULL DEFAULT 'razorpay',
  ADD COLUMN apple_original_transaction_id text,
  ADD COLUMN apple_product_id text,
  ADD COLUMN apple_environment text;

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_apple_original_transaction_id_key UNIQUE (apple_original_transaction_id);