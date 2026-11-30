import { useState } from 'react'
import { Link } from 'react-router-dom'
import AvailabilityBadge from '@/features/catalogue/AvailabilityBadge'
import CardPreview from '@/features/catalogue/CardPreview'
import MediaDialog from '@/features/catalogue/MediaDialog'
import { mediaPath } from '@/features/catalogue/paths'
import Poster from '@/features/catalogue/Poster'
import useCardPreview from '@/features/catalogue/useCardPreview'
import { formatDuration } from '@/features/catalogue/format'
import '@/features/catalogue/MovieCard.css'

/**
 * Carte d'un film (accueil, catalogue, recherche). Le texte du serveur est rendu comme du texte : React échappe tout
 * contenu, jamais de HTML. La carte est un lien vers la fiche (focus et Entrée natifs). Sur tablette et ordinateur,
 * le survol, le focus ou un premier toucher ouvrent la carte agrandie (`CardPreview` : lecture, « Ajouter à ma
 * liste », plus d'infos), dont la flèche ouvre la grande fenêtre (`MediaDialog`) ; sur téléphone, tout est sur la
 * fiche. Les boutons restent à côté du lien pour ne pas imbriquer deux éléments interactifs.
 * @param {object} props
 * @param {{id: string, title: string, description?: string|null, posterUrl?: string|null, genres?: string[],
 *   year?: number|null, durationSeconds?: number|null,
 *   availability: 'AVAILABLE'|'UNAVAILABLE'|'DOWNLOADING'}} props.media Résumé de média (contrat Library).
 * @param {boolean} [props.isFavourite]
 * @param {(media: object) => void} [props.onToggleFavourite] Si absent, « Ajouter à ma liste » n'est pas proposé.
 * @param {boolean} [props.favouritePending] Bloque le bouton pendant l'appel serveur.
 * @param {{state?: string, positionSeconds: number, durationSeconds?: number|null}} [props.progress] Reprise de
 *   lecture : affiche une barre de progression (« Continuer à regarder »).
 * @param {React.ReactNode} [props.action] Action propre à la liste affichée, sous la carte.
 */
export default function MovieCard({
  media,
  isFavourite = false,
  onToggleFavourite,
  favouritePending = false,
  progress,
  action,
}) {
  const { id, title, posterUrl, genres = [], durationSeconds, availability } = media
  const details = [genres[0], formatDuration(durationSeconds)].filter(Boolean).join(' · ')
  const preview = useCardPreview()
  const [more, setMore] = useState(false)
  const shared = { media, progress, isFavourite, onToggleFavourite, favouritePending }

  return (
    <article className="movie-card">
      {/* La zone survolée est celle de la vignette et de sa carte agrandie, pas les actions placées dessous. */}
      <div className="movie-card__body" {...preview.cardProps}>
        <Link to={mediaPath(id)} className="movie-card__link" onClick={preview.onLinkClick}>
          <Poster url={posterUrl} />
          <h3 className="movie-card__title">{title}</h3>
          {details && <p className="movie-card__meta">{details}</p>}
          {progress?.durationSeconds > 0 && (
            <progress
              className="movie-card__progress"
              max={progress.durationSeconds}
              value={Math.min(progress.positionSeconds, progress.durationSeconds)}
              aria-label={`Progression de « ${title} »`}
            />
          )}
        </Link>
        <CardPreview
          {...shared}
          open={preview.open && !more}
          align={preview.align}
          onMore={() => {
            preview.close()
            setMore(true)
          }}
        />
      </div>
      <div className="movie-card__footer">
        <AvailabilityBadge availability={availability} />
      </div>
      {action}
      {more && <MediaDialog {...shared} onClose={() => setMore(false)} />}
    </article>
  )
}
