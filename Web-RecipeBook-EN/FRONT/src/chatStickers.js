const CHAT_BASE = '/assets/RecipeBookPictuers/WindowhomePage/H_RecipeChat';

export const chatStickers = [
  { id: 'happy', file: 'happy smiley.png' },
  { id: 'hearts', file: 'Smiley hearts.png' },
  { id: 'party', file: 'party smiley.png' },
  { id: 'tongue', file: 'smiley tongue.png' },
  { id: 'stars', file: 'star smileys.png' },
  { id: 'chef', file: 'Chef excellent.png' },
  { id: 'broccoli', file: 'Broccoli thumbs up.png' },
  { id: 'burger', file: 'Hamburger Smiley.png' },
  { id: 'brain', file: 'Flying brain smiley.png' },
  { id: 'omg', file: 'OMG.png' },
  { id: 'locked', file: 'Locked mouth smiley.png' },
  { id: 'throwup', file: 'Smiley  throw up.png' },
];

/** Emoji categories — keys match i18n recipe.emojiCat.* */
export const chatEmojiCategories = {
  faces: [
    '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩',
    '😘', '😗', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐',
    '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '😮‍💨', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷',
    '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '🥸', '😎', '🤓', '🧐',
    '😕', '😟', '🙁', '☹️', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭',
    '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️',
    '👻', '👽', '🤖', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾',
  ],
  food: [
    '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝',
    '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🫘',
    '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🌭',
    '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🍝', '🍜', '🍲',
    '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨',
    '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🧃',
    '🥤', '🧋', '☕', '🍵', '🧉', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧊', '🫖', '🍼',
  ],
  hearts: [
    '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖',
    '💘', '💝', '💟', '♥️', '😻', '💑', '👩‍❤️‍👨', '👨‍❤️‍👨', '👩‍❤️‍👩', '💏', '💋', '🌹', '🌷', '💐', '🌸', '🌺', '🌻',
  ],
  hands: [
    '👍', '👎', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤟', '🤘', '🤙', '👈', '👉', '👆', '👇', '☝️',
    '👋', '🤚', '🖐️', '✋', '🖖', '👏', '🙌', '🫶', '🤝', '🙏', '✍️', '💪', '🦾', '🦿', '🦵', '🦶',
    '👊', '✊', '🤛', '🤜', '🫵', '🫱', '🫲', '🫳', '🫴',
  ],
  celebrate: [
    '🎉', '🎊', '🎈', '🎁', '🎀', '🎂', '🎄', '🎃', '🎆', '🎇', '✨', '🌟', '⭐', '💫', '🌈', '☀️',
    '🌤️', '⛅', '🌙', '🌛', '🌜', '🔥', '💯', '💥', '💢', '💦', '💨', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️',
    '🎯', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺', '🪇', '🎸', '🪕', '🎻',
  ],
  animals: [
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐻‍❄️', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵',
    '🙈', '🙉', '🙊', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝',
    '🪱', '🐛', '🦋', '🐌', '🐞', '🐜', '🪰', '🪲', '🪳', '🦟', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎',
    '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓',
  ],
};

export const chatEmojiCategoryKeys = ['faces', 'food', 'hearts', 'hands', 'celebrate', 'animals'];

/** All emojis in one list — shown together in the chat picker */
export const allChatEmojis = [...new Set(
  chatEmojiCategoryKeys.flatMap((key) => chatEmojiCategories[key]),
)];

/** Flat list for backwards compatibility */
export const chatEmojis = allChatEmojis;

const stickerMap = Object.fromEntries(
  chatStickers.map((s) => [s.id, `${CHAT_BASE}/${s.file}`]),
);

export function stickerToken(id) {
  return `[[sticker:${id}]]`;
}

export function parseChatMessage(text) {
  if (!text) return [];
  const parts = [];
  const re = /\[\[sticker:([a-z0-9_-]+)\]\]/gi;
  let last = 0;
  let match;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) parts.push({ type: 'text', value: text.slice(last, match.index) });
    parts.push({ type: 'sticker', id: match[1].toLowerCase() });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) });
  return parts.length ? parts : [{ type: 'text', value: text }];
}

export function stickerUrl(id) {
  return stickerMap[id] || null;
}
