/**
 * Film « À la une » : tiré au hasard parmi les films disponibles déjà présents dans la réponse de l'accueil
 * (aucune requête de plus). Chaque film a la même chance, même s'il figure dans plusieurs rangées.
 * @param {{continueWatching: {media: object, progress: object}[], recentlyAdded: object[],
 *   categories: {items: object[]}[]}} home Réponse de `GET /home`.
 * @param {() => number} [random] Nombre dans [0, 1[ (remplaçable dans les tests).
 * @returns {{media: object, progress?: object}|null} `progress` si le film est en cours ; `null` sans film disponible.
 */
export function pickFeatured({ continueWatching, recentlyAdded, categories }, random = Math.random) {
  const all = [
    ...recentlyAdded,
    ...categories.flatMap((category) => category.items),
    ...continueWatching.map((entry) => entry.media),
  ]
  const candidates = [...new Map(all.filter((media) => media.availability === 'AVAILABLE').map((media) => [media.id, media])).values()]
  if (candidates.length === 0) return null
  const media = candidates[Math.floor(random() * candidates.length)]
  return { media, progress: continueWatching.find((entry) => entry.media.id === media.id)?.progress }
}
