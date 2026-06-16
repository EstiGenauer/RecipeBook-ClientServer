import { parseChatMessage, stickerUrl } from '../chatStickers';

export default function ChatMessageBody({ text }) {
  const parts = parseChatMessage(text);
  return (
    <span className="chat-message-body">
      {parts.map((part, i) => {
        if (part.type === 'text') return <span key={i}>{part.value}</span>;
        const src = stickerUrl(part.id);
        return src
          ? <img key={i} src={src} alt="" className="chat-sticker-img" />
          : <span key={i}>[{part.id}]</span>;
      })}
    </span>
  );
}
