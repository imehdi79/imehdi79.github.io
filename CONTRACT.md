# Build contract

Shared names between `index.html` / `404.html` (markup), `styles.css` (style) and `main.js` (behaviour). If it is not here, do not depend on it across files.

Canonical URL: `https://mehdify.vercel.app/`. Files are served from the repo root: `/styles.css`, `/main.js`, `/favicon.svg`, `/Mehdi_Rezaei_CV.pdf`.

## Document shell

```html
<html lang="en" data-theme="light">
<head>
  ...meta...
  <script>(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})();</script>
  <link rel="stylesheet" href="/styles.css">
  <script src="/main.js" defer></script>
</head>
```

- The inline theme script above is copied **byte for byte** (its SHA-256 goes into the CSP). It is the only inline executable script. JSON-LD (`type="application/ld+json"`) is fine.
- `data-theme` on `<html>` is always `light` or `dark` once that script runs. localStorage key: `theme`.
- No inline `style=""` attributes, no inline event handlers (CSP has no `unsafe-inline`).

## Page structure (index.html)

```
a.skip-link[href="#main"]
header.site-header > .container.header-inner
  a.brand[href="#top"]                      "Mehdi Rezaei" (or MR mark + name)
  nav.nav[aria-label="Primary"] > ul > li > a[data-nav][href="#projects|#experience|#skills|#about|#contact"]
  button.theme-toggle[type=button][data-theme-toggle][hidden][aria-label="Toggle dark mode"]
      > svg.icon-sun + svg.icon-moon (inline, aria-hidden="true")
main#main
  section#top.hero          > .container
  section#projects.section  > .container
  section#experience.section> .container
  section#skills.section    > .container
  section#about.section     > .container
  section#contact.section   > .container
footer.site-footer > .container
```

Every section: `<section id="x" class="section" aria-labelledby="x-title">` with `<h2 class="section-title" id="x-title">`. Optional `<p class="section-lede">` below it. Only one `<h1>` (in the hero).

## Components

| Thing | Markup |
|---|---|
| Layout width | `.container` (max-width `--maxw`, side padding) |
| Hero | `.hero` > `.hero-eyebrow` (location line), `h1.hero-name`, `p.hero-title`, `p.hero-pitch`, `.btn-row` |
| Buttons | `a.btn` / `button.btn` + one of `.btn-primary` (filled accent), `.btn-ghost` (outlined). Size modifier `.btn-sm`. Group in `.btn-row` |
| Projects | `ul.project-grid` > `li` > `article.card` > `h3.card-title`, `p.card-kicker` (one line, e.g. "Multi-tenant audit-trail ledger"), `p.card-body`, `ul.tag-list` > `li.tag`, `.card-actions` (holds `.btn.btn-sm` links) or `p.card-note` ("Private client project") when there are no links |
| Timeline | `ol.timeline` > `li.timeline-item` > `.timeline-head` > (`h3.timeline-role`, `p.timeline-org`, `p.timeline-date` > `time`) + `ul.timeline-points` > `li` |
| Skills | `.skills-grid` > `.skill-group` > `h3.skill-group-title` + `ul.tag-list` > `li.tag` |
| About | `.prose` > `p` |
| Contact | `ul.contact-list` > `li` > `span.contact-label` + `a` ; plus `.btn-row` with copy button and status |
| Footer | `.site-footer` small text |
| 404 page | same header/footer shell, `main#main.notfound` > `.container` > `h1`, `p`, `.btn-row` |

External links: `target="_blank" rel="noopener noreferrer"`.

## Data attributes (JS hooks)

| Attribute | On | Behaviour (main.js) |
|---|---|---|
| `data-theme-toggle` | theme `button` (starts `hidden`) | JS unhides it; click flips `html[data-theme]`, saves to localStorage `theme`, sets `aria-pressed="true"` when dark |
| `data-nav` | nav `a` | JS sets `aria-current="true"` on the link whose section is in view, removes it from the rest |
| `data-health-check` | Demo / API docs `a` | JS does `fetch(href, {mode:'no-cors'})` with a 4 s timeout; on failure sets `hidden` on that link. Code links never get this attribute |
| `data-copy-email="its.mehdirezaei@gmail.com"` | `button.btn` (starts `hidden`) | JS unhides it if `navigator.clipboard` exists; click copies, writes "Email copied" into `[data-copy-status]` for 2 s |
| `data-copy-status` | `span.copy-status[role=status][aria-live=polite]` | message target |

## Design tokens (`:root` in styles.css)

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#ffffff` | `#0f0e14` |
| `--surface` | `#f7f5fc` | `#17151f` |
| `--surface-2` | `#efebf9` | `#211e2c` |
| `--text` | `#1b1a22` | `#ecebf2` |
| `--text-muted` | `#55526a` | `#a9a6b8` |
| `--border` | `#e3dff0` | `#2e2a3b` |
| `--accent` | `#674ea7` | `#674ea7` (fills; white text on it) |
| `--accent-hover` | `#563f8f` | `#7a62bd` |
| `--accent-text` | `#674ea7` | `#b9a7ee` (accent used as text/links) |
| `--on-accent` | `#ffffff` | `#ffffff` |
| `--focus` | `#674ea7` | `#b9a7ee` |

Spacing `--space-1`…`--space-8` = 4, 8, 12, 16, 24, 32, 48, 64 px. Radius `--radius-sm: 6px`, `--radius: 12px`, `--radius-pill: 999px`. `--maxw: 1100px`. `--font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. `--font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.

Theme selection: light tokens on `:root`; dark tokens on `[data-theme="dark"]` and inside `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` (no-JS fallback). Icons: show `.icon-moon` in light, `.icon-sun` in dark.

States: `.nav a[aria-current="true"]` = active link. `[hidden] { display: none !important }`. Focus: `:focus-visible` outline `2px solid var(--focus)`, offset 2px.
