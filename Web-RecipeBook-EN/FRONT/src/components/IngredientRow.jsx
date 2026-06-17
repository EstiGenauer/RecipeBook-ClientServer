import { useI18n } from '../context/I18nContext';
import SearchableSelect from './SearchableSelect';

const NEW_ING = '__new_ing__';
const NEW_UNIT = '__new_unit__';

export default function IngredientRow({ row, ingredients, units, onChange, onRemove, onAddIngredient, onAddUnit }) {
  const { t } = useI18n();

  const sentinelIng = ingredients.length ? Math.min(...ingredients.map((x) => x.ingredientsCode)) : null;
  const sentinelUnit = units.length ? Math.min(...units.map((x) => x.codeYechidot)) : null;
  const selectableIngredients = ingredients.filter((i) => i.ingredientsCode !== sentinelIng);
  const selectableUnits = units.filter((u) => u.codeYechidot !== sentinelUnit);

  return (
    <div className="ingredient-row">
      <SearchableSelect
        className="ingredient-row__search"
        options={selectableIngredients}
        value={row.ingredientCode}
        onChange={(val) => onChange({ ...row, ingredientCode: val })}
        placeholder={t('ingredientRow.select')}
        addNewValue={NEW_ING}
        addNewLabel={t('ingredientRow.addNew')}
        onAddNew={onAddIngredient}
        getValue={(i) => i.ingredientsCode}
        getLabel={(i) => i.ingredientName}
      />
      <input
        type="number"
        step="0.1"
        min="0"
        value={row.ingredientamount}
        onChange={(e) => onChange({ ...row, ingredientamount: e.target.value })}
        placeholder={t('ingredientRow.qty')}
      />
      <SearchableSelect
        className="ingredient-row__search"
        options={selectableUnits}
        value={row.codeYechidot}
        onChange={(val) => onChange({ ...row, codeYechidot: val })}
        placeholder={t('ingredientRow.unit')}
        addNewValue={NEW_UNIT}
        addNewLabel={t('ingredientRow.addUnit')}
        onAddNew={onAddUnit}
        getValue={(u) => u.codeYechidot}
        getLabel={(u) => u.nameYechidot}
      />
      <button type="button" className="btn btn-danger btn-sm" onClick={onRemove}>×</button>
    </div>
  );
}
