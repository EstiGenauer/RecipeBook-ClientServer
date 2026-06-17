import { useI18n } from '../context/I18nContext';

function moveItem(arr, from, to) {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export default function DirectionsEditor({ steps, onChange }) {
  const { t } = useI18n();
  const list = steps.length ? steps : [''];

  const update = (idx, text) => {
    const copy = [...list];
    copy[idx] = text;
    onChange(copy);
  };

  const remove = (idx) => {
    const copy = list.filter((_, i) => i !== idx);
    onChange(copy.length ? copy : ['']);
  };

  const moveUp = (idx) => onChange(moveItem(list, idx, idx - 1));
  const moveDown = (idx) => onChange(moveItem(list, idx, idx + 1));

  const insertAfter = (idx) => {
    const copy = [...list];
    copy.splice(idx + 1, 0, '');
    onChange(copy);
  };

  const addAtEnd = () => onChange([...list, '']);

  return (
    <div className="directions-editor">
      {list.map((text, idx) => (
        <div key={idx} className="direction-step">
          <span className="direction-step__num">{idx + 1}.</span>
          <input
            className="direction-step__input"
            value={text}
            onChange={(e) => update(idx, e.target.value)}
            placeholder={t('wizard.stepN', { n: idx + 1 })}
          />
          <div className="direction-step__actions">
            <button type="button" className="btn btn-outline btn-xs" disabled={idx === 0} onClick={() => moveUp(idx)} title={t('directions.moveUp')}>↑</button>
            <button type="button" className="btn btn-outline btn-xs" disabled={idx === list.length - 1} onClick={() => moveDown(idx)} title={t('directions.moveDown')}>↓</button>
            <button type="button" className="btn btn-outline btn-xs" onClick={() => insertAfter(idx)} title={t('directions.insertBelow')}>+</button>
            {list.length > 1 && (
              <button type="button" className="btn btn-danger btn-xs" onClick={() => remove(idx)} title={t('delete')}>×</button>
            )}
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={addAtEnd}>+ {t('wizard.addStep')}</button>
    </div>
  );
}
