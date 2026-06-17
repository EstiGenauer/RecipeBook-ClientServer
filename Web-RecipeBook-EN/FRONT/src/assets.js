const BASE = '/assets/RecipeBookPictuers';

export const img = {
  darkBg: `${BASE}/WindowhomePage/A_Homepage/DarkBackground.png`,
  iconSearch: `${BASE}/WindowhomePage/A_Homepage/IconSearch.png`,
  iconHome: `${BASE}/WindowhomePage/A_Homepage/IconHomePage.png`,
  iconSettings: `${BASE}/WindowhomePage/B_AccountSettings/IconAccountSettings.png`,
  iconAllRecipes: `${BASE}/WindowhomePage/C_AllRecipes/IconAllRecipes.png`,
  iconFavorites: `${BASE}/WindowhomePage/D_FavriteRecipes/IconFavriteRecipes.png`,
  iconMyRecipes: `${BASE}/WindowhomePage/E_MyRecipes/IconMyRecipes.png`,
  iconMessages: `${BASE}/WindowhomePage/F_NewMessages/IconNewMessages.png`,
  iconAddRecipe: `${BASE}/WindowhomePage/G_AddNewRecipe/IconAddRecipe.png`,
  lineSmall: `${BASE}/WindowhomePage/Recipe/LineIconSMALL.png`,
  lightHeart: `${BASE}/WindowhomePage/Recipe/LightHeart.png`,
  darkHeart: `${BASE}/WindowhomePage/Recipe/DarkHeart.png`,
  lightStar: `${BASE}/WindowhomePage/Recipe/lightStar.png`,
  darkStar: `${BASE}/WindowhomePage/Recipe/darkStar.png`,
  sendIcon: `${BASE}/WindowhomePage/Recipe/SendIcon.png`,
  difficulty: `${BASE}/WindowhomePage/G_AddNewRecipe/difficultIIcon.png`,
  serving: `${BASE}/WindowhomePage/G_AddNewRecipe/servingIcon.png`,
  prepTime: `${BASE}/WindowhomePage/G_AddNewRecipe/PreparationTimeIcon.png`,
};

export const navItems = [
  { to: '/', label: 'Home', icon: img.iconHome, end: true },
  { to: '/folders/all', label: 'All Recipes', icon: img.iconAllRecipes },
  { to: '/folders/favorites', label: 'Favorites', icon: img.iconFavorites },
  { to: '/folders/my', label: 'My Recipes', icon: img.iconMyRecipes },
  { to: '/folders/messages', label: 'New Messages', icon: img.iconMessages },
  { to: '/add-recipe', label: 'Add Recipe', icon: img.iconAddRecipe },
  { to: '/settings', label: 'Settings', icon: img.iconSettings },
];
