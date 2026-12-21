# hiréa WORLD — Wearable Architecture

Full-stack luxury fashion website inspired by the editorial layout in `WhatsApp Image 2026-11-25 at 9.49.20 AM.jpeg` and copy from `content Website.docx`.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19
- **Animations & Smooth Scroll:** GSAP (`gsap` + `ScrollTrigger`), Locomotive Scroll (`locomotive-scroll`), and custom GSAP magnetic cursor (`frontend/src/lib/cursor.js`)
- **Backend:** Node.js + Express REST API (`backend/src/server.js`, port `5050`)

## Running Locally

Start both the Node.js API server (`http://localhost:5050`) and the Next.js web app (`http://localhost:3000`) together:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:backend
npm run dev:frontend
```

## Pages
- `/` — Editorial Home matching the reference layout (Hero Banner, Wearable Architecture split section, Atelier Boutique showcase, The HIRÉA Way 3-column grid, and Closing Handloom Split Banner)
- `/collection` — Interactive Handloom Collection with category filter, search, quick-view modal, wishlist & atelier bag
- `/about` — Brand philosophy, craft, vision, and Founder's Note by Sheetal Bheda
- `/contact` — Contact Us & Private Atelier Appointment page connected to `POST /api/contact`

## Vercel Deployment
1. Push this repository to GitHub (`https://github.com/hireaworld-web/hirea-world-website.git`).
2. Import the repository in Vercel and set **Root Directory** to `frontend`.
3. Vercel automatically detects Next.js 15 and serves both the pages and `/api/*` serverless routes (`/api/health`, `/api/brand`, `/api/collections`, `/api/contact`, `/api/newsletter`).
4. Optional: If you host `backend/` separately (e.g., on Render/Railway), set `API_BASE_URL` in Vercel Environment Variables to proxy `/api/*` to that server.

## API Endpoints (`http://localhost:5050/api`)

- `GET /api/health` — API health check
- `GET /api/brand` — Brand editorial copy and media paths
- `GET /api/collections` — Collection items (supports `?category=`, `?search=`, `?featured=true`)
- `GET /api/collections/:slug` — Single piece lookup
- `POST /api/contact` — Submit Contact Us / Atelier appointment form (validated & saved to `backend/src/data/inquiries.json`)
- `GET /api/contact` — Retrieve saved inquiries (requires header `x-editor-password`)

## Editor Password
Set `EDITOR_PASSWORD` in the hosting environment variables. There is no default: until it is set, Edit Mode and the saved inquiry lists stay locked.
- `POST /api/newsletter` — Subscribe to the Atelier Journal (`backend/src/data/newsletter.json`)

