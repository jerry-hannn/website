# jerryhan.co

Personal website, career profile, project case studies, and quiet interactive lab for **Jerry Han** — built with a warm **Japandi** aesthetic on **Astro + Tailwind CSS v4 + Cloudflare Workers with Static Assets** ($0/month forever).

## Architecture ($0 Forever)

- **Static-first edge delivery**: All pages (`/`, `/career`, `/projects`, `/projects/*`, `/lab`, `/404`), self-hosted fonts (`@fontsource-variable/*`), sitemap, RSS, and build-time `1200×630` Open Graph cards (`public/og/*.png`) are served as unmetered free static assets on Cloudflare Workers.
- **Single isolated edge route**: Only `GET /api/dk-status` invokes the Worker runtime — probing `https://dk.jerryhan.co/healthz` with edge caching (`Cache-Control: public, max-age=45, s-maxage=90`) and zero exposure of `dk-predictions-model` passcodes or CORS headers.
- **Oracle Free Tier separation**: Your Oracle Cloud VM behind Cloudflare Tunnel stays untouched and dedicated to `dk.jerryhan.co`.

## Local Development

```bash
pnpm install
pnpm og        # Generate build-time 1200x630 Japandi OG cards into public/og/
pnpm dev       # Start local Astro + Cloudflare Workers dev server
pnpm build     # Regenerate OG cards + production build
```

## Updating Content

- **Identity, email, links & timezone**: `src/data/site.ts`
- **Career timeline, education, skills & optional PDF**: `src/data/career.ts`
  - Drop your resume at `public/resume.pdf` and set `resumePdfPath: '/resume.pdf'` to show a direct PDF download button beside **Print / Save as PDF**.
- **Now & Uses (`/lab`)**: `src/data/now.ts`
- **Projects (`/projects/[slug]`)**: `src/content/projects/*.mdx`
  - Set `screenshot: '/images/projects/...'` in any project's frontmatter to replace its bespoke SVG preview with a real screenshot.
- **Publishing Writing (`/writing` & `/rss.xml`)**:
  - Add or edit an `.mdx` file in `src/content/writing/` and set `draft: false`. The **Writing** nav link, `/writing` archive, `/rss.xml` feed, and per-post OG preview card activate automatically on the next build.

## Deploying to `jerryhan.co` on Cloudflare (Free Tier)

1. **Connect GitHub via Cloudflare Workers Builds**
   - In the Cloudflare dashboard, go to **Compute (Workers) → Workers & Pages → Create → Import a repository**.
   - Select **`jerry-hannn/website`** (`main` branch).
   - Build command: `pnpm build`
   - Deploy command: `npx cf deploy --prebuilt` (uses `cloudflare.config.ts`).
   - Production pushes auto-deploy; pull requests receive free Preview URLs.

2. **Bind `jerryhan.co` Custom Domain**
   - Open the **`jerryhan-co`** Worker → **Settings → Domains & Routes → Add → Custom Domain**.
   - Enter `jerryhan.co` (Cloudflare automatically creates the proxied DNS record on your existing Cloudflare zone without touching `dk.jerryhan.co`).

3. **Redirect `www.jerryhan.co` → `https://jerryhan.co`**
   - In Cloudflare DNS for `jerryhan.co`, add a proxied `AAAA` record for `www` pointing to `100::` (Cloudflare's dummy origin for redirect rules).
   - Go to **Rules → Redirect Rules → Create rule**:
     - When **Hostname equals** `www.jerryhan.co`
     - **Dynamic** redirect to `concat("https://jerryhan.co", http.request.uri.path)` with status **301** and **Preserve query string** checked.

4. **Enable Free `hi@jerryhan.co` Email Alias**
   - In Cloudflare for `jerryhan.co`, go to **Email → Email Routing → Enable Email Routing** (adds Cloudflare's MX & SPF records automatically).
   - Create a custom address: `hi@jerryhan.co` → **Send to** `han.gerald.2@gmail.com` and verify your destination inbox.

5. **Enable Cookie-Free Cloudflare Web Analytics (Optional, $0)**
   - In Cloudflare Dashboard → **Analytics & Logs → Web Analytics → Add a site** → enable automatic injection for `jerryhan.co` (or set `PUBLIC_CF_BEACON_TOKEN` in Worker build env vars).
