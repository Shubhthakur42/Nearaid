import { forwardRef, useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/cn';
import styles from './Field.module.css';

export const Input = forwardRef(function Input(
  {
    id: providedId,
    label,
    hint,
    error,
    optionalLabel,
    type = 'text',
    className,
    inputClassName,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const isPassword = type === 'password';
  const [revealed, setRevealed] = useState(false);
  const resolvedType = isPassword && revealed ? 'text' : type;

  return (
    <div className={cn(styles.field, className)}>
      {label ? (
        <div className={styles.labelRow}>
          <label htmlFor={id} className={styles.label}>
            {label}
          </label>
          {optionalLabel ? <span className={styles.optional}>{optionalLabel}</span> : null}
        </div>
      ) : null}

      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}

      <div className={styles.controlWrap}>
        <input
          ref={ref}
          id={id}
          type={resolvedType}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={cn(
            styles.input,
            isPassword && styles.hasEndControl,
            inputClassName
          )}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            className={styles.endButton}
            onClick={() => setRevealed((prev) => !prev)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
          >
            {revealed ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          <AlertCircle size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
});
