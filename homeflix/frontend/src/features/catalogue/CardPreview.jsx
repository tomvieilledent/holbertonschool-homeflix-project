import { Link } from 'react-router-dom'
import Icon from '@/components/Icon'
import AvailabilityBadge from '@/features/catalogue/AvailabilityBadge'
import { formatDuration, playAction } from '@/features/catalogue/format'
import MediaStill from '@/features/catalogue/MediaStill'
import { mediaPath, watchPath } from '@/features/catalogue/paths'
import '@/features/catalogue/CardPreview.css'

const PLAY = <path d="M8 5l11 7-11 7z" />

/**
 * Carte agrandie d'un film (tablette et ordinateur) : image du film, lecture, « Ajouter à ma liste » (+), plus
 * d'infos (flèche), année, durée, disponibilité et genres. Les boutons sont toujours dans la page, pour le clavier et
 * les lecteurs d'écran ; la carte n'apparaît (et l'image ne se charge) que lorsqu'elle est ouverte.
 * @param {object} props
 * @param {object} props.media Résumé de média (contrat Library).
 * @param {{state?: string, positionSeconds?: number}} [props.progress]
 * @param {boolean} props.open
 * @param {'start'|'center'|'end'} props.align Côté d'alignement, pour rester dans la fenêtre.
 * @param {boolean} [props.isFavourite]
 * @param {(media: object) => void} [props.onToggleFavourite] Si absent, le bouton « + » n'est pas proposé.
 * @param {boolean} [props.favouritePending]
 * @param {() => void} props.onMore Ouvre la fenêtre de détail.
 */
export default function CardPreview({
  media,
  progress,
  open,
  align,
  isFavourite,
  onToggleFavourite,
  favouritePending,
  onMore,
}) {
  const { id, title, posterUrl, genres = [], year, durationSeconds, availability } = media
  const play = playAction(progress)
  const facts = [year, formatDuration(durationSeconds)].filter(Boolean)
  const listLabel = isFavourite ? 'Dans ma liste' : 'Ajouter à ma liste'
  const listName = `${listLabel} : ${isFavourite ? 'retirer' : 'ajouter'} « ${title} »`

  return (
    <div className={`card-preview card-preview--${align}${open ? ' card-preview--open' : ''}`}>
      {open && (
        // Raccourci pour la souris et le toucher : le clavier a déjà le lien de la carte.
        <Link to={mediaPath(id)} className="card-preview__visual" tabIndex={-1} aria-hidden="true">
          <MediaStill mediaId={id} posterUrl={posterUrl} className="card-preview__still" />
          <span className="card-preview__title">{title}</span>
        </Link>
      )}
      <div className="card-preview__body">
        <div className="card-preview__actions">
          {availability === 'AVAILABLE' ? (
            <Link
              className="round-button round-button--play"
              to={watchPath(id)}
              aria-label={`${play.label} : ${title}`}
              title={play.label}
            >
              <Icon>{PLAY}</Icon>
            </Link>
          ) : (
            // Toujours à la même place : chaque carte a les mêmes boutons, au même rang pour le clavier.
            <button
              type="button"
              className="round-button round-button--play"
              aria-disabled="true"
              aria-label={`Lecture indisponible : ${title}`}
              title="Lecture indisponible"
            >
              <Icon>{PLAY}</Icon>
            </button>
          )}
          {onToggleFavourite && (
            <button
              type="button"
              className="round-button"
              aria-pressed={isFavourite}
              aria-disabled={favouritePending || undefined}
              aria-label={listName}
              title={listLabel}
              onClick={() => !favouritePending && onToggleFavourite(media)}
            >
              <Icon>{isFavourite ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 5v14M5 12h14" />}</Icon>
            </button>
          )}
          <button
            type="button"
            className="round-button card-preview__more"
            aria-haspopup="dialog"
            aria-label={`Plus d’infos : ${title}`}
            title="Plus d’infos"
            onClick={onMore}
          >
            <Icon>
              <path d="M6 9.5l6 6 6-6" />
            </Icon>
          </button>
        </div>
        {open && (
          <>
            <p className="card-preview__facts">
              {facts.map((fact) => (
                <span key={fact}>{fact}</span>
              ))}
              <AvailabilityBadge availability={availability} />
            </p>
            {genres.length > 0 && (
              <ul className="card-preview__genres">
                {genres.map((genre) => (
                  <li key={genre}>{genre}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  )
}
