import cn from 'classnames'
import { CircleAlert, RotateCw } from 'lucide-react'

import Button from '../button'

import styles from './states.module.css'

export const EmptyState = ({
  icon: Icon,
  title,
  children,
  action,
  compact = false
}) => (
  <div className={cn(styles.empty, compact && styles.compact)}>
    {Icon && (
      <span className={styles.icon}>
        <Icon aria-hidden="true" />
      </span>
    )}
    <p className={styles.title}>{title}</p>
    {children && <p className={styles.text}>{children}</p>}
    {action && <div className={styles.action}>{action}</div>}
  </div>
)

export const ErrorState = ({
  title = 'Something went wrong',
  error,
  onRetry
}) => (
  <div className={cn(styles.empty, styles.error)} role="alert">
    <span className={styles.icon}>
      <CircleAlert aria-hidden="true" />
    </span>
    <p className={styles.title}>{title}</p>
    <p className={styles.text}>
      {error?.response?.data?.message ??
        error?.message ??
        'The request failed.'}
    </p>
    {onRetry && (
      <div className={styles.action}>
        <Button onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    )}
  </div>
)

export const Skeleton = ({ width = '100%', height = 14, className }) => (
  <span className={cn(styles.skeleton, className)} style={{ width, height }} />
)

export const LoadingRegion = ({ label = 'Loading', children, className }) => (
  <div role="status" aria-label={label} aria-busy="true" className={className}>
    {children}
  </div>
)
