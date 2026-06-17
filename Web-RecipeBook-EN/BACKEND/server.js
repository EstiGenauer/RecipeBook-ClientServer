const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const {
  db, PICTURES_DIR, russellReady, moreRecipesReady, getNextKey, boolToInt,
  mapUser, mapGroup, mapFolder, mapIngredient, mapUnit, mapRecipe,
  mapRecipeIngredient, mapMessage, mapRating, mapFavorite,
  getRecipeIngredients, filterRecipesWithoutAllergen, recipeHasNewMessage,
  ratingForRecipe, isGroupMember, seedGroupDefaults,
} = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use('/pictures', express.static(PICTURES_DIR));

function getGroupContext(req, res) {
  const groupCode = parseInt(req.headers['x-group-code']);
  const userCode = parseInt(req.headers['x-user-code']);
  if (!groupCode || !userCode) {
    res.status(400).json({ error: 'Group and user required. Select a recipe book first.' });
    return null;
  }
  if (!isGroupMember(userCode, groupCode)) {
    res.status(403).json({ error: 'You are not a member of this recipe book.' });
    return null;
  }
  return { groupCode, userCode };
}

function applyRecipeFilters(recipes, query) {
  let result = recipes;
  if (query.search) {
    const s = query.search.toLowerCase();
    result = result.filter((r) => {
      const name = (r.recipeName || '').toLowerCase();
      const desc = (r.recipeDescription || '').toLowerCase();
      const comments = (r.recipeComments || '').toLowerCase();
      const folder = (r.folderCode?.folderName || '').toLowerCase();
      return name.includes(s) || desc.includes(s) || comments.includes(s) || folder.includes(s);
    });
  }
  if (query.withoutGluten === 'true') result = filterRecipesWithoutAllergen(result, 'containsGluten');
  if (query.withoutSesame === 'true') result = filterRecipesWithoutAllergen(result, 'containsSesame');
  if (query.withoutMilk === 'true') result = filterRecipesWithoutAllergen(result, 'containsMilk');
  if (query.withoutNuts === 'true') result = filterRecipesWithoutAllergen(result, 'containsNuts');
  if (query.withoutSugar === 'true') result = filterRecipesWithoutAllergen(result, 'containsSuger');
  if (query.withoutSoy === 'true') result = filterRecipesWithoutAllergen(result, 'containsSoy');
  if (query.withoutEggs === 'true') result = filterRecipesWithoutAllergen(result, 'containsEggs');
  return result;
}

// ─── Auth ───
app.post('/api/auth/login', (req, res) => {
  const { userEmail, userPasscode } = req.body;
  const row = db.prepare(
    'SELECT * FROM WebUser WHERE userEmail = ? AND userPasscode = ? AND userStatus = 1'
  ).get(userEmail, userPasscode);
  if (!row) return res.status(401).json({ error: 'Invalid email or password' });
  const groups = db.prepare(`
    SELECT g.*, ug.role FROM Groups g
    JOIN UserGroups ug ON ug.groupCode = g.groupCode
    WHERE ug.userCode = ? AND ug.userGroupStatus = 1 AND g.groupStatus = 1
    ORDER BY g.groupName
  `).all(row.userCode).map((r) => ({ ...mapGroup(r), role: r.role }));
  res.json({ user: mapUser(row), groups });
});

app.post('/api/auth/register', (req, res) => {
  const { userName, userEmail, userPasscode } = req.body;
  if (db.prepare('SELECT * FROM WebUser WHERE userEmail = ?').get(userEmail)) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  const userCode = getNextKey('WebUser', 'userCode');
  db.prepare(
    'INSERT INTO WebUser (userCode, userName, userEmail, userPasscode, userStatus) VALUES (?, ?, ?, ?, 1)'
  ).run(userCode, userName, userEmail, userPasscode);
  const user = mapUser(db.prepare('SELECT * FROM WebUser WHERE userCode = ?').get(userCode));
  res.json({ user, groups: [] });
});

// ─── Groups ───
app.get('/api/groups/my/:userCode', (req, res) => {
  const groups = db.prepare(`
    SELECT g.*, ug.role FROM Groups g
    JOIN UserGroups ug ON ug.groupCode = g.groupCode
    WHERE ug.userCode = ? AND ug.userGroupStatus = 1 AND g.groupStatus = 1
    ORDER BY g.groupName
  `).all(req.params.userCode).map((r) => ({ ...mapGroup(r), role: r.role }));
  res.json(groups);
});

app.post('/api/groups/create', (req, res) => {
  const { userCode, groupName, groupPasscode, groupDescription, groupLanguage } = req.body;
  if (!groupName?.trim() || !groupPasscode?.trim()) {
    return res.status(400).json({ error: 'Group name and password are required' });
  }
  const lang = groupLanguage === 'he' ? 'he' : 'en';
  if (db.prepare('SELECT * FROM Groups WHERE groupName = ?').get(groupName.trim())) {
    return res.status(400).json({ error: 'A group with this name already exists' });
  }
  const groupCode = getNextKey('Groups', 'groupCode');
  db.prepare(
    'INSERT INTO Groups (groupCode, groupName, groupPasscode, groupDescription, createdBy, groupStatus, groupLanguage) VALUES (?, ?, ?, ?, ?, 1, ?)'
  ).run(groupCode, groupName.trim(), groupPasscode, groupDescription || '', userCode, lang);
  const ugCode = getNextKey('UserGroups', 'userGroupCode');
  db.prepare('INSERT INTO UserGroups (userGroupCode, userCode, groupCode, role, userGroupStatus) VALUES (?, ?, ?, ?, 1)').run(ugCode, userCode, groupCode, 'owner');
  seedGroupDefaults(groupCode, lang);
  const group = mapGroup(db.prepare('SELECT * FROM Groups WHERE groupCode = ?').get(groupCode));
  res.json({ ...group, role: 'owner' });
});

app.post('/api/groups/join', (req, res) => {
  const { userCode, groupName, groupPasscode } = req.body;
  const group = db.prepare('SELECT * FROM Groups WHERE groupName = ? AND groupStatus = 1').get(groupName?.trim());
  if (!group) return res.status(404).json({ error: 'Recipe book not found. Check the group name.' });
  if (group.groupPasscode !== groupPasscode) {
    return res.status(401).json({ error: 'Incorrect group password' });
  }
  const existing = db.prepare('SELECT * FROM UserGroups WHERE userCode = ? AND groupCode = ?').get(userCode, group.groupCode);
  if (existing) {
    if (existing.userGroupStatus) {
      return res.json({ ...mapGroup(group), role: existing.role, alreadyMember: true });
    }
    db.prepare('UPDATE UserGroups SET userGroupStatus = 1 WHERE userGroupCode = ?').run(existing.userGroupCode);
    return res.json({ ...mapGroup(group), role: existing.role });
  }
  const ugCode = getNextKey('UserGroups', 'userGroupCode');
  db.prepare('INSERT INTO UserGroups (userGroupCode, userCode, groupCode, role, userGroupStatus) VALUES (?, ?, ?, ?, 1)').run(ugCode, userCode, group.groupCode, 'member');
  res.json({ ...mapGroup(group), role: 'member' });
});

app.put('/api/users/:code', (req, res) => {
  const { userName, userPasscode, userEmail, userStatus } = req.body;
  db.prepare('UPDATE WebUser SET userName=?, userPasscode=?, userEmail=?, userStatus=? WHERE userCode=?').run(
    userName, userPasscode, userEmail, boolToInt(userStatus ?? true), req.params.code
  );
  res.json(mapUser(db.prepare('SELECT * FROM WebUser WHERE userCode = ?').get(req.params.code)));
});

function folderWithCount(row) {
  if (!row) return null;
  const count = db.prepare('SELECT COUNT(*) as c FROM Recipes WHERE folderCode = ? AND recipeStatus = 1').get(row.folderCode);
  return { ...mapFolder(row), recipeCount: count?.c || 0 };
}

// ─── Folders ───
app.get('/api/folders', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const rows = db.prepare('SELECT * FROM Folder WHERE groupCode = ? ORDER BY folderName').all(ctx.groupCode);
  res.json(rows.map(folderWithCount));
});

app.get('/api/folders/favorites/:userCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const rows = db.prepare(`
    SELECT DISTINCT f.* FROM Folder f
    JOIN Recipes r ON r.folderCode = f.folderCode
    JOIN FavoriteRecipes fr ON fr.recipeCode = r.recipeCode
    WHERE fr.userCode = ? AND fr.favRecipeStatus = 1 AND r.recipeStatus = 1 AND f.groupCode = ?
  `).all(req.params.userCode, ctx.groupCode);
  res.json(rows.map(folderWithCount));
});

app.get('/api/folders/my-recipes/:userCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const rows = db.prepare(`
    SELECT DISTINCT f.* FROM Folder f JOIN Recipes r ON r.folderCode = f.folderCode
    WHERE r.userCode = ? AND r.recipeStatus = 1 AND f.groupCode = ?
  `).all(req.params.userCode, ctx.groupCode);
  res.json(rows.map(folderWithCount));
});

app.get('/api/folders/new-messages/:userCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const recipes = db.prepare('SELECT * FROM Recipes WHERE userCode = ? AND recipeStatus = 1 AND groupCode = ?').all(req.params.userCode, ctx.groupCode);
  const codes = new Set();
  recipes.forEach((r) => { if (recipeHasNewMessage(r.recipeCode, r.userCode)) codes.add(r.folderCode); });
  res.json([...codes].map((c) => folderWithCount(db.prepare('SELECT * FROM Folder WHERE folderCode = ?').get(c))));
});

app.get('/api/folders/check-duplicate/:name', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const row = db.prepare('SELECT * FROM Folder WHERE folderName = ? AND groupCode = ?').get(req.params.name, ctx.groupCode);
  res.json({ duplicate: !!row });
});

app.post('/api/folders', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const folderCode = getNextKey('Folder', 'folderCode');
  db.prepare('INSERT INTO Folder (folderCode, groupCode, folderName, folderPicture) VALUES (?, ?, ?, ?)').run(
    folderCode, ctx.groupCode, req.body.folderName, req.body.folderPicture || ''
  );
  res.json(mapFolder(db.prepare('SELECT * FROM Folder WHERE folderCode = ?').get(folderCode)));
});

// ─── Recipes ───
app.get('/api/recipes', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  let recipes = db.prepare('SELECT * FROM Recipes WHERE groupCode = ? AND recipeStatus = 1 ORDER BY recipeName').all(ctx.groupCode).map(mapRecipe);
  recipes = applyRecipeFilters(recipes, req.query);
  res.json(recipes.map((r) => ({
    ...r,
    averageRating: ratingForRecipe(r.recipeCode),
    hasNewMessage: req.query.userCode ? recipeHasNewMessage(r.recipeCode, parseInt(req.query.userCode)) : false,
  })));
});

app.get('/api/recipes/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const row = db.prepare('SELECT * FROM Recipes WHERE recipeCode = ? AND groupCode = ?').get(req.params.code, ctx.groupCode);
  if (!row) return res.status(404).json({ error: 'Recipe not found' });
  const recipe = mapRecipe(row);
  res.json({ ...recipe, averageRating: ratingForRecipe(recipe.recipeCode), ingredients: getRecipeIngredients(recipe.recipeCode) });
});

app.get('/api/recipes/check-name/:name', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const row = db.prepare('SELECT * FROM Recipes WHERE recipeName = ? AND groupCode = ?').get(req.params.name, ctx.groupCode);
  res.json({ duplicate: !!row });
});

app.get('/api/recipes/folder/:folderCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  let recipes = db.prepare('SELECT * FROM Recipes WHERE folderCode = ? AND groupCode = ? AND recipeStatus = 1 ORDER BY recipeName').all(req.params.folderCode, ctx.groupCode).map(mapRecipe);
  recipes = applyRecipeFilters(recipes, req.query);
  res.json(recipes.map((r) => ({ ...r, averageRating: ratingForRecipe(r.recipeCode), hasNewMessage: req.query.userCode ? recipeHasNewMessage(r.recipeCode, parseInt(req.query.userCode)) : false })));
});

app.get('/api/recipes/my/:userCode/folder/:folderCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  let recipes = db.prepare('SELECT * FROM Recipes WHERE userCode = ? AND folderCode = ? AND groupCode = ? AND recipeStatus = 1').all(req.params.userCode, req.params.folderCode, ctx.groupCode).map(mapRecipe);
  recipes = applyRecipeFilters(recipes, req.query);
  res.json(recipes.map((r) => ({ ...r, averageRating: ratingForRecipe(r.recipeCode) })));
});

app.get('/api/favorites/my/:userCode/folder/:folderCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  let rows = db.prepare(`
    SELECT r.* FROM Recipes r JOIN FavoriteRecipes fr ON fr.recipeCode = r.recipeCode
    WHERE fr.userCode = ? AND fr.favRecipeStatus = 1 AND r.recipeStatus = 1 AND r.folderCode = ? AND r.groupCode = ?
  `).all(req.params.userCode, req.params.folderCode, ctx.groupCode);
  let recipes = rows.map(mapRecipe);
  recipes = applyRecipeFilters(recipes, req.query);
  res.json(recipes.map((r) => ({ ...r, averageRating: ratingForRecipe(r.recipeCode) })));
});

app.get('/api/recipes/new-messages/:userCode/folder/:folderCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const rows = db.prepare('SELECT * FROM Recipes WHERE userCode = ? AND folderCode = ? AND groupCode = ? AND recipeStatus = 1').all(req.params.userCode, req.params.folderCode, ctx.groupCode);
  let recipes = rows.filter((r) => recipeHasNewMessage(r.recipeCode, r.userCode)).map(mapRecipe);
  recipes = applyRecipeFilters(recipes, req.query);
  res.json(recipes.map((r) => ({ ...r, averageRating: ratingForRecipe(r.recipeCode) })));
});

app.post('/api/recipes', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const d = req.body;
  const recipeCode = getNextKey('Recipes', 'recipeCode');
  const userCode = typeof d.userCode === 'object' ? d.userCode.userCode : d.userCode;
  const folderCode = typeof d.folderCode === 'object' ? d.folderCode.folderCode : d.folderCode;
  db.prepare(`INSERT INTO Recipes (recipeCode, groupCode, recipeName, recipeDifficulty, recipePreparation, userCode,
    recipePreparationTime, recipeSarvingAmount, recipeComments, recipePicture, folderCode, recipeDescription, recipeNotes, recipeStatus)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`).run(
    recipeCode, ctx.groupCode, d.recipeName, d.recipeDifficulty || 1, d.recipePreparation || '',
    userCode, d.recipePreparationTime || 0, d.recipeSarvingAmount || 1, d.recipeComments || '',
    d.recipePicture || '', folderCode, d.recipeDescription || '', d.recipeNotes || ''
  );
  if (d.ingredients?.length) {
    const ins = db.prepare('INSERT INTO RecipeIngredient (recipeIngredientCode, recipeCode, ingredientCode, ingredientamount, codeYechidot, recipeIngredientStatus) VALUES (?, ?, ?, ?, ?, 1)');
    d.ingredients.forEach((ing) => {
      const code = getNextKey('RecipeIngredient', 'recipeIngredientCode');
      const ic = typeof ing.ingredientCode === 'object' ? ing.ingredientCode.ingredientsCode : ing.ingredientCode;
      const uc = typeof ing.codeYechidot === 'object' ? ing.codeYechidot.codeYechidot : ing.codeYechidot;
      ins.run(code, recipeCode, ic, ing.ingredientamount || 0, uc);
    });
  }
  res.json(mapRecipe(db.prepare('SELECT * FROM Recipes WHERE recipeCode = ?').get(recipeCode)));
});

app.put('/api/recipes/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const d = req.body;
  const userCode = typeof d.userCode === 'object' ? d.userCode.userCode : d.userCode;
  const folderCode = typeof d.folderCode === 'object' ? d.folderCode.folderCode : d.folderCode;
  db.prepare(`UPDATE Recipes SET recipeName=?, recipeDifficulty=?, recipePreparation=?, userCode=?,
    recipePreparationTime=?, recipeSarvingAmount=?, recipeComments=?, recipePicture=?, folderCode=?, recipeDescription=?, recipeNotes=?, recipeStatus=?
    WHERE recipeCode=? AND groupCode=?`).run(
    d.recipeName, d.recipeDifficulty, d.recipePreparation, userCode, d.recipePreparationTime, d.recipeSarvingAmount,
    d.recipeComments || '', d.recipePicture || '', folderCode, d.recipeDescription || '', d.recipeNotes || '',
    boolToInt(d.recipeStatus ?? true), req.params.code, ctx.groupCode
  );
  if (d.ingredients) {
    db.prepare('DELETE FROM RecipeIngredient WHERE recipeCode = ?').run(req.params.code);
    const ins = db.prepare('INSERT INTO RecipeIngredient (recipeIngredientCode, recipeCode, ingredientCode, ingredientamount, codeYechidot, recipeIngredientStatus) VALUES (?, ?, ?, ?, ?, 1)');
    d.ingredients.forEach((ing) => {
      const code = getNextKey('RecipeIngredient', 'recipeIngredientCode');
      const ic = typeof ing.ingredientCode === 'object' ? ing.ingredientCode.ingredientsCode : ing.ingredientCode;
      const uc = typeof ing.codeYechidot === 'object' ? ing.codeYechidot.codeYechidot : ing.codeYechidot;
      ins.run(code, req.params.code, ic, ing.ingredientamount || 0, uc);
    });
  }
  res.json(mapRecipe(db.prepare('SELECT * FROM Recipes WHERE recipeCode = ?').get(req.params.code)));
});

app.delete('/api/recipes/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  db.prepare('UPDATE Recipes SET recipeStatus = 0 WHERE recipeCode = ? AND groupCode = ?').run(req.params.code, ctx.groupCode);
  res.json({ success: true });
});

app.post('/api/recipes/:code/mark-messages-read', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  db.prepare('UPDATE RecipeMessages SET messageStatus = 0 WHERE recipeCode = ?').run(req.params.code);
  res.json({ success: true });
});

// ─── Ingredients & Units (group-scoped) ───
app.get('/api/ingredients', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const group = db.prepare('SELECT groupLanguage FROM Groups WHERE groupCode = ?').get(ctx.groupCode);
  const locale = group?.groupLanguage === 'he' ? 'he' : 'en';
  const all = db.prepare('SELECT * FROM Ingredients WHERE groupCode = ? AND ingredientsStatus = 1').all(ctx.groupCode);
  const sentinel = all.find((i) => i.ingredientsCode === Math.min(...all.map((x) => x.ingredientsCode)));
  const rest = all.filter((i) => i !== sentinel).sort((a, b) => a.ingredientName.localeCompare(b.ingredientName, locale));
  res.json([sentinel, ...rest].filter(Boolean).map(mapIngredient));
});

app.get('/api/ingredients/check-duplicate/:name', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const row = db.prepare('SELECT * FROM Ingredients WHERE ingredientName = ? AND groupCode = ? AND ingredientsStatus = 1').get(req.params.name, ctx.groupCode);
  res.json({ duplicate: !!row });
});

app.post('/api/ingredients', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const d = req.body;
  const name = d.ingredientName?.trim();
  if (!name) return res.status(400).json({ error: 'Ingredient name is required' });
  const dup = db.prepare('SELECT 1 FROM Ingredients WHERE ingredientName = ? AND groupCode = ? AND ingredientsStatus = 1').get(name, ctx.groupCode);
  if (dup) return res.status(400).json({ error: 'Ingredient name already exists' });
  const code = getNextKey('Ingredients', 'ingredientsCode');
  db.prepare(`INSERT INTO Ingredients (ingredientsCode, groupCode, ingredientName, ingredientsStatus, containsGluten, containsSesame, containsMilk, containsNuts, containsSuger, containsSoy, containsEggs) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`  ).run(
    code, ctx.groupCode, name, boolToInt(d.containsGluten), boolToInt(d.containsSesame), boolToInt(d.containsMilk), boolToInt(d.containsNuts), boolToInt(d.containsSuger), boolToInt(d.containsSoy), boolToInt(d.containsEggs)
  );
  res.json(mapIngredient(db.prepare('SELECT * FROM Ingredients WHERE ingredientsCode = ?').get(code)));
});

app.put('/api/ingredients/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const d = req.body;
  db.prepare(`UPDATE Ingredients SET ingredientName=?, ingredientsStatus=?, containsGluten=?, containsSesame=?, containsMilk=?, containsNuts=?, containsSuger=?, containsSoy=?, containsEggs=? WHERE ingredientsCode=? AND groupCode=?`).run(
    d.ingredientName, boolToInt(d.ingredientsStatus ?? true), boolToInt(d.containsGluten), boolToInt(d.containsSesame), boolToInt(d.containsMilk), boolToInt(d.containsNuts), boolToInt(d.containsSuger), boolToInt(d.containsSoy), boolToInt(d.containsEggs), req.params.code, ctx.groupCode
  );
  res.json(mapIngredient(db.prepare('SELECT * FROM Ingredients WHERE ingredientsCode = ?').get(req.params.code)));
});

app.delete('/api/ingredients/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  db.prepare('UPDATE Ingredients SET ingredientsStatus = 0 WHERE ingredientsCode = ? AND groupCode = ?').run(req.params.code, ctx.groupCode);
  res.json({ success: true });
});

app.get('/api/units', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const group = db.prepare('SELECT groupLanguage FROM Groups WHERE groupCode = ?').get(ctx.groupCode);
  const locale = group?.groupLanguage === 'he' ? 'he' : 'en';
  const all = db.prepare('SELECT * FROM Yechidot WHERE groupCode = ? AND statusYechidot = 1').all(ctx.groupCode);
  const minCode = Math.min(...all.map((x) => x.codeYechidot));
  const sentinel = all.find((u) => u.codeYechidot === minCode);
  const rest = all.filter((u) => u.codeYechidot !== minCode).sort((a, b) => a.nameYechidot.localeCompare(b.nameYechidot, locale));
  res.json([sentinel, ...rest].filter(Boolean).map(mapUnit));
});

app.post('/api/units', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const code = getNextKey('Yechidot', 'codeYechidot');
  db.prepare('INSERT INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES (?, ?, ?, 1)').run(code, ctx.groupCode, req.body.nameYechidot);
  res.json(mapUnit(db.prepare('SELECT * FROM Yechidot WHERE codeYechidot = ?').get(code)));
});

app.put('/api/units/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  db.prepare('UPDATE Yechidot SET nameYechidot=?, statusYechidot=? WHERE codeYechidot=? AND groupCode=?').run(req.body.nameYechidot, boolToInt(req.body.statusYechidot ?? true), req.params.code, ctx.groupCode);
  res.json(mapUnit(db.prepare('SELECT * FROM Yechidot WHERE codeYechidot = ?').get(req.params.code)));
});

app.delete('/api/units/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  db.prepare('UPDATE Yechidot SET statusYechidot = 0 WHERE codeYechidot = ? AND groupCode = ?').run(req.params.code, ctx.groupCode);
  res.json({ success: true });
});

// ─── Favorites, Ratings, Messages ───
app.get('/api/favorites/check/:recipeCode/:userCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const row = db.prepare('SELECT * FROM FavoriteRecipes WHERE recipeCode = ? AND userCode = ? AND favRecipeStatus = 1').get(req.params.recipeCode, req.params.userCode);
  res.json({ isFavorite: !!row, favorite: row ? mapFavorite(row) : null });
});

app.post('/api/favorites', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const recipeCode = typeof req.body.recipeCode === 'object' ? req.body.recipeCode.recipeCode : req.body.recipeCode;
  const userCode = typeof req.body.userCode === 'object' ? req.body.userCode.userCode : req.body.userCode;
  const favRecipeCode = getNextKey('FavoriteRecipes', 'favRecipeCode');
  db.prepare('INSERT INTO FavoriteRecipes (favRecipeCode, recipeCode, userCode, favRecipeStatus) VALUES (?, ?, ?, 1)').run(favRecipeCode, recipeCode, userCode);
  res.json(mapFavorite(db.prepare('SELECT * FROM FavoriteRecipes WHERE favRecipeCode = ?').get(favRecipeCode)));
});

app.delete('/api/favorites/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  db.prepare('DELETE FROM FavoriteRecipes WHERE favRecipeCode = ?').run(req.params.code);
  res.json({ success: true });
});

app.get('/api/ratings/recipe/:recipeCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  res.json({ average: ratingForRecipe(parseInt(req.params.recipeCode)) });
});

app.get('/api/ratings/recipe/:recipeCode/user/:userCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const row = db.prepare('SELECT * FROM Rating WHERE recipeCode = ? AND userCode = ? AND ratingStatus = 1').get(req.params.recipeCode, req.params.userCode);
  res.json(mapRating(row));
});

app.post('/api/ratings', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const recipeCode = typeof req.body.recipeCode === 'object' ? req.body.recipeCode.recipeCode : req.body.recipeCode;
  const userCode = typeof req.body.userCode === 'object' ? req.body.userCode.userCode : req.body.userCode;
  const ratingCode = getNextKey('Rating', 'ratingCode');
  db.prepare('INSERT INTO Rating (ratingCode, rateValue, userCode, recipeCode, ratingStatus) VALUES (?, ?, ?, ?, 1)').run(ratingCode, req.body.rateValue, userCode, recipeCode);
  res.json(mapRating(db.prepare('SELECT * FROM Rating WHERE ratingCode = ?').get(ratingCode)));
});

app.put('/api/ratings/:code', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  db.prepare('UPDATE Rating SET rateValue = ? WHERE ratingCode = ?').run(req.body.rateValue, req.params.code);
  res.json(mapRating(db.prepare('SELECT * FROM Rating WHERE ratingCode = ?').get(req.params.code)));
});

app.get('/api/messages/recipe/:recipeCode', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const rows = db.prepare('SELECT * FROM RecipeMessages WHERE recipeCode = ? ORDER BY messageCode').all(req.params.recipeCode);
  res.json(rows.map(mapMessage));
});

app.post('/api/messages', (req, res) => {
  const ctx = getGroupContext(req, res); if (!ctx) return;
  const recipeCode = typeof req.body.recipeCode === 'object' ? req.body.recipeCode.recipeCode : req.body.recipeCode;
  const userCode = typeof req.body.userCode === 'object' ? req.body.userCode.userCode : req.body.userCode;
  const messageCode = getNextKey('RecipeMessages', 'messageCode');
  db.prepare('INSERT INTO RecipeMessages (messageCode, recipeCode, messagesText, userCode, messageStatus) VALUES (?, ?, ?, ?, 1)').run(messageCode, recipeCode, req.body.messagesText, userCode);
  res.json(mapMessage(db.prepare('SELECT * FROM RecipeMessages WHERE messageCode = ?').get(messageCode)));
});

// ─── Images ───
app.post('/api/images/base64', (req, res) => {
  const { imageData, fileName } = req.body;
  if (!imageData) return res.status(400).json({ error: 'No image provided' });
  const base64 = imageData.replace(/^data:image\/\w+;base64,/, '');
  const name = fileName || `${Date.now()}.jpg`;
  fs.writeFileSync(path.join(PICTURES_DIR, name), Buffer.from(base64, 'base64'));
  res.json({ fileName: name });
});

Promise.all([russellReady, moreRecipesReady]).then(() => {
  app.listen(PORT, () => console.log(`RecipeBook EN API → http://localhost:${PORT}`));
});
