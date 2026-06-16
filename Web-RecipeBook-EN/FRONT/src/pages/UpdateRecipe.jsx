import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { translate } from '../i18n/translations';
import IngredientRow from '../components/IngredientRow';
import DirectionsEditor from '../components/DirectionsEditor';
import NewItemModal from '../components/NewItemModal';
import PageHeader from '../components/PageHeader';
import PageShell from '../components/PageShell';
import LoadingSpinner from '../components/LoadingSpinner';
import { img } from '../assets';

export default function UpdateRecipe() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, lang, wizardSteps: STEPS } = useI18n();
  const [step, setStep] = useState(0);
  const [folders, setFolders] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [units, setUnits] = useState([]);
  const [error, setError] = useState('');
  const [recipe, setRecipe] = useState(null);
  const [recipeIngredients, setRecipeIngredients] = useState([]);
  const [directions, setDirections] = useState(['']);
  const [imagePreview, setImagePreview] = useState(null);
  const [showNewIngredient, setShowNewIngredient] = useState(false);
  const [showNewUnit, setShowNewUnit] = useState(false);
  const [activeRowIndex, setActiveRowIndex] = useState(null);

  useEffect(() => {
    const load = async () => {
      const [r, f, ing, u] = await Promise.all([
        api.getRecipe(code), api.getFolders(), api.getIngredients(), api.getUnits(),
      ]);
      setRecipe({
        recipeName: r.recipeName,
        folderCode: r.folderCode?.folderCode || r.folderCode,
        recipeDescription: r.recipeDescription || '',
        recipeComments: r.recipeComments || '',
        recipePreparation: r.recipePreparation || '',
        recipeDifficulty: r.recipeDifficulty,
        recipePreparationTime: r.recipePreparationTime,
        recipeSarvingAmount: r.recipeSarvingAmount,
        recipePicture: r.recipePicture || '',
        recipeNotes: r.recipeNotes || '',
        recipeStatus: true,
      });
      setRecipeIngredients((r.ingredients || []).map((ri) => ({
        ingredientCode: ri.ingredientCode?.ingredientsCode || '',
        ingredientamount: ri.ingredientamount,
        codeYechidot: ri.codeYechidot?.codeYechidot || '',
      })));
      setDirections((r.recipePreparation || '').split('\n').filter(Boolean).length
        ? (r.recipePreparation || '').split('\n').filter(Boolean) : ['']);
      if (r.recipePicture) setImagePreview(api.imageUrl(r.recipePicture));
      setFolders(f);
      setIngredients(ing);
      setUnits(u);
    };
    load();
  }, [code]);

  const set = (field, value) => setRecipe((r) => ({ ...r, [field]: value }));

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      setImagePreview(reader.result);
      const { fileName } = await api.uploadImageBase64(reader.result, file.name);
      set('recipePicture', fileName);
    };
    reader.readAsDataURL(file);
  };

  const save = async () => {
    setError('');
    try {
      const folder = folders.find((f) => f.folderCode === parseInt(recipe.folderCode));
      const sentinel = ingredients.length ? Math.min(...ingredients.map((i) => i.ingredientsCode)) : null;
      const data = {
        ...recipe,
        userCode: user.userCode,
        folderCode: folder,
        recipePreparation: directions.filter(Boolean).join('\n'),
        ingredients: recipeIngredients
          .filter((ri) => parseInt(ri.ingredientCode) !== sentinel)
          .map((ri) => ({
            ingredientCode: ingredients.find((i) => i.ingredientsCode === parseInt(ri.ingredientCode)),
            ingredientamount: parseFloat(ri.ingredientamount),
            codeYechidot: units.find((u) => u.codeYechidot === parseInt(ri.codeYechidot)),
          })),
      };
      await api.updateRecipe(code, data);
      navigate(`/recipe/${code}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const onNewIngredient = async (data) => {
    const ing = await api.createIngredient(data);
    const list = await api.getIngredients();
    setIngredients(list);
    if (activeRowIndex !== null) {
      setRecipeIngredients((rows) => {
        const copy = [...rows];
        copy[activeRowIndex] = { ...copy[activeRowIndex], ingredientCode: String(ing.ingredientsCode) };
        return copy;
      });
    }
    setShowNewIngredient(false);
    setActiveRowIndex(null);
  };

  const onNewUnit = async (name) => {
    const { duplicate } = await api.checkUnitDuplicate(name);
    if (duplicate) throw new Error(t('wizard.errUnit'));
    const unit = await api.createUnit({ nameYechidot: name });
    const list = await api.getUnits();
    setUnits(list);
    if (activeRowIndex !== null) {
      setRecipeIngredients((rows) => {
        const copy = [...rows];
        copy[activeRowIndex] = { ...copy[activeRowIndex], codeYechidot: String(unit.codeYechidot) };
        return copy;
      });
    }
    setShowNewUnit(false);
    setActiveRowIndex(null);
  };

  if (!recipe) return <PageShell><LoadingSpinner label={t('loading')} /></PageShell>;

  return (
    <PageShell>
      <PageHeader icon={img.iconAddRecipe} title={t('wizard.updateTitle')} subtitle={t('wizard.stepOf', { current: step + 1, total: STEPS.length, name: STEPS[step] })} />
      <div className="wizard-steps">
        {STEPS.map((s, i) => (
          <span key={s} className={`wizard-step ${i === step ? 'active' : ''}`}>{s}</span>
        ))}
      </div>
      {error && <p className="error-msg">{error}</p>}

      {step === 0 && (
        <div className="content-panel">
          <div className="form-group"><label>{t('wizard.recipeName')}</label><input value={recipe.recipeName} onChange={(e) => set('recipeName', e.target.value)} /></div>
          <div className="form-group">
            <label>{t('wizard.folder')}</label>
            <select value={recipe.folderCode} onChange={(e) => set('folderCode', e.target.value)}>
              {folders.map((f) => <option key={f.folderCode} value={f.folderCode}>{f.folderName}</option>)}
            </select>
          </div>
          <div className="form-group"><label>{t('wizard.description')}</label><textarea rows={3} value={recipe.recipeDescription} onChange={(e) => set('recipeDescription', e.target.value)} /></div>
          <div className="form-group"><label>{t('wizard.comments')}</label><textarea rows={2} value={recipe.recipeComments} onChange={(e) => set('recipeComments', e.target.value)} /></div>
        </div>
      )}

      {step === 1 && (
        <div className="content-panel">
          {recipeIngredients.map((ri, idx) => (
            <IngredientRow key={idx} row={ri} ingredients={ingredients} units={units}
              onChange={(updated) => { const copy = [...recipeIngredients]; copy[idx] = updated; setRecipeIngredients(copy); }}
              onRemove={() => setRecipeIngredients(recipeIngredients.filter((_, i) => i !== idx))}
              onAddIngredient={() => { setActiveRowIndex(idx); setShowNewIngredient(true); }}
              onAddUnit={() => { setActiveRowIndex(idx); setShowNewUnit(true); }} />
          ))}
          <button className="btn btn-outline btn-sm" onClick={() => setRecipeIngredients([...recipeIngredients, { ingredientCode: '', ingredientamount: 1, codeYechidot: '' }])}>+ {t('wizard.addIngredient')}</button>
        </div>
      )}

      {step === 2 && (
        <div className="content-panel">
          <DirectionsEditor steps={directions} onChange={setDirections} />
        </div>
      )}

      {step === 3 && (
        <div className="content-panel">
          <div className="form-group">
            <label>{t('wizard.difficulty')}</label>
            <select value={recipe.recipeDifficulty} onChange={(e) => set('recipeDifficulty', parseInt(e.target.value))}>
              <option value={1}>{translate(lang, 'difficulty.1')}</option>
              <option value={2}>{translate(lang, 'difficulty.2')}</option>
              <option value={3}>{translate(lang, 'difficulty.3')}</option>
            </select>
          </div>
          <div className="form-group"><label>{t('wizard.prepTime')}</label><input type="number" value={recipe.recipePreparationTime} onChange={(e) => set('recipePreparationTime', parseInt(e.target.value))} /></div>
          <div className="form-group"><label>{t('wizard.servings')}</label><input type="number" value={recipe.recipeSarvingAmount} onChange={(e) => set('recipeSarvingAmount', parseInt(e.target.value))} /></div>
          <div className="form-group"><label>{t('wizard.photo')}</label><input type="file" accept="image/*" onChange={handleImage} />{imagePreview && <img src={imagePreview} alt="preview" style={{ maxWidth: 200, marginTop: 8, borderRadius: 8 }} />}</div>
        </div>
      )}

      {step === 4 && (
        <div className="content-panel">
          <div className="form-group"><label>{t('wizard.extraNotes')}</label><textarea rows={4} value={recipe.recipeNotes} onChange={(e) => set('recipeNotes', e.target.value)} /></div>
        </div>
      )}

      <div className="wizard-nav">
        {step > 0 && <button className="btn btn-outline" onClick={() => setStep(step - 1)}>{t('back')}</button>}
        {step < STEPS.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setStep(step + 1)}>{t('next')}</button>
        ) : (
          <button className="btn btn-primary" onClick={save}>{t('wizard.saveChanges')}</button>
        )}
      </div>

      {showNewIngredient && (
        <NewItemModal type="ingredient" onClose={() => { setShowNewIngredient(false); setActiveRowIndex(null); }} onSave={onNewIngredient} />
      )}
      {showNewUnit && (
        <NewItemModal type="unit" onClose={() => { setShowNewUnit(false); setActiveRowIndex(null); }} onSave={onNewUnit} />
      )}
    </PageShell>
  );
}
