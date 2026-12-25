import { useState } from 'react';

/**
 * Labelled input with an error line. type="password" gets a Show/Hide button.
 * `labelAction` is shown at the right of the label (e.g. a "Forgot password?" link).
 */
export default function TextField({ id, label, type = 'text', error, hint, labelAction, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <div className="field__label-row">
        <label htmlFor={id} className="field__label">{label}</label>
        {labelAction}
      </div>
      <div className="field__control">
        <input
          id={id}
          name={id}
          type={isPassword && visible ? 'text' : type}
          className={`field__input${error ? ' field__input--error' : ''}${isPassword ? ' field__input--with-toggle' : ''}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {hint && !error && <p id={`${id}-hint`} className="field__hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field__error">{error}</p>}
    </div>
  );
}
