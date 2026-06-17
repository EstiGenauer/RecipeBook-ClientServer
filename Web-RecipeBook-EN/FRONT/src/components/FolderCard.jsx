import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../context/I18nContext';

export default function FolderCard({ folder, mode }) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const imgUrl = api.imageUrl(folder.folderPicture);
  const modeMap = { all: 'all', favorites: 'favorites', my: 'my', messages: 'messages' };
  return (
    <article className="item-card item-card--folder" onClick={() => navigate(`/folder/${folder.folderCode}/${modeMap[mode] || mode}`)} role="button" tabIndex={0}>
      <div className="item-card__media">
        {imgUrl ? <img src={imgUrl} alt={folder.folderName} loading="lazy" /> : <div className="item-card__placeholder">📁</div>}
      </div>
      <div className="item-card__body">
        <h3 className="item-card__title item-card__title--folder">{folder.folderName}</h3>
        {folder.recipeCount != null && (
          <p className="item-card__count">{t('folders.recipeCount', { count: folder.recipeCount })}</p>
        )}
        <p className="item-card__hint">{t('folders.tapBrowse')}</p>
      </div>
    </article>
  );
}
