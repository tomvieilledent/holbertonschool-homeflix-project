// Thème de l'interface : sombre par défaut, clair via `<html data-theme="light">` (voir `styles/tokens.css`).
// Le choix est retenu par le navigateur (`localStorage`), pour toutes les visites.

const KEY = 'homeflix:theme'

/** Couleur de la barre du navigateur sur téléphone : le fond de chaque thème (`--color-bg`). */
const BAR_COLORS = { dark: '#1f2124', light: '#ffffff' }

const asTheme = (value) => (value === 'light' ? 'light' : 'dark')

/** Thème enregistré par le navigateur, `'dark'` à défaut. */
export function storedTheme() {
  try {
    return asTheme(localStorage.getItem(KEY))
  } catch {
    return 'dark' // stockage indisponible
  }
}

/** Thème affiché en ce moment. */
export const currentTheme = () => asTheme(document.documentElement.dataset.theme)

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLORS[theme])
}

/** Affiche un thème et le retient. */
export function chooseTheme(theme) {
  applyTheme(theme)
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // stockage indisponible : le choix ne dure que le temps de la page
  }
}
