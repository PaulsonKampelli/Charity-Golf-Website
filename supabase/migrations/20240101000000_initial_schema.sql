-- schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    subscription_status TEXT DEFAULT 'inactive', -- active, inactive, lapsed, cancelled
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    subscription_plan TEXT, -- monthly, yearly
    renewal_date TIMESTAMPTZ,
    charity_id UUID,
    charity_percentage NUMERIC DEFAULT 10 CHECK (charity_percentage >= 10 AND charity_percentage <= 100),
    role TEXT DEFAULT 'user', -- user, admin
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CHARITIES TABLE
CREATE TABLE IF NOT EXISTS public.charities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Foreign key for users -> charities
ALTER TABLE public.users ADD CONSTRAINT fk_charity FOREIGN KEY (charity_id) REFERENCES public.charities(id) ON DELETE SET NULL;

-- CHARITY EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.charity_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    charity_id UUID REFERENCES public.charities(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    date TIMESTAMPTZ NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- GOLF SCORES TABLE
CREATE TABLE IF NOT EXISTS public.golf_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    score INTEGER CHECK (score >= 1 AND score <= 45),
    date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, date) -- Unique constraint on user_id and date
);

-- Function and trigger to limit to 5 scores per user (deletes the oldest if 6th is added)
CREATE OR REPLACE FUNCTION limit_scores() RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM public.golf_scores
    WHERE id IN (
        SELECT id FROM public.golf_scores
        WHERE user_id = NEW.user_id
        ORDER BY date DESC, created_at DESC
        OFFSET 5
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_max_scores
AFTER INSERT ON public.golf_scores
FOR EACH ROW EXECUTE FUNCTION limit_scores();

-- DRAWS TABLE
CREATE TABLE IF NOT EXISTS public.draws (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    month INTEGER NOT NULL,
    year INTEGER NOT NULL,
    status TEXT DEFAULT 'simulation', -- simulation, published
    draw_type TEXT, -- random, algorithmic
    drawn_numbers INTEGER[] DEFAULT '{}',
    jackpot_carried_over NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- DRAW RESULTS TABLE
CREATE TABLE IF NOT EXISTS public.draw_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    draw_id UUID REFERENCES public.draws(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    match_type INTEGER, -- 3, 4, or 5
    prize_amount NUMERIC NOT NULL,
    verification_status TEXT DEFAULT 'pending', -- pending, approved, rejected
    payout_status TEXT DEFAULT 'pending', -- pending, paid
    proof_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRIZE POOL CONFIG TABLE
CREATE TABLE IF NOT EXISTS public.prize_pool_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_contribution_pct NUMERIC DEFAULT 50 CHECK (subscription_contribution_pct >= 0 AND subscription_contribution_pct <= 100),
    jackpot_rollover_amount NUMERIC DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure only one config row
CREATE UNIQUE INDEX prize_pool_config_single_row ON public.prize_pool_config((true));

-- DONATIONS TABLE
CREATE TABLE IF NOT EXISTS public.donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    charity_id UUID REFERENCES public.charities(id) ON DELETE SET NULL,
    amount NUMERIC NOT NULL,
    type TEXT, -- subscription, manual
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS POLICIES

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.charities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.charity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.golf_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draw_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prize_pool_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- Users: read own data, update own data, admin read/update all
CREATE POLICY "Users can read own data" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Charities: read all
CREATE POLICY "Anyone can view charities" ON public.charities FOR SELECT USING (true);

-- Charity Events: read all
CREATE POLICY "Anyone can view charity events" ON public.charity_events FOR SELECT USING (true);

-- Golf Scores: read/write own data
CREATE POLICY "Users can read own scores" ON public.golf_scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own scores" ON public.golf_scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own scores" ON public.golf_scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own scores" ON public.golf_scores FOR DELETE USING (auth.uid() = user_id);

-- Draws: read all if published
CREATE POLICY "Anyone can view published draws" ON public.draws FOR SELECT USING (status = 'published');

-- Draw Results: read own results
CREATE POLICY "Users can read own draw results" ON public.draw_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own proof URL" ON public.draw_results FOR UPDATE USING (auth.uid() = user_id);

-- Prize Pool Config: read all
CREATE POLICY "Anyone can read prize pool config" ON public.prize_pool_config FOR SELECT USING (true);

-- Donations: read own
CREATE POLICY "Users can read own donations" ON public.donations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create donations" ON public.donations FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Triggers for updated_at (Optional but good practice)
-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_prize_pool_config_modtime
    BEFORE UPDATE ON public.prize_pool_config
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- User auto-creation trigger on auth.users insert
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, name, charity_id)
    VALUES (
      new.id, 
      new.email, 
      new.raw_user_meta_data->>'name',
      (new.raw_user_meta_data->>'charity_id')::uuid
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
