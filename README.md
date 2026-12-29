# Family Chow 🍲

A bold, bright recipe vault for your saved cooking videos — organised by dish, with filters, a full method and an ingredient checklist for every recipe. Static site: no build step.

**Collections:** Dishes (Rice, Soups & Stews, Chicken, Beef & Lamb, Seafood, Pasta & Noodles, Vegetarian, Snacks & Sides, Breakfast) · Kitchen Hacks · Pastries · Drinks.

## Get your saved Instagram videos in
Instagram has no public API for saved posts, so use your own data export (no password sharing needed):

1. Instagram → Settings → Accounts Center → Your information and permissions → **Download your information** → Saved posts.
2. The export lists the link to each saved post. Put those links into a spreadsheet (see `tools/import_csv.py` for columns: title, collection, category, ingredients, steps, link) and run:
   ```bash
   python3 tools/import_csv.py my_saves.csv            # replace library
   python3 tools/import_csv.py my_saves.csv --append   # add to it
   ```
   Missing categories are guessed from the title/ingredients.
3. Commit `data/recipes.json` and push — Vercel redeploys.

You can also add recipes in the browser (**+ Add recipe**); those are stored on that device and can be exported/imported as JSON.

`tools/build_seed.py` regenerates the 64 starter recipes.

## Run locally
```bash
python3 -m http.server 8000
```
