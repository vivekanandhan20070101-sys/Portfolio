# Vivekanandhan S. — Professional Portfolio (Full-Stack)

A premium dark-tech personal portfolio for **Vivekanandhan S.** (Aspiring Software Developer · IT student at Nandha College of Technology, Erode) — React + Vite + Tailwind frontend, Node/Express + MongoDB backend, a React Bits animated particle hero, a **fully database-driven certificate catalog**, and a secure admin dashboard.

- **Background:** `#071317` · **Teal accent:** `#02A0A0` · **Gold highlight:** `#FFBD65` · **Card:** `#102126`
- **Hero:** official React Bits `Particles` (WebGL2) — transparent canvas behind content, hover parallax, click bursts, `prefers-reduced-motion` respected, fewer particles on mobile, graceful fallback when WebGL2 is unavailable.
- **No invented data:** graduation year, CGPA, certificate names, project repo/demo links, stats and skill percentages are **not fabricated**. Missing items are editable placeholders; the certificate gallery is completely empty until *you* add real certificates in the admin dashboard.

---

## 1. Quick start (Windows · VS Code · PowerShell)

> PowerShell note: if `npm` fails with *"running scripts is disabled"*, either run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `npm.cmd` instead of `npm` (commands below use `npm`; swap in `npm.cmd` if needed).

```powershell
# 1) Open the project in VS Code
code "D:\portfolio final"

# 2) Install everything (root runner + client + server)
cd "D:\portfolio final"
npm install
npm --prefix client install
npm --prefix server install

# 3) Configure the server
cd server
Copy-Item .env.example .env
#    edit .env: set a strong JWT_SECRET (and MONGODB_URI for Atlas -- optional in dev, see §3)

# 4) Create your admin account (one-time, reads ADMIN_* from server/.env)
npm run seed:admin

# 5) Run everything (from the project root, in a new terminal)
cd ..
npm run dev
```

Then open **http://localhost:5173** — frontend on 5173, API on 5000 (Vite proxies `/api` and `/uploads`).

Run pieces separately if you prefer, in two terminals:

```powershell
npm --prefix server run dev   # http://localhost:5000
npm --prefix client run dev   # http://localhost:5173
```

---

## 2. Project structure

```
portfolio final/
├── package.json                  # root runner: npm run dev (client+server), build, seed:admin, test
├── client/                       # Vite + React frontend
│   ├── public/                   # favicon.svg, robots.txt, sitemap.xml
│   ├── index.html                # SEO / Open Graph / JSON-LD Person schema
│   └── src/
│       ├── components/
│       │   ├── Particles.jsx/.css        # official React Bits component (verbatim source)
│       │   ├── Hero.jsx About.jsx Skills.jsx Projects.jsx ProjectCard.jsx
│       │   ├── Education.jsx ResumeSection.jsx Contact.jsx Chatbot.jsx
│       │   ├── Navbar.jsx Footer.jsx Reveal.jsx SectionHeading.jsx
│       │   ├── certificates/     # CertificateGallery, CertificateCard, CertificateSearch,
│       │   │                     # CertificateFilters, CertificatePreview
│       │   └── admin/            # CertificateAdminDashboard, AddCertificateForm,
│       │                         # EditCertificateForm, CertificateForm, ConfirmDialog
│       ├── pages/                # Home, ProjectDetails, CertificatesPage, CertificateDetails,
│       │                         # AdminLogin, AdminDashboard
│       ├── context/              # PortfolioContext (profile/skills/projects/resume), AuthContext
│       ├── services/api.js       # fetch wrapper + upload-with-progress helper
│       └── styles/index.css      # Tailwind v4 theme tokens (brand palette) + glass/glow utilities
└── server/                       # Express API
    ├── server.js                 # entrypoint (listen)
    ├── app.js                    # express app (helmet, cors, rate-limit, static uploads)
    ├── config/db.js              # Mongo connection (+ in-memory dev fallback)
    ├── models/index.js           # Admin, Project, Certificate, Skill, ContactMessage, Profile, Resume
    ├── controllers/              # publicController.js, adminController.js
    ├── routes/api.js             # public + admin route map
    ├── middleware/               # auth.js (JWT httpOnly cookie), upload.js (multer + type/size rules)
    ├── services/seedDefaults.js  # idempotent demo seed (profile, skills, 3 known projects)
    ├── scripts/                  # seedAdmin.js (first admin), seed.js (demo data)
    ├── tests/smoke.mjs           # end-to-end API smoke test
    └── uploads/                  # certificates/ resume/ projects/  (files; DB stores references only)
```

## 3. Database setup (MongoDB)

**Option A — zero setup (development):** leave `MONGODB_URI` empty in `server/.env`. The server automatically starts a local MongoDB binary (`mongodb-memory-server`, downloads on first run) with **persistent data in `server/data/db`** (git-ignored), so accounts/content survive restarts. Note: only one mongod can use that path — stop the dev server before running `npm run seed:admin`. You’ll see a console note explaining the fallback.

**Option B — MongoDB Atlas (recommended for real use):**

1. Create a free cluster at <https://cloud.mongodb.com> → *Database → Connect → Drivers* → copy the connection string.
2. In Atlas → *Network Access* → allow your IP (or `0.0.0.0/0` while developing).
3. Put it in `server/.env`: `MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/portfolio`

No migrations needed — Mongoose creates collections automatically, and demo data (your profile, skill groups, and the three known projects) is seeded idempotently on first boot. Certificates are **never** seeded — add your real ones in the dashboard.

## 4. Admin account setup (secure, one-time)

1. In `server/.env` set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` (10+ chars).
2. Run: `npm run seed:admin`
3. Sign in at **http://localhost:5173/admin/login**. Then remove `ADMIN_PASSWORD` from `.env`.

Security: passwords are bcrypt-hashed (cost 12); sessions are JWTs in **httpOnly cookies**; admin exists only in the database (never in frontend code, no default password — the seed script refuses to run while the placeholder password is unchanged, or if an admin already exists); login is rate-limited; Helmet headers + CORS allow-list + global/auth/contact rate limits are on; uploads are size-capped and **magic-byte verified** (fake PDFs/images are rejected).

## 5. Using the admin dashboard

`http://localhost:5173/admin` (redirects to login when signed out)

- **Overview** — counts of projects, certificates (published/total), skills, messages.
- **Projects** — add/edit/delete, publish toggle, cover-image upload, GitHub/live URLs (leave empty until public — buttons simply hide).
- **Certificates** — add/edit/delete with PDF/image upload + upload progress bar, optional thumbnail, credential ID, verification URL/status, publish/unpublish, **preview-before-publish**, delete confirmation dialog. Published certificates appear in the public catalog immediately.
- **Skills** — add/edit/delete categories and skills (no percentages — only what’s real).
- **Profile** — name, title, education details, academic/graduation year & marks (optional), photo upload, links, strengths/interests.
- **Resume** — upload/replace the PDF (max 5 MB); drives the hero/nav/resume-section download buttons. Until uploaded, the site says so politely.
- **Messages** — contact-form inbox with read/unread state and reply-by-email links.

## 6. Certificates: how the catalog works

- Public: `GET /api/certificates?search=&category=&issuer=&year=&status=&sort=newest|oldest|alphabetical&page=&limit=`
  (search matches title, issuer, category, credential ID — and year when the query is a 4-digit year)
- Filter options are **derived from the database**: `/api/certificates/categories`, `/issuers`, `/years`
- Detail: `GET /api/certificates/:id` (published only) · preview supports PDF embed + zoomable images, fullscreen, download only when allowed.
- Admin: `GET/POST /api/admin/certificates`, `PUT/DELETE /api/admin/certificates/:id` (auth required).

## 7. API map

| Area | Endpoints |
|---|---|
| Public | `GET /api/health` `/api/profile` `/api/skills` `/api/projects` `/api/projects/:key` `/api/certificates` (+`/categories` `/issuers` `/years` `/:id`) `/api/resume` `/api/resume/download` · `POST /api/contact` |
| Admin (auth) | `POST /api/admin/login` `POST /api/admin/logout` `GET /api/admin/me` `GET /api/admin/stats` · CRUD `/api/admin/projects` `/api/admin/certificates` `/api/admin/skills` · `PUT /api/admin/profile` · `POST /api/admin/resume` · `GET/PATCH/DELETE /api/admin/messages` |

## 8. Testing

```powershell
npm test        # from the project root -- full API smoke test (in-memory Mongo)
```

The smoke test (`server/tests/smoke.mjs`) covers: health, profile/skills/projects seeding, project-detail disclaimer, empty catalog, admin protection (401s), login + session cookie, certificate upload → draft invisibility → publish → public search/filter/categories, spoofed-PDF rejection, resume upload/download, contact validation + honeypot + admin inbox, and delete cleanup. It prints PASS/FAIL per check and exits non-zero on failure.

Also verify manually: `npm run build` (production frontend build), then resize the browser to phone/tablet widths (no horizontal scroll; hamburger menu; certificate previews fit).

## 9. Production build & deployment

```powershell
npm run build   # builds client/dist
```

**Recommended split deploy (free tiers):**

- **Database:** MongoDB Atlas (set `MONGODB_URI` in production).
- **Backend:** Render / Railway / Fly.io — build `npm --prefix server install`, start `npm --prefix server start`. Set env: `NODE_ENV=production`, `PORT`, `JWT_SECRET`, `MONGODB_URI`, `CLIENT_ORIGIN=https://<your-frontend-domain>` (comma-separate multiple origins if needed).
- **Frontend:** Vercel / Netlify — build `npm --prefix client run build`, output `client/dist`. Set `VITE_API_URL=https://<your-backend-origin>` at build time (see `client/.env.example`). Add SPA rewrites (`/* → /index.html`) on the host so `/projects/:key` and `/certificates/:id` work on refresh.
- **SEO:** update the absolute URLs in `client/public/sitemap.xml` and `robots.txt` once you have a domain.

> Local file uploads are designed for a single server instance. For multi-instance production, swap `server/services` storage to Cloudinary/S3 — the DB already stores only file *references*, so this is a contained change.

## 10. Environment variables

See `server/.env.example` (PORT, CLIENT_ORIGIN, MONGODB_URI, JWT_SECRET, ADMIN_*, optional SMTP) and `client/.env.example` (VITE_API_URL). **Never commit `.env` files** — they’re git-ignored.

## 11. FAQ chatbot

The floating “Vivek Assistant” answers **only** from live portfolio data (profile, skills, projects, certificate count). Questions outside that data get an honest “I don’t have that information” plus the real email address — no invented answers, no external AI API key.

## 12. Tech stack

React 19 · Vite 7 · Tailwind CSS v4 · React Router 7 · Framer Motion · Lucide React · Node/Express 5 · Mongoose 8 / MongoDB · bcryptjs · JWT (httpOnly cookie) · Multer · Helmet · express-rate-limit · React Bits Particles (WebGL2)

---

*Built from scratch for Vivekanandhan S. — demo seed data (profile/skills/projects) is real information from the brief, editable anytime in the admin dashboard; everything else starts empty rather than invented.*
