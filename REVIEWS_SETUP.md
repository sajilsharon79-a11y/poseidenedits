# Client Reviews — Supabase & Admin Setup Guide

## 1. Create a Free Supabase Project & Run the Schema
1. Sign in to [Supabase](https://supabase.com) and click **New Project**.
2. Once provisioned, open **SQL Editor → New query**.
3. Copy the entire contents of `server/supabase/reviews_schema.sql` and click **Run**.
   - This creates `public.reviews`, adds sorting/filtering indexes, enables **Row-Level Security (RLS)**, and restricts public reads strictly to `status = 'approved'`.

## 2. Configure Server Environment Variables (`server/.env`)
1. Copy `server/.env.example` to `server/.env`.
2. In Supabase, go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY` *(Keep this strictly in `server/.env` — never in `client/`)*
3. Set a strong admin password & HMAC secret:
   - `ADMIN_PASSWORD=your-strong-password`
   - `ADMIN_TOKEN_SECRET=any-long-random-32-char-string`
4. Restart the Express server (`node index.js` inside `server/`).

## 3. How to Test End-to-End
1. **Empty State**: Visit `http://localhost:5173/#reviews` → confirms `"No reviews yet"` is displayed with the `"Add Review"` button.
2. **Step-by-Step Form (`/review`)**:
   - Click **Add Review** → fills Step 1 (Name + Service dropdown), Step 2 (What you liked most + optional suggestions + Recommend Yes/No), Step 3 (1–5 clickable stars + 20–1000 character comment).
   - Confirm validation blocks short comments (< 20 chars) or skipped steps.
   - Submit → see the Thank-You screen.
3. **Moderation & Security**:
   - Return to `/#reviews` → confirm the newly submitted review is **still hidden** (status = `pending`).
   - Visit `http://localhost:5173/admin/reviews` → enter your `ADMIN_PASSWORD`.
   - Click **Approve** on the pending review.
4. **Amazon-Style Summary & Sorting**:
   - Return to `/#reviews` → confirm the approved review appears with Name, Service, Stars, Comment, Date, updated average rating, total count, star percentage bars, and the Recharts 1–5 star pie chart.
   - Submit 5+ reviews and approve them to test **Newest / Highest Rating / Lowest Rating** sorting and the **Load more** pagination button.
