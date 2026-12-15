import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import cn from 'classnames'

import CodeBlock from './code-block'

const textOf = (node) =>
  node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join('')

// Raw HTML in posts is ignored by react-markdown, so user content stays inert.
const components = {
  pre({ node }) {
    const code = node.children.find((child) => child.tagName === 'code')
    const className = code?.properties?.className?.[0] ?? ''
    return (
      <CodeBlock
        language={className.replace('language-', '')}
        code={textOf(code ?? node).replace(/\n$/, '')}
      />
    )
  },
  a({ href, children }) {
    return (
      <a href={href} rel="nofollow noopener noreferrer">
        {children}
      </a>
    )
  }
}

const Markdown = ({ children, className }) => (
  <div className={cn('prose', className)}>
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  </div>
)

// Comments are a single line of text where only `code` is formatted.
export const InlineText = ({ children }) =>
  children
    .split(/(`[^`]+`)/g)
    .map((part, i) =>
      part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
        <code key={i}>{part.slice(1, -1)}</code>
      ) : (
        part
      )
    )

export default Markdown
