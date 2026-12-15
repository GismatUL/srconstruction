# SR Development — website (Next.js)

Public website for SR Development, built from the Figma design (file `bqPyhdko5Y3aKIniSSDb8o`).

**Stack:** Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Photo Sphere Viewer 5 (360° tour)

## Getting started

```bash
cd frontend
npm install
cp .env.example .env.local      # add FIGMA_TOKEN
npm run assets                  # download images + 360° panoramas into /public
npm run dev                     # http://localhost:3000
```

`npm run assets` downloads what isn't in the repo yet:

- **Photos, floor/unit plans and tour thumbnails** from the Figma file → `public/images/` (needs a read-only Figma personal access token in `FIGMA_TOKEN`).
- **Equirectangular 360° panoramas** from [Poly Haven](https://polyhaven.com) (CC0) → `public/panoramas/`.

Images are committed to the repo; panoramas are git-ignored and downloaded at build time.

## Deploy (GitHub Pages)

`.github/workflows/frontend-pages.yml` builds a static export (`GITHUB_PAGES=true` → `output: "export"`, base path `/srconstruction`) and deploys it on every push to `main` that touches `frontend/`. Pull requests only build. Run it by hand from **Actions → Frontend · build & deploy → Run workflow**.

Live: https://gismatul.github.io/srconstruction/

The static site has no server, so `/api/inquiry` isn't deployed there; the forms show a "call *1144" message unless `NEXT_PUBLIC_INQUIRY_URL` points at a real endpoint (e.g. the Laravel API). On a Node host (`npm run build && npm start`, Vercel, etc.) the API route works as before.

## Routes

| Route | Figma frame |
| --- | --- |
| `/` | 01 — Home |
| `/projects` | 02 — Projects (status filter) |
| `/projects/[slug]` | 03 — Oscar, 14 — Central Towers, 15 — Ahmadli Park, 16 — Teras Park |
| `/projects/[slug]/explorer` | 04 — Building explorer: clickable floor outlines on the facade, block tabs + floor rail (all 4 projects) |
| `/projects/[slug]/explorer/[block]/[floor]` | 05 — Floor plan: hoverable apartment outlines + unit list, floor up/down, block switch |
| `/projects/[slug]/explorer/apartments/[unit]` | 06 — Apartment (e.g. `B29`): plan, area, rooms, availability, prev/next |
| `/projects/oscar/tour` | 17 — Virtual tour (`?room=zal` or `?vp=zal-2`) |
| `/projects/oscar/window-view` | 18 — Window view (`?floor=6`) |
| `/about` | 07 — About |
| `/journal`, `/journal/[slug]` | 08 — Journal, 09 — Article |
| `/contact` | 10 — Contact |
| `/consultation` | 11 — Consultation (`?project=Oscar&apartment=A38` pre-fills the form) |
| `/gallery` | 13 — Gallery (`?project=oscar` pre-filters, lightbox) |
| Menu overlay | 12 — Navigation |

## Where things live

```
src/
  app/(site)/        pages with the site header + footer
  app/(immersive)/   full-screen explorer, tour and window view
  app/api/inquiry/   form endpoint (validates; forwards to INQUIRY_ENDPOINT if set)
  components/        layout, ui, sections, explorer, tour
  lib/data/          all content (projects, Oscar floors/apartments, journal, gallery, tour)
```

### Apartment data

`src/lib/data/live/*.json` holds every project's blocks, floors and apartments (facade floor outlines,
floor-plan apartment outlines, area, rooms, sold/available), synced from the current
srdevelopment.az *Mənzil seçimi* pages: Central Towers (3 blocks, 201 units), Oscar (64),
Ahmadli Park (3 blocks, 160) and Teras Park (8 blocks, 414). `src/lib/data/explorer.ts` turns it into
typed data. Facade, floor-plan and apartment-plan images are loaded from the SR media server
(`NEXT_PUBLIC_MEDIA_URL`, default `https://srdevelopment.az`). Most Teras Park units have no
published unit drawing; their page highlights the unit on the floor plan instead.

Content is typed local data for now. To move to the Laravel API, replace the functions in `src/lib/data/*` (e.g. `getProject`, `apartmentsOnFloor`) with `fetch` calls — the pages only use those functions.

## 360° tour

- Viewer: `components/tour/VirtualTour.tsx` (Photo Sphere Viewer + markers + gyroscope plugins).
- Data: `lib/data/tour.ts` — rooms → viewpoints → `links` (arrow hotspots, yaw/pitch in radians) and `info` hotspots; `map` is the dot position on the minimap.
- Features: drag/scroll/keyboard (← → rotate, PgUp/PgDn change room), click arrows to move with a short "step forward" zoom + crossfade, room switcher, minimap with view cone, Day/Night (warm grading of the same view), Furnished/Empty (only when `emptyPanorama` exists), phone motion control, fullscreen, share, first-time hint. Respects `prefers-reduced-motion`.
- **The panoramas are illustrative (Poly Haven, CC0), not captures of A38.** Swap `panorama` per viewpoint for real renders/photos; each room currently reuses one panorama for both viewpoints.

## Motion

Scroll reveals, image mask reveals, hero Ken Burns + line-by-line text, count-up figures, card hover zoom, nav underline, reading progress bar, lightbox grow-from-thumbnail. All in `globals.css` / `components/ui/Reveal.tsx`, disabled with reduced motion.

## Not done yet

- AZ / RU translations (the menu shows the switch; only EN is wired).
- Live availability and prices (all units are "Sold", as in Figma).
- Article text for three journal posts is placeholder (`TODO` in `lib/data/journal.ts`).
- Social profile URLs need confirming (`lib/data/site.ts`).
