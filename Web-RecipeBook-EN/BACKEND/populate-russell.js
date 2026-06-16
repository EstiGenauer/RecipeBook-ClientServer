/**
 * Populates Russell Family group with real users, recipes, messages & images.
 * Runs once on backend startup when rena@russell.com is missing.
 */
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const GROUP = 1;
const PASS = '123456';

const USERS = [
  { name: 'Rena Russell', email: 'rena@russell.com', role: 'owner' },
  { name: 'Shaindy', email: 'shaindy@russell.com', role: 'member' },
  { name: 'Devora Genauer', email: 'devora@russell.com', role: 'member' },
  { name: 'Pessy', email: 'pessy@russell.com', role: 'member' },
  { name: 'Naomi Pollak', email: 'naomi@russell.com', role: 'member' },
  { name: 'Rina Medelboam', email: 'rina@russell.com', role: 'member' },
  { name: 'Shira Friedman', email: 'shira@russell.com', role: 'member' },
  { name: 'Ahuva Dissen', email: 'ahuva@russell.com', role: 'member' },
];

const INGREDIENTS = [
  { name: 'flour', gluten: 1 },
  { name: 'sugar', sugar: 1 },
  { name: 'eggs', eggs: 1 },
  { name: 'milk', milk: 1 },
  { name: 'olive oil', gluten: 0 },
  { name: 'honey', sugar: 1 },
  { name: 'chicken', gluten: 0 },
  { name: 'potatoes', gluten: 0 },
  { name: 'onion', gluten: 0 },
  { name: 'carrots', gluten: 0 },
  { name: 'celery', gluten: 0 },
  { name: 'butter', milk: 1 },
  { name: 'chocolate chips', sugar: 1, milk: 1 },
  { name: 'lemons', gluten: 0 },
  { name: 'cream cheese', milk: 1 },
  { name: 'tomatoes', gluten: 0 },
  { name: 'cucumber', gluten: 0 },
  { name: 'parsley', gluten: 0 },
  { name: 'yeast', gluten: 0 },
  { name: 'apples', gluten: 0 },
  { name: 'beef brisket', gluten: 0 },
  { name: 'paprika', gluten: 0 },
  { name: 'walnuts', nuts: 1 },
  { name: 'cinnamon', gluten: 0 },
];

const RECIPES = [
  { user: 'rena@russell.com', folder: 'Breads & Baking', name: 'Classic Shabbat Challah', diff: 2, time: 180, servings: 3, desc: 'Soft braided challah — Rena\'s Friday tradition for three generations.', pic: 'challah.jpg', img: 'https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=800&q=80', steps: 'Dissolve yeast in warm water with a pinch of sugar\nMix flour, eggs, oil, honey and salt\nKnead 10 minutes until smooth and elastic\nLet rise 1 hour until doubled\nBraid into loaves and brush with egg wash\nBake at 350°F for 35 minutes until golden', notes: 'Brush with honey butter right out of the oven!', ings: [['flour', 4, 'cup'], ['eggs', 3, 'cup'], ['honey', 0.25, 'cup'], ['yeast', 2, 'tsp']] },
  { user: 'rena@russell.com', folder: 'Breads & Baking', name: 'Apple Strudel', diff: 3, time: 90, servings: 10, desc: 'Flaky strudel filled with cinnamon apples — a Rosh Hashanah must.', pic: 'apple-strudel.jpg', img: 'https://images.unsplash.com/photo-1535920527002-b35e00f08ccb?w=800&q=80', steps: 'Roll dough paper-thin on a floured cloth\nToss sliced apples with cinnamon and sugar\nSpread filling along the long edge\nRoll up carefully using the cloth\nBrush with butter and bake at 375°F for 45 min', notes: 'Dust with powdered sugar before serving', ings: [['apples', 6, 'cup'], ['flour', 2, 'cup'], ['butter', 0.5, 'cup'], ['cinnamon', 2, 'tsp']] },
  { user: 'shaindy@russell.com', folder: 'Desserts', name: 'Honey Cake', diff: 1, time: 70, servings: 12, desc: 'Moist spiced honey cake — Shaindy\'s signature for every simcha.', pic: 'honey-cake.jpg', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80', steps: 'Whisk honey, oil, coffee and eggs\nSift flour with baking soda and spices\nFold wet into dry until just combined\nPour into greased bundt pan\nBake at 325°F for 55-60 minutes', notes: 'Even better the next day!', ings: [['honey', 1, 'cup'], ['flour', 2, 'cup'], ['eggs', 3, 'cup'], ['sugar', 0.5, 'cup']] },
  { user: 'shaindy@russell.com', folder: 'Desserts', name: 'Walnut Rugelach', diff: 2, time: 120, servings: 48, desc: 'Crescent cookies with walnut-cinnamon filling.', pic: 'rugelach.jpg', img: 'https://images.unsplash.com/photo-1555507036-abbf1940baa6?w=800&q=80', steps: 'Make cream cheese dough and chill 2 hours\nMix walnuts, sugar and cinnamon for filling\nRoll dough into circles, spread filling, cut wedges\nRoll each wedge into a crescent\nBake at 350°F for 22 minutes', notes: 'Freeze beautifully!', ings: [['walnuts', 2, 'cup'], ['cream cheese', 8, 'oz'], ['flour', 2, 'cup'], ['butter', 1, 'cup']] },
  { user: 'devora@russell.com', folder: 'Soups & Stews', name: 'Golden Chicken Soup', diff: 1, time: 150, servings: 8, desc: 'Clear golden broth — cures everything according to Devora.', pic: 'chicken-soup.jpg', img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80', steps: 'Place chicken in a large pot with cold water\nAdd onion, carrots, celery and parsley\nSimmer gently 2 hours — never boil hard\nSkim foam from the top as it cooks\nSeason with salt and pepper to taste\nServe with lokshen or matzo balls', notes: 'The secret is low and slow', ings: [['chicken', 1, 'whole'], ['carrots', 4, 'cup'], ['celery', 4, 'stalk'], ['onion', 1, 'whole']] },
  { user: 'devora@russell.com', folder: 'Main Dishes', name: 'Slow-Cooked Brisket', diff: 2, time: 240, servings: 10, desc: 'Fork-tender brisket for holidays and family gatherings.', pic: 'brisket.jpg', img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80', steps: 'Season brisket with salt, pepper and paprika\nSear on all sides in a hot Dutch oven\nAdd onions and a cup of broth\nCover and cook at 300°F for 3-4 hours\nSlice against the grain and serve with pan juices', notes: 'Make ahead — tastes better reheated', ings: [['beef brisket', 4, 'lb'], ['onion', 3, 'cup'], ['paprika', 2, 'tbsp'], ['carrots', 2, 'cup']] },
  { user: 'pessy@russell.com', folder: 'Side Dishes', name: 'Crispy Potato Kugel', diff: 1, time: 75, servings: 12, desc: 'Crispy edges, soft center — Pessy\'s crowd-pleaser.', pic: 'potato-kugel.jpg', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80', steps: 'Grate potatoes and onion in a food processor\nMix with eggs, oil, salt and pepper\nPour into a well-oiled baking dish\nBake at 400°F for 1 hour until edges are dark gold\nLet rest 10 minutes before cutting', notes: 'Use a mandoline for best texture', ings: [['potatoes', 8, 'cup'], ['eggs', 4, 'cup'], ['onion', 1, 'cup'], ['olive oil', 0.5, 'cup']] },
  { user: 'pessy@russell.com', folder: 'Side Dishes', name: 'Crispy Latkes', diff: 2, time: 45, servings: 6, desc: 'Shredded potato pancakes fried until golden.', pic: 'latkes.jpg', img: 'https://images.unsplash.com/photo-1606491956680-009ba4e46894?w=800&q=80', steps: 'Grate potatoes and onion, squeeze out liquid\nMix with egg, flour, salt and pepper\nHeat oil in a skillet over medium-high\nSpoon batter, flatten, fry 3 min per side\nDrain on paper towels, serve with applesauce', notes: 'Keep warm in the oven at 200°F', ings: [['potatoes', 5, 'cup'], ['eggs', 2, 'cup'], ['flour', 0.25, 'cup'], ['onion', 0.5, 'cup']] },
  { user: 'naomi@russell.com', folder: 'Salads', name: 'Israeli Chopped Salad', diff: 1, time: 15, servings: 6, desc: 'Fresh diced salad — Naomi makes this every single day.', pic: 'israeli-salad.jpg', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80', steps: 'Dice tomatoes, cucumbers and peppers very small\nAdd finely chopped parsley and onion\nDress with lemon juice, olive oil and salt\nToss gently and serve immediately', notes: 'Chop everything the same size!', ings: [['tomatoes', 4, 'cup'], ['cucumber', 2, 'cup'], ['parsley', 0.5, 'cup'], ['olive oil', 3, 'tbsp']] },
  { user: 'naomi@russell.com', folder: 'Salads', name: 'Fresh Tabouleh', diff: 1, time: 25, servings: 8, desc: 'Herby bulgur salad with tons of parsley and lemon.', pic: 'tabouleh.jpg', img: 'https://images.unsplash.com/photo-1587241329711-ea4fe8f41219?w=800&q=80', steps: 'Soak bulgur in boiling water 20 minutes\nChop parsley, mint, tomatoes and cucumber fine\nDrain bulgur and fluff with a fork\nMix everything with lemon juice and olive oil\nChill 30 minutes before serving', notes: 'More parsley than bulgur!', ings: [['parsley', 3, 'cup'], ['tomatoes', 2, 'cup'], ['lemons', 2, 'whole'], ['olive oil', 0.25, 'cup']] },
  { user: 'rina@russell.com', folder: 'Main Dishes', name: 'Shabbat Roast Chicken', diff: 2, time: 90, servings: 8, desc: 'Whole roasted chicken with root vegetables — Rina\'s Friday night classic.', pic: 'roast-chicken.jpg', img: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&q=80', steps: 'Rub chicken with paprika, garlic, salt and oil\nSurround with carrots, potatoes and onion in roasting pan\nRoast at 425°F for 20 min then 375°F for 60 min\nBaste every 20 minutes with pan juices\nRest 15 minutes before carving', notes: 'Save the pan drippings for gravy!', ings: [['chicken', 1, 'whole'], ['potatoes', 6, 'cup'], ['carrots', 3, 'cup'], ['paprika', 1, 'tbsp']] },
  { user: 'rina@russell.com', folder: 'Main Dishes', name: 'Stuffed Bell Peppers', diff: 2, time: 75, servings: 6, desc: 'Rice and beef stuffed peppers baked in tomato sauce.', pic: 'stuffed-peppers.jpg', img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80', steps: 'Hollow out peppers and blanch 5 minutes\nCook rice and mix with seasoned ground beef\nStuff peppers and place in baking dish\nCover with tomato sauce and foil\nBake at 375°F for 45 minutes', notes: 'Use a mix of red and yellow peppers', ings: [['tomatoes', 2, 'cup'], ['onion', 1, 'cup'], ['carrots', 1, 'cup'], ['paprika', 1, 'tsp']] },
  { user: 'shira@russell.com', folder: 'Desserts', name: 'Perfect Chocolate Chip Cookies', diff: 1, time: 35, servings: 36, desc: 'Chewy centers, crispy edges — Shira\'s most requested recipe.', pic: 'cookies.jpg', img: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800&q=80', steps: 'Cream butter with brown and white sugar\nBeat in eggs and vanilla\nFold in flour, baking soda and chocolate chips\nChill dough 30 minutes for best results\nBake at 375°F for 10-12 minutes', notes: 'Underbake slightly for chewy cookies!', ings: [['flour', 2.25, 'cup'], ['butter', 1, 'cup'], ['chocolate chips', 2, 'cup'], ['eggs', 2, 'cup']] },
  { user: 'shira@russell.com', folder: 'Desserts', name: 'Fudgy Brownies', diff: 1, time: 50, servings: 16, desc: 'Dense, fudgy brownies with a crackly top.', pic: 'brownies.jpg', img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80', steps: 'Melt butter and chocolate together\nWhisk in eggs, sugar and vanilla\nFold in flour and cocoa powder\nPour into lined 9x13 pan\nBake at 350°F for 28-32 minutes', notes: 'A toothpick should come out with moist crumbs', ings: [['chocolate chips', 8, 'oz'], ['butter', 0.75, 'cup'], ['eggs', 4, 'cup'], ['sugar', 1.5, 'cup']] },
  { user: 'ahuva@russell.com', folder: 'Desserts', name: 'Tangy Lemon Bars', diff: 2, time: 65, servings: 16, desc: 'Buttery shortbread with bright lemon curd topping.', pic: 'lemon-bars.jpg', img: 'https://images.unsplash.com/photo-1519915028121-9d346d8a6863?w=800&q=80', steps: 'Press shortbread crust into pan, bake 20 min\nWhisk lemon juice, zest, eggs and sugar\nPour over hot crust\nBake 25 more minutes until set\nCool completely and dust with powdered sugar', notes: 'Use fresh lemons only!', ings: [['lemons', 4, 'whole'], ['flour', 2, 'cup'], ['eggs', 4, 'cup'], ['sugar', 1.5, 'cup']] },
  { user: 'ahuva@russell.com', folder: 'Desserts', name: 'New York Cheesecake', diff: 3, time: 120, servings: 12, desc: 'Creamy classic cheesecake — Ahuva\'s birthday specialty.', pic: 'cheesecake.jpg', img: 'https://images.unsplash.com/photo-1524354214219-714456566b9c?w=800&q=80', steps: 'Make graham cracker crust and press into springform\nBeat cream cheese until silky smooth\nAdd eggs one at a time, then sugar and vanilla\nPour over crust in water bath\nBake at 325°F for 55 min, cool overnight', notes: 'Never overmix after adding eggs', ings: [['cream cheese', 32, 'oz'], ['eggs', 4, 'cup'], ['sugar', 1, 'cup'], ['butter', 0.5, 'cup']] },
];

const MESSAGES = [
  { recipe: 'Classic Shabbat Challah', user: 'shaindy@russell.com', text: 'Rena, this challah is PERFECT every single week! 🍞❤️' },
  { recipe: 'Classic Shabbat Challah', user: 'devora@russell.com', text: 'I tried your recipe — my family said it tastes just like yours! [[sticker:chef]]' },
  { recipe: 'Classic Shabbat Challah', user: 'ahuva@russell.com', text: 'Can you teach me the braiding technique next Friday? 🙏' },
  { recipe: 'Honey Cake', user: 'rena@russell.com', text: 'Shaindy this is the best honey cake I\'ve ever had! 😍' },
  { recipe: 'Honey Cake', user: 'naomi@russell.com', text: 'Made it for Rosh Hashanah — everyone asked for the recipe!' },
  { recipe: 'Honey Cake', user: 'pessy@russell.com', text: 'So moist! What\'s the coffee trick? ☕' },
  { recipe: 'Golden Chicken Soup', user: 'rina@russell.com', text: 'Devora, this soup healed my cold in one bowl! 🥣💕' },
  { recipe: 'Golden Chicken Soup', user: 'shira@russell.com', text: 'The color is absolutely golden — how do you get it so clear?' },
  { recipe: 'Golden Chicken Soup', user: 'shaindy@russell.com', text: 'My kids call this "magic soup" now 😂' },
  { recipe: 'Crispy Potato Kugel', user: 'ahuva@russell.com', text: 'Pessy the crispy edges are INSANE! [[sticker:happy]]' },
  { recipe: 'Crispy Potato Kugel', user: 'devora@russell.com', text: 'I need this for every Shabbos now!' },
  { recipe: 'Israeli Chopped Salad', user: 'rena@russell.com', text: 'Naomi you make this look so easy — so fresh! 🥗' },
  { recipe: 'Israeli Chopped Salad', user: 'shira@russell.com', text: 'I eat this every day now, addicted! 🥒' },
  { recipe: 'Shabbat Roast Chicken', user: 'pessy@russell.com', text: 'Rina this chicken is restaurant quality! 👏🔥' },
  { recipe: 'Shabbat Roast Chicken', user: 'naomi@russell.com', text: 'The paprika rub is genius — wrote it down!' },
  { recipe: 'Perfect Chocolate Chip Cookies', user: 'ahuva@russell.com', text: 'Shira these are LEGENDARY! My grandkids devoured them 🍪' },
  { recipe: 'Perfect Chocolate Chip Cookies', user: 'devora@russell.com', text: 'Chewy AND crispy — how is that even possible?! [[sticker:hearts]]' },
  { recipe: 'Perfect Chocolate Chip Cookies', user: 'rina@russell.com', text: 'Can we do a cookie bake-off? I challenge you! 😄' },
  { recipe: 'Tangy Lemon Bars', user: 'shaindy@russell.com', text: 'Ahuva these are sunshine in a pan! ☀️🍋' },
  { recipe: 'Tangy Lemon Bars', user: 'shira@russell.com', text: 'The perfect balance of sweet and tart!' },
  { recipe: 'New York Cheesecake', user: 'rena@russell.com', text: 'Ahuva you OUTDID yourself! Best cheesecake ever! 🎂✨' },
  { recipe: 'New York Cheesecake', user: 'pessy@russell.com', text: 'Worth every calorie 😋 [[sticker:party]]' },
  { recipe: 'Slow-Cooked Brisket', user: 'naomi@russell.com', text: 'Devora this brisket melts in your mouth! 🥩❤️' },
  { recipe: 'Walnut Rugelach', user: 'ahuva@russell.com', text: 'Shaindy I froze a batch — still perfect after thawing!' },
  { recipe: 'Fudgy Brownies', user: 'devora@russell.com', text: 'Shira my son said these beat the bakery! 🏆' },
];

function download(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) { resolve(); return; }
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    const req = proto.get(url, { headers: { 'User-Agent': 'RecipeBook/1.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close();
        fs.unlinkSync(dest);
        download(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    });
    req.on('error', (e) => { file.close(); reject(e); });
  });
}

function nextKey(db, table, col) {
  const row = db.prepare(`SELECT MAX(${col}) as m FROM ${table}`).get();
  return (row.m || 0) + 1;
}

function allergenFlags(ing) {
  return {
    gluten: ing.gluten || 0,
    sesame: ing.sesame || 0,
    milk: ing.milk || 0,
    nuts: ing.nuts || 0,
    sugar: ing.sugar || 0,
    soy: ing.soy || 0,
    eggs: ing.eggs || 0,
  };
}

async function populateRussell(db, picturesDir) {
  if (db.prepare('SELECT 1 FROM WebUser WHERE userEmail = ?').get('rena@russell.com')) {
    console.log('Russell Family data already populated.');
    return;
  }

  console.log('Populating Russell Family with users, recipes & images...');

  // Remove old dummy Russell data
  const oldRecipeIds = db.prepare('SELECT recipeCode FROM Recipes WHERE groupCode = ?').all(GROUP).map((r) => r.recipeCode);
  for (const id of oldRecipeIds) {
    db.prepare('DELETE FROM RecipeIngredient WHERE recipeCode = ?').run(id);
    db.prepare('DELETE FROM RecipeMessages WHERE recipeCode = ?').run(id);
    db.prepare('DELETE FROM Rating WHERE recipeCode = ?').run(id);
    db.prepare('DELETE FROM FavoriteRecipes WHERE recipeCode = ?').run(id);
  }
  db.prepare('DELETE FROM Recipes WHERE groupCode = ?').run(GROUP);
  db.prepare('DELETE FROM Ingredients WHERE groupCode = ? AND ingredientsCode > 1').run(GROUP);
  db.prepare('DELETE FROM Folder WHERE groupCode = ?').run(GROUP);
  db.prepare('DELETE FROM UserGroups WHERE groupCode = ?').run(GROUP);

  // Deactivate old demo Russell members from group (keep users in DB for other groups)
  db.prepare(`UPDATE UserGroups SET userGroupStatus = 0 WHERE groupCode = ? AND userCode IN (
    SELECT userCode FROM WebUser WHERE userEmail IN ('sarah@russell.com','mike@russell.com')
  )`).run(GROUP);

  const userMap = {};
  for (const u of USERS) {
    let row = db.prepare('SELECT userCode FROM WebUser WHERE userEmail = ?').get(u.email);
    if (!row) {
      const code = nextKey(db, 'WebUser', 'userCode');
      db.prepare('INSERT INTO WebUser (userCode, userName, userEmail, userPasscode, userStatus) VALUES (?, ?, ?, ?, 1)')
        .run(code, u.name, u.email, PASS);
      row = { userCode: code };
    } else {
      db.prepare('UPDATE WebUser SET userName = ?, userPasscode = ? WHERE userCode = ?').run(u.name, PASS, row.userCode);
    }
    userMap[u.email] = row.userCode;
    const ug = nextKey(db, 'UserGroups', 'userGroupCode');
    db.prepare('INSERT INTO UserGroups (userGroupCode, userCode, groupCode, role, userGroupStatus) VALUES (?, ?, ?, ?, 1)')
      .run(ug, row.userCode, GROUP, u.role);
  }

  // Folders
  const folderNames = [...new Set(RECIPES.map((r) => r.folder))];
  const folderMap = {};
  for (const name of folderNames) {
    const code = nextKey(db, 'Folder', 'folderCode');
    db.prepare('INSERT INTO Folder (folderCode, groupCode, folderName, folderPicture) VALUES (?, ?, ?, ?)').run(code, GROUP, name, '');
    folderMap[name] = code;
  }

  // Units (ensure exist)
  const unitMap = {};
  const units = db.prepare('SELECT * FROM Yechidot WHERE groupCode = ? AND statusYechidot = 1').all(GROUP);
  for (const u of units) unitMap[u.nameYechidot.toLowerCase()] = u.codeYechidot;
  for (const [name] of [['cup', null], ['tbsp', null], ['tsp', null], ['gram', null], ['oz', null], ['lb', null], ['whole', null], ['stalk', null]]) {
    if (!unitMap[name]) {
      const c = nextKey(db, 'Yechidot', 'codeYechidot');
      db.prepare('INSERT INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES (?, ?, ?, 1)').run(c, GROUP, name);
      unitMap[name] = c;
    }
  }

  // Ingredients
  const ingMap = { 'add new ingredient': 1 };
  const sentinel = db.prepare('SELECT ingredientsCode FROM Ingredients WHERE groupCode = ? ORDER BY ingredientsCode LIMIT 1').get(GROUP);
  if (sentinel) ingMap['add new ingredient'] = sentinel.ingredientsCode;

  for (const ing of INGREDIENTS) {
    const existing = db.prepare('SELECT ingredientsCode FROM Ingredients WHERE groupCode = ? AND LOWER(ingredientName) = ? AND ingredientsStatus = 1')
      .get(GROUP, ing.name.toLowerCase());
    if (existing) {
      ingMap[ing.name.toLowerCase()] = existing.ingredientsCode;
      continue;
    }
    const a = allergenFlags(ing);
    const code = nextKey(db, 'Ingredients', 'ingredientsCode');
    db.prepare(`INSERT INTO Ingredients (ingredientsCode, groupCode, ingredientName, ingredientsStatus,
      containsGluten, containsSesame, containsMilk, containsNuts, containsSuger, containsSoy, containsEggs)
      VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`).run(
      code, GROUP, ing.name, a.gluten, a.sesame, a.milk, a.nuts, a.sugar, a.soy, a.eggs,
    );
    ingMap[ing.name.toLowerCase()] = code;
  }

  // Download images
  for (const r of RECIPES) {
    try {
      await download(r.img, path.join(picturesDir, r.pic));
    } catch (e) {
      console.warn(`Image download failed for ${r.pic}:`, e.message);
    }
  }

  const recipeMap = {};
  for (const r of RECIPES) {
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
      const uc = unitMap[unit.toLowerCase()] || unitMap.cup;
      if (!ic || !uc) continue;
      const ric = nextKey(db, 'RecipeIngredient', 'recipeIngredientCode');
      db.prepare('INSERT INTO RecipeIngredient (recipeIngredientCode, recipeCode, ingredientCode, ingredientamount, codeYechidot, recipeIngredientStatus) VALUES (?, ?, ?, ?, ?, 1)')
        .run(ric, code, ic, amount, uc);
    }
  }

  // Messages
  for (const m of MESSAGES) {
    const rc = recipeMap[m.recipe];
    const uc = userMap[m.user];
    if (!rc || !uc) continue;
    const mc = nextKey(db, 'RecipeMessages', 'messageCode');
    db.prepare('INSERT INTO RecipeMessages (messageCode, recipeCode, messagesText, userCode, messageStatus) VALUES (?, ?, ?, ?, 1)')
      .run(mc, rc, m.text, uc);
  }

  // Ratings & favorites
  const ratings = [
    ['Honey Cake', 'rena@russell.com', 5], ['Classic Shabbat Challah', 'shaindy@russell.com', 5],
    ['Golden Chicken Soup', 'rina@russell.com', 5], ['Perfect Chocolate Chip Cookies', 'ahuva@russell.com', 5],
    ['New York Cheesecake', 'pessy@russell.com', 5], ['Israeli Chopped Salad', 'devora@russell.com', 4],
    ['Crispy Potato Kugel', 'naomi@russell.com', 5], ['Fudgy Brownies', 'rina@russell.com', 4],
  ];
  for (const [rname, email, val] of ratings) {
    const rc = recipeMap[rname];
    const uc = userMap[email];
    if (!rc || !uc) continue;
    const ratingCode = nextKey(db, 'Rating', 'ratingCode');
    db.prepare('INSERT INTO Rating (ratingCode, rateValue, userCode, recipeCode, ratingStatus) VALUES (?, ?, ?, ?, 1)').run(ratingCode, val, uc, rc);
  }

  const favs = [
    ['Classic Shabbat Challah', 'shaindy@russell.com'], ['Honey Cake', 'rena@russell.com'],
    ['Golden Chicken Soup', 'devora@russell.com'], ['Perfect Chocolate Chip Cookies', 'shira@russell.com'],
    ['New York Cheesecake', 'ahuva@russell.com'], ['Israeli Chopped Salad', 'naomi@russell.com'],
  ];
  for (const [rname, email] of favs) {
    const rc = recipeMap[rname];
    const uc = userMap[email];
    if (!rc || !uc) continue;
    const fc = nextKey(db, 'FavoriteRecipes', 'favRecipeCode');
    db.prepare('INSERT INTO FavoriteRecipes (favRecipeCode, recipeCode, userCode, favRecipeStatus) VALUES (?, ?, ?, 1)').run(fc, rc, uc);
  }

  db.prepare('UPDATE Groups SET createdBy = ? WHERE groupCode = ?').run(userMap['rena@russell.com'], GROUP);

  console.log(`Russell Family ready: ${USERS.length} users, ${RECIPES.length} recipes, ${MESSAGES.length} messages`);
}

module.exports = { populateRussell };
