# Bottle Hub

Bottle Hub is a responsive bottle and drinkware store built with React, Vite, TypeScript, Tailwind CSS and Supabase.

## Live architecture

- **Frontend:** React + Vite, deployed on Vercel.
- **Database:** Supabase Postgres.
- **Authentication:** Supabase Auth (email/password) for store administrators.
- **Authorization:** Supabase Row Level Security and the `public.store_admins` allowlist.
- **Images:** Supabase Storage bucket `bottle-hub-products` (public read; administrator write).
- **Checkout:** Database RPC `public.place_order`, which verifies stock, calculates prices and delivery, writes order snapshots, and deducts inventory in one transaction.

The storefront catalogue, product details, shopping cart, checkout, contact form and newsletter form use Supabase directly. The shopping cart is stored in the visitor's browser. Checkout sends product IDs and quantities only; the database is authoritative for prices and stock.

## Supabase configuration

The client is configured in `src/lib/supabase.ts`. It uses the Supabase project URL and a **publishable** key. Publishable keys are designed for browser use; never put a Supabase service-role or secret key in frontend code.

Optional Vercel environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Create the first store administrator

1. Open the Supabase project dashboard: https://supabase.com/dashboard/project/trrguvgiwqxlogkddfbm
2. Go to **Authentication → Users** and create the store owner's email/password account.
3. Copy the new user's UUID.
4. Open **SQL Editor** and run this statement, replacing the placeholder with that UUID:

```sql
insert into public.store_admins (user_id, is_active)
values ('PASTE-AUTH-USER-UUID-HERE', true);
```

5. Open the deployed store and select **Store Admin** in the footer.
6. Sign in with that administrator email and password.

A Supabase Auth account alone does not grant administrator privileges. Only user IDs listed as active in `public.store_admins` can access the dashboard and its protected data.

## Admin dashboard

The dashboard is available through the Store Admin link in the footer. Authenticated administrators can view customer orders, update order status, add products, adjust stock, and hide/show products.

## Checkout rules

- Payment method: Cash on Delivery.
- Delivery fee is calculated in the database: KSh 250 below KSh 4,500; free delivery at or above KSh 4,500.
- The database RPC locks product rows while placing orders to prevent overselling.
- Prices and product names in order items are snapshotted by the database.
- No online card or M-Pesa payment integration is enabled yet.

## Local development

```bash
npm install
npm run dev
```

Vite is configured to use the existing Express development server. The storefront's e-commerce data operations use Supabase; the old local JSON store is not the source of truth for catalogue, stock or orders.
