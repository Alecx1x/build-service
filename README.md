# Build Service — your money engine

Productized web-build service. Guaranteed cash (deposit owed before you build), and a template that makes it scale. This folder is the whole operation.

```
build-service/
├─ portfolio/         #1  Your sales page — deploy this, send the link everywhere
├─ client-template/   #4  The reusable site. New client = edit config.js (~20 min)
├─ listings/          #2  Fiverr + Upwork copy, paste & tweak
└─ outreach/          #3  Cold scripts + tracker.csv for local businesses
```

## Do this in order

### 1. Make it yours (15 min)
- Open `portfolio/index.html`, edit the 5-line `CONFIG` block at the top (name, email, Stripe link, price).
- Create a **Stripe Payment Link** for a deposit (Stripe dashboard → Payment Links → fixed amount, e.g. $400). Paste it into `STRIPE_LINK`. Until you do, the buttons fall back to email — still works.

### 2. Deploy the portfolio (5 min)
You already use Cloudflare Pages. From this folder:
```powershell
npx wrangler pages deploy portfolio --project-name=anpi-sites
```
That gives you a live `*.pages.dev` link. Buy a cheap domain later if you want; the pages.dev link is fine to send today.

### 3. Get in front of buyers (today, both at once)
- **Marketplaces:** open `listings/upwork-fiverr.md`, create the Fiverr gig + Upwork profile. Start cheap to win reviews.
- **Local outreach:** open `outreach/outreach-scripts.md`. Google-Maps your town for businesses with no/bad sites, send ~20/day, log each in `outreach/tracker.csv`.

### 4. Close → build → collect
1. Lead likes it → offer a **free homepage mockup** (build from `client-template/` in ~30 min).
2. They're in → **50% deposit via your Stripe link** before you build. This is the guarantee.
3. Fill `client-template/config.js` with their info → deploy → balance due on launch.
4. Screenshot the finished site → add to `portfolio/` work section. Each job makes the next easier.

## Using the client template
```powershell
# one folder per client
Copy-Item -Recurse client-template clients\northside-plumbing
# edit clients\northside-plumbing\config.js, then:
npx wrangler pages deploy clients\northside-plumbing --project-name=northside-plumbing
```
Only `config.js` changes per client. `render.js` / `styles.css` / `index.html` stay put. That's the scale lever — your 10th site is the same effort as content entry.

> Before launch, wire the contact form to the client's email (Formspree free tier, or a tiny Cloudflare Worker). The template marks where.

## tracker.csv status values
`contacted → replied → mockup_sent → quoted → deposit_paid → building → live → paid`
(or `dead` if they pass). Sort by `follow_up_date` each morning — the follow-up is where most sales actually close.

## The one rule
**Never build a full site before the deposit clears.** That single rule is what makes this "guaranteed" instead of hopeful. One free homepage mockup max per lead; everything beyond that is paid.
