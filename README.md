# Bright Cars — Full Stack Dealership Demo

Stack: **React (Vite) + Express/Node + PostgreSQL (Supabase) + Cloudinary + Supabase Auth**
Deploy targets: **Vercel (frontend) + Render (backend) + Supabase (DB/Auth)**

Location on file: Gabon St, Addis Ababa (from the Google Maps link provided).

---

## 0. What's built

- **Home** — hero, trust badges, featured cars, sell-your-car CTA
- **Inventory** — full car grid with search + filters (make, body type, fuel, price, condition, sort)
- **Car Detail** — gallery, specs, WhatsApp/call buttons, inquiry form
- **About** — mission, stats, why-choose-us
- **Contact** — form + map link + WhatsApp/phone/email
- **Sell Your Car** — floating button (bottom-right, on every page) opening a modal form:
  seller name/email/phone, full car specs, up to 6 photo uploads → saved to its own DB table for admin review
- **Admin Dashboard** (`/admin`, protected by Supabase Auth login at `/admin/login`)
  - Cars tab: add/edit/delete listings, upload cover + gallery images to Cloudinary
  - Inquiries tab: view/manage contact form + car-detail inquiries
  - Sell Requests tab: view/manage public sell submissions with photos

---

## 1. Supabase setup (database + auth)

1. Create a project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** → paste the entire contents of `backend/src/db/schema.sql` → Run.
   This creates all tables (`cars`, `car_images`, `inquiries`, `sell_submissions`, `sell_submission_images`), indexes, and Row Level Security policies.
3. Go to **Authentication → Users** → add a user manually (this is your admin login).
   Use a real email you control and a strong password.
4. Go to **Project Settings → API** and copy:
   - `Project URL` → used as `SUPABASE_URL` / `VITE_SUPABASE_URL`
   - `anon public` key → used as `SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY`
   - `service_role` key (⚠️ keep secret, backend only) → used as `SUPABASE_SERVICE_ROLE_KEY`
5. Go to **Project Settings → Database** → copy the **Connection string** (URI, "Session pooler" or direct) → used as `DATABASE_URL`. Replace `[YOUR-PASSWORD]` with your actual DB password.

---

## 2. Cloudinary setup (image hosting)

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. From the Dashboard, copy: **Cloud name**, **API Key**, **API Secret**.

---

## 3. Backend — deploy to Render

1. Push the `backend/` folder to a GitHub repo (or the whole `bright-cars/` monorepo).
2. In [Render](https://render.com), create a **New Web Service**, connect the repo, set root directory to `backend` (if monorepo).
3. Build command: `npm install` · Start command: `npm start`
4. Add environment variables (Render dashboard → Environment):
   ```
   DATABASE_URL=...
   SUPABASE_URL=...
   SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   CORS_ORIGIN=https://your-frontend.vercel.app
   NODE_ENV=production
   ```
5. Deploy. Once live, note your backend URL, e.g. `https://bright-cars-backend.onrender.com`.
6. Seed demo data by running once (Render Shell tab, or locally with the same `DATABASE_URL`):
   ```bash
   npm run seed
   ```
   This loads 10 demo cars with placeholder images so the site isn't empty on launch.

> Free Render services sleep after inactivity — first request after idle may take ~30s to wake up. Fine for a demo; mention this if the client tests it cold.

---

## 4. Frontend — deploy to Vercel

1. Push `frontend/` (or monorepo) to GitHub.
2. In [Vercel](https://vercel.com), import the repo, set root directory to `frontend` (if monorepo).
3. Framework preset: **Vite**. Build command: `npm run build`. Output dir: `dist`.
4. Add environment variables (Vercel dashboard → Settings → Environment Variables):
   ```
   VITE_API_URL=https://bright-cars-backend.onrender.com/api
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   VITE_WHATSAPP_NUMBER=251911234567
   VITE_PHONE_NUMBER=+251911234567
   VITE_DEALERSHIP_ADDRESS=Gabon St, Addis Ababa, Ethiopia
   ```
5. Deploy. Once live, go back to Render and update `CORS_ORIGIN` on the backend to match your real Vercel URL, then redeploy the backend.

---

## 5. Local development (optional, before deploying)

```bash
# Backend
cd backend
cp .env.example .env   # fill in real values
npm install
npm run migrate        # creates tables
npm run seed            # loads demo cars
npm run dev              # http://localhost:5000

# Frontend (separate terminal)
cd frontend
cp .env.example .env    # fill in real values, VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
```

---

## 6. Swapping in real content later

- **Logo**: currently a simple gold circular icon in `Navbar.jsx` / `Footer.jsx` — replace with an `<img>` tag once you have the real logo file.
- **Car photos**: seeded cars use Unsplash placeholder images. Use the Admin → Cars panel to edit each listing and upload real photos (cover + gallery), or re-run a custom seed script with real Cloudinary URLs.
- **Contact info**: phone/WhatsApp/address are all environment variables (`VITE_PHONE_NUMBER`, `VITE_WHATSAPP_NUMBER`, `VITE_DEALERSHIP_ADDRESS`) — update them in Vercel and redeploy, no code changes needed.

---

## 7. Admin access

- URL: `https://your-frontend.vercel.app/admin/login`
- Log in with the email/password you created in Supabase → Authentication → Users.
- No public sign-up — admin users are added manually in Supabase, which is intentional for security.

---

## File structure

```
bright-cars/
├── backend/
│   ├── src/
│   │   ├── config/       (cloudinary.js, supabase.js)
│   │   ├── db/           (pool.js, schema.sql, migrate.js, seed.js)
│   │   ├── middleware/   (requireAuth.js)
│   │   ├── routes/       (cars.js, upload.js, inquiries.js, sell.js)
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── render.yaml
└── frontend/
    ├── src/
    │   ├── components/   (Navbar, Footer, CarCard, SellYourCarWidget, ProtectedRoute, admin/*)
    │   ├── context/      (AuthContext.jsx)
    │   ├── lib/          (api.js, supabaseClient.js)
    │   ├── pages/        (Home, Inventory, CarDetail, About, Contact, AdminLogin, AdminDashboard)
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── package.json
    ├── tailwind.config.js
    └── vercel.json
```
