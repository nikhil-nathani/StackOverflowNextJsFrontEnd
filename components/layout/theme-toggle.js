import { Moon, Sun } from 'lucide-react'

import useTheme from '../../hooks/useTheme'

import Button from '../button'

const ThemeToggle = () => {
  const [theme, setTheme] = useTheme()
  const next = theme === 'light' ? 'dark' : 'light'

  return (
    <Button
      variant="ghost"
      icon
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      onClick={() => setTheme(next)}
    >
      {theme === 'light' ? (
        <Moon aria-hidden="true" />
      ) : (
        <Sun aria-hidden="true" />
      )}
    </Button>
  )
}

export default ThemeToggle
