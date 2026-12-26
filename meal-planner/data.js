// Ingredient catalogue: id | name | category | base (g, ml, ct) | usual unit | quick-add amount | extra units (amount in base)
// "(s)" in a name marks its plural. Items in the Staples category are tracked as have / don't have.
const CATALOG = `
onion|onion(s)|Produce|ct|each|3|lb:2
garlic|garlic|Produce|ct|clove|10|head:10
potato|potato(es)|Produce|g|lb|5|each:213
sweetpot|sweet potato(es)|Produce|g|lb|3|each:250
carrot|carrot(s)|Produce|ct|each|6|lb:7
celery|celery|Produce|ct|stalk|6|bunch:9
bell|bell pepper(s)|Produce|ct|each|3|lb:2.5
broccoli|broccoli|Produce|g|lb|1.5|head:500
cabbage|cabbage|Produce|g|lb|2|head:900
greenb|green beans|Produce|g|lb|1.5|cup:110
spinach|fresh spinach|Produce|g|oz|8|cup:30
kale|kale|Produce|g|oz|8|cup:25,bunch:225
mushroom|mushrooms|Produce|g|oz|8|cup:70
tomato|fresh tomato(es)|Produce|ct|each|3|lb:3
lettuce|romaine lettuce|Produce|ct|head|1|
cucumber|cucumber(s)|Produce|ct|each|2|
avocado|avocado(s)|Produce|ct|each|2|
lemon|lemon(s)|Produce|ct|each|2|
lime|lime(s)|Produce|ct|each|2|
ginger|grated fresh ginger|Produce|ml|tbsp|3|
cilantro|cilantro|Produce|ct|bunch|1|
parsley|parsley|Produce|ct|bunch|1|
scallion|green onion(s)|Produce|ct|each|7|bunch:7
apple|apple(s)|Produce|ct|each|4|lb:2.5
banana|banana(s)|Produce|ct|each|5|lb:3
gbeef|ground beef|Meat and fish|g|lb|2|
gturkey|ground turkey|Meat and fish|g|lb|2|
chbreast|boneless chicken breast|Meat and fish|g|lb|2|each:227
chthigh|boneless chicken thighs|Meat and fish|g|lb|2.5|each:115
chuck|beef chuck roast|Meat and fish|g|lb|3.5|
porksh|pork shoulder|Meat and fish|g|lb|3.5|
chops|pork chops|Meat and fish|g|lb|3|each:227
sausage|Italian sausage|Meat and fish|g|lb|1.5|link:113
smoked|smoked sausage|Meat and fish|g|lb|1.5|
bacon|bacon|Meat and fish|g|oz|12|slice:28,lb:453.6
ham|cooked ham|Meat and fish|g|lb|1|
salmon|salmon fillet|Meat and fish|g|lb|2.25|each:170
whitefish|white fish (cod or tilapia)|Meat and fish|g|lb|2|each:170
shrimp|peeled shrimp|Meat and fish|g|lb|2|
egg|egg(s)|Fridge|ct|each|12|dozen:12
milk|milk|Fridge|ml|cup|8|gal:3785
butter|butter|Fridge|g|tbsp|16|stick:113,cup:227
cheddar|cheddar cheese|Fridge|g|oz|16|cup:113
mozz|mozzarella cheese|Fridge|g|oz|16|cup:113
parm|parmesan cheese|Fridge|g|oz|5|cup:100
feta|feta cheese|Fridge|g|oz|6|cup:150
ricotta|ricotta cheese|Fridge|g|cup|2|cup:246
sourcream|sour cream|Fridge|ml|cup|1|
yogurt|plain yogurt|Fridge|ml|cup|2|
cream|heavy cream|Fridge|ml|cup|1|
tofu|firm tofu|Fridge|g|oz|28|block:397
rice|white rice, uncooked|Grains and bread|g|cup|5|cup:185
quinoa|quinoa, uncooked|Grains and bread|g|cup|2|cup:170
pasta|short pasta|Grains and bread|g|oz|16|box:454
spag|spaghetti|Grains and bread|g|oz|16|box:454
eggnoodle|egg noodles|Grains and bread|g|oz|12|
lasagna|lasagna noodles|Grains and bread|ct|each|12|
lentils|dried lentils|Grains and bread|g|cup|2|cup:200
oats|rolled oats|Grains and bread|g|cup|5|cup:90
bread|sandwich bread|Grains and bread|ct|slice|20|loaf:20
bun|sandwich bun(s)|Grains and bread|ct|each|8|
tortf|flour tortilla(s), 8 inch|Grains and bread|ct|each|10|
tortc|corn tortilla(s)|Grains and bread|ct|each|30|
crumbs|breadcrumbs|Grains and bread|g|cup|2|cup:110
dough|pizza dough|Grains and bread|g|lb|2|
tomcan|diced tomatoes (14.5 oz)|Cans and jars|ct|can|2|
crushed|crushed tomatoes (28 oz)|Cans and jars|ct|can|1|
tomsauce|tomato sauce (15 oz)|Cans and jars|ct|can|2|
tompaste|tomato paste|Cans and jars|ml|tbsp|12|can:177
blackb|black beans (15 oz)|Cans and jars|ct|can|3|
kidney|kidney beans (15 oz)|Cans and jars|ct|can|2|
whiteb|white beans (15 oz)|Cans and jars|ct|can|2|
chickpea|chickpeas (15 oz)|Cans and jars|ct|can|3|
tuna|tuna (5 oz)|Cans and jars|ct|can|4|
coco|coconut milk (13.5 oz)|Cans and jars|ct|can|2|
broth|broth, chicken or vegetable|Cans and jars|ml|cup|8|carton:946
marinara|marinara sauce|Cans and jars|ml|cup|3|jar:710
enchs|enchilada sauce|Cans and jars|ml|cup|3|
salsa|salsa|Cans and jars|ml|cup|2|
bbq|barbecue sauce|Cans and jars|ml|cup|2|
peanutb|peanut butter|Cans and jars|ml|cup|2|
peas|frozen peas|Freezer|g|cup|3|cup:135
flour|all-purpose flour|Baking|g|cup|8|cup:125
sugar|sugar|Baking|g|cup|4|cup:200
bsugar|brown sugar|Baking|g|cup|2|cup:213
honey|honey|Baking|ml|tbsp|12|
salt|salt|Staples|ml|tsp|1|
pepper|black pepper|Staples|ml|tsp|1|
oil|cooking oil|Staples|ml|tbsp|1|
cumin|ground cumin|Staples|ml|tsp|1|
chilip|chili powder|Staples|ml|tsp|1|
paprika|smoked paprika|Staples|ml|tsp|1|
oregano|dried oregano|Staples|ml|tsp|1|
ital|Italian seasoning|Staples|ml|tsp|1|
thyme|dried thyme|Staples|ml|tsp|1|
garlicp|garlic powder|Staples|ml|tsp|1|
curry|curry powder|Staples|ml|tsp|1|
redflake|red pepper flakes|Staples|ml|tsp|1|
cinn|cinnamon|Staples|ml|tsp|1|
bay|bay leaves|Staples|ct|leaf|1|
soy|soy sauce|Staples|ml|tbsp|1|
sesame|sesame oil|Staples|ml|tbsp|1|
vinegar|cider vinegar|Staples|ml|tbsp|1|
mustard|Dijon mustard|Staples|ml|tbsp|1|
mayo|mayonnaise|Staples|ml|cup|1|
ketchup|ketchup|Staples|ml|cup|1|
worc|Worcestershire sauce|Staples|ml|tbsp|1|
cornst|cornstarch|Staples|ml|tbsp|1|
bakingp|baking powder|Staples|ml|tsp|1|
vanilla|vanilla extract|Staples|ml|tsp|1|
`;

// Meals, all for 6 servings. Three lines each:
//   id | name | type | active min | total min | plate colours (base, then toppings)
//   ingredients: "id qty unit"; a/b = either works; leading ? = optional
//   steps, separated by " / "
const RECIPES = `
chili|Beef and bean chili|Dinner|20|60|a63a1e 6b2417 f2b632 d9583a
gbeef/gturkey 2 lb; onion 1; bell 1; garlic 3; kidney/blackb 2; crushed 1; tomcan 1; broth 1 cup; chilip 3 tbsp; cumin 1 tbsp; salt 1.5 tsp; ?cheddar 4 oz
Chop the onion and pepper; mince the garlic. / Brown the meat in a large pot over medium-high heat, about 8 minutes, until no pink remains. Drain off excess fat. / Add onion and pepper and cook 5 minutes. Stir in garlic, chili powder, cumin and salt for 1 minute. / Add both tomatoes, broth and drained beans. Bring to a boil. / Simmer uncovered on low 35 minutes, stirring now and then. Top with cheddar.
spagmeat|Spaghetti with meat sauce|Dinner|20|45|f0cf7a b03a20 b03a20 fff3d6
spag/pasta 18 oz; gbeef/gturkey/sausage 1.5 lb; crushed 1; onion 1; garlic 4; tompaste 2 tbsp; ital 2 tsp; oil 1 tbsp; salt 1.5 tsp; ?parm 2 oz
Chop the onion and mince the garlic. / Brown the meat in the oil over medium-high heat, 7 minutes, until no pink remains. Add onion and cook 5 minutes. / Stir in garlic, tomato paste and Italian seasoning for 1 minute. Add crushed tomatoes and salt; simmer 25 minutes. / Meanwhile boil the pasta in salted water. / Toss pasta with sauce and top with parmesan.
sheetchick|Sheet-pan chicken, potatoes and carrots|Dinner|15|60|f3dfae c97a2b ee7f2d 5e8f3a
chthigh 2.5 lb; potato 3 lb; carrot 5; oil 3 tbsp; paprika 2 tsp; garlicp 2 tsp; thyme 1 tsp; salt 2 tsp; pepper 0.5 tsp; ?lemon 1
Heat the oven to 425°F. Cut potatoes into 1-inch chunks and carrots into thick coins. / Toss the vegetables with 2 tbsp oil and half the seasoning on two sheet pans. Roast 20 minutes. / Rub the chicken with the remaining oil and seasoning. / Turn the vegetables, set the chicken on top and roast 22 to 25 minutes more, until the chicken reaches 165°F. / Squeeze lemon over everything.
friedrice|Chicken fried rice|Dinner|30|45|f6e3b4 6da33f f2b632 d98b4a
rice 2.5 cup; chbreast/chthigh/ham/shrimp 1.5 lb; egg 4; peas 1.5 cup; carrot 2; scallion 5; garlic 3; soy 5 tbsp; sesame 1 tbsp; oil 3 tbsp
Cook the rice, then spread it on a tray to cool. Leftover cold rice works even better. / Dice the chicken and carrots; slice the green onions and mince the garlic. / Cook the chicken in 1 tbsp oil over high heat until it reaches 165°F, 6 to 7 minutes. Set aside. / Scramble the eggs in a little oil and set aside. / Fry carrots 3 minutes, add garlic and rice, and press into the hot pan until lightly crisp. / Stir in peas, chicken, eggs, soy sauce and sesame oil. Finish with green onions.
beantaco|Black bean tacos|Dinner|20|25|f0cd6b 3a2430 5e9a3b e2492d
blackb 3; tortc/tortf 12; onion 1; garlic 3; cumin 2 tsp; chilip 2 tsp; oil 2 tbsp; salsa 1 cup; cheddar/feta 6 oz; lime 1; ?avocado 2; ?cilantro 1
Dice the onion and mince the garlic. / Cook the onion in the oil 5 minutes, then add garlic and spices for 1 minute. / Add the beans with a splash of their liquid. Mash about a third of them and simmer 8 minutes. / Warm the tortillas in a dry pan. / Fill with beans, cheese, salsa and lime juice, plus avocado and cilantro.
beeftaco|Ground beef tacos|Dinner|20|25|f0cd6b 7a3b1f 6da33f e2492d
gbeef/gturkey 2 lb; tortc/tortf 12; lettuce 1; tomato 2; cheddar 6 oz; salsa 1 cup; chilip 2 tbsp; cumin 2 tsp; garlicp 1 tsp; salt 1 tsp; ?sourcream 0.5 cup
Brown the meat over medium-high heat, about 8 minutes, until no pink remains. Drain. / Stir in the spices, salt and 2/3 cup water. Simmer 5 minutes until thick. / Shred the lettuce, dice the tomatoes and grate the cheese. / Warm the tortillas and fill.
maccheese|Baked mac and cheese|Dinner|25|50|f7b733 ffd774 e08e1b c9742a
pasta 16 oz; cheddar 16 oz; milk 5 cup; butter 6 tbsp; flour 6 tbsp; crumbs 1 cup; mustard 2 tsp; salt 1.5 tsp
Heat the oven to 375°F and butter a 9×13 dish. Boil the pasta 2 minutes short of the package time. / Melt 4 tbsp butter, whisk in the flour and cook 1 minute. Slowly whisk in the milk and simmer until it coats a spoon, about 6 minutes. / Off the heat, stir in mustard, salt and most of the grated cheese. / Fold in the pasta and tip into the dish. Top with the rest of the cheese and the breadcrumbs tossed in the remaining butter, melted. / Bake 25 minutes until bubbling.
lentilsoup|Lentil and vegetable soup|Dinner|20|60|b9772f e5842f 4f8a35 8a4f1d
lentils 2.25 cup; onion 1; carrot 3; celery 3; garlic 4; tomcan 1; broth 8 cup; spinach/kale 5 oz; oil 2 tbsp; cumin 2 tsp; thyme 1 tsp; salt 1 tsp; ?lemon 1
Dice the onion, carrots and celery; mince the garlic. Rinse the lentils. / Cook the vegetables in the oil 8 minutes. Add garlic, cumin and thyme for 1 minute. / Add lentils, tomatoes and broth. Bring to a boil, then simmer partly covered 30 to 35 minutes until tender. / Stir in the greens until wilted. Season with salt and lemon. / Use vegetable broth to keep it meatless.
chickcurry|Chickpea coconut curry|Dinner|15|40|e9a72c f3d08a 4f8a35 c4531f
chickpea 3; coco 2; tomcan 1; onion 2; garlic 4; ginger 1 tbsp; curry 2 tbsp; rice 2.5 cup; spinach/kale 6 oz; oil 2 tbsp; salt 1.5 tsp; ?cilantro 1
Start the rice. Dice the onions and mince the garlic. / Cook the onions in the oil 8 minutes until golden. Add garlic, ginger and curry powder for 1 minute. / Add tomatoes, coconut milk, drained chickpeas and salt. Simmer 15 minutes. / Stir in the greens until wilted. Serve over rice with cilantro.
potroast|Pot roast with root vegetables|Dinner|25|240|7a4022 ee7f2d f0dca4 5a2c16
chuck 3.5 lb; potato 2.5 lb; carrot 6; onion 2; garlic 4; broth 3 cup; tompaste 2 tbsp; worc 2 tbsp; flour 3 tbsp; oil 2 tbsp; thyme 2 tsp; bay 2; salt 2.5 tsp
Heat the oven to 300°F. Pat the roast dry, season with salt and dust with flour. / Sear in the oil in a Dutch oven, about 5 minutes a side. Remove. / Cook the sliced onions 5 minutes. Stir in garlic and tomato paste, then broth, Worcestershire, thyme and bay. / Return the beef, cover and braise 2 hours. / Add chunks of potato and carrot, cover and cook 1¼ hours more, until everything is fork-tender. / Rest 10 minutes, discard the bay leaves and slice.
pulledpork|Slow-cooker pulled pork sandwiches|Dinner|20|500|e2b06a 8c3a1c 6b2814 d9622b
porksh 3 lb; bbq 1.5 cup; bun 6; onion 1; broth 0.5 cup; bsugar 2 tbsp; paprika 1 tbsp; garlicp 2 tsp; salt 2 tsp; ?cabbage 1 lb
Rub the pork with sugar, paprika, garlic powder and salt. / Slice the onion into the slow cooker. Add pork and broth. / Cook on low 8 hours, until it pulls apart easily. / Shred, discard the fat and stir in the barbecue sauce. / Pile onto buns with shredded cabbage.
salmonrice|Garlic butter salmon with green beans|Dinner|20|35|fbeccb f0805a 5a9a3c f7d64a
salmon/whitefish 2.25 lb; greenb/broccoli 1.5 lb; rice 2.25 cup; butter 4 tbsp; garlic 4; lemon 2; oil 1 tbsp; salt 1.5 tsp; pepper 0.5 tsp
Start the rice. Heat the oven to 400°F. / Toss the green beans with oil and a third of the salt on a sheet pan. Roast 8 minutes. / Melt the butter with minced garlic and the juice of 1 lemon. / Push the beans aside, add the fish and spoon the butter over. Roast 10 to 12 minutes, until the fish flakes and reaches 145°F. / Serve over rice with lemon wedges.
scampi|Shrimp scampi|Dinner|25|30|f4dc8c f08a63 f08a63 4f8a35
shrimp 2 lb; spag 16 oz; butter 6 tbsp; garlic 6; lemon 2; parsley 1; broth 0.75 cup; oil 2 tbsp; redflake 0.5 tsp; salt 1.5 tsp
Boil the spaghetti. Slice the garlic and chop the parsley. / Sear the shrimp in the oil in two batches, about 90 seconds a side, until pink and opaque. Remove. / Melt the butter, add garlic and pepper flakes for 1 minute. Add broth and lemon juice; simmer 3 minutes. / Toss with the pasta, shrimp, salt and parsley.
meatloaf|Meatloaf with mashed potatoes|Dinner|35|90|f7e6b8 7a3b1f 9c2f1a 5e9a3b
gbeef/gturkey 2 lb; potato 3 lb; crumbs 1 cup; egg 2; milk 1.5 cup; onion 1; ketchup 0.75 cup; worc 2 tbsp; bsugar 2 tbsp; butter 4 tbsp; garlicp 1 tsp; salt 2.5 tsp
Heat the oven to 350°F. Grate the onion. / Soak the breadcrumbs in ¾ cup milk 5 minutes. Mix gently with the meat, eggs, onion, Worcestershire, garlic powder and 1½ tsp salt. / Shape into a loaf on a lined pan. Mix the ketchup and sugar and spread half on top. / Bake 45 minutes, add the rest of the glaze and bake 15 to 20 minutes more, to 165°F. / Meanwhile boil the peeled potatoes until tender. Mash with butter, the remaining milk and salt. / Rest the loaf 10 minutes before slicing.
noodlesoup|Chicken noodle soup|Dinner|25|55|f2cf63 ee7f2d fff0c2 6da33f
chbreast/chthigh 2 lb; eggnoodle 10 oz; carrot 4; celery 4; onion 1; garlic 3; broth 10 cup; oil 1 tbsp; thyme 1 tsp; bay 2; salt 1 tsp; ?parsley 1
Dice the onion, carrots and celery; mince the garlic. / Cook them in the oil 7 minutes. / Add broth, thyme, bay and the whole chicken pieces. Simmer 18 to 20 minutes, until the chicken reaches 165°F. / Remove and shred the chicken. / Boil the noodles in the soup until tender, return the chicken, discard the bay and season.
frittata|Potato, pepper and spinach frittata|Breakfast|20|45|f9cf45 4f8a35 e2492d fff0c2
egg 12; potato 1 lb; bell 1; onion 1; spinach/kale 5 oz; cheddar/feta/mozz 4 oz; milk 0.5 cup; oil 2 tbsp; salt 1 tsp; pepper 0.5 tsp
Heat the oven to 375°F. Dice the potatoes small; slice the pepper and onion. / Cook the potatoes in the oil in a 12-inch ovenproof pan 10 minutes. Add pepper and onion for 5 minutes, then the greens until wilted. / Whisk eggs, milk, salt, pepper and most of the cheese. Pour over. / Cook 2 minutes, scatter on the rest of the cheese and bake 16 to 20 minutes until set in the center.
pancakes|Buttermilk-style pancakes|Breakfast|25|30|f3c777 d8913f ffe07a c9742a
flour 3 cup; milk 2.5 cup; egg 2; butter 6 tbsp; sugar 3 tbsp; bakingp 2 tbsp; vinegar 2 tbsp; salt 1 tsp; ?banana 2
Stir the vinegar into the milk and stand 5 minutes. / Whisk flour, sugar, baking powder and salt. / Whisk the eggs and 4 tbsp melted butter into the milk, then fold into the flour. Leave some lumps. / Cook ¼-cup scoops in the remaining butter over medium heat, 2 minutes a side. / Serve with sliced banana.
oatsovernight|Overnight oats with fruit|Breakfast|10|490|efe0c2 f7d64a d9843b fff7e6
oats 3 cup; milk 3 cup; yogurt 1.5 cup; honey 3 tbsp; banana/apple 3; cinn 1 tsp; salt 0.25 tsp; ?peanutb 0.25 cup
Stir together oats, milk, yogurt, honey, cinnamon and salt. / Divide among 6 jars and refrigerate overnight, about 8 hours. / Top with sliced fruit and peanut butter just before eating.
quesadilla|Chicken and pepper quesadillas|Lunch|25|40|e9bd6b f7b733 d9402a 5e9a3b
chbreast/chthigh 1.5 lb; tortf 12; cheddar/mozz 12 oz; bell 2; onion 1; salsa 1 cup; chilip 2 tsp; cumin 1 tsp; oil 2 tbsp; salt 1 tsp; ?sourcream 0.5 cup
Slice the chicken, peppers and onion thinly. Toss with spices and salt. / Cook in the oil over high heat, 8 to 10 minutes, until the chicken reaches 165°F. / Heat the oven to 425°F. Sandwich the filling and cheese between pairs of tortillas on two sheet pans. / Bake 12 minutes, flipping once, until crisp. Cut into wedges and serve with salsa.
bbsoup|Black bean soup|Lunch|15|40|4a2a33 fff3e0 6da33f e2492d
blackb 4; onion 1; bell 1; garlic 4; broth 5 cup; cumin 1 tbsp; oregano 1 tsp; oil 2 tbsp; lime 1; salt 1 tsp; ?sourcream 0.5 cup; ?cilantro 1
Dice the onion and pepper; mince the garlic. / Cook them in the oil 7 minutes, then add cumin and oregano for 1 minute. / Add the beans with their liquid and the broth. Simmer 20 minutes. / Blend about half until creamy. Add lime juice and salt, and top with sour cream. / Use vegetable broth to keep it meatless.
broccolichicken|Chicken and broccoli stir-fry|Dinner|30|40|fbeccb 4f8a35 c97a2b 6da33f
chbreast/chthigh 2 lb; broccoli 1.5 lb; rice 2.5 cup; garlic 4; ginger 1 tbsp; soy 8 tbsp; bsugar 3 tbsp; broth 0.75 cup; cornst 2 tbsp; sesame 1 tbsp; oil 3 tbsp
Start the rice. Slice the chicken thinly and cut the broccoli into florets. / Whisk soy sauce, sugar, broth, cornstarch and sesame oil. / Stir-fry the chicken in two batches over high heat until it reaches 165°F, about 5 minutes each. Remove. / Cook the broccoli with ¼ cup water, covered, 3 minutes. Add garlic and ginger for 1 minute. / Return the chicken, pour in the sauce and boil until glossy. Serve over rice.
tofustir|Crispy tofu and vegetable stir-fry|Dinner|30|45|fbeccb e9b96a e2492d 4f8a35
tofu 28 oz; broccoli/greenb 1 lb; bell 2; carrot 3; rice 2.5 cup; garlic 4; ginger 1 tbsp; soy 6 tbsp; honey 3 tbsp; cornst 5 tbsp; sesame 1 tbsp; oil 4 tbsp
Press the tofu 15 minutes and start the rice. Cut up the vegetables. / Cube the tofu and toss in 4 tbsp cornstarch. Fry in 3 tbsp oil until crisp on all sides, about 10 minutes. Remove. / Stir-fry the vegetables in the rest of the oil 5 minutes. Add garlic and ginger for 1 minute. / Mix soy sauce, honey, sesame oil, the last of the cornstarch and ½ cup water. Pour in and boil until thick. / Toss with the tofu and serve over rice.
sausagepasta|Sausage and pepper pasta|Dinner|25|35|f0c566 d9402a 8c3a1c f2b632
sausage/smoked 1.5 lb; pasta/spag 18 oz; bell 3; onion 1; garlic 3; marinara 3.5 cup; oil 1 tbsp; ?parm 2 oz
Boil the pasta. Slice the peppers and onion. / Remove the sausage from its casings and brown in the oil 8 minutes, breaking it up, until it reaches 160°F. / Add peppers and onion for 7 minutes, then the garlic for 1. / Add marinara, simmer 5 minutes and toss with the pasta. Top with parmesan.
lasagna|Classic lasagna|Dinner|35|100|c23f22 fff0d0 f7c95a 7d2816
lasagna 12; gbeef/sausage/gturkey 1 lb; marinara 5 cup; ricotta 2 cup; mozz 16 oz; parm 2 oz; egg 1; ital 1 tsp; salt 1 tsp
Heat the oven to 375°F. Boil the noodles until just pliable. / Brown the meat until no pink remains, drain, then stir in the marinara. / Mix ricotta, egg, Italian seasoning, salt and half the parmesan. / In a 9×13 dish, layer sauce, 4 noodles, half the ricotta and a third of the mozzarella. Repeat, then finish with noodles, sauce and the rest of the cheeses. / Cover with foil and bake 30 minutes. Uncover and bake 20 minutes more. / Rest 15 minutes before cutting.
stuffedpep|Stuffed bell peppers|Dinner|25|80|e23f2a 8a4522 fff0d0 5e9a3b
bell 6; gbeef/gturkey 1.25 lb; rice 1 cup; onion 1; garlic 3; tomsauce 2; mozz/cheddar 5 oz; ital 2 tsp; oil 1 tbsp; salt 1.5 tsp
Cook the rice. Heat the oven to 375°F. Halve and seed the peppers and lay them in a baking dish. / Brown the meat with the diced onion in the oil until no pink remains. Add garlic, Italian seasoning and salt. / Stir in the rice and one can of tomato sauce. Fill the peppers. / Pour the second can around them, cover with foil and bake 35 minutes. / Uncover, add the cheese and bake 10 minutes more.
potatosoup|Loaded potato soup|Dinner|25|50|f9e7b5 c0452b f7b733 6da33f
potato 3.5 lb; bacon 8 oz; onion 1; celery 2; garlic 3; broth 6 cup; milk 1.5 cup; flour 0.25 cup; cheddar 6 oz; sourcream 0.5 cup; salt 1 tsp; ?scallion 3
Peel and dice the potatoes. Chop the bacon, onion and celery. / Cook the bacon in a large pot until crisp. Remove, leaving 3 tbsp fat. / Cook onion and celery in the fat 6 minutes. Add garlic and flour for 1 minute. / Whisk in the broth, add potatoes and simmer 15 to 18 minutes until tender. / Mash roughly. Off the heat, stir in milk, sour cream and most of the cheese. Top with bacon, cheese and green onions.
tunacass|Tuna noodle casserole|Dinner|25|50|f5dc95 6da33f d9a066 b98a5a
tuna 4; eggnoodle/pasta 12 oz; peas 1.5 cup; mushroom 8 oz; onion 1; milk 3 cup; butter 5 tbsp; flour 0.25 cup; cheddar 6 oz; crumbs 0.75 cup; salt 1 tsp
Heat the oven to 375°F. Boil the noodles 2 minutes short of the package time. / Cook sliced mushrooms and diced onion in 4 tbsp butter 8 minutes. Stir in the flour, then slowly add the milk. Simmer until thick. / Stir in cheese, drained tuna, peas, salt and noodles. / Spread in a 9×13 dish. Top with the breadcrumbs tossed in the remaining butter, melted. / Bake 20 to 25 minutes until bubbling.
enchiladas|Chicken enchiladas|Dinner|30|65|b8391d f7b733 fff0d0 5e9a3b
chbreast/chthigh 2 lb; tortf/tortc 12; enchs 3 cup; cheddar 12 oz; blackb 1; onion 1; cumin 2 tsp; salt 1 tsp; ?sourcream 0.75 cup; ?cilantro 1
Cover the chicken with water, bring to a simmer and cook 15 to 18 minutes, to 165°F. Shred. / Heat the oven to 375°F. Mix the chicken with beans, diced onion, cumin, salt, ½ cup sauce and a third of the cheese. / Spread ½ cup sauce in a 9×13 dish. Fill, roll and pack in the tortillas seam side down. / Cover with the rest of the sauce and cheese. Bake 22 to 25 minutes. / Rest 5 minutes, then top with sour cream and cilantro.
porkapple|Pork chops with apples and cabbage|Dinner|30|40|e7d79a c9864a d8402c 9cb55a
chops 3 lb; apple 3; onion 1; cabbage 1.5 lb; butter 3 tbsp; oil 2 tbsp; broth 0.75 cup; mustard 2 tbsp; vinegar 2 tbsp; thyme 1 tsp; salt 2 tsp
Season the chops with salt and thyme. Sear in the oil in batches, 4 to 5 minutes a side. Remove. / Melt the butter and cook sliced onion and cabbage 8 minutes. Add sliced apples for 4 minutes. / Stir in broth, mustard and vinegar. / Nestle the chops back in and simmer until they reach 145°F, about 4 minutes. Rest 3 minutes.
sausagecabbage|Smoked sausage, cabbage and potato skillet|Dinner|25|45|e3d38a a5381f f0dca4 9cb55a
smoked/sausage 1.5 lb; cabbage 2 lb; potato 1.5 lb; onion 1; garlic 3; butter 2 tbsp; oil 2 tbsp; paprika 2 tsp; vinegar 1 tbsp; salt 1 tsp
Slice the sausage; dice the potatoes small; chop the cabbage and onion. / Brown the sausage in 1 tbsp oil until cooked through. Remove. / Cook the potatoes in the rest of the oil, covered, 10 minutes, stirring twice. / Add butter, onion and cabbage and cook 10 to 12 minutes until tender. / Stir in garlic, paprika, salt, vinegar and the sausage for 2 minutes.
beanpasta|White bean and kale pasta|Dinner|20|30|f3dc9b 4f8a35 fff7e0 f7d64a
whiteb/chickpea 2; pasta 16 oz; kale/spinach 8 oz; garlic 5; parm 3 oz; lemon 1; oil 4 tbsp; redflake 0.5 tsp; salt 1.5 tsp
Boil the pasta and save 1½ cups of its water. / Warm sliced garlic and pepper flakes in the oil 2 minutes. / Add chopped greens and salt and cook 4 minutes. Add drained beans and 1 cup pasta water. Mash a few beans to thicken. / Toss with pasta, parmesan and lemon, loosening with more water.
shakshuka|Shakshuka with toast|Breakfast|20|40|cf3a1c fffbe8 fffbe8 5e9a3b
egg 12; crushed 1; bell 2; onion 1; garlic 4; feta 4 oz; bread 12; oil 3 tbsp; cumin 2 tsp; paprika 2 tsp; salt 1.5 tsp; ?parsley 1
Dice the peppers and onion; mince the garlic. / Cook them in the oil in a very wide pan (or two pans) 10 minutes. Add garlic, cumin and paprika for 1 minute. / Add tomatoes and salt; simmer 10 minutes. / Make 12 wells and crack in the eggs. Cover and cook 7 to 9 minutes, until whites and yolks are firm. / Top with feta and parsley. Serve with toast.
peanutnoodle|Cold peanut noodles|Lunch|20|25|dca25a ee7f2d 6da33f fff0d0
spag 18 oz; peanutb 0.75 cup; soy 6 tbsp; lime 2; honey 2 tbsp; sesame 2 tbsp; garlic 2; carrot 3; cucumber 1; scallion 4; ?redflake 0.5 tsp
Boil the spaghetti, saving ½ cup of the water, then rinse it cold. / Whisk peanut butter, soy sauce, lime juice, honey, sesame oil and grated garlic with the warm pasta water. / Cut the carrots and cucumber into matchsticks and slice the green onions. / Toss everything together.
fishtaco|Fish tacos with lime slaw|Dinner|25|35|f3cf72 f3e4cf b9c96a e2492d
whitefish/shrimp 2 lb; tortc/tortf 12; cabbage 1 lb; lime 2; mayo 0.5 cup; sourcream/yogurt 0.5 cup; chilip 1 tbsp; cumin 1 tsp; garlicp 1 tsp; oil 2 tbsp; salt 1.5 tsp; ?avocado 2; ?cilantro 1
Heat the oven to 425°F. Rub the fish with oil, spices and 1 tsp salt. / Shred the cabbage. Mix the mayonnaise, sour cream, lime juice and remaining salt, and toss half with the cabbage. / Bake the fish 10 to 12 minutes, until it flakes and reaches 145°F. / Warm the tortillas. Fill with fish and slaw and drizzle with the rest of the sauce.
sweetbowl|Sweet potato and black bean bowls|Dinner|20|50|fbeccb ee7a2b 3a2430 7fb04a
sweetpot 2.5 lb; blackb 3; rice/quinoa 2 cup; salsa 1 cup; lime 2; oil 3 tbsp; cumin 2 tsp; paprika 2 tsp; salt 1.5 tsp; avocado 2; ?feta 4 oz
Heat the oven to 425°F. Cut the sweet potatoes into ¾-inch cubes. / Toss with oil, spices and 1 tsp salt. Roast on two pans 30 minutes, turning once. / Cook the rice. / Warm the drained beans with the salsa and remaining salt. / Build bowls and top with avocado and lime.
grilledcheese|Tomato soup and grilled cheese|Lunch|30|45|d8401f f0c063 f7b733 fff0d0
bread 12; cheddar/mozz 12 oz; butter 8 tbsp; crushed 2; onion 1; garlic 3; broth 3 cup; cream/milk 0.75 cup; sugar 1 tbsp; salt 1.5 tsp
Cook chopped onion in 2 tbsp butter 7 minutes, then add garlic for 1 minute. / Add tomatoes, broth, sugar and salt. Simmer 20 minutes. / Meanwhile butter the bread and build 6 sandwiches. Cook over medium-low heat, 3 to 4 minutes a side. / Blend the soup smooth and stir in the cream off the heat. / Use vegetable broth to keep it meatless.
burrito|Breakfast burritos|Breakfast|35|45|eac07a f9cf45 a5381f 5e9a3b
egg 12; tortf 6; sausage/bacon/ham 1 lb; potato 1 lb; cheddar 6 oz; salsa 0.75 cup; oil 2 tbsp; salt 1 tsp
Dice the potatoes small and fry in the oil, covered, 12 to 15 minutes until crisp. / Cook the sausage separately until it reaches 160°F. / Beat the eggs with the salt and scramble until set. / Warm the tortillas, fill, add cheese and salsa and roll. / To freeze: cool, wrap in foil and keep up to 3 months.
greekbowl|Greek chicken bowls|Dinner|25|65|fbeccb d29a50 5e9a3b e2492d
chthigh/chbreast 2.25 lb; yogurt 1.5 cup; lemon 2; garlic 4; cucumber 2; tomato 3; feta 5 oz; rice/quinoa 2.25 cup; oregano 1 tbsp; oil 3 tbsp; salt 2 tsp
Mix ½ cup yogurt with half the lemon, garlic, oregano, oil and salt. Coat the chicken and chill 30 minutes. / Start the rice. / Broil or grill the chicken 6 to 7 minutes a side, to 165°F. Rest and slice. / Stir the remaining yogurt with grated cucumber (use one), garlic, lemon and salt. / Dice the tomatoes and the other cucumber. Build bowls and add feta and sauce.
pizza|Sheet-pan pizza|Dinner|20|50|e9b45c d8401f fff0c8 5a7f33
dough 2 lb; marinara 1.25 cup; mozz 16 oz; oil 3 tbsp; ital 1 tsp; ?mushroom 4 oz; ?bell 1; ?parm 1 oz
Bring the dough to room temperature, about 20 minutes. Heat the oven to 475°F. / Oil a large rimmed sheet pan and stretch the dough to the edges. / Spread on the sauce and cheese, sprinkle with Italian seasoning and add toppings. / Bake 15 to 18 minutes until deep golden underneath.
frenchtoast|French toast|Breakfast|25|30|e8b255 c9762f ffe07a fff0d0
bread 12; egg 5; milk 1.25 cup; butter 3 tbsp; sugar 1 tbsp; cinn 1 tsp; vanilla 2 tsp; salt 0.25 tsp; ?banana/apple 2
Whisk eggs, milk, sugar, cinnamon, vanilla and salt in a wide dish. / Soak the bread about 20 seconds a side. / Cook in butter over medium heat, 3 minutes a side, until golden and set in the middle. / Keep warm in a 200°F oven and serve with fruit.
`;

// A made-up kitchen for trying the app: id qty unit [days until use-by]
const SAMPLE = `gbeef 2.5 lb 2;chthigh 2.5 lb 3;egg 12;milk 6 cup 5;butter 16 tbsp;cheddar 14 oz;mozz 8 oz;onion 5;garlic 12;potato 5 lb;carrot 7;celery 4;bell 3 each 4;spinach 8 oz 2;lemon 2;rice 6 cup;spag 18 oz;pasta 16 oz;flour 6 cup;sugar 3 cup;bread 14 slice;crumbs 2 cup;tortc 14;crushed 2;tomcan 3;blackb 3;kidney 2;chickpea 3;coco 1;broth 8 cup;salsa 2 cup;peas 2 cup;lime 1`;
