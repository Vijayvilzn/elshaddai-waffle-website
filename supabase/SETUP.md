# Elshaddai admin setup

The website works with the built-in menu until Supabase is connected. To enable the admin dashboard, saved orders, and image uploads:

1. Create a Supabase project.
2. Open **SQL Editor**, paste and run `supabase/schema.sql`.
3. In **Authentication → Users**, create the owner account with email and password.
4. Copy that user's UUID and run:

```sql
insert into public.admin_users (user_id)
values ('PASTE_OWNER_USER_UUID_HERE');
```

5. Copy the Supabase project URL and anon key into Vercel environment variables:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

6. Redeploy Vercel, then open `/admin` on the website.

The public site only shows available menu items. Customers can create orders, but only users listed in `admin_users` can read orders, edit menu items, update order status, or upload images.
