import { useContext, useRef, useState } from 'react'
import cn from 'classnames'
import { Plus, X } from 'lucide-react'

import { TagContext } from '../../store/tag'
import { Field } from '../field'

import styles from './tag-input.module.css'

const MAX_TAGS = 5

const normalise = (tag) => tag.trim().toLowerCase().replace(/\s+/g, '-')

const TagInput = ({
  id,
  label,
  step,
  hint,
  error,
  value = [],
  onChange,
  onBlur
}) => {
  const inputRef = useRef(null)
  const [draft, setDraft] = useState('')
  const { tags } = useContext(TagContext)

  const add = (raw) => {
    const tag = normalise(raw)
    if (!tag || value.length >= MAX_TAGS) return false
    if (!value.includes(tag)) onChange([...value, tag])
    setDraft('')
    return true
  }

  const remove = (tag) => {
    onChange(value.filter((t) => t !== tag))
    inputRef.current?.focus()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      add(draft)
    } else if (event.key === 'Tab' && draft.trim()) {
      // Only keep focus when Tab actually adds a tag.
      if (add(draft)) event.preventDefault()
    } else if (event.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  const query = normalise(draft)
  const suggestions = (tags ?? [])
    .map((t) => t._id)
    .filter((t) => !value.includes(t) && (!query || t.includes(query)))
    .slice(0, 6)

  return (
    <Field id={id} label={label} step={step} hint={hint} error={error}>
      {(aria) => (
        <div>
          <div
            className={cn(styles.box, error && styles.invalid)}
            onClick={() => inputRef.current?.focus()}
          >
            {value.map((tag) => (
              <span key={tag} className={styles.chip}>
                {tag}
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={`Remove ${tag}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    remove(tag)
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              </span>
            ))}
            <input
              ref={inputRef}
              id={id}
              type="text"
              className={styles.input}
              placeholder={
                value.length >= MAX_TAGS
                  ? 'Five tags is the limit'
                  : 'e.g. react'
              }
              autoComplete="off"
              value={draft}
              disabled={value.length >= MAX_TAGS}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={onBlur}
              {...aria}
            />
          </div>
          {suggestions.length > 0 && value.length < MAX_TAGS && (
            <div className={styles.suggest}>
              <span className={styles.suggestLabel}>
                {query ? 'Matching' : 'Popular'}
              </span>
              {suggestions.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={styles.suggestion}
                  onClick={() => {
                    add(tag)
                    inputRef.current?.focus()
                  }}
                >
                  <Plus aria-hidden="true" />
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </Field>
  )
}

export default TagInput
