# NOVA Floorball — Setup Guide

This guide walks you through setting up the NOVA Floorball app with Supabase, GitHub, and Vercel.

---

## 1. Create a free Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in (or create an account).
2. Click **New Project**.
3. Choose an organization, name your project (e.g. `nova-floorball`), set a database password, and pick a region.
4. Wait for the project to be created.

---

## 2. Enable Email Authg

1. In the Supabase dashboard, go to **Authentication** → **Providers**.
2. Ensure **Email** is enabled (it usually is by default).
3. (Optional) Go to **Authentication** → **URL Configuration** and add your Vercel URL to **Redirect URLs** when you deploy (e.g. `https://your-app.vercel.app`).

---

## 3. Create `profiles` and `game_stats` tables

1. Go to **SQL Editor** in the Supabase dashboard.
2. Click **New query**.
3. Copy and paste the entire contents of `supabase-schema.sql`.
4. Click **Run** (or press Ctrl+Enter).
5. You should see "Success. No rows returned" if the schema was applied correctly.

---

## 4. Get your Supabase URL and anon key

1. Go to **Project Settings** (gear icon) → **API**.
2. Copy the **Project URL** and the **anon public** key.
3. In the project root, create a `.env` file:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. Replace with your actual URL and key.

---

## 5. Install dependencies and run locally

```bash
cd nova-floorball
npm install
npm run dev
```

The app runs at `http://localhost:5173`. Create an account via **Create account** and sign in.

---

## 6. Push to GitHub

1. Initialize git (if not already):

   ```bash
   git init
   ```

2. Add a `.gitignore` (already included) so `.env` is not committed.
3. Create a new repository on GitHub.
4. Push your code:

   ```bash
   git add .
   git commit -m "Initial commit - NOVA Floorball with Supabase"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/nova-floorball.git
   git push -u origin main
   ```

---

## 7. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (or create an account).
2. Click **Add New** → **Project**.
3. Import your GitHub repository (`nova-floorball`).
4. Add **Environment Variables**:
   - `VITE_SUPABASE_URL` → your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` → your Supabase anon key
5. Click **Deploy**.
6. Vercel will build and deploy the app.

Vercel deploys automatically on every push to `main`.

---

## Troubleshooting

- **"Missing VITE_SUPABASE_URL"**: Ensure `.env` exists in the project root and contains both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Signup doesn’t work**: Check that Email auth is enabled in Supabase, and that the schema (especially `handle_new_user` trigger) ran without errors.
- **RLS errors**: Confirm the SQL in `supabase-schema.sql` ran fully, including RLS policies and the trigger.
