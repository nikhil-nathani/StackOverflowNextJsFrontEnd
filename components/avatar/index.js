import cn from 'classnames'

import styles from './avatar.module.css'

const hueOf = (name) =>
  [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 17)

const initialsOf = (name) => {
  const parts = name.split(/[-_.]/).filter(Boolean)
  const letters =
    parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)
  return letters.toUpperCase()
}

const Avatar = ({ username, size = 'md', className }) => (
  <span
    className={cn(styles.avatar, styles[size], className)}
    style={{ '--h': hueOf(username) }}
    aria-hidden="true"
  >
    {initialsOf(username)}
  </span>
)

export default Avatar
