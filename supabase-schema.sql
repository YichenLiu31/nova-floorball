-- ─── NOVA Floorball Supabase Schema ───────────────────────────────────────────
-- Run this in Supabase Dashboard → SQL Editor
-- 1. Create profiles table (linked to auth.users)
-- 2. Create game_stats table
-- 3. Enable RLS and create policies
-- 4. Trigger to auto-create profile on signup

-- Profiles: extended user data (name, jersey number)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  number int DEFAULT 0
);

-- Game stats: one row per game entry per player
CREATE TABLE IF NOT EXISTS public.game_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  goals int DEFAULT 0,
  assists int DEFAULT 0,
  shot_attempts int DEFAULT 0,
  wrist_shots int DEFAULT 0,
  slap_shots int DEFAULT 0,
  backhand_shots int DEFAULT 0,
  opponent text
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_stats ENABLE ROW LEVEL SECURITY;

-- Profiles: authenticated users can read all (team view), update own
CREATE POLICY "Profiles: read all for authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Profiles: update own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Profiles: insert own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Game stats: authenticated users can read all, insert/update own
CREATE POLICY "Game stats: read all for authenticated"
  ON public.game_stats FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Game stats: insert own"
  ON public.game_stats FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Game stats: update own"
  ON public.game_stats FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Game stats: delete own"
  ON public.game_stats FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, number)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    COALESCE((new.raw_user_meta_data->>'number')::int, 0)
  );
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
