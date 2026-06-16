-- RecipeBook EN - Multi-group schema

CREATE TABLE IF NOT EXISTS WebUser (
    userCode INTEGER PRIMARY KEY,
    userName TEXT NOT NULL,
    userEmail TEXT NOT NULL UNIQUE,
    userPasscode TEXT NOT NULL,
    userStatus INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS Groups (
    groupCode INTEGER PRIMARY KEY,
    groupName TEXT NOT NULL UNIQUE,
    groupPasscode TEXT NOT NULL,
    groupDescription TEXT,
    groupPicture TEXT,
    createdBy INTEGER NOT NULL,
    groupStatus INTEGER NOT NULL DEFAULT 1,
    groupLanguage TEXT NOT NULL DEFAULT 'en',
    FOREIGN KEY (createdBy) REFERENCES WebUser(userCode)
);

CREATE TABLE IF NOT EXISTS UserGroups (
    userGroupCode INTEGER PRIMARY KEY,
    userCode INTEGER NOT NULL,
    groupCode INTEGER NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    userGroupStatus INTEGER NOT NULL DEFAULT 1,
    UNIQUE(userCode, groupCode),
    FOREIGN KEY (userCode) REFERENCES WebUser(userCode),
    FOREIGN KEY (groupCode) REFERENCES Groups(groupCode)
);

CREATE TABLE IF NOT EXISTS Folder (
    folderCode INTEGER PRIMARY KEY,
    groupCode INTEGER NOT NULL,
    folderName TEXT NOT NULL,
    folderPicture TEXT,
    FOREIGN KEY (groupCode) REFERENCES Groups(groupCode)
);

CREATE TABLE IF NOT EXISTS Recipes (
    recipeCode INTEGER PRIMARY KEY,
    groupCode INTEGER NOT NULL,
    recipeName TEXT NOT NULL,
    recipeDifficulty INTEGER NOT NULL DEFAULT 1,
    recipePreparation TEXT,
    userCode INTEGER NOT NULL,
    recipePreparationTime INTEGER DEFAULT 0,
    recipeSarvingAmount INTEGER DEFAULT 1,
    recipeComments TEXT,
    recipePicture TEXT,
    folderCode INTEGER NOT NULL,
    recipeDescription TEXT,
    recipeNotes TEXT,
    recipeStatus INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (groupCode) REFERENCES Groups(groupCode),
    FOREIGN KEY (userCode) REFERENCES WebUser(userCode),
    FOREIGN KEY (folderCode) REFERENCES Folder(folderCode)
);

CREATE TABLE IF NOT EXISTS Ingredients (
    ingredientsCode INTEGER PRIMARY KEY,
    groupCode INTEGER NOT NULL,
    ingredientName TEXT NOT NULL,
    ingredientsStatus INTEGER NOT NULL DEFAULT 1,
    containsGluten INTEGER NOT NULL DEFAULT 0,
    containsSesame INTEGER NOT NULL DEFAULT 0,
    containsMilk INTEGER NOT NULL DEFAULT 0,
    containsNuts INTEGER NOT NULL DEFAULT 0,
    containsSuger INTEGER NOT NULL DEFAULT 0,
    containsSoy INTEGER NOT NULL DEFAULT 0,
    containsEggs INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (groupCode) REFERENCES Groups(groupCode)
);

CREATE TABLE IF NOT EXISTS Yechidot (
    codeYechidot INTEGER PRIMARY KEY,
    groupCode INTEGER NOT NULL,
    nameYechidot TEXT NOT NULL,
    statusYechidot INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (groupCode) REFERENCES Groups(groupCode)
);

CREATE TABLE IF NOT EXISTS RecipeIngredient (
    recipeIngredientCode INTEGER PRIMARY KEY,
    recipeCode INTEGER NOT NULL,
    ingredientCode INTEGER NOT NULL,
    ingredientamount REAL NOT NULL DEFAULT 0,
    codeYechidot INTEGER NOT NULL,
    recipeIngredientStatus INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (recipeCode) REFERENCES Recipes(recipeCode),
    FOREIGN KEY (ingredientCode) REFERENCES Ingredients(ingredientsCode),
    FOREIGN KEY (codeYechidot) REFERENCES Yechidot(codeYechidot)
);

CREATE TABLE IF NOT EXISTS FavoriteRecipes (
    favRecipeCode INTEGER PRIMARY KEY,
    recipeCode INTEGER NOT NULL,
    userCode INTEGER NOT NULL,
    favRecipeStatus INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (recipeCode) REFERENCES Recipes(recipeCode),
    FOREIGN KEY (userCode) REFERENCES WebUser(userCode)
);

CREATE TABLE IF NOT EXISTS RecipeMessages (
    messageCode INTEGER PRIMARY KEY,
    recipeCode INTEGER NOT NULL,
    messagesText TEXT,
    userCode INTEGER NOT NULL,
    messageStatus INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (recipeCode) REFERENCES Recipes(recipeCode),
    FOREIGN KEY (userCode) REFERENCES WebUser(userCode)
);

CREATE TABLE IF NOT EXISTS Rating (
    ratingCode INTEGER PRIMARY KEY,
    rateValue INTEGER NOT NULL,
    userCode INTEGER NOT NULL,
    recipeCode INTEGER NOT NULL,
    ratingStatus INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (userCode) REFERENCES WebUser(userCode),
    FOREIGN KEY (recipeCode) REFERENCES Recipes(recipeCode)
);
