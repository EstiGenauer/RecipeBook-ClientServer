let _user = null;
let _group = null;

export function setApiContext(user, group) {
  _user = user;
  _group = group;
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (_user?.userCode) headers['X-User-Code'] = String(_user.userCode);
  if (_group?.groupCode) headers['X-Group-Code'] = String(_group.groupCode);

  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Server error');
  return data;
}

export const api = {
  login: (userEmail, userPasscode) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ userEmail, userPasscode }) }),

  register: (userName, userEmail, userPasscode) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ userName, userEmail, userPasscode }) }),

  getMyGroups: (userCode) => request(`/groups/my/${userCode}`),

  createGroup: (userCode, groupName, groupPasscode, groupDescription, groupLanguage) =>
    request('/groups/create', { method: 'POST', body: JSON.stringify({ userCode, groupName, groupPasscode, groupDescription, groupLanguage }) }),

  joinGroup: (userCode, groupName, groupPasscode) =>
    request('/groups/join', { method: 'POST', body: JSON.stringify({ userCode, groupName, groupPasscode }) }),

  updateUser: (code, data) => request(`/users/${code}`, { method: 'PUT', body: JSON.stringify(data) }),

  getFolders: () => request('/folders'),
  getFavoriteFolders: (userCode) => request(`/folders/favorites/${userCode}`),
  getMyRecipeFolders: (userCode) => request(`/folders/my-recipes/${userCode}`),
  getNewMessageFolders: (userCode) => request(`/folders/new-messages/${userCode}`),
  checkFolderDuplicate: (name) => request(`/folders/check-duplicate/${encodeURIComponent(name)}`),
  createFolder: (data) => request('/folders', { method: 'POST', body: JSON.stringify(data) }),

  getRecipes: (params = '') => request(`/recipes${params ? '?' + params : ''}`),
  getRecipe: (code) => request(`/recipes/${code}`),
  getRecipesByFolder: (folderCode, params = '') => request(`/recipes/folder/${folderCode}${params ? '?' + params : ''}`),
  getMyRecipesByFolder: (userCode, folderCode, params = '') => request(`/recipes/my/${userCode}/folder/${folderCode}${params ? '?' + params : ''}`),
  getFavRecipesByFolder: (userCode, folderCode, params = '') => request(`/favorites/my/${userCode}/folder/${folderCode}${params ? '?' + params : ''}`),
  getNewMessageRecipesByFolder: (userCode, folderCode, params = '') => request(`/recipes/new-messages/${userCode}/folder/${folderCode}${params ? '?' + params : ''}`),
  checkRecipeName: (name) => request(`/recipes/check-name/${encodeURIComponent(name)}`),
  createRecipe: (data) => request('/recipes', { method: 'POST', body: JSON.stringify(data) }),
  updateRecipe: (code, data) => request(`/recipes/${code}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRecipe: (code) => request(`/recipes/${code}`, { method: 'DELETE' }),
  markMessagesRead: (code) => request(`/recipes/${code}/mark-messages-read`, { method: 'POST' }),

  getIngredients: () => request('/ingredients'),
  createIngredient: (data) => request('/ingredients', { method: 'POST', body: JSON.stringify(data) }),
  updateIngredient: (code, data) => request(`/ingredients/${code}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteIngredient: (code) => request(`/ingredients/${code}`, { method: 'DELETE' }),
  checkIngredientDuplicate: (name) => request(`/ingredients/check-duplicate/${encodeURIComponent(name)}`),

  getUnits: () => request('/units'),
  createUnit: (data) => request('/units', { method: 'POST', body: JSON.stringify(data) }),
  updateUnit: (code, data) => request(`/units/${code}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUnit: (code) => request(`/units/${code}`, { method: 'DELETE' }),

  checkFavorite: (recipeCode, userCode) => request(`/favorites/check/${recipeCode}/${userCode}`),
  addFavorite: (recipeCode, userCode) => request('/favorites', { method: 'POST', body: JSON.stringify({ recipeCode, userCode }) }),
  removeFavorite: (favCode) => request(`/favorites/${favCode}`, { method: 'DELETE' }),

  getRating: (recipeCode) => request(`/ratings/recipe/${recipeCode}`),
  getUserRating: (recipeCode, userCode) => request(`/ratings/recipe/${recipeCode}/user/${userCode}`),
  addRating: (recipeCode, userCode, rateValue) => request('/ratings', { method: 'POST', body: JSON.stringify({ recipeCode, userCode, rateValue }) }),
  updateRating: (code, rateValue) => request(`/ratings/${code}`, { method: 'PUT', body: JSON.stringify({ rateValue }) }),

  getMessagesByRecipe: (recipeCode) => request(`/messages/recipe/${recipeCode}`),
  sendMessage: (recipeCode, userCode, messagesText) => request('/messages', { method: 'POST', body: JSON.stringify({ recipeCode, userCode, messagesText }) }),

  uploadImageBase64: (imageData, fileName) => request('/images/base64', { method: 'POST', body: JSON.stringify({ imageData, fileName }) }),
  imageUrl: (fileName) => (fileName ? `/pictures/${fileName}` : null),
};

export function buildFilterParams(filters, search) {
  const p = new URLSearchParams();
  if (search) p.set('search', search);
  Object.entries(filters).forEach(([k, v]) => { if (v) p.set(k, 'true'); });
  return p.toString();
}

export const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

export const ALLERGENS = [
  { key: 'withoutGluten', label: 'Gluten-free' },
  { key: 'withoutSesame', label: 'Sesame-free' },
  { key: 'withoutMilk', label: 'Dairy-free' },
  { key: 'withoutNuts', label: 'Nut-free' },
  { key: 'withoutSugar', label: 'Sugar-free' },
  { key: 'withoutSoy', label: 'Soy-free' },
  { key: 'withoutEggs', label: 'Egg-free' },
];
