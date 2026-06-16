import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { translate } from '../i18n/translations';
import ChatPanel from '../components/ChatPanel';
import StarRating from '../components/StarRating';
import PageShell from '../components/PageShell';
import LoadingSpinner from '../components/LoadingSpinner';
import { img } from '../assets';

export default function RecipeDetail() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const [recipe, setRecipe] = useState(null);
  const [rating, setRating] = useState(0);
  const [userRating, setUserRating] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favCode, setFavCode] = useState(null);
  const marked = useRef(false);

  useEffect(() => {
    const load = async () => {
      const r = await api.getRecipe(code);
      setRecipe(r);
      setRating((await api.getRating(code)).average);
      const ur = await api.getUserRating(code, user.userCode);
      if (ur) setUserRating(ur);
      const fav = await api.checkFavorite(code, user.userCode);
      setIsFavorite(fav.isFavorite);
      if (fav.favorite) setFavCode(fav.favorite.favRecipeCode);
      if (r.userCode?.userCode === user.userCode && !marked.current) {
        await api.markMessagesRead(code);
        marked.current = true;
      }
    };
    load();
  }, [code, user]);

  if (!recipe) return <PageShell><LoadingSpinner label={t('loadingRecipe')} /></PageShell>;

  const isOwner = recipe.userCode?.userCode === user.userCode;
  const imgUrl = api.imageUrl(recipe.recipePicture);
  const steps = (recipe.recipePreparation || '').split('\n').filter(Boolean);
  const difficulty = translate(lang, `difficulty.${recipe.recipeDifficulty}`);

  return (
    <PageShell wide>
      <div className="recipe-detail">
        <div className="recipe-topbar">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>← {t('back')}</button>
          {isOwner && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(`/update-recipe/${code}`)}>{t('recipe.edit')}</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={async () => { if (confirm(t('recipe.deleteConfirm'))) { await api.deleteRecipe(code); navigate(-1); } }}>{t('delete')}</button>
            </div>
          )}
        </div>
        <div className="recipe-hero">
          <div className="recipe-hero__info">
            <div className="recipe-hero__title-row">
              <h1>{recipe.recipeName}</h1>
              <StarRating rating={recipe.averageRating || rating} size="lg" />
            </div>
            {recipe.folderCode?.folderName && (
              <span className="recipe-hero__folder">{recipe.folderCode.folderName}</span>
            )}
            {recipe.recipeDescription && <p className="recipe-hero__desc">{recipe.recipeDescription}</p>}
            {recipe.recipeComments && <p className="recipe-hero__desc">{recipe.recipeComments}</p>}
            <p className="recipe-hero__author">{t('recipe.by', { name: recipe.userCode?.userName })}</p>
          </div>
          <div className="recipe-stats-grid">
            <div className="stat-pill"><img src={img.difficulty} alt="" /><span>{difficulty}</span></div>
            <div className="stat-pill"><img src={img.serving} alt="" /><span>{t('recipe.servings', { n: recipe.recipeSarvingAmount })}</span></div>
            <div className="stat-pill"><img src={img.prepTime} alt="" /><span>{t('recipe.minutes', { n: recipe.recipePreparationTime })}</span></div>
            {recipe.recipeNotes && <div className="stat-pill" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><strong>{t('recipe.notes')}</strong><span>{recipe.recipeNotes}</span></div>}
          </div>
        </div>
        <div className="recipe-grid">
          <section className="recipe-panel"><h2>{t('recipe.ingredients')}</h2><ul>{recipe.ingredients?.map((ri) => <li key={ri.recipeIngredientCode}>{ri.ingredientamount} {ri.codeYechidot?.nameYechidot} {ri.ingredientCode?.ingredientName}</li>)}</ul></section>
          <section className="recipe-panel"><h2>{t('recipe.directions')}</h2><ol>{steps.map((s, i) => <li key={i}>{s}</li>)}</ol></section>
          <div className="recipe-photo">{imgUrl ? <img src={imgUrl} alt={recipe.recipeName} /> : <div className="recipe-photo-placeholder">🍳</div>}</div>
        </div>
        <ChatPanel recipeCode={parseInt(code)} isFavorite={isFavorite} onFavorite={async () => {
          if (isFavorite) { await api.removeFavorite(favCode); setIsFavorite(false); setFavCode(null); }
          else { const fav = await api.addFavorite(parseInt(code), user.userCode); setIsFavorite(true); setFavCode(fav.favRecipeCode); }
        }} rating={rating} userRating={userRating} onRate={async (v) => {
          if (userRating) setUserRating(await api.updateRating(userRating.ratingCode, v));
          else setUserRating(await api.addRating(parseInt(code), user.userCode, v));
          setRating((await api.getRating(code)).average);
        }} />
      </div>
    </PageShell>
  );
}
