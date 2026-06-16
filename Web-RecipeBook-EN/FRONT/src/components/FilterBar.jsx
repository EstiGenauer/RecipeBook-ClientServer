import { getAllergenFilters } from '../i18n/translations';
import { useI18n } from '../context/I18nContext';
import { img } from '../assets';

export default function FilterBar({ search, setSearch, filters, toggleFilter }) {
  const { t, lang } = useI18n();
  const allergens = getAllergenFilters(lang);
  const activeCount = Object.values(filters).filter(Boolean).length;
  return (
    <section className="toolbar">
      <div className="search-bar">
        <img src={img.iconSearch} alt="" />
        <input placeholder={t('filter.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="filters-panel">
        <div className="filters-panel__head">
          <span className="filters-label">{t('filter.allergens')}</span>
          {activeCount > 0 && (
            <button type="button" className="filters-clear" onClick={() => allergens.forEach((a) => filters[a.key] && toggleFilter(a.key))}>
              {t('filter.clear', { count: activeCount })}
            </button>
          )}
        </div>
        <div className="filter-chips">
          {allergens.map((a) => (
            <button key={a.key} type="button" className={`chip ${filters[a.key] ? 'chip--active' : ''}`} onClick={() => toggleFilter(a.key)}>{a.label}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
