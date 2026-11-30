import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { AUTHORS } from '@/app/authors'
import '@/app/AppFooter.css'

const separator = (index) => (index === 0 ? '' : index === AUTHORS.length - 1 ? ' et ' : ', ')

/**
 * Pied de page de tous les écrans : informations légales, droits et auteurs.
 * @param {object} props
 * @param {boolean} [props.aboveNav] Laisse la place de la navigation flottante du téléphone.
 */
export default function AppFooter({ aboveNav = false }) {
  return (
    <footer className={aboveNav ? 'app-footer app-footer--above-nav' : 'app-footer'}>
      <nav className="app-footer__legal" aria-label="Informations légales">
        <Link to="/cgu">Conditions générales d’utilisation</Link>
        <Link to="/mentions-legales">Mentions légales</Link>
      </nav>
      <p>© 2026 Holberton School</p>
      <p>
        Fait par{' '}
        {AUTHORS.map(({ name, github }, index) => (
          <Fragment key={github}>
            {separator(index)}
            <a href={`https://github.com/${github}`} target="_blank" rel="noreferrer">
              {name}
              <span className="visually-hidden"> (profil GitHub {github}, nouvel onglet)</span>
            </a>
          </Fragment>
        ))}
      </p>
    </footer>
  )
}
