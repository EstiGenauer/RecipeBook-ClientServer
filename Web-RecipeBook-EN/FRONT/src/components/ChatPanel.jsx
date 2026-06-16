import { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { img } from '../assets';
import { chatStickers, allChatEmojis, stickerToken } from '../chatStickers';
import ChatMessageBody from './ChatMessageBody';

export default function ChatPanel({ recipeCode, isFavorite, onFavorite, rating, userRating, onRate }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const load = async () => {
    setMessages(await api.getMessagesByRecipe(recipeCode));
  };

  useEffect(() => { load(); }, [recipeCode]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const insert = (value) => {
    setText((prev) => prev + value);
    inputRef.current?.focus();
  };

  const sendSticker = async (id) => {
    await api.sendMessage(recipeCode, user.userCode, stickerToken(id));
    setShowPicker(false);
    load();
  };

  const sendEmoji = async (em) => {
    await api.sendMessage(recipeCode, user.userCode, em);
    load();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.sendMessage(recipeCode, user.userCode, text);
    setText('');
    setShowPicker(false);
    load();
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <span className="chat-header-title">{t('recipe.chatTitle')}</span>
        <div className="action-bar">
          <button type="button" className="fav-btn" onClick={onFavorite}>
            <img src={isFavorite ? img.darkHeart : img.lightHeart} alt="favorite" />
          </button>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" className="star-btn" onClick={() => onRate(s)}>
                <img src={(userRating?.rateValue || rating) >= s ? img.darkStar : img.lightStar} alt="" />
              </button>
            ))}
            <span className="rating-label">{rating > 0 ? rating : '—'}</span>
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <p className="chat-empty">{t('recipe.noMessages')}</p>
        ) : messages.map((m) => (
          <div key={m.messageCode} className={`chat-bubble ${m.userCode?.userCode === user.userCode ? 'mine' : 'theirs'}`}>
            <div className="sender">{m.userCode?.userName}</div>
            <ChatMessageBody text={m.messagesText} />
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {showPicker && (
        <div className="chat-picker">
          <div className="chat-picker__section">
            <span className="chat-picker__label">{t('recipe.emojiQuick')}</span>
            <div className="chat-emoji-grid chat-emoji-grid--all">
              {allChatEmojis.map((em) => (
                <button
                  key={em}
                  type="button"
                  className="chat-emoji-btn"
                  onClick={() => insert(em)}
                  onDoubleClick={() => sendEmoji(em)}
                  title={em}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
          <div className="chat-picker__section">
            <span className="chat-picker__label">{t('recipe.stickers')}</span>
            <div className="chat-sticker-grid">
              {chatStickers.map((s) => (
                <button key={s.id} type="button" className="chat-sticker-btn" title={s.id} onClick={() => sendSticker(s.id)}>
                  <img src={`/assets/RecipeBookPictuers/WindowhomePage/H_RecipeChat/${s.file}`} alt="" />
                </button>
              ))}
            </div>
          </div>
          <p className="chat-picker__hint">{t('recipe.emojiHint')}</p>
        </div>
      )}

      <form className="chat-input-row" onSubmit={handleSend}>
        <button
          type="button"
          className={`chat-emoji-toggle ${showPicker ? 'active' : ''}`}
          onClick={() => setShowPicker((v) => !v)}
          aria-label={t('recipe.openEmoji')}
        >
          😊
        </button>
        <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('recipe.messagePlaceholder')} />
        <button type="submit" className="chat-send-btn"><img src={img.sendIcon} alt="send" /></button>
      </form>
    </div>
  );
}
