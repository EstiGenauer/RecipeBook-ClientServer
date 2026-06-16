import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useFolders, useRecipeList } from '../hooks/useRecipeList';
import FolderCard from '../components/FolderCard';
import RecipeCard from '../components/RecipeCard';
import FilterBar from '../components/FilterBar';
import PageHeader from '../components/PageHeader';
import PageShell from '../components/PageShell';
import LoadingSpinner from '../components/LoadingSpinner';
import { useI18n } from '../context/I18nContext';
import { img } from '../assets';

export default function FolderBrowse({ mode: propMode }) {
  const { t } = useI18n();
  const { folderCode, mode: urlMode } = useParams();
  const navigate = useNavigate();
  const mode = propMode || urlMode || 'all';
  const isFolderRecipes = mode === 'recipes' || !!folderCode;
  const { folders, loading: foldersLoading, setFolders } = useFolders(isFolderRecipes ? null : mode);
  const RECIPE_MODES = { all: 'folder-all', favorites: 'folder-favorites', my: 'folder-my', messages: 'folder-messages' };
  const { recipes, search, setSearch, filters, toggleFilter, loading: recipesLoading } = useRecipeList(
    isFolderRecipes ? (RECIPE_MODES[urlMode] || 'folder-all') : 'home',
    folderCode,
  );
  const [newFolderName, setNewFolderName] = useState('');
  const [folderError, setFolderError] = useState('');
  const [currentFolder, setCurrentFolder] = useState(null);

  const isGlobalSearch = !isFolderRecipes && mode === 'all' && (!!search.trim() || Object.values(filters).some(Boolean));

  useEffect(() => {
    if (!folderCode) return;
    api.getFolders().then((list) => {
      setCurrentFolder(list.find((f) => f.folderCode === parseInt(folderCode)) || null);
    });
  }, [folderCode]);

  const PAGE_CONFIG = {
    all: { title: t('folders.all.title'), icon: img.iconAllRecipes, subtitle: t('folders.all.subtitle') },
    favorites: { title: t('folders.favorites.title'), icon: img.iconFavorites, subtitle: t('folders.favorites.subtitle') },
    my: { title: t('folders.my.title'), icon: img.iconMyRecipes, subtitle: t('folders.my.subtitle') },
    messages: { title: t('folders.messages.title'), icon: img.iconMessages, subtitle: t('folders.messages.subtitle') },
  };

  const handleAddFolder = async () => {
    if (!newFolderName.trim()) return;
    setFolderError('');
    try {
      const { duplicate } = await api.checkFolderDuplicate(newFolderName);
      if (duplicate) { setFolderError(t('folders.duplicate')); return; }
      const folder = await api.createFolder({ folderName: newFolderName });
      setFolders((prev) => [...prev, folder]);
      setNewFolderName('');
    } catch (err) { setFolderError(err.message); }
  };

  if (isFolderRecipes) {
    const folder = currentFolder || folders.find((f) => f.folderCode === parseInt(folderCode));
    return (
      <PageShell>
        <button type="button" className="btn btn-outline btn-sm back-btn" onClick={() => navigate(-1)}>← {t('back')}</button>
        <PageHeader icon={PAGE_CONFIG[urlMode]?.icon || img.iconAllRecipes} title={folder?.folderName || t('folders.inFolder')} subtitle={folder?.recipeCount != null ? t('folders.recipeCount', { count: folder.recipeCount }) : undefined} />
        <FilterBar search={search} setSearch={setSearch} filters={filters} toggleFilter={toggleFilter} />
        {recipesLoading ? <LoadingSpinner /> : recipes.length === 0 ? (
          <div className="empty-state"><div className="empty-state__icon">📂</div><p>{t('folders.noRecipes')}</p></div>
        ) : <div className="cards-grid">{recipes.map((r) => <RecipeCard key={r.recipeCode} recipe={r} />)}</div>}
      </PageShell>
    );
  }

  const config = PAGE_CONFIG[mode];
  const loading = isGlobalSearch ? recipesLoading : foldersLoading;

  return (
    <PageShell>
      <PageHeader icon={config?.icon} title={config?.title} subtitle={config?.subtitle} />
      {mode === 'all' && (
        <div className="add-folder-box">
          <h3>+ {t('folders.addFolder')}</h3>
          {folderError && <p className="error-msg">{folderError}</p>}
          <div className="add-folder-row">
            <input placeholder={t('folders.folderName')} value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} />
            <button type="button" className="btn btn-secondary" onClick={handleAddFolder}>{t('add')}</button>
          </div>
        </div>
      )}
      {mode === 'all' && <FilterBar search={search} setSearch={setSearch} filters={filters} toggleFilter={toggleFilter} />}
      {loading ? <LoadingSpinner /> : isGlobalSearch ? (
        recipes.length === 0 ? (
          <div className="empty-state"><div className="empty-state__icon">🔍</div><p>{t('home.noSearchResults')}</p></div>
        ) : (
          <>
            <p className="browse-hint">{t('home.searchResults', { count: recipes.length })}</p>
            <div className="cards-grid">{recipes.map((r) => <RecipeCard key={r.recipeCode} recipe={r} />)}</div>
          </>
        )
      ) : folders.length === 0 ? (
        <div className="empty-state"><div className="empty-state__icon">📁</div><p>{t('folders.noFolders')}</p></div>
      ) : (
        <>
          {mode === 'all' && <p className="browse-hint">{t('home.pickFolder')}</p>}
          <div className="cards-grid">{folders.map((f) => <FolderCard key={f.folderCode} folder={f} mode={mode} />)}</div>
        </>
      )}
    </PageShell>
  );
}
