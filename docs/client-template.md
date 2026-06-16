# docs/client-template.md — the client template (scale lever)

A **config-driven, reusable business website** in `client-template/`. This is how the service scales: the
10th client site is the same effort as content entry, because **only `config.js` changes per client.**
See `../CLAUDE.md` for the business/deploy context. (Note: there is intentionally NO `CLAUDE.md` inside
`client-template/` itself — copying the template to `clients/<slug>` would otherwise publish it.)

## Files
- **`config.js`** — `window.SITE = {...}` : ALL per-client content (business name, brand color, copy,
  services, hours, contact, etc.). **This is the only file you edit per client.**
- `render.js` — reads `window.SITE` and builds the page. Don't hand-edit output; change `config.js` or
  the renderer.
- `styles.css` — uses CSS vars (e.g. `--brand`/`--brand-dark`) driven from the config's brand color.
- `index.html` — loads the three above. Static, no build step.

## Spin up a new client
```powershell
Copy-Item -Recurse client-template clients\<client-slug>
# edit clients\<client-slug>\config.js with their info, then deploy as ITS OWN Pages project:
npx.cmd wrangler pages deploy clients\<client-slug> --project-name=<client-slug>
```
`render.js` / `styles.css` / `index.html` stay untouched. Existing example: `clients/lumiere-salon`
(salon demo, was the old portfolio work-card).

## Before launch
Wire the contact form to the client's email (Formspree free tier, or a tiny Cloudflare Worker) — the
template marks where. And remember the **one rule** (root CLAUDE.md): deposit clears *before* the full
build; one free homepage mockup max per lead.
