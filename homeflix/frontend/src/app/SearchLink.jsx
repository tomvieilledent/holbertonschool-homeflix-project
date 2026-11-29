import { Link } from 'react-router-dom'
import Icon from '@/components/Icon'

/** Bouton de recherche de l'en-tête : ouvre le catalogue avec le focus dans « Rechercher un titre ». */
export default function SearchLink() {
  return (
    <Link
      to="/catalogue"
      state={{ focusSearch: true }}
      className="icon-button"
      aria-label="Rechercher"
      title="Rechercher"
    >
      <Icon>
        <circle cx="11" cy="11" r="7" />
        <path d="M16.2 16.2L21 21" />
      </Icon>
    </Link>
  )
}
