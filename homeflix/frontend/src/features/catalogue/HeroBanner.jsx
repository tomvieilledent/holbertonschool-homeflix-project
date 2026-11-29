import { useId } from 'react'
import { Link } from 'react-router-dom'
import '@/components/Button.css'
import { formatMeta, playAction } from '@/features/catalogue/format'
import MediaStill from '@/features/catalogue/MediaStill'
import { mediaPath, watchPath } from '@/features/catalogue/paths'
import '@/features/catalogue/HeroBanner.css'

/**
 * Grande bannière « À la une » de l'accueil (maquette `docs/design/accueil.png`) : image du film, titre, année,
 * genres, durée, résumé, lecture (ou reprise) et lien vers la fiche. Le texte du serveur est affiché comme du texte.
 * @param {object} props
 * @param {object} props.media Résumé de média (contrat Library), disponible à la lecture.
 * @param {{state?: string, positionSeconds?: number}} [props.progress] Reprise en cours sur ce film.
 */
export default function HeroBanner({ media, progress }) {
  const kickerId = useId()
  const titleId = useId()
  const { id, title, description, posterUrl } = media
  const meta = formatMeta(media)
  const play = playAction(progress)

  return (
    <section className="hero" aria-labelledby={`${kickerId} ${titleId}`}>
      <MediaStill key={id} mediaId={id} posterUrl={posterUrl} className="hero__visual" />
      <div className="hero__content">
        <p id={kickerId} className="hero__kicker">
          À la une
        </p>
        <h2 id={titleId} className="hero__title">
          {title}
        </h2>
        {meta && <p className="hero__meta">{meta}</p>}
        {description && <p className="hero__description">{description}</p>}
        <div className="hero__actions">
          <Link className="btn btn--primary" to={watchPath(id)}>
            <span aria-hidden="true">▶</span>
            {play.label}
            <span className="visually-hidden"> : {title}</span>
          </Link>
          <Link className="btn btn--secondary" to={mediaPath(id)}>
            Voir le détail
            <span className="visually-hidden"> : {title}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
