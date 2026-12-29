#!/usr/bin/env python3
"""Build data/recipes.json from an Instagram "Download your information" export.

    python3 tools/build_from_instagram.py saved_posts.html saved_collections.html

Only the collections listed in COLLECTIONS below are imported - everything else
in your export (family, fashion, etc.) is ignored and never written to the repo.

What it extracts from each saved post: link, creator credit, the caption, and -
when the caption has an "Ingredients" list and/or method - those as structured
lists. The category is worked out from your collection + keywords in the caption.
Instagram does not export the video itself, so recipes whose caption has no
ingredient list link to the original video.
"""
import html, json, pathlib, re, sys
from collections import OrderedDict, Counter

OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "recipes.json"

# Your Instagram collection -> (site collection, forced category or None)
COLLECTIONS = OrderedDict([
    ("Food tutorial", ("dishes", None)),
    ("Food inspiration", ("dishes", None)),
    ("Food inspo/combination", ("dishes", None)),
    ("Food proteins - meats", ("dishes", None)),
    ("Stew and Soup", ("dishes", "Soups & Stews")),
    ("Breakfast", ("dishes", "Breakfast")),
    ("Snacks", ("dishes", "Snacks & Sides")),
    ("Weight loss food", ("dishes", "Salads & Healthy")),
    ("Kids food", ("dishes", "Kids Meals")),
    ("Kids lunchbox meals", ("dishes", "Kids Meals")),
    ("Kids lunch", ("dishes", "Kids Meals")),
    ("Children\u2019s food", ("dishes", "Kids Meals")),
    ("Pasteries", ("pastries", None)),
    ("Baking", ("pastries", None)),
    ("Drink tutorial", ("drinks", None)),
    ("Kitchen hacks", ("hacks", None)),
    ("Kitchen essentials", ("hacks", "Tools & Gadgets")),
    ("Kitchen appliances", ("hacks", "Tools & Gadgets")),
    ("Kitchen ingredients", ("hacks", "Tools & Gadgets")),
    ("Kitchen", ("hacks", None)),
    ("Plating food", ("hacks", "Plating")),
])

# category keyword rules: (collection, category, regex)
RULES = [
    ("dishes", "Rice", r"\brice\b|jollof|biryani|pilau|risotto|ofada|fried rice|coconut rice|rice bowl"),
    ("dishes", "Soups & Stews", r"\bsoup\b|\bstew\b|egusi|ogbono|okra|okro|\befo\b|banga|\bofe\b|\bcurry\b|chili\b|chilli con|gumbo|broth|ofada sauce|\bsauce\b|palm oil|ayamase|\bobe\b"),
    ("dishes", "Swallow & Yam", r"amala|\beba\b|fufu|pounded yam|garri|semo|\byam\b|yam |swallow|tuwo|wheat|akpu|oat swallow"),
    ("dishes", "Beans & Porridge", r"\bbeans\b|porridge|\bewa\b|moi.?moi|akara|\bgbegiri|asaro|ewa agoyin"),
    ("dishes", "Chicken", r"chicken|wings|drumstick|turkey|gizzard|\bhen\b"),
    ("dishes", "Beef & Lamb", r"\bbeef\b|steak|\blamb\b|goat|suya|meatball|\bmince|burger|\bribs?\b|oxtail|\bpork|bacon|sausage|kebab|kabab|asun|shawarma|meat\b"),
    ("dishes", "Seafood", r"\bfish\b|shrimp|prawn|salmon|crab|tilapia|catfish|calamari|lobster|seafood|mackerel|croaker|\btuna|sardine|crayfish"),
    ("dishes", "Pasta & Noodles", r"pasta|spaghetti|noodle|indomie|macaroni|\bmac\b|lasagn|alfredo|fettuccine|penne|ramen"),
    ("dishes", "Salads & Healthy", r"salad|healthy|low.?carb|keto|smoothie bowl|weight loss|oats\b|veggie|vegetable|vegan|vegetarian|tofu|chickpea|lentil|paneer"),
    ("dishes", "Sandwiches & Pizza", r"sandwich|pizza|\bwrap|\btaco|burrito|quesadilla|toastie|\bsub\b|hot dog|shawarma"),
    ("dishes", "Breakfast", r"breakfast|pancake|waffle|omelette|omelet|\beggs?\b|crepe|french toast|sunny side|brunch|akamu|\bpap\b|custard"),
    ("dishes", "Snacks & Sides", r"plantain|\bdodo\b|fries|chips|potato|snack|samosa|spring roll|nachos|fritters|coleslaw|\bside\b|puff.?puff|chin.?chin|appetizer|starter|dip\b"),
    ("pastries", "Cakes", r"\bcake|cupcake|cheesecake|brownie|muffin|bundt|tiramisu|pudding|frosting|buttercream"),
    ("pastries", "Cookies & Bars", r"cookie|biscuit|\bbars?\b|granola|shortbread|macaron"),
    ("pastries", "Bread & Rolls", r"\bbread|\brolls?\b|\bbuns?\b|focaccia|dough|\bloaf|sourdough|bagel|brioche|pretzel|flatbread|naan|pita|tortilla|chapati"),
    ("pastries", "Pies & Tarts", r"\bpie\b|\bpies\b|\btart|galette|quiche|cobbler|crumble|meat pie|chicken pie"),
    ("pastries", "Doughnuts & Fried", r"doughnut|donut|puff.?puff|buns|chin.?chin|churros|fried dough|mandazi|beignet|funnel"),
    ("pastries", "Puff & Filled", r"puff pastry|croissant|samosa|spring roll|sausage roll|empanada|turnover|eclair|danish|pastry|pastries|filled"),
    ("drinks", "Smoothies", r"smoothie|shake|milkshake|blend|protein shake|acai"),
    ("drinks", "Cocktails", r"cocktail|margarita|mojito|sangria|\brum\b|vodka|whiskey|\bgin\b|wine|\bbeer|tequila|martini|spritz|mimosa|aperol|daiquiri|pina colada|liquor|alcohol"),
    ("drinks", "Mocktails", r"mocktail|non.?alcoholic|virgin|zobo|hibiscus|sobolo|\bsorrel|kunu|chapman|tiger nut|kunnu"),
    ("drinks", "Hot Drinks", r"\btea\b|chai|coffee|latte|cocoa|hot chocolate|matcha|espresso|cappuccino|golden milk|ginger shot"),
    ("drinks", "Iced & Cold", r"iced|lemonade|juice|slush|cold brew|frappe|punch|squash|\bice\b|cooler|fruit water|detox water|infused"),
    ("hacks", "Cleaning", r"clean|scrub|stain|odou?r|smell|descale|degrease|wash(ing)?\b|sanitiz|stink"),
    ("hacks", "Storage", r"stor(e|age)|fresh|freez|fridge|preserve|last longer|keep (your|it)|containers?|organi[sz]"),
    ("hacks", "Prep", r"\bpeel|\bchop|\bslic|\bcut\b|\bcutting|\bdice|\bgrate|\bmince|\bcrack|\bmash|prep\b|knife"),
    ("hacks", "Cooking", r"cook|boil|fry|bake|roast|grill|steam|season|marinat|tender|crisp|salty|burnt|sticky"),
    ("hacks", "Time-savers", r"time.?sav|quick|fast|meal prep|batch|easy|shortcut|minutes|simple"),
    ("hacks", "Tools & Gadgets", r"gadget|appliance|air ?fryer|blender|\bpot\b|pan\b|kettle|cooker|tool|machine|processor|knife set"),
]
DEFAULT_CAT = {"dishes": "More Dishes", "pastries": "More Bakes", "drinks": "More Drinks", "hacks": "Kitchen Tips"}
EMOJI = {
    "Rice": "🍚", "Soups & Stews": "🍲", "Swallow & Yam": "🥣", "Beans & Porridge": "🫘", "Chicken": "🍗",
    "Beef & Lamb": "🥩", "Seafood": "🦐", "Pasta & Noodles": "🍝", "Salads & Healthy": "🥗", "Sandwiches & Pizza": "🍕",
    "Breakfast": "🍳", "Snacks & Sides": "🍟", "Kids Meals": "🍱", "More Dishes": "🍽️",
    "Cakes": "🎂", "Cookies & Bars": "🍪", "Bread & Rolls": "🍞", "Pies & Tarts": "🥧", "Doughnuts & Fried": "🍩",
    "Puff & Filled": "🥐", "More Bakes": "🧁",
    "Smoothies": "🥤", "Cocktails": "🍹", "Mocktails": "🌺", "Hot Drinks": "☕", "Iced & Cold": "🧊", "More Drinks": "🥂",
    "Cleaning": "🧽", "Storage": "🧊", "Prep": "🔪", "Cooking": "🍳", "Time-savers": "⏱️", "Tools & Gadgets": "🧰",
    "Plating": "🍽️", "Kitchen Tips": "💡",
}
KEYWORD_EMOJI = [(r"jollof", "🍛"), (r"shrimp|prawn", "🦐"), (r"burger", "🍔"), (r"pizza", "🍕"), (r"salmon|fish", "🐟"),
                 (r"egg", "🥚"), (r"plantain|dodo", "🍌"), (r"cake", "🎂"), (r"donut|doughnut", "🍩"), (r"garlic", "🧄"),
                 (r"onion", "🧅"), (r"avocado", "🥑"), (r"mango", "🥭"), (r"pineapple", "🍍"), (r"coconut", "🥥"),
                 (r"watermelon", "🍉"), (r"strawberr", "🍓"), (r"lemon", "🍋"), (r"cheese", "🧀"), (r"potato|fries", "🍟"),
                 (r"salad", "🥗"), (r"taco", "🌮"), (r"noodle|indomie", "🍜"), (r"wine|sangria", "🍷"), (r"cookie", "🍪")]

HEAD_ING = re.compile(r"^\W*(?:the\s+)?(?:ingredients?|what you(?:'|’)?ll need|you(?:'|’)?ll need|you will need|what you need|items needed|things you need)\b[^\n:]*[:\-–—]*\s*(.*)$", re.I)
HEAD_STEP = re.compile(r"^\W*(?:method|instructions?|directions?|steps?|procedure|how to (?:make|cook|prepare)|preparation|to make)\b[^\n:]*[:\-–—]*\s*(.*)$", re.I)
STOP = re.compile(r"^\W*(?:enjoy|notes?|tips?|follow|subscribe|share|save|like|comment|tag|dm\b|credit|music|call|order|whatsapp|link in bio|#)", re.I)
HASH = re.compile(r"(?<!\w)#\w+")
MENTION = re.compile(r"(?<!\w)@[\w.]+")
URLRE = re.compile(r"https?://\S+")


def chunks(path):
    s = open(path, encoding="utf-8").read()
    return s, re.split(r'(?=<td colspan="2" class="_a6_q">URL<div>)', s)[1:]


def parse_posts(path):
    _, parts = chunks(path)
    posts = {}
    for p in parts:
        m = re.search(r'href="(https://www\.instagram\.com/[^"]+)"', p)
        if not m:
            continue
        c = re.search(r'>Caption</td><td class="_2piu _a6_r">(.*?)</td>', p, re.S)
        cap = html.unescape(re.sub(r"<br\s*/?>", "\n", c.group(1))).strip() if c else ""
        nm = re.search(r'>Owner</h2>.*?>Name</td><td class="_2piu _a6_r">(.*?)</td>', p, re.S)
        un = re.search(r'>Owner</h2>.*?>Username</td><td class="_2piu _a6_r">(.*?)</td>', p, re.S)
        posts[m.group(1)] = {
            "cap": cap,
            "name": html.unescape(nm.group(1)).strip() if nm else "",
            "user": html.unescape(un.group(1)).strip() if un else "",
        }
    return posts


def parse_collections(path):
    s = open(path, encoding="utf-8").read()
    blocks = re.split(r'(?=<tr><td class="_a6_q">Name</td><td class="_2piu _a6_r">[^<]*</td></tr><tr><td class="_a6_q">Type</td>)', s)[1:]
    out = OrderedDict()
    for b in blocks:
        n = html.unescape(re.match(r'<tr><td class="_a6_q">Name</td><td class="_2piu _a6_r">(.*?)</td>', b).group(1)).strip()
        out.setdefault(n, []).extend(re.findall(r'href="(https://www\.instagram\.com/[^"]+)"', b))
    return out


def clean_line(l):
    l = URLRE.sub("", MENTION.sub("", HASH.sub("", l)))
    l = re.sub(r"^[\s\-–—•*·▪️✔️✅👉➡️🔸🔹▶️►\u2022]+", "", l)
    l = re.sub(r"^\d+[\.)]\s*", "", l)
    return re.sub(r"\s+", " ", l).strip(" -–—•:")


def split_inline(text):
    parts = re.split(r"[,;]\s*|\s+\+\s+|\n", text)
    return [clean_line(x) for x in parts if clean_line(x)]


def extract_sections(cap):
    lines = cap.split("\n")
    ing, steps, mode, notes = [], [], None, []
    for raw in lines:
        l = raw.strip()
        if not l:
            if mode and (ing if mode == "ing" else steps) and len(raw) == 0:
                # blank line ends a list only if next content isn't a list item; keep simple: continue
                pass
            continue
        mi, ms = HEAD_ING.match(l), HEAD_STEP.match(l)
        if mi and len(l) < 120:
            mode = "ing"
            rest = mi.group(1)
            if rest:
                ing += split_inline(rest)
            continue
        if ms and len(l) < 120:
            mode = "step"
            rest = ms.group(1)
            if rest:
                steps.append(clean_line(rest))
            continue
        if STOP.match(l) or l.startswith("#"):
            mode = None
            continue
        if mode == "ing":
            c = clean_line(l)
            if c and len(c) <= 110:
                ing.append(c)
            elif c:
                mode = None
        elif mode == "step":
            c = clean_line(l)
            if c:
                steps.append(c)
    ing = [i for i in ing if len(i) > 1][:40]
    steps = steps[:30]
    return ing, steps


def clean_name(n):
    n = re.split(r"\s*[|•·]\s*", n)[0].strip()
    return (n[:38].rsplit(" ", 1)[0] + "…") if len(n) > 40 else n


def make_title(cap, cat, name):
    first = ""
    for l in cap.split("\n"):
        c = clean_line(l)
        if len(c) >= 4 and not HEAD_ING.match(l) and not HEAD_STEP.match(l):
            first = c
            break
    first = re.sub(r"^[^\w\"\u201c\u2018(]+", "", first)  # leading emoji / symbols
    first = re.sub(r"\s+([,.!?:;])", r"\1", re.sub(r"\s+", " ", first))
    if len(first) > 72:
        cut = re.split(r"(?<=[.!?…])\s", first)[0]
        first = cut if 12 <= len(cut) <= 72 else first[:70].rsplit(" ", 1)[0] + "…"
    first = first.strip(" -–—:|")
    if len(first) < 4:
        return f"{cat} by {name}" if name else f"Saved {cat.lower()}"
    return first[0].upper() + first[1:]


def classify(coll, forced, title, cap, tags):
    if forced:
        return forced
    text_t, text_c = title.lower(), (cap + " " + tags).lower()
    best, score = None, 0
    for col, cat, rx in RULES:
        if col != coll:
            continue
        r = re.compile(rx)
        s = 3 * len(r.findall(text_t)) + len(r.findall(text_c))
        if s > score:
            best, score = cat, s
    return best or DEFAULT_CAT[coll]


def emoji_for(cat, title):
    t = title.lower()
    for rx, e in KEYWORD_EMOJI:
        if re.search(rx, t):
            return e
    return EMOJI.get(cat, "🍽️")


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    posts = parse_posts(sys.argv[1])
    colls = parse_collections(sys.argv[2])
    items, seen, stats = [], set(), Counter()
    priority = [c for c in COLLECTIONS if c in ['Pasteries', 'Baking', 'Drink tutorial', 'Kitchen hacks', 'Kitchen essentials', 'Kitchen appliances', 'Kitchen ingredients', 'Kitchen', 'Plating food']] + [c for c in COLLECTIONS if c not in ['Pasteries', 'Baking', 'Drink tutorial', 'Kitchen hacks', 'Kitchen essentials', 'Kitchen appliances', 'Kitchen ingredients', 'Kitchen', 'Plating food']]
    for cname in priority:
        site_col, forced = COLLECTIONS[cname]
        for url in colls.get(cname, []):
            if url in seen or url not in posts:
                continue
            seen.add(url)
            p = posts[url]
            cap = p["cap"]
            tags = " ".join(t[1:] for t in HASH.findall(cap))
            ing, steps = extract_sections(cap)
            title0 = make_title(cap, "Recipe", p["name"])
            cat = classify(site_col, forced, title0, cap, tags)
            title = make_title(cap, cat, p["name"] or p["user"])
            body = "\n".join(clean_line(l) for l in cap.split("\n"))
            body = re.sub(r"\n{3,}", "\n\n", re.sub(r"[ \t]+\n", "\n", body)).strip()
            body = body[:1400]
            n = len(items) + 1
            it = {"id": f"i{n:05d}", "title": title, "col": site_col, "cat": cat,
                  "emoji": emoji_for(cat, title + " " + tags), "src": url,
                  "by": clean_name(p["name"] or p["user"]), "u": p["user"]}
            if ing:
                it["ing"] = ing
            if steps:
                it["steps"] = steps
            if body and body.lower() != title.lower() and not (ing and len(body) < 20):
                it["notes"] = body
            items.append(it)
            stats[site_col] += 1
            stats["with_ingredients"] += bool(ing)
            stats["with_method"] += bool(steps)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(items, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {len(items)} items -> {OUT} ({OUT.stat().st_size/1e6:.1f} MB)")
    print(dict(stats))
    print(Counter((i["col"], i["cat"]) for i in items).most_common())


if __name__ == "__main__":
    main()
