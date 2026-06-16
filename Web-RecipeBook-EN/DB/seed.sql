-- Bootstrap users (Russell family members are added by populate-russell.js on first startup)
INSERT OR IGNORE INTO WebUser (userCode, userName, userEmail, userPasscode, userStatus) VALUES
(1, 'Sarah Russell', 'sarah@russell.com', 'pass123', 1),
(2, 'Mike Russell', 'mike@russell.com', 'pass456', 1),
(3, 'Emma Cohen', 'emma@seminar.com', 'emma789', 1);

-- Groups (shared recipe books)
INSERT OR IGNORE INTO Groups (groupCode, groupName, groupPasscode, groupDescription, groupPicture, createdBy, groupStatus, groupLanguage) VALUES
(1, 'Russell Family', 'russell2024', 'Our family recipes passed down through generations', '', 1, 1, 'en'),
(2, 'New Seminar Friends', 'seminar99', 'Recipes from our study group meetups', '', 3, 1, 'en'),
(3, 'משפחת גנאור', 'genauer2024', 'ספר מתכונים משפחתי בעברית', '', 1, 1, 'he');

-- Seminar group membership only (Russell Family is populated on backend startup)
INSERT OR IGNORE INTO UserGroups (userGroupCode, userCode, groupCode, role, userGroupStatus) VALUES
(3, 1, 2, 'member', 1),
(4, 3, 2, 'owner', 1),
(5, 1, 3, 'owner', 1);

-- Russell group defaults (units + sentinel ingredient) — recipes added by populate-russell.js
INSERT OR IGNORE INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES
(1, 1, 'Add new unit', 1),
(2, 1, 'cup', 1),
(3, 1, 'tbsp', 1),
(4, 1, 'tsp', 1),
(5, 1, 'gram', 1);

INSERT OR IGNORE INTO Ingredients (ingredientsCode, groupCode, ingredientName, ingredientsStatus, containsGluten, containsSesame, containsMilk, containsNuts, containsSuger, containsSoy, containsEggs) VALUES
(1, 1, 'Add new ingredient', 1, 0, 0, 0, 0, 0, 0, 0);

-- New Seminar Friends data (groupCode=2)
INSERT OR IGNORE INTO Folder (folderCode, groupCode, folderName, folderPicture) VALUES
(4, 2, 'Party Food', ''),
(5, 2, 'Quick Meals', '');

INSERT OR IGNORE INTO Yechidot (codeYechidot, groupCode, nameYechidot, statusYechidot) VALUES
(6, 2, 'Add new unit', 1),
(7, 2, 'cup', 1),
(8, 2, 'piece', 1);

INSERT OR IGNORE INTO Ingredients (ingredientsCode, groupCode, ingredientName, ingredientsStatus, containsGluten, containsSesame, containsMilk, containsNuts, containsSuger, containsSoy, containsEggs) VALUES
(7, 2, 'Add new ingredient', 1, 0, 0, 0, 0, 0, 0, 0);
