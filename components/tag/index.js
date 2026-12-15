import { useContext } from 'react'
import Link from 'next/link'
import cn from 'classnames'

import { TagContext } from '../../store/tag'
import { plural } from '../../util/format'

import styles from './tag.module.css'

// The four bars show how busy a tag is relative to the most-used one.
export const Heat = ({ level, className }) => (
  <span className={cn(styles.heat, className)} aria-hidden="true">
    {[1, 2, 3, 4].map((i) => (
      <i key={i} className={i <= level ? styles.on : undefined} />
    ))}
  </span>
)

const Tag = ({ name, active = false, className }) => {
  const { heatOf, countOf } = useContext(TagContext)
  const count = countOf(name)

  return (
    <Link
      href={{ pathname: '/', query: { tag: name } }}
      className={cn(styles.tag, active && styles.active, className)}
      title={count ? `${name}: ${plural(count, 'question')}` : name}
      aria-current={active ? 'page' : undefined}
    >
      <Heat level={heatOf(name)} />
      <span>{name}</span>
      {count > 0 && (
        <span className="visually-hidden">, {plural(count, 'question')}</span>
      )}
    </Link>
  )
}

export const TagList = ({ tags, active, className, label = 'Tags' }) => (
  <ul className={cn(styles.list, className)} aria-label={label}>
    {tags.map((tag) => (
      <li key={tag}>
        <Tag name={tag} active={tag === active} />
      </li>
    ))}
  </ul>
)

export default Tag
