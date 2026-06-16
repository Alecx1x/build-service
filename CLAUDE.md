# CLAUDE.md — Build Service ("Anpi")

Read this first. It's the map of the whole operation. Deeper, per-area guidance lives in `docs/`:

- **`docs/portfolio.md`** — the sales page + the animated project showcase + the Playwright
  screenshot-capture pipeline. **This is where almost all the real complexity is.** Read it before
  touching `portfolio/index.html` or re-capturing any showcase image.
- **`docs/client-template.md`** — the config-driven reusable client site (the scale lever).

> ⚠️ These docs live in `docs/` (NOT inside `portfolio/` or `client-template/`) on purpose: those folders
> get **deployed publicly**, so any `CLAUDE.md`/notes placed in them would be served at the live URL (and
> copied into every client site). Keep all internal guidance in `docs/` or this root file. `.assetsignore`
> does **not** work with Cloudflare Pages Direct Upload — don't rely on it.

## What this is

A **productized web-build freelance service**. The owner (brand name **"Anpi"**, contact
`alecnpierce@gmail.com`) sells a custom business **website or app, live in 5 days**, flat price,
refundable deposit, no monthly fees. This folder is the entire business: sales page, reusable client
template, marketplace listings, and cold-outreach assets.

**Why it exists (tone & priorities):** the owner has ~6 built apps but ~$0 revenue — diagnosed as a
distribution/sales problem, not a building problem. This service is the **near-guaranteed cash engine**
(deposit owed *before* you build) meant to fund the speculative apps. So: **bias toward shipping and
selling this**, not starting new things. Be honest that "guaranteed passive scalable income" isn't real.
The owner is newish to freelancing and prefers plain language over jargon.

**The one rule:** never build a full client site before the deposit clears. One free homepage mockup
max per lead; everything past that is paid. That single rule is what makes the income "guaranteed."

## Layout

```
build-service/
├─ portfolio/         THE sales page (deploy this). Single self-contained index.html +
│                     showcase/ (animated demo assets) + favicon assets. See portfolio/CLAUDE.md.
├─ client-template/   Reusable client site — new client = edit config.js only. See its CLAUDE.md.
├─ clients/           One folder per real client (copy of client-template + their config.js).
├─ listings/          Fiverr + Upwork gig copy.
├─ outreach/          Cold scripts + duncan-targets.md (real local leads) + tracker.csv.
└─ README.md          Human-facing "do this in order" runbook.
```

This folder is **NOT a git repo.** Deploys are Cloudflare Pages **Direct Uploads**, so no commits are
needed to ship.

## Live + deploy

- **Portfolio is LIVE at https://anpi-sites.pages.dev** (Cloudflare Pages project `anpi-sites`).
- Cloudflare account: `alecnpierce@gmail.com` (account id `27c3564d5c3dcae684490441660727fc`).
- Deploy (from `build-service/`):
  ```
  npx.cmd wrangler pages deploy portfolio --project-name=anpi-sites
  ```
  Use `npx.cmd` (PowerShell). Deploy is fast — it only re-uploads changed files.
- **Auth:** wrangler's cached **OAuth login works for `pages deploy`** in this environment (verified —
  logged in as alecnpierce@gmail.com, "workers write" scope). If a deploy ever fails with *"set a
  CLOUDFLARE_API_TOKEN"*, the token expired: either the user runs `npx wrangler login` (interactive), or
  set `CLOUDFLARE_API_TOKEN` inline for the one command. The token is **not** stored in any project file.
- A client site deploys as its **own** Pages project: `npx.cmd wrangler pages deploy clients/<name> --project-name=<name>`.

## Branding / config (edit, then deploy)

Everything tweakable on the sales page is the 5-line `CONFIG` block at the top of `portfolio/index.html`:
`NAME` (Anpi), `EMAIL` (alecnpierce@gmail.com), `STRIPE_LINK` (the $200 deposit Payment Link, LIVE),
`PRICE` ($599 founder rate), `DEMO` (a salon demo URL — now **vestigial**, the old work-card that used it
was removed). Pricing tiers: Starter ~~$799~~ **$599 founder rate**, then $1,499 / $3k+. Deposit = $200.

Brand colors (CSS vars in index.html): `--brand #6c8cff` → `--brand2 #a86cff` → `--pink #ff6cc4`
(blue→purple→pink gradient). Fonts: **Bricolage Grotesque** (display) + Inter. Dark theme throughout.
Favicon = gradient squircle with a white "A" (see portfolio/CLAUDE.md).

## Cross-cutting gotchas

- **Shell is PowerShell** — use `npx.cmd`, `$null` not `/dev/null`. The Bash tool's cwd resets between
  calls; prefer absolute paths or `cd ... &&`.
- **Don't chain** `git ...; <here-string>` style commits — irrelevant here anyway (not a git repo).
- The **screenshot-capture pipeline** uses a throwaway `.capture/` workdir (npm-installs `playwright`).
  It lives *inside* `build-service/` but *outside* `portfolio/`, so it never deploys. It's deleted after
  each use; sometimes a file lock blocks `rm -rf .capture` — harmless, it clears on its own. Full
  procedure + every site-specific gotcha is in **docs/portfolio.md** → "Capture pipeline."

## Status / what's left

Full funnel is built and live. The remaining work is the **owner doing outreach** (10 ready-to-send
messages + a verified lead list in `outreach/duncan-targets.md`, logged in `outreach/tracker.csv`).
Push selling over building. When a client closes, spin up their site from `client-template/`.
