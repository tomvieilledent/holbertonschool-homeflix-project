/** Tris du catalogue acceptés par le serveur (`sort`) ; la valeur vide est son tri par défaut, les ajouts récents. */
export const SORT_OPTIONS = [
  { value: '', label: 'Ajouts récents' },
  { value: 'title,asc', label: 'Titre (A à Z)' },
  { value: 'year,desc', label: 'Année (récents d’abord)' },
]

/** Tri de l'URL (`?sort=title,asc`) ; vide (ajouts récents) si absent ou inconnu, pour ne rien envoyer d'invalide. */
export const sortFromParams = (params) => {
  const sort = params.get('sort')
  return SORT_OPTIONS.some((option) => option.value === sort) ? sort : ''
}
