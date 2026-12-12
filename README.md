# Glass Portfolio — Digital Marketer & Graphic Designer

Next.js 16 (App Router, server‑side rendering) + React 19 + Tailwind + Framer Motion, with a Supabase backend (PostgreSQL, Auth, Storage, Row Level Security) and a private admin dashboard that controls the whole site.

- **Public site** `/` — open to everyone, no login.
- **Admin dashboard** `/admin` — private (Supabase login + `admins` allow‑list).
- **Live preview** `/preview` — shows your *draft*; only works while signed in as admin.
- **Contact form API** `/api/contact` — server route that validates and stores messages.

Everything below uses **free plans only** (Supabase Free + Netlify Free). No paid services or paid APIs are used.

---

## 1. Create the Supabase project (free)

1. Sign up at <https://supabase.com> → **New project**. Choose a region near your visitors and save the database password somewhere safe.
2. **Run the database script.** Open *SQL Editor → New query*, paste the whole file `supabase/schema.sql`, press **Run**.
   It creates the tables, Row Level Security policies, the public `media` storage bucket (**50 MB per file**, the Free‑plan maximum) and starter categories / services / skills. It is safe to run more than once.
3. **Create your admin login.** *Authentication → Users → Add user → Create new user* (email + password, tick **Auto Confirm User**).
4. **Authorise that email as admin.** In the SQL Editor run (use the *same* email):
   ```sql
   insert into public.admins(email) values ('you@example.com');
   ```
5. **Turn off public sign‑ups** (recommended): *Authentication → Sign In / Providers → Email → disable “Allow new users to sign up”*. (Even if left on, strangers still cannot change anything — only emails in `public.admins` can.)
6. **Check the storage limit.** *Storage → Settings (or Project Settings → Storage)* → the **global file size limit** must be **50 MB** (Free plan maximum). The bucket is already set to 52 428 800 bytes.
7. **Copy your two keys.** *Project Settings → API*:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key (or the newer **publishable** key `sb_publishable_…`) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   ⚠️ Do **not** use the `service_role` / secret key anywhere. It is never needed and must never be put in this project, in Netlify, or on GitHub.

> **Already ran an older version of `schema.sql` (100 MB limit)?** Run this once in the SQL Editor:
> `update storage.buckets set file_size_limit = 52428800 where id = 'media';`

## 2. (Optional) Run it on your computer first

```bash
cp .env.example .env.local        # then paste your two values into .env.local
npm install
npm run dev                       # http://localhost:3000   (admin: /admin)
```
Requires Node.js 20.9 or newer. `.env.local` is listed in `.gitignore`, so it is never committed.

## 3. Put the project on GitHub

Netlify deploys from a Git repository.

### Easiest way: upload on the GitHub website (no commands)

1. Create a free account at github.com, then **+ → New repository**. Name it `portfolio`, choose **Private**, click **Create repository**.
2. Unzip `glass-portfolio.zip` and open the `portfolio` folder.
3. On the repository page click **uploading an existing file**.
4. Select everything **inside** the `portfolio` folder and drag it in. Do **not** drag the folder itself, or `package.json` ends up nested and Netlify cannot find it.
5. Check that `netlify.toml`, `package.json`, `package-lock.json`, `.gitignore` and `.env.example` are listed (Mac: Cmd+Shift+. shows hidden files). Never upload `.env.local` or `node_modules`.
6. Click **Commit changes**. If GitHub limits a batch, upload in two batches.

### Alternative: command line

```bash
git init
git add .
git status        # CHECK: .env.local, node_modules and .next must NOT appear in this list
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
git push -u origin main
```
A private repository works fine on Netlify Free.

## 4. Deploy to Netlify (free)

1. Sign up at <https://app.netlify.com> (the **Free** plan) → **Add new project → Import an existing project → GitHub** → pick your repository.
2. Build settings are read from `netlify.toml` — leave the defaults:
   - Build command: `npm run build`
   - Publish directory: `.next` (Netlify's Next.js adapter is installed automatically and enables server‑side rendering and the `/api/contact` route).
3. **Before the first deploy**, open **Environment variables → Add a variable** and add exactly these two (same values as in your `.env.local`):

   | Key | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | your Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon / publishable key |

   Leave **“Contains secret values” unticked** for both (they are public keys that are compiled into the website; ticking it would make Netlify's secret scanner stop the build — `netlify.toml` already tells the scanner to ignore these two names).
4. Click **Deploy**. When it finishes, open the `*.netlify.app` address.
5. **Tell Supabase your site address:** *Authentication → URL Configuration* → set **Site URL** to your Netlify address (and add it to *Redirect URLs*). Later, if you add a custom domain, update it here too.
6. Open `https://YOUR-SITE.netlify.app/admin`, sign in, and start customising.

Future updates: push to GitHub → Netlify rebuilds automatically. **Content and design changes made in the dashboard do not need a redeploy** — they are stored in Supabase and appear instantly (after *Publish* for design/text settings).

### First‑time checklist after deploying
- [ ] Public page loads without a yellow “Supabase is not configured” banner.
- [ ] `/admin` login works with the user you created.
- [ ] Upload a profile photo (Admin → Profile & images) → Save draft → Publish → it shows on the public page.
- [ ] Upload a PDF resume → *Make public* → click the floppy disk on the public page → preview, Download and View Full Resume work.
- [ ] Add a project (starts hidden) → upload images → *Publish* → it appears in the gallery.
- [ ] Send a test message through the contact form → it appears in Admin → Overview → inbox.

## Free‑plan limits to know about

| Service | Limit (Free plan) | What it means for you |
| --- | --- | --- |
| Supabase | **50 MB max per uploaded file**, 1 GB file storage, 500 MB database, 5 GB egress | Compress videos; use YouTube/Vimeo links for long ones. The dashboard blocks files over 50 MB with a clear message. |
| Supabase | **Free projects are paused after 1 week of inactivity** | If nobody (including you) uses the site for a week the database pauses and the site shows no content until you press *Restore* in the Supabase dashboard. Visiting your own site/admin at least weekly avoids it. |
| Netlify | **300 credits per month, hard limit** (web requests, bandwidth, function compute and **15 credits per production deploy**) | Every visit to the home page runs one server function (server‑side rendering). A normal portfolio fits comfortably, but watch *Team → Usage*. Avoid dozens of redeploys per month. Your images/videos are served by Supabase, not Netlify. |

(Plan details change; check <https://www.netlify.com/pricing/> and <https://supabase.com/pricing> before relying on them.)

## Security

- **Dependencies were updated to Next.js 16.5.1 + React 19** because Next.js 14 (last release 14.2.35) no longer receives fixes and `npm audit` lists dozens of advisories on it, some of which affect App Router servers (denial of service in Server Components). On this version `npm audit` reports **0 vulnerabilities**. If you ever need to go back: `npm install next@14.2.35 react@18 react-dom@18 @types/react@18 @types/react-dom@18` (not recommended).
- Run `npm audit` now and then, and update with `npm update`.
- No secret keys are stored in the code. Only the public anon/publishable key is used; all protection comes from **Row Level Security** (see `supabase/schema.sql`): visitors can read only published content and the *published* config, can submit contact messages, and can do nothing else. Only emails in `public.admins` can write, upload, read drafts or read messages.
- `/admin` and `/preview` are `noindex`. The admin page's code is public (like any web page) but shows nothing without a valid admin login.
- Security headers are set in `netlify.toml`.
- Never commit `.env.local`; `.gitignore` already excludes it, `node_modules`, `.next` and dashboard backup files.

## How the draft / publish system works

| Area | Behaviour |
| --- | --- |
| Design settings, all texts, headings, hero, about, floppy look, fonts, colours, glass, layout, animation, SEO, section order/visibility, site online switch | Stored as one JSON document. **Save draft** writes the draft; visitors keep seeing the last **Published** version until you press **Publish**. |
| Live preview | Shows your unsaved edits instantly in an iframe (desktop / tablet / mobile widths). Nothing is public. |
| Projects, categories, experience, skills, services, socials, resume versions | Saved **immediately** (projects and categories have their own *Published / Hidden* switch). Keep a project **Hidden** while preparing it. |
| Uploaded images, videos, PDFs | Stored permanently in Supabase Storage (`media` bucket, 50 MB per file). |

## Dashboard modules

1 Overview (status, counts, contact inbox) · 2 Hero · 2b Phone mockup (upload/replace/remove your own screenshot, zoom, position, fit, angle, tilt) · 3 About · 4 Profile & images (hero background + profile portrait: upload, replace, remove, position, zoom, fit, overlay; phone settings) · 5 Resume / floppy disk · 6 Projects · 7 Categories · 8 Experience · 9 Skills & software · 10 Services · 11 Contact info · 12 Social media · Headings & footer · 13 Typography · 14 Colour & theme · 15 Glassmorphism · 16 Layout & spacing (incl. per‑section backgrounds/gradients/padding) · 17 Animation · 18 SEO · 19 Visibility & section order · 20 Backup & restore.

Top bar: **Live preview · Discard · Reset · Save draft · Publish · View site · Sign out**.

### Resume & floppy disk
Upload several PDF versions (up to 25 MB each), preview them, replace the file, delete, and pick which one is **Public**. The public floppy disk opens a glass modal with an inline PDF preview, **Download Resume** and **View Full Resume**. Disk colour, size, rotation, position, label name/title/year, hint text, cover image, tilt and float are all editable.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Yellow banner “Supabase is not configured” | The two environment variables are missing or misspelled in Netlify. Fix them, then **Deploys → Trigger deploy → Clear cache and deploy site** (the values are compiled in at build time). |
| Netlify build stops with “Secrets scanning found secrets in build output” | You ticked *Contains secret values* on the Supabase variables. Untick it (or delete and re‑add the variables without it). |
| “Invalid login credentials” | Wrong email/password, or the user was created without *Auto Confirm User*. |
| Dashboard says “Not authorised” | Run the `insert into public.admins …` SQL with the exact email you log in with. |
| “new row violates row‑level security policy” | You're not signed in as an admin, or `schema.sql` was not run completely. Re‑run it. |
| Upload fails / “exceeded the maximum allowed size” | File is over 50 MB. Compress it. Also check Supabase → Storage → global file size limit. |
| Site shows no content after a quiet week | Supabase paused the free project — open the Supabase dashboard and **Restore** it. |
| Contact messages don't arrive | They are stored in the database (Admin → Overview inbox); the site does not send emails. |

## Project structure
```
app/                 pages (/, /admin, /preview, /api/contact)
components/public/   hero, about, floppy, gallery, sections, site view
components/admin/    admin shell, managers, UI kit
lib/                 types, defaults, theme, supabase clients, uploads, admin field schemas
supabase/schema.sql  database + RLS + storage (run once in the SQL Editor)
netlify.toml         Netlify build + security headers
```

## Scripts
`npm run dev` · `npm run build` · `npm start` · `npm run lint` (type‑check)
