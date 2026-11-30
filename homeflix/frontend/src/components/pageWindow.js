/**
 * Numéros à afficher : première, dernière et voisines de la page courante, `null` pour une coupure (…).
 * @param {number} current Page courante (à partir de 1).
 * @param {number} total Nombre de pages.
 * @returns {(number|null)[]}
 */
export function pageWindow(current, total) {
  const wanted = new Set([1, total, current - 1, current, current + 1])
  const pages = [...wanted].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  return pages.flatMap((page, index) => (index > 0 && page - pages[index - 1] > 1 ? [null, page] : [page]))
}
