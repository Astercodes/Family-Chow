# Family Chow 🍲

A bold, bright recipe vault for your saved cooking videos — organised by dish, with filters, the creator's recipe/caption and an ingredient checklist for every recipe. Static site: no build step.

**Collections:** Dishes (Rice, Soups & Stews, Chicken, Beef & Lamb, Seafood, Pasta & Noodles, Swallow & Yam, Beans & Porridge, Breakfast, Kids Meals …) · Kitchen Hacks · Pastries · Drinks.

## Loading your Instagram saves
Instagram has no API for saved posts, so the site is built from your own data download (no password sharing):

1. Instagram → Settings → Accounts Center → Your information and permissions → **Download your information** → Some of your information → Your Instagram activity → **Saved** (saved posts + saved collections), HTML or JSON.
2. Rebuild the library:
   ```bash
   python3 tools/build_from_instagram.py saved_posts.html saved_collections.html
   ```
   Only the food/kitchen collections named in `COLLECTIONS` at the top of that script are imported; every other collection in your export is ignored and never written to the repo. Edit that mapping to add or rename collections.
3. Commit `data/recipes.json` and push — Vercel redeploys. **Never commit the raw export files.**

Each saved post gets a category (from your collection + keywords in its caption), the creator credit, the caption and — when the caption lists ingredients or a method — those as structured lists. Instagram doesn't export the video itself, so for the rest open the video and use **Add or fix ingredients** on the recipe page (saved in that browser).

`tools/import_csv.py` imports recipes from a spreadsheet instead. (`tools/build_seed.py` is the old 64-recipe starter set and is no longer used.)

## Run locally
```bash
python3 -m http.server 8000
```
