/**
 * Adds more Russell Family recipes with images (runs once).
 */
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const GROUP = 1;

const MORE_RECIPES = [
  { user: 'devora@russell.com', folder: 'Soups & Stews', name: 'Fluffy Matzo Ball Soup', diff: 2, time: 120, servings: 8, desc: 'Golden broth with light, fluffy matzo balls — Devora\'s Friday classic.', pic: 'matzo-soup.jpg', img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80', steps: 'Make matzo ball mix and chill 30 minutes\nSimmer chicken broth with carrots and celery\nForm matzo balls and drop into boiling broth\nCover and cook 25 minutes — do not peek!\nSeason and serve with fresh dill', notes: 'Chill the batter — it makes fluffier balls', ings: [['chicken broth', 8, 'cup'], ['carrots', 2, 'cup'], ['eggs', 2, 'cup'], ['flour', 0.5, 'cup']] },
  { user: 'shaindy@russell.com', folder: 'Desserts', name: 'Chocolate Babka', diff: 3, time: 180, servings: 16, desc: 'Swirled chocolate brioche — Shaindy\'s showstopper for every yom tov.', pic: 'babka.jpg', img: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=800&q=80', steps: 'Make enriched dough and let rise 2 hours\nRoll out and spread chocolate filling\nRoll up and twist into loaf pans\nBrush with egg wash and sprinkle streusel\nBake at 350°F for 45 minutes', notes: 'Best the day after baking!', ings: [['flour', 4, 'cup'], ['butter', 0.75, 'cup'], ['chocolate', 8, 'oz'], ['eggs', 3, 'cup']] },
  { user: 'naomi@russell.com', folder: 'Salads', name: 'Creamy Homemade Hummus', diff: 1, time: 20, servings: 8, desc: 'Silky smooth hummus with tahini and lemon — Naomi\'s daily staple.', pic: 'hummus.jpg', img: 'https://images.unsplash.com/photo-1577805944277-416e29f1dfea?w=800&q=80', steps: 'Drain chickpeas and reserve liquid\nBlend chickpeas, tahini, lemon and garlic\nStream in olive oil until silky smooth\nAdjust seasoning and consistency with reserved liquid\nServe drizzled with olive oil and paprika', notes: 'Peel the chickpeas for extra smooth hummus', ings: [['chickpeas', 2, 'cup'], ['tahini', 0.25, 'cup'], ['lemons', 2, 'whole'], ['olive oil', 3, 'tbsp']] },
  { user: 'pessy@russell.com', folder: 'Side Dishes', name: 'Spinach & Cheese Pie', diff: 2, time: 60, servings: 10, desc: 'Flaky phyllo pie packed with spinach — Pessy brings this to every potluck.', pic: 'spinach-pie.jpg', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80', steps: 'Sauté spinach and squeeze out all moisture\nMix with cream cheese, eggs, onion and nutmeg\nLayer phyllo sheets brushing each with butter\nSpread filling and fold over top layers\nBake at 375°F for 40 minutes until golden', notes: 'Dry spinach is the secret!', ings: [['spinach', 1, 'lb'], ['cream cheese', 8, 'oz'], ['eggs', 3, 'cup'], ['butter', 0.5, 'cup']] },
  { user: 'ahuva@russell.com', folder: 'Desserts', name: 'Berry Crumble', diff: 1, time: 50, servings: 8, desc: 'Warm mixed berries under buttery oat crumble — Ahuva\'s easy crowd-pleaser.', pic: 'berry-crumble.jpg', img: 'https://images.unsplash.com/photo-1535920527002-b35e00f08ccb?w=800&q=80', steps: 'Toss berries with sugar and lemon juice\nMake crumble topping with oats, flour and butter\nSpread berries in baking dish and top with crumble\nBake at 375°F for 35-40 minutes\nServe warm with vanilla ice cream', notes: 'Use a mix of blueberries, raspberries and blackberries', ings: [['blueberries', 3, 'cup'], ['flour', 1, 'cup'], ['oats', 1, 'cup'], ['butter', 0.5, 'cup']] },
  { user: 'rina@russell.com', folder: 'Main Dishes', name: 'Moroccan Couscous', diff: 2, time: 75, servings: 8, desc: 'Fragrant couscous with vegetables and warm spices — Rina\'s Moroccan Friday night.', pic: 'couscous.jpg', img: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&q=80', steps: 'Toast couscous in olive oil then steam with broth\nSauté zucchini, carrots, chickpeas with spices\nStir in raisins and toasted almonds\nFluff couscous with fork and mound on platter\nTop with vegetable mixture and serve family-style', notes: 'Use a couscoussier if you have one!', ings: [['couscous', 2, 'cup'], ['chickpeas', 1, 'cup'], ['carrots', 2, 'cup'], ['raisins', 0.5, 'cup']] },
  { user: 'shira@russell.com', folder: 'Desserts', name: 'Banana Bread', diff: 1, time: 65, servings: 10, desc: 'Moist banana bread with walnuts — Shira makes this every time bananas go brown.', pic: 'banana-bread.jpg', img: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=800&q=80', steps: 'Mash very ripe bananas with sugar and eggs\nFold in flour, baking soda and cinnamon\nStir in chopped walnuts\nPour into greased loaf pan\nBake at 350°F for 55-60 minutes', notes: 'The browner the bananas, the better!', ings: [['bananas', 4, 'cup'], ['flour', 2, 'cup'], ['walnuts', 1, 'cup'], ['eggs', 2, 'cup']] },
  { user: 'rena@russell.com', folder: 'Breads & Baking', name: 'Cinnamon French Toast', diff: 1, time: 25, servings: 6, desc: 'Thick slices soaked in custard — Rena\'s Sunday morning treat for the grandkids.', pic: 'french-toast.jpg', img: 'https://images.unsplash.com/photo-1484728790197-7a0d5a9f407a?w=800&q=80', steps: 'Whisk eggs, milk, cinnamon and vanilla\nSoak thick bread slices 30 seconds per side\nCook on buttered griddle until golden\nKeep warm in oven while cooking batches\nServe with maple syrup and berries', notes: 'Use challah or brioche for best results', ings: [['eggs', 4, 'cup'], ['milk', 1, 'cup'], ['cinnamon', 2, 'tsp'], ['butter', 3, 'tbsp']] },
  { user: 'devora@russell.com', folder: 'Main Dishes', name: 'Herb-Crusted Salmon', diff: 2, time: 35, servings: 4, desc: 'Oven-baked salmon with dill and lemon — light and elegant.', pic: 'salmon.jpg', img: 'https://images.unsplash.com/photo-1519708227418-cc8f7e86b6e4?w=800&q=80', steps: 'Mix breadcrumbs, dill, lemon zest and olive oil\nSeason salmon fillets with salt and pepper\nPress herb crust onto each fillet\nBake at 400°F for 15-18 minutes\nServe with lemon wedges and roasted asparagus', notes: 'Do not overcook — salmon should be just opaque', ings: [['salmon', 4, 'fillet'], ['parsley', 0.25, 'cup'], ['lemons', 1, 'whole'], ['olive oil', 2, 'tbsp']] },
  { user: 'naomi@russell.com', folder: 'Salads', name: 'Classic Caesar Salad', diff: 1, time: 20, servings: 6, desc: 'Crisp romaine with homemade Caesar dressing — Naomi\'s lunch favorite.', pic: 'caesar-salad.jpg', img: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800&q=80', steps: 'Whisk anchovy, garlic, lemon, egg yolk and mustard\nStream in olive oil to make creamy dressing\nToss romaine leaves with dressing and parmesan\nAdd croutons and freshly cracked pepper\nServe immediately while crisp', notes: 'Massage dressing into leaves for best flavor', ings: [['lettuce', 2, 'head'], ['parmesan cheese', 0.5, 'cup'], ['olive oil', 0.25, 'cup'], ['garlic', 2, 'clove']] },
  { user: 'shaindy@russell.com', folder: 'Breads & Baking', name: 'Garlic Knots', diff: 2, time: 90, servings: 24, desc: 'Soft pizza dough knots brushed with garlic butter — gone in minutes!', pic: 'garlic-knots.jpg', img: 'https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=800&q=80', steps: 'Make pizza dough and let rise 1 hour\nRoll into ropes and tie into knots\nBake at 425°F for 15 minutes until puffed\nBrush generously with garlic butter and parsley\nServe warm with marinara for dipping', notes: 'Double the garlic butter — trust me!', ings: [['flour', 3, 'cup'], ['yeast', 2, 'tsp'], ['garlic', 6, 'clove'], ['butter', 0.5, 'cup']] },
  { user: 'ahuva@russell.com', folder: 'Desserts', name: 'Chocolate Mousse', diff: 2, time: 45, servings: 8, desc: 'Silky dark chocolate mousse — Ahuva\'s elegant dinner party finale.', pic: 'mousse.jpg', img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80', steps: 'Melt dark chocolate and let cool slightly\nWhip cream to soft peaks separately\nFold egg yolks and sugar into chocolate\nGently fold in whipped cream\nChill 4 hours and top with chocolate shavings', notes: 'Use 70% dark chocolate for best flavor', ings: [['chocolate', 8, 'oz'], ['heavy cream', 1, 'cup'], ['eggs', 3, 'cup'], ['sugar', 0.25, 'cup']] },
];

const MORE_MESSAGES = [
  { recipe: 'Fluffy Matzo Ball Soup', user: 'rena@russell.com', text: 'Devora these matzo balls FLOAT! 🥣✨' },
  { recipe: 'Chocolate Babka', user: 'ahuva@russell.com', text: 'Shaindy I need this recipe ASAP! 😍🍫' },
  { recipe: 'Creamy Homemade Hummus', user: 'shira@russell.com', text: 'Naomi this is better than the store! 🙌' },
  { recipe: 'Berry Crumble', user: 'rina@russell.com', text: 'Ahuva the crumble topping is PERFECTION! [[sticker:hearts]]' },
  { recipe: 'Moroccan Couscous', user: 'pessy@russell.com', text: 'Rina the whole family loved this! 🇲🇦❤️' },
  { recipe: 'Banana Bread', user: 'devora@russell.com', text: 'Shira my kids asked for thirds! 🍌' },
  { recipe: 'Chocolate Mousse', user: 'shaindy@russell.com', text: 'Ahuva restaurant quality!! [[sticker:party]]' },
];

function download(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) { resolve(); return; }
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    proto.get(url, { headers: { 'User-Agent': 'RecipeBook/1.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close(); fs.unlinkSync(dest);
        download(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', reject);
  });
}

function nextKey(db, table, col) {
  return (db.prepare(`SELECT MAX(${col}) as m FROM ${table}`).get().m || 0) + 1;
}

async function populateMoreRecipes(db, picturesDir) {
  const exists = db.prepare('SELECT 1 FROM Recipes WHERE recipeName = ? AND groupCode = ?').get('Chocolate Babka', GROUP);
  if (exists) return;

  const userMap = {};
  for (const email of [...new Set(MORE_RECIPES.map((r) => r.user))]) {
    const row = db.prepare('SELECT userCode FROM WebUser WHERE userEmail = ?').get(email);
    if (row) userMap[email] = row.userCode;
  }

  const folderMap = {};
  for (const name of [...new Set(MORE_RECIPES.map((r) => r.folder))]) {
    let row = db.prepare('SELECT folderCode FROM Folder WHERE groupCode = ? AND folderName = ?').get(GROUP, name);
    if (!row) {
      const code = nextKey(db, 'Folder', 'folderCode');
      db.prepare('INSERT INTO Folder (folderCode, groupCode, folderName, folderPicture) VALUES (?, ?, ?, ?)').run(code, GROUP, name, '');
      row = { folderCode: code };
    }
    folderMap[name] = row.folderCode;
  }

  const ingRows = db.prepare('SELECT ingredientsCode, LOWER(ingredientName) as n FROM Ingredients WHERE groupCode = ? AND ingredientsStatus = 1').all(GROUP);
  const ingMap = Object.fromEntries(ingRows.map((r) => [r.n, r.ingredientsCode]));

  const unitRows = db.prepare('SELECT codeYechidot, LOWER(nameYechidot) as n FROM Yechidot WHERE groupCode = ? AND statusYechidot = 1').all(GROUP);
  const unitMap = Object.fromEntries(unitRows.map((r) => [r.n, r.codeYechidot]));

  for (const r of MORE_RECIPES) {
    try { await download(r.img, path.join(picturesDir, r.pic)); } catch (e) { console.warn(`Image failed ${r.pic}:`, e.message); }
  }

  const recipeMap = {};
  for (const r of MORE_RECIPES) {
    const code = nextKey(db, 'Recipes', 'recipeCode');
    db.prepare(`INSERT INTO Recipes (recipeCode, groupCode, recipeName, recipeDifficulty, recipePreparation,
      userCode, recipePreparationTime, recipeSarvingAmount, recipeComments, recipePicture, folderCode,
      recipeDescription, recipeNotes, recipeStatus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`).run(
      code, GROUP, r.name, r.diff, r.steps, userMap[r.user], r.time, r.servings, '',
      r.pic, folderMap[r.folder], r.desc, r.notes,
    );
    recipeMap[r.name] = code;
    for (const [ingName, amount, unit] of r.ings) {
      const ic = ingMap[ingName.toLowerCase()];
      const uc = unitMap[unit.toLowerCase()];
      if (!ic || !uc) continue;
      const ric = nextKey(db, 'RecipeIngredient', 'recipeIngredientCode');
      db.prepare('INSERT INTO RecipeIngredient (recipeIngredientCode, recipeCode, ingredientCode, ingredientamount, codeYechidot, recipeIngredientStatus) VALUES (?, ?, ?, ?, ?, 1)').run(ric, code, ic, amount, uc);
    }
  }

  for (const m of MORE_MESSAGES) {
    const rc = recipeMap[m.recipe];
    const uc = userMap[m.user];
    if (!rc || !uc) continue;
    db.prepare('INSERT INTO RecipeMessages (messageCode, recipeCode, messagesText, userCode, messageStatus) VALUES (?, ?, ?, ?, 1)')
      .run(nextKey(db, 'RecipeMessages', 'messageCode'), rc, m.text, uc);
  }

  const ratings = [
    ['Chocolate Babka', 'rena@russell.com', 5], ['Fluffy Matzo Ball Soup', 'rina@russell.com', 5],
    ['Creamy Homemade Hummus', 'devora@russell.com', 5], ['Berry Crumble', 'shira@russell.com', 4],
    ['Moroccan Couscous', 'naomi@russell.com', 5], ['Chocolate Mousse', 'pessy@russell.com', 5],
  ];
  for (const [name, email, val] of ratings) {
    const rc = recipeMap[name];
    const uc = userMap[email];
    if (!rc || !uc) continue;
    db.prepare('INSERT INTO Rating (ratingCode, rateValue, userCode, recipeCode, ratingStatus) VALUES (?, ?, ?, ?, 1)')
      .run(nextKey(db, 'Rating', 'ratingCode'), val, uc, rc);
  }

  console.log(`Added ${MORE_RECIPES.length} more Russell Family recipes`);
}

module.exports = { populateMoreRecipes };
