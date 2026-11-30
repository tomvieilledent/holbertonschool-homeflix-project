import { Link } from 'react-router-dom'
import Button from '@/components/Button'
import '@/components/Button.css'
import Modal from '@/components/Modal'
import AvailabilityBadge from '@/features/catalogue/AvailabilityBadge'
import { formatMeta, playAction } from '@/features/catalogue/format'
import MediaStill from '@/features/catalogue/MediaStill'
import { watchPath } from '@/features/catalogue/paths'
import '@/features/catalogue/MediaDialog.css'

/**
 * Grande fenêtre « Plus d'infos » d'un film : image, lecture, « Ajouter à ma liste », informations et description.
 * Le texte du serveur est affiché comme du texte.
 * @param {object} props
 * @param {object} props.media Résumé de média (contrat Library).
 * @param {{state?: string, positionSeconds?: number}} [props.progress]
 * @param {boolean} [props.isFavourite]
 * @param {(media: object) => void} [props.onToggleFavourite]
 * @param {boolean} [props.favouritePending]
 * @param {() => void} props.onClose
 */
export default function MediaDialog({ media, progress, isFavourite, onToggleFavourite, favouritePending, onClose }) {
  const { id, title, description, posterUrl, availability } = media
  const meta = formatMeta(media)

  return (
    <Modal open wide title={title} onClose={onClose}>
      <div className="media-dialog">
        <MediaStill mediaId={id} posterUrl={posterUrl} className="media-dialog__still" />
        <div className="media-dialog__actions">
          {availability === 'AVAILABLE' && (
            <Link className="btn btn--primary" to={watchPath(id)}>
              {playAction(progress).label}
            </Link>
          )}
          {onToggleFavourite && (
            <Button
              variant="secondary"
              aria-pressed={isFavourite}
              busy={favouritePending}
              onClick={() => onToggleFavourite(media)}
            >
              {isFavourite ? 'Dans ma liste' : 'Ajouter à ma liste'}
            </Button>
          )}
        </div>
        <p className="media-dialog__facts">
          {meta && <span>{meta}</span>}
          <AvailabilityBadge availability={availability} />
        </p>
        {description && <p className="media-dialog__description">{description}</p>}
      </div>
    </Modal>
  )
}
