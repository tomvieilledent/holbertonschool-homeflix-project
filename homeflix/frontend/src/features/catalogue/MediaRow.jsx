import { Children, useId } from 'react'
import '@/features/catalogue/MediaRow.css'

/**
 * Section de cartes (accueil). Sur téléphone, la rangée défile horizontalement sans barre de défilement (au doigt,
 * ou au clavier : Tab amène la carte à l'écran) ; sur tablette et ordinateur, les cartes passent à la ligne. Le titre
 * nomme la section pour les lecteurs d'écran.
 * @param {object} props
 * @param {string} props.title
 * @param {React.ReactNode} props.children Cartes de la rangée.
 */
export default function MediaRow({ title, children }) {
  const titleId = useId()
  return (
    <section className="media-row" aria-labelledby={titleId}>
      <h2 id={titleId} className="media-row__title">
        {title}
      </h2>
      <ul className="media-row__list">
        {Children.map(children, (child) => (
          <li className="media-row__item">{child}</li>
        ))}
      </ul>
    </section>
  )
}
