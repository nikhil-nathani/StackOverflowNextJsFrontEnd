import Link from 'next/link'
import cn from 'classnames'

import styles from './button.module.css'

const Button = ({
  variant = 'secondary',
  size = 'md',
  icon = false,
  full = false,
  isLoading = false,
  className,
  children,
  href,
  type = 'button',
  disabled,
  ...props
}) => {
  const classes = cn(
    styles.button,
    styles[variant],
    size === 'sm' && styles.sm,
    icon && styles.icon,
    full && styles.full,
    isLoading && styles.loading,
    className
  )

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  )
}

export default Button
