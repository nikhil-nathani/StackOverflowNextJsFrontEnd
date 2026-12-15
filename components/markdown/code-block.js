import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { highlight } from './highlight'

import styles from './markdown.module.css'

const CodeBlock = ({ code, language }) => {
  const [copied, setCopied] = useState(false)
  const html = highlight(code, language)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked; the code is still selectable.
    }
  }

  return (
    <figure className={styles.block}>
      <figcaption className={styles.bar}>
        <span className={styles.lang}>{language || 'code'}</span>
        <button type="button" className={styles.copy} onClick={copy}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </figcaption>
      <pre className={styles.pre} tabIndex={0}>
        {html ? (
          <code dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </figure>
  )
}

export default CodeBlock
