import Link from 'next/link'
import { useRouter } from 'next/router'
import cn from 'classnames'
import { MessagesSquare, Plus, Tag, Users } from 'lucide-react'

import Button from '../button'

import styles from './navigation.module.css'

const ITEMS = [
  {
    href: '/',
    label: 'Questions',
    icon: MessagesSquare,
    match: (p) => p === '/' || p.startsWith('/questions/[')
  },
  { href: '/tags', label: 'Tags', icon: Tag, match: (p) => p === '/tags' },
  {
    href: '/users',
    label: 'Users',
    icon: Users,
    match: (p) => p.startsWith('/users')
  }
]

const Navigation = () => {
  const { pathname } = useRouter()

  return (
    <nav aria-label="Main" className={styles.nav}>
      <Button
        variant="primary"
        full
        href="/questions/ask"
        className={styles.ask}
      >
        <Plus aria-hidden="true" />
        Ask a question
      </Button>
      <ul className={styles.list}>
        {ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(styles.item, active && styles.active)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon aria-hidden="true" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default Navigation
