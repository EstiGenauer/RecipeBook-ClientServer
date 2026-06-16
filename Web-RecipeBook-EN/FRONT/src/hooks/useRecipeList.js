import { useState, useEffect } from 'react';
import { api, buildFilterParams } from '../api';
import { useAuth } from '../context/AuthContext';

export function useRecipeList(mode, folderCode) {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);

  const toggleFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = buildFilterParams(filters, search);
        const extra = user ? `&userCode=${user.userCode}` : '';
        let data;

        if (mode === 'home') {
          data = await api.getRecipes(params + extra);
        } else if (mode === 'folder-all') {
          data = await api.getRecipesByFolder(folderCode, params);
        } else if (mode === 'folder-favorites') {
          data = await api.getFavRecipesByFolder(user.userCode, folderCode, params);
        } else if (mode === 'folder-my') {
          data = await api.getMyRecipesByFolder(user.userCode, folderCode, params);
        } else if (mode === 'folder-messages') {
          data = await api.getNewMessageRecipesByFolder(user.userCode, folderCode, params);
        }

        setRecipes(data || []);
      } catch {
        setRecipes([]);
      }
      setLoading(false);
    };
    load();
  }, [mode, folderCode, search, filters, user]);

  return { recipes, search, setSearch, filters, toggleFilter, loading };
}

export function useFolders(mode) {
  const { user } = useAuth();
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!mode) return;
    const load = async () => {
      setLoading(true);
      try {
        let data;
        if (mode === 'all') data = await api.getFolders();
        else if (mode === 'favorites') data = await api.getFavoriteFolders(user.userCode);
        else if (mode === 'my') data = await api.getMyRecipeFolders(user.userCode);
        else if (mode === 'messages') data = await api.getNewMessageFolders(user.userCode);
        setFolders(data || []);
      } catch {
        setFolders([]);
      }
      setLoading(false);
    };
    load();
  }, [mode, user]);

  return { folders, loading, setFolders };
}
