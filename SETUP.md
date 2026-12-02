# SETUP — 3c-control-center

> Repo path: `SETUP.md`. Names only; never a secret value in this file. Kept to the 3C Cooking Lab Standard, section G.

## 1. What it is

`3c-control-center` is Chef's private dashboard for the 3C Thread To Success™ community (repo name `3c-control-center`). A React and TypeScript app, built with Vite, that talks to the Supabase project **3C Control Center**. Content, scheduling, characters, chat, Voice Studio, marketing pages and settings live here. Chef is the only user.

Component map (every tab, every file, what is Active and what is Parked): [docs/COMPONENT_MAP.md](docs/COMPONENT_MAP.md).

**Look and layout (1 Dec 2026).** The dashboard has one 3C dark theme (`src/theme.ts` and `src/theme.css`, always changed together) and fonts kept inside the repo ([docs/FONT_LICENCES.md](docs/FONT_LICENCES.md); nothing is requested from Google). Below 768 px wide the sidebar folds into a ☰ menu and every tab lays out in one column; desktop is unchanged. The phone rules sit in each component's own `<style>` block, inside `@media (max-width: 768px)`. The Overview tab is its own file, `src/overviewcomponent.tsx`.

**Open source and fonts.** The dashboard is open source: anyone who clones it brings their own fonts. The fonts are 3C's choices and live in one place (the theme files `src/theme.ts` and `src/theme.css`, and the font files in `public/static/fonts/`). Change them there and nowhere else.

## 2. Addresses

| What | Address |
|---|---|
| Live dashboard (and admin) | `https://3c-control-center.vercel.app` |
| Jan (called by the dashboard) | `https://jan-assistant.3c-innertherapy.workers.dev/` |
| Aurion posting Worker | `aurion-bot` on Cloudflare (repo `aurion-3cmascot`); not called by the dashboard, it reads the schedule from the database |

## 3. External services

| Service | What for |
|---|---|
| **Supabase**, project **3C Control Center** (`uqyqpwhkzlhqxcqajhkn`) | Database, sign-in (Auth) and 7 Storage buckets (including `media`). No edge functions: all were deleted on 23 Nov 2026 (the dashboard web chat is only a skeleton); they are rebuilt only if the UI work needs them. |
| **Vercel**, project `3c-control-center` | Hosts the dashboard. Builds with `vite build`. |
| **GitHub** (`Anica-blip/3c-control-center`) | The code. Sign-in provider for the dashboard (through Supabase). GitHub Actions workflows, see below. |
| **Cloudflare** | Worker `jan-assistant` (Jan; its own repo and register row B-5). A screenshot Worker built from `screenshot-worker.js` and `wrangler.toml` (R2 bucket `3c-control-center`). |
| **Telegram** | Not called from this repo. Posts are sent by the `aurion-bot` Worker. |

Removed on 22–23 Nov 2026 and no longer used: all 28 Supabase edge functions, the workflows `simple-deploy.yml` and `check-email-counts.yml` (deleted by Chef 23 Nov), Render (cron job and bot), the Vercel cron gateway (`cron-gateway-auth`), Railway, the old posting runners in this repo (`render-cron.ts`, `railway-server.ts`, and the `process-scheduled-posts` workflow), the unused `api/auth.ts` function, and the committed `.env`.

**GitHub Actions in `.github/workflows/`:**

| Workflow | What it does | Secrets it reads (names only) |
|---|---|---|
| `cloudflare-screenshot-worker.yml` | Deploys the screenshot Worker when `screenshot-worker.js` or `wrangler.toml` changes | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` |
| `screenshot processor.yml` | Takes external-page screenshots into R2 (started by hand or by the screenshot Worker) | `R2_ACCESS_KEY_ID`, `R2_ACCOUNT_ID`, `R2_BUCKET_NAME`, `R2_SECRET_ACCESS_KEY`, `SUPABASE_SERVICE_KEY`, `SUPABASE_URL` |

## 4. Supabase (project 3C Control Center)

Tables the dashboard touches: `content_posts`, `scheduled_posts`, `dashboard_posts`, `dashboard_platform_assignments`, `post_platforms`, `character_profiles`, `social_platforms`, `telegram_configurations`, `dashboard_templates`, `external_services`, `media_content`, `pending_content_library`, `daily_schedule_prompts`, `brand_colors`, `brand_font`, `brand_guidelines`, `brand_logos`, `public_chat_sessions`, `public_chat_messages`.

- Row Level Security is **on** for all of them, and since 22 Nov to 1 Dec 2026 all 42 public tables have Row Level Security and **none has an "everyone" rule**. The tables the dashboard uses are **owner-only** (`is_owner()`), as the Standard requires (section B); the exceptions are the visitor chat (insert only), the bot tables (service key only) and the cases listed below. (Correction of 1 Dec 2026: this line said "all 34", but `webchat_email_accounts` and `webchat_notification_counts` were still open until 1 Dec; both are owner-only now.) Chef signs in through the dashboard; any other signed-in account sees and changes nothing; visitors have no access.
- `public_chat_sessions` and `public_chat_messages`: visitors do not sign in; they can only **add** chat rows (with size limits). Only the owner reads them.
- `scheduled_posts` and `dashboard_posts`: owner-only; the `aurion-bot` Worker reaches them with its service key. `dashboard_posts` also has one extra owner-read rule.
- The code also refers to `avatars`, `diagnostic_logs`, `pending_schedule`, `social_platforms_content` and `telegram_channels`, which do not exist as tables in the project today. (`media` is a Storage bucket.)
- **Storage:** all 7 buckets are owner-only for writing and listing; files still open by their address.
- **Functions:** `is_owner()` (owner check at sign-in) and `increment_template_usage` (owner or service key only). 28 functions now have a fixed search path; 9 security-definer functions can no longer be run by visitors or signed-in accounts. There are no edge functions. The folder `supabase/function/ai-chat` stays in the repo as a record only.
- **Migrations:** the lock-down of 22–23 Nov 2026 is saved in `supabase/migrations/`, one named file per table, bucket and function change, each with a rollback file.
- Table lists of the bot (`faq`, `fact`, `keyword`, `greeted_users`, `about_3c`) live in the same project and are documented in the `aurion-3cmascot` repo. `faq` and `fact` carry an older read rule (user id equals the row's `user_id`); every row has no `user_id`, so it matches nothing and only the bot's service key can read them. `keyword` has the owner-only rule. This is as designed and is explained in the `aurion-3cmascot` SETUP.md (settled with Chef, 23 Nov 2026).
- Database clean-up of 21 Nov 2026 (old cron functions, pg_cron and pg_net, two unused tables) is recorded as migrations in the `aurion-3cmascot` repo (`supabase/migrations/`), because it was done for the bot's schedule.

## 5. Workers

- **`jan-assistant`** — documented in the Workers and Logins register (row B-5): every action owner-only, asks this Supabase project, deploy by Dashboard paste. The dashboard calls it from `src/aichatcomponent.tsx`.
- **Screenshot Worker** (`screenshot-worker.js`, Worker name `3c-control-center`, R2 binding `SCREENSHOTS`, bucket `3c-control-center`) — routes: `/health` (public check) and `POST /api/screenshot`. Deployed by the GitHub workflow above. Secrets by name: `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ACCOUNT_ID`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`. **Not brought to the Standard (section A)**; the register records it as never having worked. Chef decides whether to remove or rebuild it.
- **Website screenshots in Content Manager (2 Dec 2026): the Worker is not used for this.** When Chef adds a website link, the dashboard fetches a finished screenshot from the free service `image.thum.io` (the website address is sent to that service, nothing from Google) and saves it as an ordinary image file, so saving, the Schedule Manager and the runner treat it like any uploaded image; no website address stays attached. Limits: the free plan photographs only the first 1200 px of a public page (a square picture, sent as is); the service remembers a picture per address (add `?v=2` to the link to get a fresh one); YouTube links and PDFs get no screenshot. If the download is blocked, the file is an image pointing at the screenshot address; if the service does not answer with a picture, the link is kept as before. The old Worker address in `src/contentcomponent/screenshotapi.ts` has no `https://` and is never reached: it answers 404 and the code falls back to the free service. The decision to remove or rebuild the Worker (B4-15) stays with Chef and is no longer needed for screenshots.
- Observability (stored logs) is **off and stays off** for every Worker.

## 6. Login

- **Supabase project:** 3C Control Center. GitHub provider on (an OAuth app registered in GitHub for the dashboard; its callback is the project's Supabase auth address).
- **Session name (`storageKey`):** `sb-3c-control-center-owner-login`.
- **Redirect URL to add in Supabase:** `https://3c-control-center.vercel.app/**`.
- **Owner check:** after sign-in the page calls `is_owner()`; any account that is not the owner is signed out. If the check cannot be made (for example no network), nobody is signed out.
- **Sessions:** Supabase sessions that refresh themselves; "Time-box user sessions" and "Inactivity timeout" stay empty. Leaked-password protection is **on** (Chef, 23 Nov 2026; it is a Pro plan feature and switches off if the plan is cancelled). Confirm email: to confirm in Authentication settings.
- The old home-made GitHub token function (`api/auth.ts`) and its client secret were removed on 22 Nov 2026.

## 7. Deploy

1. Change the code in the repo and commit to `main`.
2. Vercel builds and publishes by itself (`vite build`, output `dist`).
3. Environment variables are set in Vercel → Project → Settings → Environment Variables. Names are listed in `.env.example`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `REACT_APP_AUTHORIZED_USER`, `REACT_APP_TIMEZONE`. Vercel also holds `VITE_SUPABASE_PROJECT_ID` and `SYSTEM_USER_ID`. **There is one public key name: `VITE_SUPABASE_ANON_KEY`** (the login, the schedule, the content manager, the settings tab and the webchat all read it). `VITE_SUPABASE_PUBLISHABLE_KEY` is no longer read by any code and is removed from Vercel (Chef, 1 Dec 2026). Never put the service role key in any `VITE_` variable. A new or changed variable only applies after a Redeploy. The real `.env` is never committed.
4. Live check: open the dashboard in a private window. It must show the sign-in screen and nothing else until the owner signs in.
5. Local work: copy `.env.example` to `.env`, fill in the values, `npm install`, `npm run dev`.

## 8. Tests

| Check | Result |
|---|---|
| Tables and buckets: visitor refused, other signed-in account refused, owner allowed, service key allowed (all rolled back) | Passed 22–23 Nov 2026 |
| Aurion schedule live test: post at 08:30 on 23 Nov 2026 went out; `scheduled_posts` stayed 0, `dashboard_posts` 14 to 15 | Passed, confirmed by Chef |
| Not signed in: dashboard shows sign-in only | To run after each deploy |
| Signed in with a non-owner account is signed out | To run when the login is next opened |
| Wrong origin blocked | Not applicable to the dashboard itself |
| Phone and desktop layout of every tab (390 px and 1280 px wide, in Chrome, with stand-in data) | Passed 1 Dec 2026; Chef checked each step on her own phone |
| Schedule Manager Pending list with stand-in tables (scheduled, sent and hidden posts skipped; if a lookup fails nothing is skipped) | Passed 1 Dec 2026; Chef confirmed it on the live dashboard |

## 9. Open points

- Screenshot Worker: remove or rebuild (section 5). **To check:** `main` holds `wrangler.toml` (the original, without `[observability] enabled = false`), and `wrangler.toml.ready` is **not** in the repo (an earlier line here said it was kept in the repo). Saving or changing `wrangler.toml` starts the deploy workflow, so nothing is changed until Chef decides (phase 3).
- 11 pending rows in `dashboard_posts` (a code problem, to correct in a later dashboard job).
- `package.json` may still mention old runners in places (to check when it is next opened). The old runner script `.github/scripts/github-actions-cron.ts` and the five old cron notes in `src/schedulecomponent/docs/` were removed by Chef on 1 Dec 2026.
- Confirm Confirm email in the Supabase Auth settings.
- `wrangler.toml.ready` (screenshot Worker with `[observability] enabled = false`) is held by Chef, not in the repo. See the first point.
- UI job (theme, phone layout, Overview): **done 1 Dec 2026** (see the change log). Telegram posting and its text formatting stay with the `aurion-bot` Worker; the schedule component keeps its behaviour. Still open: handling of broken images in analytics (`media_removed_at`).
- **Brand Kit typography (closed 2 Dec 2026, once Chef runs the SQL pair):** Admin, Brand Kit, Typography shows the HQ fonts only (Aurion's fonts stay in Canva). A font gets real sample text only if its file is kept in the repo; Akzidenz-Grotesk and Trebuchet MS show their title only. The Admin font tool no longer calls Google. Open points for Chef: confirm Open Sauce Sans matches Canva's Open Sauce, and that the open Bebas Neue matches Canva's Bebas Neue Cyrillic.
- **Admin, Manage Templates:** the "Create New Template" button was removed; the template-builder form behind it is still in `src/admincomponents.tsx`, unreachable. Kept; only Chef's word "Retire?" removes it.
- **Overview:** `NEXTUP_ON` (top of `overviewcomponent.tsx`) switches the "Next Up & Needs Attention" panel; the older activity feed is still behind `ACTIVITY_ON` (off). Chef is deciding what the panel should finally show.
- **Parked file:** `src/overviewcomponent_parked.tsx` (the old Overview) was deleted by Chef on 2 Dec 2026.
- `supabase/migrations` tidy-up: **done 1 Dec 2026.** The two "(1)" files are gone and `supabase/config.toml` was deleted by Chef (it only described local development; the live project does not read it). The 2025 migration files are kept as build history; any of them is removed only by Chef's word "Retire?". No SQL is waiting.
- Supabase Pro plan: Chef is undecided about cancelling (1 Dec 2026). If she cancels, export the data first; leaked-password protection is a Pro feature and switches off then.

## 10. Change log

| Date | Change | By |
|---|---|---|
| 1 Dec 2026 | Supabase tidy-up closed: "(1)" migration files and `supabase/config.toml` removed by Chef; Pro plan decision recorded as open; section 9 updated | Champ |
| 1 Dec 2026 | **Overview:** panel "Next Up & Needs Attention" (read only from `scheduled_posts`: next 3 queued posts; failed posts with the reason; posts past their time and not sent), refreshed every minute; switches `NEXTUP_ON` and `ACTIVITY_ON`; `overviewcomponent_parked.tsx` no longer needed | Champ |
| 1 Dec 2026 | **Schedule Manager, Pending list:** a post no longer shows there once its `content_id` is in `scheduled_posts` (hidden rows included) or `dashboard_posts`, or after Chef deletes it from the dashboard. Rows stay on their tables and Content Manager keeps them. No database change; scheduling and the `aurion-bot` hand-over are unchanged. Phone layout: pending posts each in their own container, week view one row per day (month view scrolls sideways) | Champ |
| 1 Dec 2026 | **Admin:** "Create New Template" button removed (form code kept, unreachable); Brand Kit colour cards fixed on phone. **Chat boxes (Jan and WebChat):** larger writing area, send as a ↑ symbol inside the box | Champ |
| 1 Dec 2026 | **Phone layout:** sidebar folds into a ☰ menu below 768 px; Content, Marketing, Admin, Jan, Voice Studio, Schedule, WebChat, Settings and Overview lay out in one column; desktop unchanged | Champ |
| 2 Dec 2026 | **Website screenshots:** in `src/contentcomponent/EnhancedContentCreationForm.tsx` Add URL now turns the screenshot into an ordinary image file; Live Preview draws it as a picture (a global dark-mode rule in `App.tsx` was hiding background pictures: left unchanged, noted here); `overviewcomponent_parked.tsx` deleted by Chef; the Worker is not needed for screenshots | Champ |
| 2 Dec 2026 | **Brand Kit fonts:** Typography shows the HQ fonts only; four open-licence files added to `public/static/fonts/` (Poppins, Alatsi, Bebas Neue, Open Sauce Sans); Google Fonts calls removed from `src/admincomponents.tsx`; licences in `docs/FONT_LICENCES.md`; four old `brand_font` rows replaced by an SQL pair run by Chef | Champ |
| 1 Dec 2026 | **One 3C dark theme:** `src/theme.ts`, `src/theme.css`, self-hosted fonts (Open Sans, Raleway) and `docs/FONT_LICENCES.md`; new frame and Overview in `src/overviewcomponent.tsx`; all tabs restyled; the Claude watermark kept in the Overview footer and on the sign-in screen. UI only: no table, Worker, login or edge function changed | Champ |
| 1 Dec 2026 | Component map written (`docs/COMPONENT_MAP.md`) and linked from section 1; nothing marked for removal | Champ |
| 1 Dec 2026 | One public key name (`VITE_SUPABASE_ANON_KEY`): error text in `TemplateLibrary.tsx` changed, line removed from `.env.example`, section 7 and open points updated; old runner script and old cron notes removed by Chef; `wrangler.toml.ready` added (not live); leaked-password protection on (3C Control Center) | Champ |
| 1 Dec 2026 | `webchat_email_accounts` and `webchat_notification_counts` made owner-only (two named migrations with rollbacks, tested in a rolled-back transaction); section 4 corrected (42 tables, none with an "everyone" rule) | Champ |
| 23 Nov 2026 | All 34 tables, 7 buckets and the risky functions brought to owner-only; all 28 edge functions and two workflows deleted by Chef; leaked-password protection on; SETUP.md sections 3, 4, 6, 8 and 9 updated; README security section updated. (SETUP.md had been overwritten with the Aurion bot's file by mistake on 23 Nov and was rebuilt from the 22 Nov version) | Champ |
| 22 Nov 2026 | `VITE_SUPABASE_PUBLISHABLE_KEY` added in Vercel (it had only come from the removed `.env`); noted in section 7 | Champ |
| 22 Nov 2026 | Old posting runners, Render and Railway files, `api/auth.ts`, the old posting workflow and the committed `.env` removed; `.env.example` added; three unused scripts removed from `package.json`; README.md and SETUP.md written to the Standard | Champ |
