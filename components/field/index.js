import cn from 'classnames'
import { CircleAlert } from 'lucide-react'

import styles from './field.module.css'

// Label, hint, counter and error around any control. The control is rendered
// by `children`, which receives the aria props that tie it to the text.
export const Field = ({
  id,
  label,
  step,
  hint,
  error,
  count,
  max,
  hideLabel = false,
  className,
  children
}) => {
  const hintId = hint ? `${id}-hint` : null
  const errorId = error ? `${id}-error` : null
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn(styles.field, className)}>
      <div className={cn(styles.labelRow, hideLabel && 'visually-hidden')}>
        <label htmlFor={id} className={styles.label}>
          {step && <span className={styles.step}>{step}</span>}
          {label}
        </label>
        {max != null && (
          <span
            className={cn(styles.counter, count > max && styles.over)}
            aria-hidden="true"
          >
            {count}/{max}
          </span>
        )}
      </div>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {children({
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined
      })}
      {error && (
        <p id={errorId} className={styles.error}>
          <CircleAlert aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

export const FormInput = ({
  id,
  label,
  step,
  hint,
  error,
  max,
  className,
  ...props
}) => (
  <Field
    id={id}
    label={label}
    step={step}
    hint={hint}
    error={error}
    max={max}
    count={props.value?.length}
    className={className}
  >
    {(aria) => (
      <input
        id={id}
        className={cn(styles.control, error && styles.invalid)}
        {...aria}
        {...props}
      />
    )}
  </Field>
)

export const TextArea = ({
  id,
  label,
  hint,
  error,
  hideLabel,
  className,
  ...props
}) => (
  <Field
    id={id}
    label={label}
    hint={hint}
    error={error}
    hideLabel={hideLabel}
    className={className}
  >
    {(aria) => (
      <textarea
        id={id}
        className={cn(styles.control, styles.textarea, error && styles.invalid)}
        {...aria}
        {...props}
      />
    )}
  </Field>
)

export const FormStatus = ({ children }) =>
  children ? (
    <p className={styles.status} role="alert">
      <CircleAlert aria-hidden="true" />
      {children}
    </p>
  ) : null

export { styles as fieldStyles }
