const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'DB');
const DB_FILE = path.join(DB_DIR, 'recipebook-en.db');
const PICTURES_DIR = path.join(__dirname, 'pictures');

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
if (!fs.existsSync(PICTURES_DIR)) fs.mkdirSync(PICTURES_DIR, { recursive: true });

const db = new Database(DB_FILE);
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(fs.readFileSync(path.join(DB_DIR, 'schema.sql'), 'utf8'));
  db.exec(fs.readFileSync(path.join(DB_DIR, 'seed.sql'), 'utf8'));
}

if (!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='Groups'").get()) {
  initDb();
} else {
  const cols = db.prepare('PRAGMA table_info(Groups)').all();
  if (!cols.some((c) => c.name === 'groupLanguage')) {
    db.exec("ALTER TABLE Groups ADD COLUMN groupLanguage TEXT NOT NULL DEFAULT 'en'");
  }
  const heGroup = db.prepare('SELECT groupCode FROM Groups WHERE groupCode = 3').get();
  if (!heGroup) {
    db.prepare(`INSERT INTO Groups (groupCode, groupName, groupPasscode, groupDescription, groupPicture, createdBy, groupStatus, groupLanguage)
      VALUES (3, ?, ?, ?, '', 1, 1, 'he')`).run('משפחת גנאור', 'genauer2024', 'ספר מתכונים משפחתי בעברית');
  } else {
    db.prepare('UPDATE Groups SET groupName = ?, groupDescription = ?, groupLanguage = ? WHERE groupCode = 3')
      .run('משפחת גנאור', 'ספר מתכונים משפחתי בעברית', 'he');
  }
  const genauer = db.prepare('SELECT userCode FROM WebUser WHERE userEmail = ?').get('genauer1997@gmail.com');
  if (!genauer) {
    const userCode = getNextKey('WebUser', 'userCode');
    db.prepare('INSERT INTO WebUser (userCode, userName, userEmail, userPasscode, userStatus) VALUES (?, ?, ?, ?, 1)')
      .run(userCode, 'אסתי גנאור', 'genauer1997@gmail.com', '123456');
    const ugCode = getNextKey('UserGroups', 'userGroupCode');
    db.prepare('INSERT INTO UserGroups (userGroupCode, userCode, groupCode, role, userGroupStatus) VALUES (?, ?, 3, ?, 1)')
      .run(ugCode, userCode, 'owner');
  } else if (!db.prepare('SELECT 1 FROM UserGroups WHERE userCode = ? AND groupCode = 3').get(genauer.userCode)) {
    const ugCode = getNextKey('UserGroups', 'userGroupCode');
    db.prepare('INSERT INTO UserGroups (userGroupCode, userCode, groupCode, role, userGroupStatus) VALUES (?, ?, 3, ?, 1)')
      .run(ugCode, genauer.userCode, 'owner');
  }
}

const { populateRussell } = require('./populate-russell');
const { seedCatalog } = require('./seed-catalog');

const russellReady = populateRussell(db, PICTURES_DIR).catch((err) => {
  console.error('Russell Family populate failed:', err);
});

try {
  seedCatalog(db);
} catch (err) {
  console.error('Catalog seed failed:', err);
}

const { populateMoreRecipes } = require('./populate-more-recipes');
const moreRecipesReady = russellReady.then(() => populateMoreRecipes(db, PICTURES_DIR)).catch((err) => {
  console.error('More recipes populate failed:', err);
});

function getNextKey(table, keyColumn) {
  const row = db.prepare(`SELECT MAX(${keyColumn}) as maxKey FROM ${table}`).get();
  return (row.maxKey || 0) + 1;
}

const boolToInt = (v) => (v ? 1 : 0);
const intToBool = (v) => !!v;

function mapUser(row) {
  if (!row) return null;
  return { ...row, userStatus: intToBool(row.userStatus) };
}

function mapGroup(row) {
  if (!row) return null;
  return { ...row, groupStatus: intToBool(row.groupStatus) };
}

function mapFolder(row) {
  return row || null;
}

function mapIngredient(row) {
  if (!row) return null;
  return {
    ...row,
    ingredientsStatus: intToBool(row.ingredientsStatus),
    containsGluten: intToBool(row.containsGluten),
    containsSesame: intToBool(row.containsSesame),
    containsMilk: intToBool(row.containsMilk),
    containsNuts: intToBool(row.containsNuts),
    containsSuger: intToBool(row.containsSuger),
    containsSoy: intToBool(row.containsSoy),
    containsEggs: intToBool(row.containsEggs),
  };
}

function mapUnit(row) {
  if (!row) return null;
  return { ...row, statusYechidot: intToBool(row.statusYechidot) };
}

function mapRecipe(row) {
  if (!row) return null;
  const user = db.prepare('SELECT * FROM WebUser WHERE userCode = ?').get(row.userCode);
  const folder = db.prepare('SELECT * FROM Folder WHERE folderCode = ?').get(row.folderCode);
  return {
    ...row,
    recipeStatus: intToBool(row.recipeStatus),
    userCode: mapUser(user),
    folderCode: mapFolder(folder),
  };
}

function mapRecipeIngredient(row) {
  if (!row) return null;
  const ingredient = db.prepare('SELECT * FROM Ingredients WHERE ingredientsCode = ?').get(row.ingredientCode);
  const unit = db.prepare('SELECT * FROM Yechidot WHERE codeYechidot = ?').get(row.codeYechidot);
  return {
    ...row,
    recipeIngredientStatus: intToBool(row.recipeIngredientStatus),
    ingredientCode: mapIngredient(ingredient),
    codeYechidot: mapUnit(unit),
  };
}

function mapMessage(row) {
  if (!row) return null;
  const recipe = db.prepare('SELECT * FROM Recipes WHERE recipeCode = ?').get(row.recipeCode);
  const user = db.prepare('SELECT * FROM WebUser WHERE userCode = ?').get(row.userCode);
  return {
    ...row,
    messageStatus: intToBool(row.messageStatus),
    recipeCode: recipe ? mapRecipe(recipe) : null,
    userCode: mapUser(user),
  };
}

function mapRating(row) {
  if (!row) return null;
  const recipe = db.prepare('SELECT * FROM Recipes WHERE recipeCode = ?').get(row.recipeCode);
  const user = db.prepare('SELECT * FROM WebUser WHERE userCode = ?').get(row.userCode);
  return {
    ...row,
    ratingStatus: intToBool(row.ratingStatus),
    recipeCode: recipe ? mapRecipe(recipe) : null,
    userCode: mapUser(user),
  };
}

function mapFavorite(row) {
  if (!row) return null;
  const recipe = db.prepare('SELECT * FROM Recipes WHERE recipeCode = ?').get(row.recipeCode);
  const user = db.prepare('SELECT * FROM WebUser WHERE userCode = ?').get(row.userCode);
  return {
    ...row,
    favRecipeStatus: intToBool(row.favRecipeStatus),
    recipeCode: recipe ? mapRecipe(recipe) : null,
    userCode: mapUser(user),
  };
}

function getRecipeIngredients(recipeCode) {
  return db.prepare(
    'SELECT * FROM RecipeIngredient WHERE recipeCode = ? AND recipeIngredientStatus = 1'
  ).all(recipeCode).map(mapRecipeIngredient);
}

function recipeHasAllergen(recipeCode, field) {
  return getRecipeIngredients(recipeCode).some((ri) => ri.ingredientCode?.[field]);
}

function filterRecipesWithoutAllergen(recipes, field) {
  return recipes.filter((r) => !recipeHasAllergen(r.recipeCode, field));
}

function recipeHasNewMessage(recipeCode, ownerUserCode) {
  return db.prepare(
    'SELECT * FROM RecipeMessages WHERE recipeCode = ? AND messageStatus = 1'
  ).all(recipeCode).some((m) => m.userCode !== ownerUserCode);
}

function ratingForRecipe(recipeCode) {
  const ratings = db.prepare(
    'SELECT rateValue FROM Rating WHERE recipeCode = ? AND ratingStatus = 1'
  ).all(recipeCode);
  if (!ratings.length) return 0;
  return Math.round(ratings.reduce((s, r) => s + r.rateValue, 0) / ratings.length);
}

function isGroupMember(userCode, groupCode) {
  return !!db.prepare(
    'SELECT 1 FROM UserGroups WHERE userCode = ? AND groupCode = ? AND userGroupStatus = 1'
  ).get(userCode, groupCode);
}

function seedGroupDefaults(groupCode, lang = 'en') {
  const { UNITS_EN, UNITS_HE } = require('./catalog-data');
  const labels = lang === 'he'
    ? { addUnit: 'הוסף יחידה חדשה', addIngredient: 'הוסף מרכיב חדש', generalFolder: 'כללי' }
    : { addUnit: 'Add new unit', addIngredient: 'Add new ingredient', generalFolder: 'General' };
  const units = lang === 'he' ? UNITS_HE : UNITS_EN;

  const yCode = getNextKey('Yechidot', 'codeYechidot');
  db.prepare('INSERT INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES (?, ?, ?, 1)').run(yCode, groupCode, labels.addUnit);
  units.forEach((name) => {
    const c = getNextKey('Yechidot', 'codeYechidot');
    db.prepare('INSERT INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES (?, ?, ?, 1)').run(c, groupCode, name);
  });
  const iCode = getNextKey('Ingredients', 'ingredientsCode');
  db.prepare(`INSERT INTO Ingredients (ingredientsCode, groupCode, ingredientName, ingredientsStatus,
    containsGluten, containsSesame, containsMilk, containsNuts, containsSuger, containsSoy, containsEggs)
    VALUES (?, ?, ?, 1, 0,0,0,0,0,0,0)`).run(iCode, groupCode, labels.addIngredient);
  const fCode = getNextKey('Folder', 'folderCode');
  db.prepare('INSERT INTO Folder (folderCode, groupCode, folderName, folderPicture) VALUES (?, ?, ?, ?)').run(fCode, groupCode, labels.generalFolder, '');
  const { seedCatalogForGroup } = require('./seed-catalog');
  seedCatalogForGroup(db, groupCode, lang);
}

module.exports = {
  db, PICTURES_DIR, russellReady, moreRecipesReady, getNextKey, boolToInt, intToBool,
  mapUser, mapGroup, mapFolder, mapIngredient, mapUnit, mapRecipe,
  mapRecipeIngredient, mapMessage, mapRating, mapFavorite,
  getRecipeIngredients, filterRecipesWithoutAllergen, recipeHasNewMessage,
  ratingForRecipe, isGroupMember, seedGroupDefaults,
};
