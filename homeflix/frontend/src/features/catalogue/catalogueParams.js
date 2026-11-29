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
