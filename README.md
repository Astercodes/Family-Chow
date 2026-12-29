# Family Chow 🍲

A bold, bright recipe vault. **Anyone** can turn their own saved Instagram cooking videos into a searchable library — sorted by dish, with the creator's recipe/caption, an ingredient checklist and the video side by side. Static site: no build step, no server.

## How it works
- The public site ships with a small set of **sample recipes** (`data/recipes.json`).
- Visitors open **My vault** (`/vault/`), drop in their own Instagram "Saved" export (`saved_posts.html` + `saved_collections.html`), and choose which of their collections are food. Everything is parsed **in the browser**; files are never uploaded, and only the chosen collections are kept — in that browser's IndexedDB.
- The vault page also lets people edit ingredients/method, add recipes, back up/restore and delete their vault.
- There is **no authentication yet**. The vault shows a sign-in screen with "Continue as guest". Accounts (so a vault follows you between devices) would need a backend and are a future step.

## Getting your Instagram data
Instagram → Settings → Accounts Center → Your information and permissions → **Download your information** → Some of your information → Your Instagram activity → **Saved**, **HTML** format.

## Code map
| Path | What |
|---|---|
| `index.html`, `js/app.js`, `css/styles.css` | Landing page + recipe browser |
| `vault/` | My Vault portal (import wizard, manage, backup) |
| `js/importer.js` | Export parser + recipe builder (runs in the browser) |
| `js/rules.js` | Sorting rules — **generated**: `python3 tools/gen_rules_js.py` |
| `js/store.js` | IndexedDB library storage |
| `tools/build_from_instagram.py` | Command-line version of the importer (writes `data/recipes.json`) |
| `tools/build_seed.py` | Regenerates the sample recipes |
| `middleware.js` | Redirects the old `/admin` URL to `/vault/` |

**Never commit anyone's raw Instagram export or personal library to this public repo.**

## Run locally
```bash
python3 -m http.server 8000
```
