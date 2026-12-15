import { useRef, useState } from 'react'
import cn from 'classnames'

import { Alert } from '../icons'

import styles from './tag-input.module.css'

const ADD_KEYS = ['Enter', 'Tab']

const TagInput = ({
  label,
  inputInfo,
  hasError = false,
  errorMessage,
  name,
  value = [],
  onChange,
  onBlur
}) => {
  const inputRef = useRef(null)
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)

  const addTag = () => {
    const tag = draft.trim()
    if (!tag) return false
    if (!value.includes(tag)) onChange([...value, tag])
    setDraft('')
    return true
  }

  const removeTag = (index) => onChange(value.filter((_, i) => i !== index))

  const handleKeyDown = (event) => {
    if (ADD_KEYS.includes(event.key)) {
      // Only swallow Tab when it actually added a tag, so keyboard focus still moves on.
      if (addTag() || event.key === 'Enter') event.preventDefault()
    } else if (event.key === 'Backspace' && !draft && value.length) {
      removeTag(value.length - 1)
    }
  }

  return (
    <div className={styles.container}>
      <label className={styles.label} htmlFor={name}>
        {label}
      </label>
      {inputInfo && <p className={styles.inputInfo}>{inputInfo}</p>}
      <div className={styles.inputContainer}>
        <div
          className={cn(
            'react-tagsinput',
            focused && styles.inputFocused,
            hasError && styles.error
          )}
          onClick={() => inputRef.current?.focus()}
        >
          {value.map((tag, index) => (
            <span key={tag} className="react-tagsinput-tag">
              {tag}
              <a
                className="react-tagsinput-remove"
                onClick={() => removeTag(index)}
              />
            </span>
          ))}
          <input
            ref={inputRef}
            id={name}
            name={name}
            type="text"
            className="react-tagsinput-input"
            placeholder="Add a tag"
            autoComplete="off"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              setFocused(false)
              onBlur?.(e)
            }}
          />
        </div>
        {hasError && <Alert className={styles.alert} />}
      </div>
      {hasError && <p className={styles.errorMessage}>{errorMessage}</p>}
    </div>
  )
}

export default TagInput
