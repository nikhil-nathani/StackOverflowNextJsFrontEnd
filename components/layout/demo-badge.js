import { useContext } from 'react'

import useComponentVisible from '../../hooks/useComponentVisible'
import useDemoMode from '../../hooks/useDemoMode'
import { AuthContext } from '../../store/auth'
import { baseURL } from '../../util/fetcher'

import Button from '../button'

import styles from './demo-badge.module.css'

const WHY = {
  forced: 'This build runs in demo mode, with no API behind it.',
  unconfigured: 'No API is configured for this deployment.',
  unreachable: `The API at ${baseURL} did not respond.`
}

const DemoBadge = () => {
  const reason = useDemoMode()
  const { logout } = useContext(AuthContext)
  const {
    ref,
    toggleRef,
    isComponentVisible: open,
    setIsComponentVisible: setOpen
  } = useComponentVisible(false)

  if (!reason) return null

  const reset = async () => {
    const { resetDemoData } = await import('../../util/demo/db')
    resetDemoData()
    logout()
    window.location.reload()
  }

  return (
    <div className={styles.wrap}>
      <button
        ref={toggleRef}
        type="button"
        className={styles.badge}
        aria-expanded={open}
        aria-controls="demo-info"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={styles.dot} aria-hidden="true" />
        Demo<span className={styles.long}>&nbsp;data</span>
      </button>
      {open && (
        <div
          id="demo-info"
          ref={ref}
          className={styles.pop}
          role="region"
          aria-label="About the demo data"
        >
          <p className={styles.title}>You are looking at demo data</p>
          <p>
            {WHY[reason]} The people, questions and votes are fictional seed
            data.
          </p>
          <p>
            Asking, answering, commenting and voting all work. Your changes are
            saved in this browser only.
          </p>
          <Button size="sm" onClick={reset}>
            Reset demo data
          </Button>
        </div>
      )}
    </div>
  )
}

export default DemoBadge
