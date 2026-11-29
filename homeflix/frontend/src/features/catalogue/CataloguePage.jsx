import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import Button from '@/components/Button'
import EmptyState from '@/components/EmptyState'
import ErrorState from '@/components/ErrorState'
import Pagination from '@/components/Pagination'
import CatalogueFilters from '@/features/catalogue/CatalogueFilters'
import EmptyLibrary from '@/features/catalogue/EmptyLibrary'
import GridSkeleton from '@/features/catalogue/GridSkeleton'
import { sortFromParams } from '@/features/catalogue/sort'
import FavouriteCard from '@/features/favourites/FavouriteCard'
import '@/features/catalogue/CataloguePage.css'
import { isAbortError } from '@/services/api'
import { listGenres, listMedia } from '@/services/catalogue'

export const PAGE_SIZE = 20

/** Numéro de page de l'URL (à partir de 1) ; toute valeur invalide donne la page 1. */
export const pageFromParams = (params) => {
  const page = Number.parseInt(params.get('page') ?? '1', 10)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

/** Recherche et genre de l'URL (`?q=sintel&genre=Animation`), vides si absents. */
export const filtersFromParams = (params) => ({
  q: (params.get('q') ?? '').trim(),
  genre: params.get('genre') ?? '',
})

/** URL du catalogue pour une page, en gardant la recherche, le genre et le tri : tout est partageable. */
export function catalogueUrl(params, page) {
  const next = new URLSearchParams(params)
  if (page <= 1) next.delete('page')
  else next.set('page', String(page))
  const search = next.toString()
  return search ? `/catalogue?${search}` : '/catalogue'
}

/**
 * Catalogue : grille paginée des médias (`GET /media`), avec recherche par titre, filtre par genre et tri.
 * Page, recherche, genre et tri sont dans l'URL : liens, retour arrière et rechargement fonctionnent, et les
 * filtres se partagent. Une requête devenue inutile (nouvelle frappe, autre page) est annulée.
 */
export default function CataloguePage() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const page = pageFromParams(params)
  const { q, genre } = filtersFromParams(params)
  const sort = sortFromParams(params)
  const filtered = Boolean(q || genre)
  const [data, setData] = useState(null) // null = chargement
  const [error, setError] = useState(null)
  const [genres, setGenres] = useState([])
  const headingRef = useRef(null)
  const firstRender = useRef(true)

  const load = useCallback(
    (signal) => {
      setError(null)
      setData(null)
      listMedia({ page: page - 1, size: PAGE_SIZE, q, genre, sort }, signal)
        .then((result) => {
          if (!signal?.aborted) setData(result) // une réponse périmée ne remplace jamais la dernière
        })
        .catch((failure) => {
          if (!isAbortError(failure) && !signal?.aborted) setError(failure)
        })
    },
    [page, q, genre, sort],
  )

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  useEffect(() => {
    const controller = new AbortController()
    listGenres(controller.signal)
      .then((names) => {
        if (!controller.signal.aborted && Array.isArray(names)) setGenres(names)
      })
      .catch(() => {}) // le filtre par genre est facultatif : la recherche reste utilisable
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    // Ne pas voler le focus pendant la saisie : seulement quand on change de page avec la pagination.
    if (document.activeElement?.closest?.('input, select, textarea')) return
    headingRef.current?.focus()
  }, [page])

  /** Met à jour un filtre dans l'URL ; une valeur vide le retire, et on revient à la première page. */
  const setFilter = (name, value, { replace = false } = {}) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set(name, value)
        else next.delete(name)
        next.delete('page')
        return next
      },
      { replace },
    )

  // Le tri n'est pas un filtre : l'effacement le garde.
  const clearFilters = () => setParams(sort ? { sort } : {}, { replace: true })

  let content
  if (error) {
    content = <ErrorState description={error.message} onRetry={() => load()} />
  } else if (data === null) {
    content = <GridSkeleton />
  } else if (data.total === 0 && !filtered) {
    content = <EmptyLibrary />
  } else if (data.total === 0) {
    content = (
      <EmptyState
        title={q ? `Aucun résultat pour « ${q} »` : 'Aucun résultat'}
        description="Vérifiez l’orthographe, essayez un mot plus court ou moins de mots, ou retirez le filtre de genre."
        icon="?"
      >
        <Button variant="secondary" onClick={clearFilters}>
          Effacer la recherche et les filtres
        </Button>
      </EmptyState>
    )
  } else if (page > data.totalPages) {
    // Page hors limites (lien périmé) : on revient à la dernière page existante.
    return <Navigate to={catalogueUrl(params, data.totalPages)} replace />
  } else {
    content = (
      <>
        <h2 className="visually-hidden">Films</h2>
        <ul className="catalogue__grid">
          {data.items.map((media) => (
            <li key={media.id}>
              <FavouriteCard media={media} />
            </li>
          ))}
        </ul>
        <Pagination
          page={page}
          totalPages={data.totalPages}
          hrefFor={(target) => catalogueUrl(params, target)}
          label="Pagination du catalogue"
        />
      </>
    )
  }

  // Toujours présente : un lecteur d'écran n'annonce de façon fiable que les changements d'une zone déjà là.
  const found = filtered && data !== null && !error ? `${data.total} résultat${data.total > 1 ? 's' : ''}` : ''

  return (
    <section className="catalogue">
      <h1 ref={headingRef} tabIndex={-1}>
        Catalogue
      </h1>
      <CatalogueFilters
        focusRequest={location.state?.focusSearch ? location.key : null}
        query={q}
        genre={genre}
        genres={genres}
        sort={sort}
        onSortChange={(value) => setFilter('sort', value)}
        onQueryChange={(value) => setFilter('q', value, { replace: true })}
        onGenreChange={(value) => setFilter('genre', value)}
      />
      <p aria-live="polite" className={data?.total ? 'catalogue__count' : 'visually-hidden'}>
        {found}
      </p>
      {content}
    </section>
  )
}
