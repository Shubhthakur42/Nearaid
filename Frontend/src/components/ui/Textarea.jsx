import { forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import styles from './Field.module.css';

export const Textarea = forwardRef(function Textarea(
  {
    id: providedId,
    label,
    hint,
    error,
    optionalLabel,
    maxLength,
    value = '',
    className,
    textareaClassName,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const currentLength = typeof value === 'string' ? value.length : 0;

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

      <textarea
        ref={ref}
        id={id}
        value={value}
        maxLength={maxLength}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={cn(styles.textarea, textareaClassName)}
        {...props}
      />

      {error || maxLength ? (
        <div className={styles.metaRow}>
          {error ? (
            <p id={errorId} className={styles.error} role="alert">
              <AlertCircle size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{error}</span>
            </p>
          ) : (
            <span />
          )}
          {maxLength ? (
            <span
              className={cn(
                styles.counter,
                currentLength >= maxLength * 0.9 && styles.counterWarn
              )}
            >
              {currentLength}/{maxLength}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});
