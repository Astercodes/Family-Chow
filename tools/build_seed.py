#!/usr/bin/env python3
"""Builds data/recipes.json from the starter recipes below.

Format of each entry:
  R(collection, category, title, cuisine, time, serves, emoji, "ingredient; ingredient", "step | step")

Collections: dishes, hacks, pastries, drinks.
For your real library use tools/import_csv.py instead (see README.md).
"""
import json, pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "recipes.json"
items = []


def R(col, cat, title, cuisine, time, serves, emoji, ing, steps, src=""):
    n = len(items) + 1
    items.append({
        "id": f"s{n:03d}", "title": title, "col": col, "cat": cat,
        "cuisine": cuisine, "time": time, "serves": serves, "emoji": emoji,
        "ing": [i.strip() for i in ing.split(";") if i.strip()],
        "steps": [s.strip() for s in steps.split("|") if s.strip()],
        "src": src,
    })


# ---------------------------------------------------------------- DISHES: Rice
R("dishes", "Rice", "Smoky Party Jollof Rice", "West African", "60 min", 6, "🍚",
  "3 cups long grain parboiled rice; 4 large tomatoes; 2 red bell peppers; 2 scotch bonnets; 1 large onion; 1/3 cup vegetable oil; 3 tbsp tomato paste; 2 tsp curry powder; 2 tsp thyme; 2 bay leaves; 2 cups chicken stock; Salt and seasoning cubes",
  "Blend tomatoes, peppers, scotch bonnets and half the onion until smooth, then boil until it reduces by a third. | Heat the oil, fry the sliced onion, then the tomato paste for 5 minutes until dark red. | Pour in the blended base, add curry, thyme, bay leaves and salt, and fry until the oil floats on top. | Add the stock and washed rice, stir once, cover tightly with foil and a lid. | Cook on low heat for 30 minutes, stir gently, then rest 10 minutes. For the smoky bottom, turn the heat up for the last 3 minutes.")
R("dishes", "Rice", "Chicken Biryani", "Indian", "75 min", 6, "🍛",
  "2 cups basmati rice; 1 kg chicken pieces; 1 cup plain yogurt; 3 onions sliced; 2 tbsp ginger garlic paste; 2 tbsp biryani masala; 1 tsp turmeric; 1 cup chopped mint and coriander; 4 tbsp ghee; Whole spices (cardamom, cloves, cinnamon); Saffron in warm milk",
  "Marinate the chicken in yogurt, ginger garlic paste, masala, turmeric and salt for at least 30 minutes. | Fry the onions in ghee until deep golden and set half aside. | Cook the chicken with the marinade until it is half done. | Parboil the rice with whole spices and salt until 70 percent cooked, then drain. | Layer rice over the chicken, topping with herbs, fried onions, saffron milk and ghee. | Seal the pot and cook on the lowest heat for 25 minutes.")
R("dishes", "Rice", "Garlic Butter Shrimp Fried Rice", "Asian Fusion", "25 min", 4, "🍤",
  "3 cups cold cooked rice; 300 g shrimp; 4 cloves garlic; 3 tbsp butter; 2 eggs; 1 cup frozen peas and carrots; 3 spring onions; 2 tbsp soy sauce; 1 tsp sesame oil",
  "Season the shrimp and sear in half the butter for 2 minutes per side, then remove. | Scramble the eggs in the same pan and push to one side. | Add the remaining butter and garlic, then the vegetables and cold rice. | Toss on high heat with soy sauce until the rice starts to crackle. | Fold the shrimp back in, finish with sesame oil and spring onions.")
R("dishes", "Rice", "Creamy Coconut Rice", "Caribbean", "35 min", 4, "🥥",
  "2 cups jasmine rice; 1 can coconut milk; 1 cup water; 1 tbsp sugar; 1 tsp salt; 1 knob of ginger; 1 tbsp butter; Toasted coconut flakes",
  "Rinse the rice until the water runs clear. | Combine coconut milk, water, sugar, salt and ginger in a pot and bring to a gentle boil. | Stir in the rice, cover and cook on low for 18 minutes. | Rest 10 minutes, fluff with butter and top with toasted coconut.")
R("dishes", "Rice", "Mexican Red Rice", "Mexican", "40 min", 5, "🌶️",
  "1.5 cups long grain rice; 2 tomatoes; 1/2 onion; 2 cloves garlic; 2 cups chicken stock; 3 tbsp oil; 1 tsp cumin; 1/2 cup peas; Fresh cilantro",
  "Blend tomato, onion and garlic into a smooth sauce. | Toast the dry rice in oil until golden and nutty. | Pour in the sauce and fry for 2 minutes until it thickens. | Add stock, cumin, salt and peas, cover and simmer on low for 18 minutes. | Rest, fluff and finish with cilantro.")

# --------------------------------------------------------- DISHES: Soups
R("dishes", "Soups & Stews", "Comfort Chicken Noodle Soup", "American", "45 min", 6, "🍜",
  "1 whole chicken breast or 4 thighs; 2 carrots; 3 celery stalks; 1 onion; 4 cloves garlic; 8 cups chicken stock; 200 g egg noodles; 1 tsp thyme; Fresh parsley; Lemon juice",
  "Sweat the onion, carrot and celery in a little oil, then add garlic and thyme. | Add stock and chicken and simmer for 20 minutes until cooked through. | Lift out the chicken, shred it and return it to the pot. | Add noodles and cook until tender, about 7 minutes. | Finish with parsley and a squeeze of lemon.")
R("dishes", "Soups & Stews", "Spicy Red Lentil Soup", "Middle Eastern", "30 min", 4, "🥣",
  "1.5 cups red lentils; 1 onion; 3 cloves garlic; 1 carrot; 1 tbsp tomato paste; 1 tsp cumin; 1 tsp paprika; 5 cups vegetable stock; Juice of 1 lemon; Olive oil; Chili flakes",
  "Soften onion and carrot in olive oil, then add garlic, tomato paste and spices. | Add rinsed lentils and stock and simmer for 20 minutes. | Blend until silky, adjust thickness with water. | Finish with lemon juice and chili oil.")
R("dishes", "Soups & Stews", "Slow Beef Stew", "European", "150 min", 6, "🥘",
  "1 kg beef chuck cubed; 3 potatoes; 3 carrots; 1 onion; 3 tbsp flour; 2 tbsp tomato paste; 3 cups beef stock; 1 cup red wine or extra stock; 2 sprigs thyme; 2 bay leaves",
  "Toss the beef in seasoned flour and brown in batches. | Cook onion and tomato paste in the same pot, deglaze with wine. | Return the beef with stock, thyme and bay leaves, cover and simmer for 90 minutes. | Add potatoes and carrots and cook another 40 minutes until the sauce is glossy.")
R("dishes", "Soups & Stews", "Creamy Tomato Basil Soup", "Italian", "35 min", 4, "🍅",
  "1 kg ripe tomatoes or 2 cans; 1 onion; 4 cloves garlic; 2 tbsp butter; 2 cups vegetable stock; 1/2 cup cream; 1 handful fresh basil; 1 tsp sugar",
  "Roast the tomatoes, onion and garlic at 200C for 25 minutes if using fresh. | Simmer with butter and stock for 10 minutes. | Blend smooth with the basil. | Stir in cream and sugar, then season and serve with grilled cheese.")

# --------------------------------------------------------- DISHES: Chicken
R("dishes", "Chicken", "Honey Garlic Chicken", "American", "30 min", 4, "🍯",
  "6 chicken thighs; 5 cloves garlic; 1/3 cup honey; 1/4 cup soy sauce; 2 tbsp rice vinegar; 1 tbsp cornstarch; Sesame seeds",
  "Sear the chicken skin side down until golden, about 6 minutes per side. | Whisk honey, soy, vinegar, garlic and cornstarch with 2 tbsp water. | Pour over the chicken and simmer until sticky and thick. | Garnish with sesame seeds and serve over rice.")
R("dishes", "Chicken", "Crispy Oven Chicken Thighs", "American", "50 min", 4, "🍗",
  "8 bone-in chicken thighs; 1 tbsp baking powder; 2 tsp smoked paprika; 2 tsp garlic powder; 1 tsp onion powder; 2 tsp salt; 1 tbsp oil",
  "Pat the chicken completely dry. | Mix baking powder with the spices and rub all over. | Rest on a rack for 30 minutes. | Roast at 220C for 40 minutes, turning once, until the skin is shatter-crisp.")
R("dishes", "Chicken", "Chicken Shawarma Plate", "Middle Eastern", "40 min", 4, "🥙",
  "700 g chicken thighs; 3 tbsp yogurt; 2 tbsp lemon juice; 1 tbsp shawarma spice; 4 cloves garlic; Pita bread; Pickled cucumbers; Garlic sauce",
  "Marinate the chicken in yogurt, lemon, garlic and spice for at least 1 hour. | Grill or pan-sear on high heat until charred at the edges. | Slice thin and serve in warm pita with pickles and garlic sauce.")
R("dishes", "Chicken", "Restaurant-Style Butter Chicken", "Indian", "50 min", 5, "🧈",
  "700 g chicken thighs; 1/2 cup yogurt; 2 tbsp garam masala; 1 can tomato puree; 1/2 cup cream; 4 tbsp butter; 1 onion; 1 tbsp ginger garlic paste; 1 tbsp kasuri methi",
  "Marinate chicken in yogurt and half the spices, then sear or grill until browned. | Cook onion and ginger garlic paste in butter, add puree and remaining spices. | Simmer 15 minutes, blend smooth and return to the pot. | Add the chicken, cream and crushed kasuri methi and simmer 10 minutes.")

# ------------------------------------------------------ DISHES: Beef & Lamb
R("dishes", "Beef & Lamb", "Crispy Edge Smash Burgers", "American", "20 min", 4, "🍔",
  "500 g beef mince 80/20; 4 burger buns; 4 slices cheese; 1 onion thinly sliced; Pickles; Burger sauce; Butter",
  "Roll the beef into 8 loose balls. | Heat a skillet until smoking hot and smash each ball flat with a stiff spatula. | Season, cook 2 minutes, flip, add cheese and cook 1 minute more. | Stack two patties on a toasted buttered bun with onions, pickles and sauce.")
R("dishes", "Beef & Lamb", "Garlic Butter Steak Bites", "American", "15 min", 3, "🥩",
  "500 g sirloin cut into cubes; 4 tbsp butter; 5 cloves garlic; 1 tbsp oil; Fresh parsley; Salt and black pepper",
  "Dry the steak and season well. | Sear in a smoking pan in batches, 1 to 2 minutes per side. | Drop the heat, add butter and garlic and baste for 30 seconds. | Finish with parsley.")
R("dishes", "Beef & Lamb", "Lamb Kofta with Mint Yogurt", "Middle Eastern", "35 min", 4, "🍢",
  "500 g minced lamb; 1 small onion grated; 3 cloves garlic; 1 tsp cumin; 1 tsp coriander; 1/2 cup chopped parsley; 1 cup yogurt; 2 tbsp chopped mint",
  "Mix lamb with onion, garlic, spices and parsley and knead well. | Shape around skewers and chill for 15 minutes. | Grill 8 to 10 minutes, turning, until charred. | Stir mint into yogurt and serve alongside.")

# ------------------------------------------------------------ DISHES: Seafood
R("dishes", "Seafood", "Lemon Butter Baked Salmon", "Mediterranean", "25 min", 4, "🐟",
  "4 salmon fillets; 4 tbsp butter melted; 4 cloves garlic; 2 lemons; 1 tsp dried oregano; Asparagus; Salt and pepper",
  "Heat the oven to 200C. | Mix butter, garlic, lemon juice and oregano. | Place salmon and asparagus on a tray and pour the butter over. | Bake 12 to 15 minutes until it flakes easily.")
R("dishes", "Seafood", "Cajun Shrimp Skillet", "Cajun", "15 min", 4, "🦐",
  "500 g large shrimp; 2 tbsp cajun seasoning; 3 tbsp butter; 3 cloves garlic; 1 lemon; Fresh parsley",
  "Toss the shrimp with seasoning. | Melt butter in a hot pan and cook garlic for 20 seconds. | Add shrimp and cook 2 minutes per side. | Finish with lemon juice and parsley.")
R("dishes", "Seafood", "Crispy Fish Tacos", "Mexican", "30 min", 4, "🌮",
  "500 g white fish; 1 cup flour; 1/2 cup cold sparkling water; 1 tsp paprika; Tortillas; Shredded cabbage; Lime crema; Pico de gallo",
  "Whisk flour, sparkling water, paprika and salt into a light batter. | Dip fish strips and fry in hot oil until golden. | Warm tortillas and fill with cabbage, fish, crema and pico.")

# --------------------------------------------------------- DISHES: Pasta
R("dishes", "Pasta & Noodles", "Creamy Garlic Parmesan Pasta", "Italian", "20 min", 4, "🍝",
  "300 g pasta; 6 cloves garlic; 2 tbsp butter; 1 cup cream; 1 cup grated parmesan; Reserved pasta water; Parsley; Black pepper",
  "Boil the pasta and reserve a cup of the cooking water. | Soften garlic in butter, add cream and simmer 3 minutes. | Stir in parmesan until smooth. | Toss with pasta, loosening with pasta water as needed.")
R("dishes", "Pasta & Noodles", "One-Pot Spaghetti Bolognese", "Italian", "35 min", 5, "🍝",
  "400 g spaghetti; 500 g beef mince; 1 onion; 3 cloves garlic; 1 jar passata; 3 cups beef stock; 1 tsp oregano; Grated parmesan",
  "Brown the mince with onion and garlic. | Add passata, stock and oregano and bring to a boil. | Break the spaghetti in half, add to the pot and simmer for 12 to 14 minutes, stirring often. | Finish with parmesan.")
R("dishes", "Pasta & Noodles", "Peanut Butter Noodles", "Asian Fusion", "15 min", 3, "🥜",
  "250 g noodles; 3 tbsp peanut butter; 2 tbsp soy sauce; 1 tbsp rice vinegar; 1 tbsp honey; 1 tsp chili crisp; 1 clove garlic; Cucumber; Spring onions",
  "Cook the noodles and rinse in warm water. | Whisk peanut butter, soy, vinegar, honey, chili and garlic with hot water to a pourable sauce. | Toss through the noodles and top with cucumber and spring onion.")
R("dishes", "Pasta & Noodles", "Baked Mac and Cheese", "American", "50 min", 6, "🧀",
  "400 g macaroni; 3 tbsp butter; 3 tbsp flour; 3 cups milk; 3 cups grated cheddar; 1 tsp mustard powder; 1/2 cup breadcrumbs",
  "Boil the macaroni 2 minutes short of done. | Make a roux with butter and flour, whisk in milk until thick. | Melt in most of the cheese and the mustard. | Combine with pasta, top with cheese and crumbs and bake at 200C for 20 minutes.")

# ----------------------------------------------------------- DISHES: Veg
R("dishes", "Vegetarian", "Weeknight Chickpea Curry", "Indian", "30 min", 4, "🫘",
  "2 cans chickpeas; 1 onion; 3 cloves garlic; 1 tbsp ginger; 1 can chopped tomatoes; 1 tbsp curry powder; 1 can coconut milk; Fresh spinach",
  "Soften onion, garlic and ginger in oil, then bloom the curry powder. | Add tomatoes and chickpeas and simmer 10 minutes. | Pour in coconut milk and wilt in the spinach. | Serve over rice with lime.")
R("dishes", "Vegetarian", "Sticky Garlic Veggie Stir-Fry", "Asian Fusion", "20 min", 3, "🥦",
  "Broccoli; 2 bell peppers; 1 carrot; 200 g mushrooms; 4 cloves garlic; 3 tbsp soy sauce; 1 tbsp maple syrup; 1 tsp cornstarch",
  "Whisk the sauce with cornstarch. | Stir-fry harder vegetables first on very high heat, then the soft ones. | Add garlic and sauce and toss until glossy.")
R("dishes", "Vegetarian", "Saag Paneer", "Indian", "35 min", 4, "🥬",
  "300 g paneer cubed; 500 g spinach; 1 onion; 3 cloves garlic; 1 tbsp ginger; 1 tsp garam masala; 1/4 cup cream; Butter",
  "Blanch the spinach and blend with a splash of water. | Fry paneer in butter until golden and set aside. | Cook the onion, garlic and ginger, add the spinach puree and garam masala. | Return paneer, stir in cream and simmer 5 minutes.")

# ------------------------------------------------------- DISHES: Snacks
R("dishes", "Snacks & Sides", "Crispy Smashed Potatoes", "American", "50 min", 4, "🥔",
  "800 g baby potatoes; 4 tbsp olive oil; 4 cloves garlic; 1 tsp rosemary; Flaky salt; Parmesan",
  "Boil potatoes until fork tender, then drain and steam dry. | Smash each one flat on a tray. | Drizzle with oil, garlic and rosemary. | Roast at 230C for 30 minutes until the edges are glass-crisp.")
R("dishes", "Snacks & Sides", "Fried Plantain with Pepper Sauce", "West African", "20 min", 4, "🍌",
  "3 ripe plantains; Oil for frying; 1 tsp salt; 3 tomatoes; 2 scotch bonnets; 1 onion",
  "Slice plantains on a slant and toss with salt. | Shallow fry until deep golden on both sides. | Blend and fry the tomato, pepper and onion for a quick sauce. | Serve hot.")
R("dishes", "Snacks & Sides", "Loaded Sheet Pan Nachos", "Mexican", "20 min", 6, "🧀",
  "1 large bag tortilla chips; 2 cups grated cheese; 1 can black beans; 1 cup salsa; Jalapenos; Sour cream; Guacamole",
  "Layer chips, beans and cheese on a tray, then repeat. | Bake at 200C for 8 minutes until bubbling. | Finish with salsa, jalapenos, sour cream and guacamole.")

# ----------------------------------------------------------- DISHES: Breakfast
R("dishes", "Breakfast", "Fluffy Buttermilk Pancakes", "American", "25 min", 4, "🥞",
  "2 cups flour; 2 tbsp sugar; 2 tsp baking powder; 1 tsp salt; 2 cups buttermilk; 2 eggs; 4 tbsp melted butter",
  "Whisk the dry ingredients. | Mix buttermilk, eggs and butter then fold in gently, leaving small lumps. | Rest 5 minutes. | Cook on a medium griddle until bubbles form, flip and cook until golden.")
R("dishes", "Breakfast", "Shakshuka", "Middle Eastern", "30 min", 3, "🍳",
  "6 eggs; 1 can crushed tomatoes; 1 onion; 1 red pepper; 3 cloves garlic; 1 tsp cumin; 1 tsp paprika; Feta; Crusty bread",
  "Soften onion and pepper, add garlic and spices. | Pour in the tomatoes and simmer 10 minutes. | Make wells and crack in the eggs. | Cover and cook until the whites are set. Top with feta.")
R("dishes", "Breakfast", "Cheesy Veggie Omelette", "French", "10 min", 1, "🥚",
  "3 eggs; 1/4 cup grated cheese; Handful of spinach; 1/4 cup diced peppers; 1 tbsp butter",
  "Whisk the eggs with a pinch of salt. | Sauté the vegetables in butter, then pour in the eggs. | Cook until almost set, scatter cheese and fold.")

# ---------------------------------------------------------------- PASTRIES
R("pastries", "Cakes", "Classic Vanilla Birthday Cake", "Bakery", "70 min", 12, "🎂",
  "2.5 cups flour; 2 tsp baking powder; 1 cup butter; 1.5 cups sugar; 4 eggs; 1 cup milk; 2 tsp vanilla; Vanilla buttercream",
  "Cream butter and sugar until pale. | Beat in eggs and vanilla one at a time. | Alternate flour and milk in three additions. | Bake in two tins at 175C for 28 minutes, cool fully and frost.")
R("pastries", "Cakes", "Molten Chocolate Lava Cakes", "French", "25 min", 4, "🍫",
  "150 g dark chocolate; 100 g butter; 2 eggs; 2 egg yolks; 1/4 cup sugar; 2 tbsp flour",
  "Melt chocolate with butter. | Whisk eggs, yolks and sugar until thick, then fold in the chocolate and flour. | Pour into greased ramekins. | Bake at 220C for 10 to 12 minutes and invert immediately.")
R("pastries", "Cookies & Bars", "Brown Butter Chocolate Chip Cookies", "American", "40 min", 18, "🍪",
  "1 cup brown butter cooled; 1 cup brown sugar; 1/2 cup white sugar; 2 eggs; 2.5 cups flour; 1 tsp baking soda; 2 cups chocolate chunks; Flaky salt",
  "Mix brown butter with both sugars, then add eggs. | Fold in flour, soda and chocolate. | Chill the dough for 30 minutes. | Bake scoops at 180C for 11 minutes and sprinkle with flaky salt.")
R("pastries", "Cookies & Bars", "Fudgy Brownies", "American", "40 min", 16, "🟫",
  "1/2 cup butter; 1 cup sugar; 2 eggs; 1/3 cup cocoa powder; 1/2 cup flour; 1/2 cup chocolate chips; Pinch of salt",
  "Melt the butter and stir in sugar and eggs. | Fold in cocoa, flour and salt. | Add the chips. | Bake in a lined 20 cm tin at 175C for 25 minutes.")
R("pastries", "Bread & Rolls", "No-Knead Crusty Bread", "European", "18 hrs", 8, "🍞",
  "3 cups bread flour; 1/4 tsp yeast; 1.5 tsp salt; 1.5 cups water",
  "Stir everything into a shaggy dough. | Cover and rest 12 to 18 hours. | Shape, rest 30 minutes, then bake inside a preheated Dutch oven at 230C for 30 minutes covered and 15 uncovered.")
R("pastries", "Bread & Rolls", "Soft Dinner Rolls", "American", "2 hrs", 12, "🥖",
  "4 cups flour; 1 cup warm milk; 2 tsp yeast; 1/4 cup sugar; 1 egg; 4 tbsp butter; 1 tsp salt",
  "Mix and knead into a smooth dough, then let rise one hour. | Divide into 12 and place in a buttered pan. | Rise 30 more minutes, bake at 190C for 18 minutes and brush with butter.")
R("pastries", "Pies & Tarts", "Apple Pie with Lattice Top", "American", "2 hrs", 8, "🥧",
  "6 apples; 2 pie crusts; 3/4 cup sugar; 2 tbsp flour; 1 tsp cinnamon; 1 tbsp lemon juice; 1 egg for wash",
  "Toss sliced apples with sugar, flour, cinnamon and lemon. | Fill the crust, weave a lattice top and brush with egg. | Bake at 200C for 20 minutes, then 180C for 40 minutes.")
R("pastries", "Puff & Filled", "Cinnamon Rolls", "American", "2.5 hrs", 12, "🌀",
  "Sweet yeast dough; 1/2 cup soft butter; 3/4 cup brown sugar; 2 tbsp cinnamon; Cream cheese frosting",
  "Roll the dough into a rectangle and spread with butter. | Scatter sugar and cinnamon and roll up tightly. | Slice into 12 and rise 30 minutes. | Bake at 180C for 22 minutes and glaze while warm.")
R("pastries", "Puff & Filled", "Puff-Puff (Nigerian Doughnuts)", "West African", "1.5 hrs", 20, "🍩",
  "3 cups flour; 1/2 cup sugar; 2 tsp yeast; 1/2 tsp nutmeg; 1 tsp salt; 1.5 cups warm water; Oil for frying",
  "Mix everything into a thick batter and rest 1 hour until bubbly. | Scoop spoonfuls into medium hot oil. | Fry, turning, until deep golden. Drain and serve warm.")
R("pastries", "Puff & Filled", "Cheese Straws", "British", "30 min", 24, "🧀",
  "1 sheet puff pastry; 1 cup grated cheddar; 1 tsp mustard; 1 egg; Smoked paprika",
  "Brush pastry with mustard and egg, then scatter cheese. | Cut into strips and twist. | Bake at 200C for 12 minutes until golden.")

# ------------------------------------------------------------------ DRINKS
R("drinks", "Smoothies", "Tropical Mango Smoothie", "Tropical", "5 min", 2, "🥭",
  "2 cups frozen mango; 1 banana; 1 cup orange juice; 1/2 cup yogurt; Honey to taste",
  "Add everything to the blender. | Blend until completely smooth. | Taste, adjust the honey and serve cold.")
R("drinks", "Smoothies", "Strawberry Banana Protein Shake", "Classic", "5 min", 1, "🍓",
  "1 cup strawberries; 1 banana; 1 cup milk; 1 scoop protein powder; Ice",
  "Blend all ingredients until thick. | Pour over more ice if you like it extra cold.")
R("drinks", "Cocktails", "Classic Mojito", "Cuban", "5 min", 1, "🍸",
  "60 ml white rum; 8 mint leaves; 2 tsp sugar; Juice of 1 lime; Soda water; Crushed ice",
  "Muddle mint, sugar and lime in a tall glass. | Add rum and ice. | Top with soda and stir gently.")
R("drinks", "Cocktails", "Spicy Margarita", "Mexican", "5 min", 1, "🍹",
  "60 ml tequila; 30 ml lime juice; 20 ml agave; 2 slices jalapeno; Tajin rim; Ice",
  "Rim the glass with Tajin. | Muddle jalapeno gently in a shaker. | Add tequila, lime, agave and ice and shake hard. | Strain over fresh ice.")
R("drinks", "Cocktails", "Sunset Sangria", "Spanish", "4 hrs", 8, "🍷",
  "1 bottle red wine; 1/4 cup brandy; 2 oranges; 1 apple; 1/4 cup sugar; Sparkling water",
  "Slice the fruit and combine with wine, brandy and sugar. | Chill at least 4 hours. | Top with sparkling water before serving.")
R("drinks", "Mocktails", "Virgin Pina Colada", "Tropical", "5 min", 2, "🍍",
  "1 cup pineapple chunks; 1/2 cup coconut cream; 1 cup ice; 1/2 cup pineapple juice",
  "Blend all ingredients until frosty. | Serve with a pineapple wedge.")
R("drinks", "Mocktails", "Sparkling Hibiscus Cooler", "West African", "20 min", 6, "🌺",
  "1 cup dried hibiscus (zobo); 1 knob ginger; 4 cloves; 1/2 cup sugar; 6 cups water; Pineapple juice; Sparkling water",
  "Simmer hibiscus, ginger and cloves in water for 15 minutes. | Strain, sweeten and chill. | Serve over ice with pineapple juice and a splash of sparkling water.")
R("drinks", "Hot Drinks", "Spiced Masala Chai", "Indian", "10 min", 2, "🫖",
  "2 cups water; 1 cup milk; 3 tsp loose black tea; 3 cardamom pods; 1 small cinnamon stick; 1 inch ginger; Sugar",
  "Simmer water with spices and ginger for 3 minutes. | Add tea and milk and simmer until dark and creamy. | Strain and sweeten.")
R("drinks", "Hot Drinks", "Thick Hot Chocolate", "European", "10 min", 2, "☕",
  "2 cups milk; 100 g dark chocolate; 1 tbsp cocoa; 1 tbsp sugar; Pinch of salt; Whipped cream",
  "Warm the milk and whisk in cocoa and sugar. | Melt in chopped chocolate on low heat. | Top with whipped cream.")
R("drinks", "Iced & Cold", "Iced Spanish Latte", "Cafe", "5 min", 1, "🧊",
  "2 shots espresso; 1/2 cup milk; 2 tbsp condensed milk; Ice",
  "Stir the condensed milk into the hot espresso. | Pour over ice and top with cold milk.")
R("drinks", "Iced & Cold", "Fresh Watermelon Lemonade", "Summer", "10 min", 6, "🍉",
  "4 cups cubed watermelon; Juice of 4 lemons; 1/3 cup sugar; 2 cups cold water; Mint",
  "Blend the watermelon and strain. | Stir in lemon juice, sugar and water. | Serve over ice with mint.")
R("drinks", "Iced & Cold", "Creamy Mango Lassi", "Indian", "5 min", 2, "🥛",
  "1 cup mango pulp; 1 cup yogurt; 1/2 cup milk; 1 tsp honey; Pinch of cardamom",
  "Blend until smooth and frothy. | Serve very cold.")

# ------------------------------------------------------------ KITCHEN HACKS
R("hacks", "Prep", "Peel a Whole Head of Garlic in 10 Seconds", "Technique", "1 min", 0, "🧄",
  "1 head of garlic; 2 matching metal bowls",
  "Break the head into cloves. | Put them in one bowl and cover with the other to make a dome. | Shake hard for 10 seconds. The skins come right off.")
R("hacks", "Prep", "Cut Onions Without Crying", "Technique", "5 min", 0, "🧅",
  "Onions; A very sharp knife; Cold water or freezer",
  "Chill the onion in the freezer for 15 minutes first. | Keep the root end intact until the last cut. | Use a very sharp knife so fewer cells burst and release fumes.")
R("hacks", "Storage", "Keep Herbs Fresh for Weeks", "Storage", "3 min", 0, "🌿",
  "Fresh herbs; Glass jar; Water; Plastic bag or paper towel",
  "Trim the stems like flowers and stand them in an inch of water. | For soft herbs, cover loosely with a bag and refrigerate. | For hardy herbs, wrap in a damp paper towel inside a container.")
R("hacks", "Storage", "Ripen Avocados and Stop Them Browning", "Storage", "2 min", 0, "🥑",
  "Avocados; Paper bag; Banana; Lemon juice",
  "Speed ripening with a banana in a closed paper bag. | Once cut, brush with lemon juice and wrap tightly with plastic touching the flesh.")
R("hacks", "Cooking", "Fix Over-Salted Soup", "Rescue", "5 min", 0, "🧂",
  "1 raw potato or splash of cream; Lemon juice or vinegar; Extra stock",
  "Add extra unsalted stock or water to dilute. | Balance with a little acid or a small spoon of sugar. | Simmer a peeled raw potato for 10 minutes, then remove.")
R("hacks", "Cooking", "Perfect Hard Boiled Eggs Every Time", "Technique", "15 min", 0, "🥚",
  "Eggs; Pot of water; Ice bath",
  "Lower eggs into boiling water. | Cook 7 minutes for jammy, 10 for firm. | Move straight into ice water for 5 minutes, then peel under running water.")
R("hacks", "Time-savers", "Freeze Fresh Ginger and Grate It Straight", "Time-saver", "2 min", 0, "🫚",
  "Fresh ginger; Freezer bag",
  "Freeze the whole knob. | Grate directly from frozen, no peeling needed. | The fibers stay in the grater and the pulp stays fresh.")
R("hacks", "Time-savers", "Meal Prep Rice in Freezer Portions", "Meal prep", "10 min", 0, "🍱",
  "Cooked rice; Freezer bags",
  "Cool the rice quickly, spread flat in bags and freeze. | Break off portions as needed and microwave with a splash of water.")
R("hacks", "Cleaning", "Deep Clean a Burnt Pot with Baking Soda", "Cleaning", "20 min", 0, "🧽",
  "Baking soda; Water; Dish soap",
  "Cover the burnt area with water and a few spoons of baking soda. | Boil for 10 minutes. | Let cool and scrub away the loosened residue.")
R("hacks", "Cleaning", "Remove Smells from a Cutting Board", "Cleaning", "5 min", 0, "🪵",
  "Coarse salt; Half a lemon",
  "Sprinkle coarse salt over the board. | Scrub with the cut side of the lemon. | Rinse and dry upright.")

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"wrote {len(items)} recipes -> {OUT}")
