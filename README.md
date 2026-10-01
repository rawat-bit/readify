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


e validate hote hain, sirf file extension se nahi.
- Payments abhi implement nahi hain; order structure Razorpay/Stripe ke liye ready hai.
