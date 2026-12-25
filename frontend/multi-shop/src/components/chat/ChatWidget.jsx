import { useEffect, useRef } from 'react';

import { useShop } from '../../context/useShop';
import Icon from '../ui/Icon';
import ChatInput from './ChatInput';
import ChatMessages from './ChatMessages';

const INTRO = 'Hi! Tell me what you need, for example “a gift for my sister under ৳2000” or “is Rahim Fashion a good seller?”.';

/** Floating "Ask AI" button + chat panel on every shop page (FR-45 to FR-54). */
export default function ChatWidget() {
  const { chat } = useShop();
  const bodyRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [chat.messages.length, chat.pending, chat.open]);

  if (!chat.open) {
    return (
      <button type="button" className="chat-fab" onClick={chat.show}>
        <Icon name="chat" size={20} strokeWidth={2} />Ask AI
      </button>
    );
  }

  return (
    <section className="chat-panel" aria-label="Ask AI">
      <header className="chat-panel__head">
        <span className="chat-panel__badge"><Icon name="chat" size={18} strokeWidth={2} /></span>
        <span className="chat-panel__title">
          <strong>Ask AI</strong>
          <span>Finds products, checks sellers, suggests prices</span>
        </span>
        {chat.messages.length > 0 && (
          <button type="button" className="chat-panel__clear" onClick={chat.clear}>Clear</button>
        )}
        <button type="button" className="chat-panel__close" onClick={chat.hide} aria-label="Close chat">
          <Icon name="close" size={18} strokeWidth={2} />
        </button>
      </header>
      <div className="chat-panel__body" ref={bodyRef}>
        <ChatMessages messages={chat.messages} pending={chat.pending} intro={INTRO} />
      </div>
      <div className="chat-panel__foot">
        <ChatInput id="chat-widget-input" onSend={chat.ask} disabled={chat.pending} />
      </div>
    </section>
  );
}
