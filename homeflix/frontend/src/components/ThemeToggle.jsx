import { useState } from 'react'
import Icon from '@/components/Icon'
import { chooseTheme, currentTheme } from '@/services/theme'

const SUN = (
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </>
)
const MOON = <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />

/** Bouton qui bascule entre le thème sombre et le thème clair. L'icône et le nom disent ce que le clic fera. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme)
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = next === 'light' ? 'Passer au thème clair' : 'Passer au thème sombre'

  const toggle = () => {
    chooseTheme(next)
    setTheme(next)
  }

  return (
    <button type="button" className="icon-button" aria-label={label} title={label} onClick={toggle}>
      <Icon>{next === 'light' ? SUN : MOON}</Icon>
    </button>
  )
}
