# آيات سهلة (Ayat Sahla)

Short Bible verses (Van Dyck) that are easy to memorize, each with one audio recording.
Made for Sunday school servants and anyone who wants to memorize Scripture.

- **Site:** every verse in one list, search that ignores tashkeel and hamza forms
  (`ابن` finds `اِبْنَ` / `إبن`, `يو ٣: ١٦` finds John 3:16), browsing by book and chapter,
  a page per verse with audio, copy, share and WhatsApp, a "suggest a verse" form, and
  a verse of the day.
- **Dashboard (`/admin`, one password):** add, edit and delete verses; record audio in the
  browser or upload a file (one recording per verse, replaceable); review suggestions and turn
  them into verses; paste many verses at once.
- **Our apps:** cards for روعي and ترانيمنا. Visitors on iPhone see App Store links only, on
  Android Google Play only, on desktop both. Links carry `utm_source=ayat-sahla`
  (Play referrer) and `ct=ayat-sahla` (App Store).

Verses and recordings live in the database and the data volume on the server, not in this repo.

## Stack

One full-stack app: [vinext](https://github.com/cloudflare/vinext) (Next.js App Router on Vite)
· Bun · SQLite via libSQL + Drizzle · Tailwind CSS v4. Same setup as `cross-promote-apps`.

## Develop

```bash
bun install
cp .env.example .env        # set ADMIN_KEY
bun run db:migrate           # creates ./data/app.db
bun dev                      # http://localhost:5173 (or the port Vite prints)
bun test
bun run typecheck
```

Bulk-load verses from a JSON file (`[{ "reference": "يوحنا 3: 16", "text": "…" }]`):

```bash
bun run import path/to/verses.json
```

Change the schema in `src/db/schema.ts`, then `bun run db:generate` and commit the new file in `drizzle/`.

## Deploy on Dokploy

1. **Create Service → Application**, connect this repo, **Build Type: Dockerfile** (context `.`).
2. **Environment:**
   ```env
   ADMIN_KEY=<dashboard password>
   APP_SECRET=<openssl rand -hex 32>
   SITE_URL=https://your-domain
   # optional, so App Store installs are attributed: provider token from App Store Connect
   APPLE_PROVIDER_TOKEN=
   ```
3. **Advanced → Volumes:** mount a volume on `/app/data`. It holds `app.db` and `audio/`.
   Without it every redeploy wipes the verses and recordings.
4. **Domains:** add the domain, container port `3000`, HTTPS on.
5. **Deploy.** On start the container applies pending migrations, then serves on port 3000.

Backup = copy the volume (`/app/data`), or schedule volume backups in Dokploy.

## Layout

```
app/                    pages and routes
  page.tsx              home: search + all verses + verse of the day
  books/                browse by book, then chapter
  verse/[id]/           one verse
  suggest/              public suggestion form (honeypot, timing check, rate limits)
  audio/[file]/         serves recordings (Range requests for Safari)
  admin/                dashboard (guarded by proxy.ts)
  api/admin/verses/[id]/audio/   upload / delete a recording (raw body, 15 MB max)
src/
  db/                   Drizzle schema and client
  lib/bible-books.ts    the 66 books: Arabic names, abbreviations, chapter counts
  lib/arabic.ts         search normalization
  lib/reference.ts      format and parse references ("1كو 13: 4-7")
  lib/apps.ts           our apps and their store links
  actions/admin.ts      dashboard server actions
drizzle/                SQL migrations
tests/                  bun test
```
