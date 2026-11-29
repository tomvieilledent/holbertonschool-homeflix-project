// Un seul sélecteur (`:is`) et non une liste séparée par des virgules : les éléments sortent dans l'ordre de la page
// partout, y compris dans le navigateur simulé des tests.
const CONTROLS = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]'

/** Sélecteur des éléments que l'on atteint au clavier (`tabindex="-1"` exclu, lien ou bouton compris). */
export const FOCUSABLE = `:is(${CONTROLS}):not([tabindex="-1"])`
