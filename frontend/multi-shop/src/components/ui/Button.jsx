/** variant: primary | secondary. Shows a spinner and blocks clicks while `loading`. */
export default function Button({ variant = 'primary', loading = false, children, disabled, type = 'button', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`btn btn--${variant}${className ? ` ${className}` : ''}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <span className="btn__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
