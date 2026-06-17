/**
 * Seeds comprehensive units & ingredients for all recipe groups (once).
 */
const { UNITS_EN, UNITS_HE, INGREDIENTS_EN, INGREDIENTS_HE } = require('./catalog-data');

const MARKER_UNIT = 'catalog_v1_ml';

function nextKey(db, table, col) {
  const row = db.prepare(`SELECT MAX(${col}) as m FROM ${table}`).get();
  return (row.m || 0) + 1;
}

function allergenFlags(flags = {}) {
  return {
    gluten: flags.gluten || 0,
    sesame: flags.sesame || 0,
    milk: flags.milk || 0,
    nuts: flags.nuts || 0,
    sugar: flags.sugar || 0,
    soy: flags.soy || 0,
    eggs: flags.eggs || 0,
  };
}

function seedCatalogForGroup(db, groupCode, lang) {
  const units = lang === 'he' ? UNITS_HE : UNITS_EN;
  const ingredients = lang === 'he' ? INGREDIENTS_HE : INGREDIENTS_EN;

  const existingUnits = db.prepare(
    'SELECT LOWER(nameYechidot) as n FROM Yechidot WHERE groupCode = ? AND statusYechidot = 1',
  ).all(groupCode).map((r) => r.n);

  for (const name of units) {
    if (existingUnits.includes(name.toLowerCase())) continue;
    const code = nextKey(db, 'Yechidot', 'codeYechidot');
    db.prepare('INSERT INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES (?, ?, ?, 1)')
      .run(code, groupCode, name);
    existingUnits.push(name.toLowerCase());
  }

  const existingIngs = db.prepare(
    'SELECT LOWER(ingredientName) as n FROM Ingredients WHERE groupCode = ? AND ingredientsStatus = 1',
  ).all(groupCode).map((r) => r.n);

  for (const [name, flags] of ingredients) {
    if (existingIngs.includes(name.toLowerCase())) continue;
    const a = allergenFlags(flags);
    const code = nextKey(db, 'Ingredients', 'ingredientsCode');
    db.prepare(`INSERT INTO Ingredients (ingredientsCode, groupCode, ingredientName, ingredientsStatus,
      containsGluten, containsSesame, containsMilk, containsNuts, containsSuger, containsSoy, containsEggs)
      VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`).run(
      code, groupCode, name, a.gluten, a.sesame, a.milk, a.nuts, a.sugar, a.soy, a.eggs,
    );
    existingIngs.push(name.toLowerCase());
  }
}

function seedCatalog(db) {
  const groups = db.prepare('SELECT groupCode, groupLanguage FROM Groups WHERE groupStatus = 1').all();
  for (const g of groups) {
    const hasMarker = db.prepare(
      'SELECT 1 FROM Yechidot WHERE groupCode = ? AND LOWER(nameYechidot) = ?',
    ).get(g.groupCode, MARKER_UNIT);
    if (hasMarker) continue;

    seedCatalogForGroup(db, g.groupCode, g.groupLanguage === 'he' ? 'he' : 'en');

    const code = nextKey(db, 'Yechidot', 'codeYechidot');
    db.prepare('INSERT INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES (?, ?, ?, 0)')
      .run(code, g.groupCode, MARKER_UNIT);
  }
  console.log('Recipe catalog (units & ingredients) seeded for all groups.');
}

module.exports = { seedCatalog, seedCatalogForGroup, UNITS_EN, UNITS_HE };
