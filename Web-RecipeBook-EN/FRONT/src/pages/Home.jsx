import FolderCard from '../components/FolderCard';
import RecipeCard from '../components/RecipeCard';
import FilterBar from '../components/FilterBar';
import PageHeader from '../components/PageHeader';
import PageShell from '../components/PageShell';
import LoadingSpinner from '../components/LoadingSpinner';
import { useFolders, useRecipeList } from '../hooks/useRecipeList';
import { img } from '../assets';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';

export default function Home() {
  const { activeGroup } = useAuth();
  const { t } = useI18n();
  const { folders, loading: foldersLoading } = useFolders('all');
  const { recipes, search, setSearch, filters, toggleFilter, loading: recipesLoading } = useRecipeList('home');
  const isSearching = !!search.trim() || Object.values(filters).some(Boolean);
  const loading = isSearching ? recipesLoading : foldersLoading;

  return (
    <PageShell>
      <PageHeader icon={img.iconHome} title={t('home.title')} subtitle={t('home.browsing', { group: activeGroup?.groupName })} />
      <FilterBar search={search} setSearch={setSearch} filters={filters} toggleFilter={toggleFilter} />
      {loading ? <LoadingSpinner /> : isSearching ? (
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
          <p className="browse-hint">{t('home.pickFolder')}</p>
          <div className="cards-grid">{folders.map((f) => <FolderCard key={f.folderCode} folder={f} mode="all" />)}</div>
        </>
      )}
    </PageShell>
  );
}
