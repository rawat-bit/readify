# Readify — Online Bookstore

A full-stack online bookstore built with React, Vite, Tailwind CSS and Supabase.

## Features

- Browse, search, filter and sort books; view details
- Cart and wishlist with server-validated stock
- Secure checkout (server-validated price and stock, atomic order creation)
- Order history
- Authentication: signup, login, logout, password reset, protected routes
- Admin dashboard: book CRUD with image upload, order status management
- Role-based access enforced by PostgreSQL Row Level Security, not just the frontend

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, React Router
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Deployment:** Vercel (frontend), Supabase (backend)

## Folder structure
src/
components/ reusable UI pieces (common, layout, books, cart, orders, auth, admin)
pages/ route-level pages, including pages/admin
layouts/ MainLayout, AdminLayout
context/ AuthContext, CartContext, WishlistContext
services/ all Supabase calls (auth, books, cart, wishlist, orders, admin, storage)
lib/ Supabase client
hooks/ useAuth, useCart, useWishlist, useBooks, useBookActions
utils/ validators, formatters, filters
supabase/ SQL migration files (run in order in the Supabase SQL Editor)


## Local setup

```bash
npm install
cp .env.example .env
# .env mein apni Supabase URL aur publishable key daalo
npm run dev
```

## Environment variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL (safe for frontend) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key (safe for frontend) |

Service-role key, database password, ya koi aur secret kabhi frontend ya `.env` mein nahi jaata.

## Supabase setup

1. `https://supabase.com` par naya project banao.
2. **SQL Editor** mein `supabase/` folder ki saari files **order se** (`001`, `002`, `003`) ek-ek baar chalao.
3. **Storage** mein `book-covers` bucket apne aap ban jayega (`002_security.sql` se).
4. **Authentication → URL Configuration** mein apna production domain add karo.
5. Pehla admin SQL se banega (README ke "Admin setup" section mein neeche).

## Admin setup

1. Website par normal signup karo.
2. Supabase **SQL Editor** mein:
```sql
   update public.profiles set role = 'admin' where email = 'your@email.com';
```
3. Dubara login karo — `/admin` par pahunch jaoge.

## Development commands

```bash
npm run dev       # local dev server
npm run build     # production build
npm run preview   # production build ko locally preview karo
```

## Production deployment

1. Code GitHub par push karo.
2. Vercel par naya project import karo (GitHub repo se).
3. Environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) Vercel dashboard mein set karo.
4. Deploy karo. Mila hua URL Supabase ke **Redirect URLs** mein add karo.

## Security notes

- Authorization database-level RLS policies se enforce hoti hai, sirf frontend checks se nahi.
- Order ka price aur stock ek PostgreSQL function (`create_order`) se server-side verify hota hai — browser se koi price/total nahi bhejta.
- Book cover uploads file ke asli bytes check karke validate hote hain, sirf file extension se nahi.
- Payments abhi implement nahi hain; order structure Razorpay/Stripe ke liye ready hai.