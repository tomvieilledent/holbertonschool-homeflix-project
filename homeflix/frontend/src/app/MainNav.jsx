import { NavLink } from 'react-router-dom'
import Icon from '@/components/Icon'

const LINKS = [
  { to: '/', end: true, label: 'Accueil', icon: <path d="M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5" /> },
  {
    to: '/catalogue',
    label: 'Catalogue',
    icon: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  },
  { to: '/ma-liste', label: 'Ma liste', icon: <path d="M6 3h12v18l-6-4-6 4z" /> },
]

const ADMIN_LINK = {
  to: '/admin',
  label: 'Administration',
  icon: <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5M16 4v4M8 10v4M13 16v4" />,
}

/**
 * Navigation principale : dans l'en-tête sur ordinateur et tablette ; sur un téléphone en portrait, une boîte flottante
 * en bas de l'écran, chaque nom sous son icône.
 * @param {object} props
 * @param {boolean} props.isAdmin Ajoute « Administration ».
 */
export default function MainNav({ isAdmin }) {
  const links = isAdmin ? [...LINKS, ADMIN_LINK] : LINKS
  return (
    <nav className="app-nav" aria-label="Navigation principale">
      {links.map(({ to, end, label, icon }) => (
        <NavLink key={to} to={to} end={end}>
          <Icon className="app-nav__icon">{icon}</Icon>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
