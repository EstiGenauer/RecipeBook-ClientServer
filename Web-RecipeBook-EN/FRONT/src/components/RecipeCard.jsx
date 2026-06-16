import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../context/I18nContext';
import StarRating from './StarRating';
import { translate } from '../i18n/translations';

export default function RecipeCard({ recipe }) {
  const navigate = useNavigate();
  const { lang } = useI18n();
  const imgUrl = api.imageUrl(recipe.recipePicture);
  const difficulty = translate(lang, `difficulty.${recipe.recipeDifficulty}`);
  return (
    <article className="item-card item-card--recipe" onClick={() => navigate(`/recipe/${recipe.recipeCode}`)} role="button" tabIndex={0}>
      {recipe.hasNewMessage && <span className="item-card__badge" />}
      <div className="item-card__media">
        {imgUrl ? <img src={imgUrl} alt={recipe.recipeName} loading="lazy" /> : <div className="item-card__placeholder">🍳</div>}
        <div className="item-card__rating-overlay">
          <StarRating rating={recipe.averageRating || 0} size="sm" />
        </div>
      </div>
      <div className="item-card__body">
        <h3 className="item-card__title">{recipe.recipeName}</h3>
        <div className="item-card__meta">
          <span>{difficulty}</span>
          {recipe.folderCode?.folderName && <span className="item-card__folder">{recipe.folderCode.folderName}</span>}
        </div>
        {recipe.recipeDescription && <p className="item-card__desc">{recipe.recipeDescription}</p>}
      </div>
    </article>
  );
}
