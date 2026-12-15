import Link from 'next/link'
import cn from 'classnames'

import Avatar from '../avatar'
import { fullDate, timeAgo } from '../../util/format'

import styles from './byline.module.css'

const Byline = ({ author, created, verb, isAsker = false, card = false }) => (
  <div className={cn(styles.byline, card && styles.card)}>
    <Avatar username={author.username} size={card ? 'sm' : 'xs'} />
    <div className={styles.text}>
      <span className={styles.who}>
        <Link href={`/users/${author.username}`} className={styles.name}>
          {author.username}
        </Link>
        {isAsker && <span className={styles.badge}>asker</span>}
      </span>
      <time
        dateTime={created}
        title={fullDate(created)}
        className={styles.time}
      >
        {verb} {timeAgo(created)}
      </time>
    </div>
  </div>
)

export default Byline
