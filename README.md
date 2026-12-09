# Mehdi Rezaei — portfolio

Personal portfolio site. Plain HTML, CSS and vanilla JS: no framework, no build step, no runtime dependencies.

Live: https://mehdify.com (GitHub Pages, deployed from `main`; custom domain set in `CNAME`)

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole site: hero, projects, experience, skills, about, contact |
| `404.html` | Not-found page (served for unknown paths) |
| `styles.css` | All styles, light and dark themes |
| `main.js` | Theme toggle, copy-email button, active nav link on scroll, demo health check |
| `favicon.svg` | Site icon |
| `Mehdi_Rezaei_CV.pdf` | Downloadable CV |
| `CONTRACT.md` | Shared class names, ids and data attributes between HTML, CSS and JS |

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000.

## Deploy

The site is served by GitHub Pages from the root of `main` in `imehdi79/imehdi79.github.io`. Push to `main` to deploy:

```sh
git push origin main
```

GitHub Pages cannot send custom headers, so the CSP is set with a `<meta http-equiv>` tag in both HTML files.

## Update content

- Text, projects, links: edit `index.html`.
- CV: replace `Mehdi_Rezaei_CV.pdf` with the new file, keeping exactly that name.

## Inline theme script and CSP

`index.html` and `404.html` carry a small inline script in `<head>` that sets the theme before first paint. The CSP `<meta>` tag allows it by its SHA-256 hash, not by `unsafe-inline`. If you change that script by even one byte, the browser blocks it until you update the hash. Recompute it from `index.html`:

```sh
node -e "const s=require('fs').readFileSync('index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];console.log('sha256-'+require('crypto').createHash('sha256').update(s).digest('base64'))"
```

Put the output into `script-src` in the CSP `<meta>` tag of both HTML files, replacing the old `'sha256-…'` value. Keep the script identical in both HTML files.

## Demo health check

Project links marked `data-health-check` (live demos, API docs) are probed on page load with a `no-cors` fetch and a 4 s timeout. A link whose host does not answer is hidden, so visitors never land on a dead demo. Limits:

- An opaque `no-cors` response only proves the host answered, not that it returned 200.
- A demo on a new host must be added to `connect-src` in both CSP `<meta>` tags, or the probe is blocked and the link always hides.
- Offline visitors or strict blockers may also hide the links. The links stay visible when JavaScript is off.
