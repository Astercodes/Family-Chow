#!/usr/bin/env python3
"""Turn a spreadsheet of your saved videos into data/recipes.json.

Usage:
    python3 tools/import_csv.py my_saves.csv            # replace the library
    python3 tools/import_csv.py my_saves.csv --append   # add to what's there

CSV columns (header row required, only title + collection are mandatory):
    title, collection, category, cuisine, time, serves, emoji,
    ingredients, steps, link

  collection  dishes | hacks | pastries | drinks
  category    Rice, Soups & Stews, Chicken, Cakes, Cocktails ... (free text)
  ingredients separate with ;      e.g. 2 cups rice; 1 onion; salt
  steps       separate with |      e.g. Rinse rice | Fry onion | Simmer
  link        the Instagram URL of the saved reel/post

If category is blank it is guessed from the title/ingredients.
"""
import csv, json, sys, pathlib, re

OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "recipes.json"
COLLECTIONS = {"dishes", "hacks", "pastries", "drinks"}

GUESS = [  # (collection, category, keywords)
    ("dishes", "Rice", ["rice", "jollof", "biryani", "pilau", "risotto"]),
    ("dishes", "Soups & Stews", ["soup", "stew", "chili", "broth", "curry"]),
    ("dishes", "Chicken", ["chicken", "wings", "drumstick"]),
    ("dishes", "Beef & Lamb", ["beef", "steak", "lamb", "burger", "goat", "mince"]),
    ("dishes", "Seafood", ["fish", "shrimp", "salmon", "prawn", "tuna", "crab"]),
    ("dishes", "Pasta & Noodles", ["pasta", "noodle", "spaghetti", "mac", "lasagna"]),
    ("dishes", "Breakfast", ["pancake", "omelette", "omelet", "waffle", "breakfast", "toast"]),
    ("dishes", "Vegetarian", ["veggie", "vegetable", "paneer", "tofu", "chickpea"]),
    ("pastries", "Cakes", ["cake", "cupcake", "cheesecake"]),
    ("pastries", "Cookies & Bars", ["cookie", "brownie", "bar", "biscuit"]),
    ("pastries", "Bread & Rolls", ["bread", "roll", "bun", "focaccia", "dough"]),
    ("pastries", "Pies & Tarts", ["pie", "tart", "galette"]),
    ("drinks", "Smoothies", ["smoothie", "shake"]),
    ("drinks", "Cocktails", ["cocktail", "margarita", "mojito", "sangria", "rum", "vodka"]),
    ("drinks", "Hot Drinks", ["tea", "chai", "coffee", "chocolate", "latte"]),
    ("hacks", "Storage", ["store", "storage", "fresh", "freeze", "keep"]),
    ("hacks", "Cleaning", ["clean", "scrub", "stain", "smell"]),
]


def guess(title, ing, col):
    text = f"{title} {ing}".lower()
    for c, cat, words in GUESS:
        if (not col or c == col) and any(re.search(rf"\b{w}", text) for w in words):
            return c, cat
    return col or "dishes", "Snacks & Sides" if (col or "dishes") == "dishes" else "More"


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src, append = sys.argv[1], "--append" in sys.argv
    items = json.loads(OUT.read_text("utf-8")) if append and OUT.exists() else []
    seen = {i.get("src") for i in items if i.get("src")}
    start = len(items)
    with open(src, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            row = {(k or "").strip().lower(): (v or "").strip() for k, v in row.items()}
            title = row.get("title")
            if not title or (row.get("link") and row["link"] in seen):
                continue
            col = row.get("collection", "").lower()
            col = col if col in COLLECTIONS else ""
            cat = row.get("category", "")
            if not cat or not col:
                gcol, gcat = guess(title, row.get("ingredients", ""), col)
                col, cat = col or gcol, cat or gcat
            n = len(items) + 1
            items.append({
                "id": f"i{n:05d}", "title": title, "col": col, "cat": cat,
                "cuisine": row.get("cuisine", ""), "time": row.get("time", ""),
                "serves": int(row["serves"]) if row.get("serves", "").isdigit() else 0,
                "emoji": row.get("emoji", ""),
                "ing": [x.strip() for x in row.get("ingredients", "").split(";") if x.strip()],
                "steps": [x.strip() for x in row.get("steps", "").split("|") if x.strip()],
                "src": row.get("link", ""),
            })
    OUT.write_text(json.dumps(items, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print(f"imported {len(items) - start} recipes, library now {len(items)}")


if __name__ == "__main__":
    main()
