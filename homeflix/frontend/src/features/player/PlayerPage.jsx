import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '@/components/Button'
import ErrorState from '@/components/ErrorState'
import Spinner from '@/components/Spinner'
import { playAction } from '@/features/catalogue/format'
import { mediaPath } from '@/features/catalogue/paths'
import { resolvePlaybackFailure } from '@/features/player/playbackErrors'
import useProgressSaver from '@/features/player/useProgressSaver'
import VideoPlayer from '@/features/player/VideoPlayer'
import useResource from '@/hooks/useResource'
import { getProgress, resetProgress } from '@/services/library'
import { diagnoseStream, getStreamTicket } from '@/services/streaming'

/**
 * Lecture d'un film : demande un ticket de streaming (`POST /media/{id}/stream-ticket`) puis charge le
 * flux dans le lecteur, à la dernière position enregistrée du profil (un film terminé repart du début). La
 * position ne vient jamais de l'URL : un rechargement reviendrait à un point dépassé. Elle est sauvegardée
 * pendant la lecture (voir `useProgressSaver`), et « Recommencer » l'efface. Si la lecture échoue en cours de
 * route, on cherche pourquoi (voir `resolvePlaybackFailure`) : ticket expiré → nouveau ticket demandé une fois et
 * reprise à la même position ; sinon un message clair (fichier manquant, accès refusé, format non supporté,
 * connexion perdue…).
 */
function Playback({ mediaId }) {
  // Position de reprise : inconnue (progression illisible), la lecture part du début.
  const fetchStartAt = useCallback(
    (signal) => getProgress(mediaId, signal).then((progress) => playAction(progress).startAt, () => 0),
    [mediaId],
  )
  const fetchTicket = useCallback((signal) => getStreamTicket(mediaId, signal), [mediaId])
  const startAt = useResource(fetchStartAt, { keepData: false })
  const ticket = useResource(fetchTicket, { keepData: false }) // data null = chargement
  const [playbackError, setPlaybackError] = useState('')
  const [playerKey, setPlayerKey] = useState(0)
  const refreshes = useRef(0)
  const diagnosing = useRef(null) // AbortController du diagnostic en cours
  const { track, discard } = useProgressSaver(mediaId)
  const error = playbackError || ticket.error?.message || ''
  const ready = ticket.data !== null && !startAt.loading

  useEffect(() => () => diagnosing.current?.abort(), [])

  /** Demande un nouveau ticket : le lecteur se recharge à la position de reprise. */
  const load = () => {
    setPlaybackError('')
    ticket.reload()
  }

  const restart = () => {
    discard() // la position en attente ne doit pas repartir après la réinitialisation
    resetProgress(mediaId).catch(() => {}) // au mieux : les prochaines sauvegardes écraseront l'ancienne position
    startAt.setData(0)
    refreshes.current = 0
    setPlayerKey((key) => key + 1)
  }

  const onPlaybackError = async (mediaError, currentTime) => {
    if (diagnosing.current) return // un diagnostic est déjà en cours pour cet échec
    const controller = new AbortController()
    diagnosing.current = controller
    startAt.setData(currentTime) // la reprise (nouveau ticket ou « Réessayer ») repart d'ici
    let failure
    try {
      failure = await diagnoseStream(ticket.data.url, controller.signal)
    } catch {
      return // page quittée pendant le diagnostic
    } finally {
      diagnosing.current = null
    }
    const result = resolvePlaybackFailure({
      mediaErrorCode: mediaError?.code,
      failure,
      canRefresh: refreshes.current < 1,
    })
    if (result.type === 'refresh') {
      refreshes.current += 1
      load()
    } else if (result.type === 'error') {
      setPlaybackError(result.message)
    }
  }

  const retry = () => {
    refreshes.current = 0
    load()
  }

  const back = (
    <Link className="touch-link" to={mediaPath(mediaId)}>
      Retour à la fiche
    </Link>
  )

  let content
  if (error) {
    content = (
      <ErrorState title="Lecture impossible" description={error} onRetry={retry}>
        {back}
      </ErrorState>
    )
  } else if (!ready) {
    content = <Spinner size="lg" label="Préparation de la lecture…" />
  } else {
    content = (
      <VideoPlayer
        key={playerKey}
        src={ticket.data.url}
        startAt={startAt.data}
        onError={onPlaybackError}
        onProgress={track}
        onReady={() => {
          refreshes.current = 0
        }}
      />
    )
  }

  return (
    <section className="player-page">
      <h1 className="visually-hidden">Lecture</h1>
      {!error && (
        <p className="player-page__bar">
          {back}
          {ready && (
            <Button variant="secondary" onClick={restart}>
              Recommencer
            </Button>
          )}
        </p>
      )}
      {content}
    </section>
  )
}

export default function PlayerPage() {
  const { mediaId } = useParams()
  return <Playback key={mediaId} mediaId={mediaId} /> // chaque film repart d'un état vierge
}
