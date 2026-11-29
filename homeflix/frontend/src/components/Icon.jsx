import '@/components/Icon.css'

/**
 * Icône au trait (grille de 24), dans la couleur du texte. Toujours décorative : le nom est écrit à côté ou porté par
 * l'élément qui la contient.
 * @param {object} props
 * @param {React.ReactNode} props.children Formes SVG (`path`, `circle`…).
 * @param {string} [props.className]
 */
export default function Icon({ children, className = '' }) {
  return (
    <svg className={`icon ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}
