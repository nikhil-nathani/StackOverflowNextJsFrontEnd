import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

import styles from './modal.module.css'

// A native <dialog>: focus trapping, Escape and the backdrop come for free.
const Modal = ({ open, onClose, labelledBy, children }) => {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      {open && (
        <div className={styles.panel}>
          <button
            type="button"
            className={styles.close}
            aria-label="Close"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </button>
          {children}
        </div>
      )}
    </dialog>
  )
}

export default Modal
