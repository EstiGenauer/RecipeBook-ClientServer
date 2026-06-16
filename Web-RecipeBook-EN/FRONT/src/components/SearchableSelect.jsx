import { useState, useRef, useEffect, useMemo } from 'react';
import { useI18n } from '../context/I18nContext';

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  addNewValue,
  addNewLabel,
  onAddNew,
  getValue,
  getLabel,
  className = '',
}) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapRef = useRef(null);

  const selected = options.find((o) => String(getValue(o)) === String(value));

  const sorted = useMemo(
    () => [...options].sort((a, b) => getLabel(a).localeCompare(getLabel(b), lang === 'he' ? 'he' : 'en', { sensitivity: 'base' })),
    [options, getLabel, lang],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((o) => getLabel(o).toLowerCase().includes(q));
  }, [sorted, search, getLabel]);

  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const pick = (val) => {
    if (val === addNewValue) {
      onAddNew?.();
      setOpen(false);
      return;
    }
    onChange(val);
    setSearch('');
    setOpen(false);
  };

  const displayValue = open ? search : (selected ? getLabel(selected) : '');

  return (
    <div className={`searchable-select ${className}`} ref={wrapRef}>
      <input
        type="text"
        className="searchable-select__input"
        placeholder={placeholder}
        value={displayValue}
        onChange={(e) => {
          setSearch(e.target.value);
          if (!open) setOpen(true);
        }}
        onFocus={() => {
          setOpen(true);
          setSearch(selected ? getLabel(selected) : '');
        }}
        autoComplete="off"
      />
      {open && (
        <ul className="searchable-select__list" role="listbox">
          {onAddNew && (
            <li>
              <button type="button" className="searchable-select__option searchable-select__option--new" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(addNewValue)}>
                + {addNewLabel}
              </button>
            </li>
          )}
          {filtered.length === 0 ? (
            <li className="searchable-select__empty">{t('searchableSelect.noResults')}</li>
          ) : (
            filtered.map((o) => (
              <li key={getValue(o)}>
                <button
                  type="button"
                  className={`searchable-select__option ${String(getValue(o)) === String(value) ? 'selected' : ''}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(String(getValue(o)))}
                >
                  {getLabel(o)}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
