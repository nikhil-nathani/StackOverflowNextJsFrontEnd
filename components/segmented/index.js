import cn from 'classnames'

import styles from './segmented.module.css'

const Segmented = ({ label, options, value, onChange, className }) => (
  <div role="group" aria-label={label} className={cn(styles.group, className)}>
    {options.map((option) => (
      <button
        key={option}
        type="button"
        aria-pressed={value === option}
        className={cn(styles.item, value === option && styles.active)}
        onClick={() => onChange(option)}
      >
        {option}
      </button>
    ))}
  </div>
)

export default Segmented
