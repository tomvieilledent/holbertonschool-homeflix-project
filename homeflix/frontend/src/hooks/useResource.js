import { useCallback, useEffect, useRef, useState } from 'react'
import { isAbortError } from '@/services/api'

/**
 * Charge une donnée du serveur au montage, puis à chaque nouveau `fetcher`. Seule la dernière demande compte : une
 * réponse périmée ne remplace jamais la plus récente, et la demande en cours est annulée au démontage.
 *
 * @template T
 * @param {(signal?: AbortSignal) => Promise<T>} fetcher Fonction stable (de module, ou mémorisée avec
 *   `useCallback`) : chaque nouvelle fonction relance un chargement.
 * @param {object} [options]
 * @param {boolean} [options.keepData] `true` : la donnée précédente reste affichée pendant le chargement suivant ;
 *   `false` : elle est remise à sa valeur de départ.
 * @param {T|null} [options.initialData] Valeur de départ.
 * @returns {{
 *   data: T|null,
 *   error: Error|null,
 *   loading: boolean,
 *   reload: () => Promise<void>,
 *   refresh: () => Promise<void>,
 *   setData: (next: T|((current: T) => T)) => void,
 * }} `reload` efface l'erreur et signale le chargement (« Réessayer », après une action) ; `refresh` relit sans rien
 *   changer avant la réponse (utilisable dans un effet) ; `setData` reflète une modification sans recharger.
 */
export default function useResource(fetcher, { keepData = true, initialData = null } = {}) {
  const [initial] = useState(() => initialData)
  // `source` : la fonction qui a produit cet état. Si elle diffère de `fetcher`, un chargement est en cours.
  const [state, setState] = useState(() => ({ source: fetcher, data: initial, error: null, loading: true }))
  const current = useRef(fetcher)
  const latest = useRef(0)

  const run = useCallback(
    (signal) => {
      const source = current.current
      const request = ++latest.current
      const isLatest = () => request === latest.current && !signal?.aborted
      return source(signal).then(
        (data) => {
          if (isLatest()) setState({ source, data, error: null, loading: false })
        },
        (error) => {
          if (!isLatest() || isAbortError(error)) return
          setState((previous) => ({ source, data: keepData ? previous.data : initial, error, loading: false }))
        },
      )
    },
    [keepData, initial],
  )

  useEffect(() => {
    current.current = fetcher
    const controller = new AbortController()
    run(controller.signal)
    return () => controller.abort()
  }, [fetcher, run])

  const reload = useCallback(() => {
    setState((previous) => ({ ...previous, data: keepData ? previous.data : initial, error: null, loading: true }))
    return run()
  }, [keepData, initial, run])

  const refresh = useCallback(() => run(), [run])

  const setData = useCallback((next) => {
    setState((previous) => ({ ...previous, data: typeof next === 'function' ? next(previous.data) : next }))
  }, [])

  const stale = state.source !== fetcher
  return {
    data: stale && !keepData ? initial : state.data,
    error: stale ? null : state.error,
    loading: stale || state.loading,
    reload,
    refresh,
    setData,
  }
}
