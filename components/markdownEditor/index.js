import { useRef, useState } from 'react'
import cn from 'classnames'
import { Bold, Code, Italic, Link as LinkIcon, SquareCode } from 'lucide-react'

import { Field } from '../field'
import Markdown from '../markdown'

import styles from './markdown-editor.module.css'

const TOOLS = [
  { label: 'Bold', icon: Bold, before: '**', after: '**', fill: 'bold text' },
  {
    label: 'Italic',
    icon: Italic,
    before: '_',
    after: '_',
    fill: 'italic text'
  },
  { label: 'Inline code', icon: Code, before: '`', after: '`', fill: 'code' },
  {
    label: 'Code block',
    icon: SquareCode,
    before: '\n```js\n',
    after: '\n```\n',
    fill: '// code'
  },
  {
    label: 'Link',
    icon: LinkIcon,
    before: '[',
    after: '](https://)',
    fill: 'link text'
  }
]

const MarkdownEditor = ({
  id,
  name,
  label,
  step,
  hint,
  error,
  value,
  onChange,
  onValueChange,
  onBlur,
  placeholder,
  rows = 10,
  hideLabel = false,
  previewTab = true
}) => {
  const ref = useRef(null)
  const [tab, setTab] = useState('write')

  const insert = ({ before, after, fill }) => {
    const el = ref.current
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || fill
    onValueChange(
      value.slice(0, start) + before + selected + after + value.slice(end)
    )
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      )
    })
  }

  return (
    <Field
      id={id}
      label={label}
      step={step}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
    >
      {(aria) => (
        <div className={cn(styles.editor, error && styles.invalid)}>
          <div className={styles.toolbar}>
            {previewTab && (
              <div
                role="tablist"
                aria-label={`${label} mode`}
                className={styles.tabs}
              >
                {['write', 'preview'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    id={`${id}-tab-${t}`}
                    aria-selected={tab === t}
                    aria-controls={`${id}-panel-${t}`}
                    className={cn(styles.tab, tab === t && styles.tabActive)}
                    onClick={() => setTab(t)}
                  >
                    {t === 'write' ? 'Write' : 'Preview'}
                  </button>
                ))}
              </div>
            )}
            {tab === 'write' && (
              <div
                className={styles.tools}
                role="toolbar"
                aria-label="Formatting"
                aria-controls={id}
              >
                {TOOLS.map((tool) => (
                  <button
                    key={tool.label}
                    type="button"
                    className={styles.tool}
                    aria-label={tool.label}
                    title={tool.label}
                    onClick={() => insert(tool)}
                  >
                    <tool.icon aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            id={`${id}-panel-write`}
            role={previewTab ? 'tabpanel' : undefined}
            aria-labelledby={previewTab ? `${id}-tab-write` : undefined}
            hidden={tab !== 'write'}
          >
            <textarea
              ref={ref}
              id={id}
              name={name}
              rows={rows}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              placeholder={placeholder}
              className={styles.textarea}
              spellCheck
              {...aria}
            />
          </div>

          {previewTab && (
            <div
              id={`${id}-panel-preview`}
              role="tabpanel"
              aria-labelledby={`${id}-tab-preview`}
              hidden={tab !== 'preview'}
              className={styles.preview}
            >
              {value.trim() ? (
                <Markdown>{value}</Markdown>
              ) : (
                <p className={styles.empty}>Nothing to preview yet.</p>
              )}
            </div>
          )}

          <p className={styles.footnote}>
            Markdown: <code>**bold**</code> <code>`code`</code>{' '}
            <code>```lang</code> fenced blocks
          </p>
        </div>
      )}
    </Field>
  )
}

export default MarkdownEditor
