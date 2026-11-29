import { useEffect, useRef, useState } from 'react'
import { getStreamTicket } from '@/services/streaming'
import '@/features/catalogue/MediaStill.css'

const FRAME_AT = 0.2 // image prise à 20 % du film : passé le générique, sans rien dévoiler de la suite

/**
 * Visuel décoratif d'un film (bannière, carte agrandie, fenêtre de détail) : une image fixe tirée de la vidéo elle-même, avec l'affiche tant qu'elle n'est pas
 * prête — ou à sa place si la vidéo ne peut pas être chargée (ticket refusé, format illisible, navigateur qui ne
 * charge rien sans lecture). Une balise `<video>` muette et invisible, jamais lancée, se place à 20 % du film ; son
 * image est copiée dans un `<canvas>`, puis la vidéo est retirée. Aucune vidéo n'est donc affichée : le navigateur ne
 * propose ni incrustation (« picture-in-picture ») ni autre commande sur ce visuel. Aucune progression de lecture
 * n'est enregistrée.
 * @param {object} props
 * @param {string} props.mediaId
 * @param {string|null} [props.posterUrl]
 * @param {string} [props.className] Taille et place du visuel, selon l'écran qui l'utilise.
 */
export default function MediaStill({ mediaId, posterUrl, className = '' }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [url, setUrl] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getStreamTicket(mediaId, controller.signal)
      .then((ticket) => {
        if (!controller.signal.aborted) setUrl(ticket.url)
      })
      .catch(() => {}) // l'image est un agrément : l'affiche reste, la lecture dira ce qui ne va pas
    return () => controller.abort()
  }, [mediaId])

  // Une fois l'image copiée, ou en quittant l'accueil, on coupe le chargement pour libérer la connexion.
  useEffect(() => {
    const video = videoRef.current
    if (!video || !url) return undefined
    video.src = url
    return () => {
      video.removeAttribute('src')
      video.load()
    }
  }, [url])

  const copyFrame = (video) => {
    const canvas = canvasRef.current
    if (video.videoWidth > 0) {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)
      setReady(true)
    }
    setUrl(null)
  }

  return (
    <div className={`still ${className}`.trim()} aria-hidden="true">
      {posterUrl && !ready && <img className="still__poster" src={posterUrl} alt="" />}
      <canvas ref={canvasRef} className={`still__frame${ready ? ' still__frame--ready' : ''}`} />
      {url && (
        <video
          ref={videoRef}
          className="still__source"
          muted
          playsInline
          disablePictureInPicture
          preload="metadata"
          tabIndex={-1}
          onLoadedMetadata={(event) => {
            const video = event.currentTarget
            if (Number.isFinite(video.duration)) video.currentTime = video.duration * FRAME_AT
          }}
          onSeeked={(event) => copyFrame(event.currentTarget)}
          onError={() => setUrl(null)}
        />
      )}
    </div>
  )
}
