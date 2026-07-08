-- ============================================
-- Bright Car Dealership — Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- CARS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS cars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  make VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1950 AND year <= 2100),
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  mileage INTEGER NOT NULL DEFAULT 0 CHECK (mileage >= 0),

  fuel_type VARCHAR(30) NOT NULL DEFAULT 'petrol', -- petrol, diesel, hybrid, electric
  transmission VARCHAR(30) NOT NULL DEFAULT 'automatic', -- automatic, manual
  body_type VARCHAR(30) NOT NULL DEFAULT 'sedan', -- sedan, suv, truck, coupe, hatchback, van, convertible

  condition VARCHAR(20) NOT NULL DEFAULT 'used', -- new, used
  color VARCHAR(50),
  vin VARCHAR(50) UNIQUE,

  description TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(20) NOT NULL DEFAULT 'available', -- available, sold, pending

  cover_image_url TEXT, -- main thumbnail (Cloudinary URL)

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cars_make ON cars(make);
CREATE INDEX IF NOT EXISTS idx_cars_body_type ON cars(body_type);
CREATE INDEX IF NOT EXISTS idx_cars_price ON cars(price);
CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
CREATE INDEX IF NOT EXISTS idx_cars_featured ON cars(featured);

-- ============================================
-- CAR IMAGES TABLE (gallery — multiple images per car)
-- ============================================
CREATE TABLE IF NOT EXISTS car_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id UUID NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  cloudinary_public_id TEXT, -- needed to delete from Cloudinary later
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_car_images_car_id ON car_images(car_id);

-- ============================================
-- INQUIRIES TABLE (contact form submissions)
-- ============================================
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id UUID REFERENCES cars(id) ON DELETE SET NULL, -- nullable: general inquiries too
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(50),
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new', -- new, contacted, closed
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_car_id ON inquiries(car_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);

-- ============================================
-- SELL SUBMISSIONS TABLE ("Sell Your Car" public form)
-- ============================================
CREATE TABLE IF NOT EXISTS sell_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Seller contact
  seller_name VARCHAR(150) NOT NULL,
  seller_email VARCHAR(150) NOT NULL,
  seller_phone VARCHAR(50) NOT NULL,

  -- Car specs
  make VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1950 AND year <= 2100),
  mileage INTEGER NOT NULL DEFAULT 0 CHECK (mileage >= 0),
  fuel_type VARCHAR(30),
  transmission VARCHAR(30),
  body_type VARCHAR(30),
  condition VARCHAR(20),
  color VARCHAR(50),
  vin VARCHAR(50),
  asking_price NUMERIC(12, 2),
  notes TEXT,

  status VARCHAR(20) NOT NULL DEFAULT 'new', -- new, reviewed, contacted, rejected
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sell_submissions_status ON sell_submissions(status);

-- ============================================
-- SELL SUBMISSION IMAGES (up to 6 per submission)
-- ============================================
CREATE TABLE IF NOT EXISTS sell_submission_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES sell_submissions(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  cloudinary_public_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sell_submission_images_submission_id ON sell_submission_images(submission_id);

-- ============================================
-- updated_at auto-update trigger for cars
-- ============================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_cars_updated_at ON cars;
CREATE TRIGGER trg_cars_updated_at
BEFORE UPDATE ON cars
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================
-- ROW LEVEL SECURITY
-- Public can READ cars/images. Only authenticated (admin) can write.
-- Inquiries: public can INSERT, only authenticated can read/update.
-- ============================================
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE car_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE sell_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sell_submission_images ENABLE ROW LEVEL SECURITY;

-- Cars: public read
DROP POLICY IF EXISTS "Public can view cars" ON cars;
CREATE POLICY "Public can view cars" ON cars
  FOR SELECT USING (true);

-- Cars: authenticated write (admin)
DROP POLICY IF EXISTS "Authenticated can manage cars" ON cars;
CREATE POLICY "Authenticated can manage cars" ON cars
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Car images: public read
DROP POLICY IF EXISTS "Public can view car images" ON car_images;
CREATE POLICY "Public can view car images" ON car_images
  FOR SELECT USING (true);

-- Car images: authenticated write
DROP POLICY IF EXISTS "Authenticated can manage car images" ON car_images;
CREATE POLICY "Authenticated can manage car images" ON car_images
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Inquiries: anyone can submit
DROP POLICY IF EXISTS "Public can submit inquiries" ON inquiries;
CREATE POLICY "Public can submit inquiries" ON inquiries
  FOR INSERT WITH CHECK (true);

-- Inquiries: only authenticated (admin) can read/update
DROP POLICY IF EXISTS "Authenticated can view inquiries" ON inquiries;
CREATE POLICY "Authenticated can view inquiries" ON inquiries
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated can update inquiries" ON inquiries;
CREATE POLICY "Authenticated can update inquiries" ON inquiries
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Sell submissions: anyone can submit
DROP POLICY IF EXISTS "Public can submit sell requests" ON sell_submissions;
CREATE POLICY "Public can submit sell requests" ON sell_submissions
  FOR INSERT WITH CHECK (true);

-- Sell submissions: only authenticated (admin) can read/update
DROP POLICY IF EXISTS "Authenticated can view sell submissions" ON sell_submissions;
CREATE POLICY "Authenticated can view sell submissions" ON sell_submissions
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated can update sell submissions" ON sell_submissions;
CREATE POLICY "Authenticated can update sell submissions" ON sell_submissions
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Sell submission images: anyone can insert (attached during public submission)
DROP POLICY IF EXISTS "Public can submit sell images" ON sell_submission_images;
CREATE POLICY "Public can submit sell images" ON sell_submission_images
  FOR INSERT WITH CHECK (true);

-- Sell submission images: only authenticated (admin) can read
DROP POLICY IF EXISTS "Authenticated can view sell images" ON sell_submission_images;
CREATE POLICY "Authenticated can view sell images" ON sell_submission_images
  FOR SELECT USING (auth.role() = 'authenticated');

-- NOTE: Our Express backend uses the service_role key (via pg connection string)
-- for admin routes, which bypasses RLS entirely — RLS here is a safety net
-- in case Supabase client keys are ever used directly from the frontend.
