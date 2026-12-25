import { useState } from 'react';

import Icon from '../ui/Icon';

/** Message box for Ask AI. Max 500 characters (the API limit). */
export default function ChatInput({ id, onSend, disabled, placeholder = 'Ask about a product or a seller' }) {
  const [text, setText] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text);
    setText('');
  }

  return (
    <form className="chat-input" onSubmit={submit}>
      <label htmlFor={id} className="visually-hidden">Message</label>
      <input id={id} type="text" value={text} maxLength={500} onChange={(e) => setText(e.target.value)}
        placeholder={placeholder} className="chat-input__field" autoComplete="off" />
      <button type="submit" className="chat-input__send" aria-label="Send" disabled={disabled || !text.trim()}>
        <Icon name="send" size={18} strokeWidth={2} />
      </button>
    </form>
  );
}
