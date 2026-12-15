import Link from 'next/link'
import cn from 'classnames'

import styles from './tag.module.css'

const Tag = ({ children, className, count, ...props }) => {
  const link = (
    <Link
      href={{ pathname: '/', query: { tag: children } }}
      className={cn(styles.tag, className)}
      {...props}
    >
      {children}
    </Link>
  )

  if (!count) return link

  return (
    <div>
      {link}
      <span className={styles.multiplier}>×</span>
      &nbsp;
      <span className={styles.count}>{count}</span>
    </div>
  )
}

export default Tag
