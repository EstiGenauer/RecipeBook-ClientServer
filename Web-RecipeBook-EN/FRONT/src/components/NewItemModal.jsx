import { useState } from 'react';
import { api } from '../api';
import { getAllergenContains } from '../i18n/translations';
import { useI18n } from '../context/I18nContext';

export default function NewItemModal({ type, onClose, onSave, initial }) {
  const { t, lang } = useI18n();
  const ALLERGENS = getAllergenContains(lang);
  const [name, setName] = useState(initial?.ingredientName || '');
  const [allergens, setAllergens] = useState(
    initial ? Object.fromEntries(ALLERGENS.map((a) => [a.key, !!initial[a.key]])) : {},
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setError('');
    const trimmed = name.trim();
    if (!trimmed) { setError(t('required')); return; }

    setSaving(true);
    try {
      if (type === 'ingredient') {
        const { duplicate } = await api.checkIngredientDuplicate(trimmed);
        if (duplicate) { setError(t('wizard.errIngredientDuplicate')); return; }
        const payload = {
          ingredientName: trimmed,
          ...Object.fromEntries(ALLERGENS.map((a) => [a.key, !!allergens[a.key]])),
        };
        await onSave(payload);
      } else {
        await onSave(trimmed);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--wide" onClick={(e) => e.stopPropagation()}>
        <h2>{type === 'ingredient' ? t('modal.newIngredient') : t('modal.newUnit')}</h2>
        {error && <p className="error-msg">{error}</p>}
        <div className="form-group">
          <label>{t('name')}</label>
          <input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </div>
        {type === 'ingredient' && (
          <div className="form-group">
            <label>{t('modal.allergensInIngredient')}</label>
            <p className="form-hint">{t('modal.allergensHint')}</p>
            <div className="checkbox-group allergen-grid">
              {ALLERGENS.map((a) => (
                <label key={a.key} className="allergen-check">
                  <input
                    type="checkbox"
                    checked={!!allergens[a.key]}
                    onChange={(e) => setAllergens({ ...allergens, [a.key]: e.target.checked })}
                  />
                  {a.label}
                </label>
              ))}
            </div>
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>{t('cancel')}</button>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>{t('save')}</button>
        </div>
      </div>
    </div>
  );
}
