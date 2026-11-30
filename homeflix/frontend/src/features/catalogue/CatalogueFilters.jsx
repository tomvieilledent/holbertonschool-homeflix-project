import { useEffect, useRef, useState } from 'react'
import Field from '@/components/Field'
import Select from '@/components/Select'
import { SORT_OPTIONS } from '@/features/catalogue/sort'
import useDebouncedValue from '@/hooks/useDebouncedValue'
import '@/features/catalogue/CatalogueFilters.css'

export const SEARCH_DELAY = 300 // ms entre la dernière frappe et la recherche
export const SEARCH_MAX_LENGTH = 100 // limite du contrat (`q`)

/**
 * Recherche par titre, filtre par genre et tri. La valeur de référence est l'URL (`q`, `genre`, `sort`) : les champs
 * l'affichent, et suivent les retours arrière. La saisie n'est envoyée qu'après `SEARCH_DELAY` ms sans frappe.
 * @param {object} props
 * @param {string} props.query Recherche courante (de l'URL).
 * @param {string} props.genre Genre courant (de l'URL), vide pour tous.
 * @param {string[]} props.genres Genres proposés (vide : le sélecteur est masqué).
 * @param {(query: string) => void} props.onQueryChange Appelé après le délai, avec la saisie nettoyée.
 * @param {(genre: string) => void} props.onGenreChange Appelé tout de suite au choix d'un genre.
 * @param {string} props.sort Tri courant (une valeur de `SORT_OPTIONS`, voir `sort.js`).
 * @param {(sort: string) => void} props.onSortChange Appelé tout de suite au choix d'un tri.
 * @param {string|null} [props.focusRequest] Chaque nouvelle valeur place le focus dans le champ de recherche (bouton
 *   « Rechercher » de l'en-tête).
 */
export default function CatalogueFilters({
  query,
  genre,
  genres,
  sort,
  onQueryChange,
  onGenreChange,
  onSortChange,
  focusRequest,
}) {
  const formRef = useRef(null)
  const [text, setText] = useState(query)
  const debounced = useDebouncedValue(text, SEARCH_DELAY).trim()

  // Retour arrière ou lien : l'URL change, le champ la suit (ajusté pendant le rendu, sans effet).
  const [followedQuery, setFollowedQuery] = useState(query)
  if (query !== followedQuery) {
    setFollowedQuery(query)
    if (text.trim() !== query) setText(query)
  }

  // Saisie stabilisée : l'URL (donc la recherche) suit le champ.
  useEffect(() => {
    if (debounced !== query) onQueryChange(debounced)
    // `query` volontairement absent : seul un changement de la saisie déclenche une recherche.
  }, [debounced]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (focusRequest) formRef.current?.elements.q.focus()
  }, [focusRequest])

  const options = [{ value: '', label: 'Tous les genres' }, ...genres.map((name) => ({ value: name, label: name }))]
  if (genre && !genres.includes(genre)) options.push({ value: genre, label: genre })

  return (
    <form ref={formRef} className="catalogue-filters" role="search" aria-label="Rechercher dans le catalogue" onSubmit={(e) => e.preventDefault()}>
      <Field
        label="Rechercher un titre"
        type="search"
        name="q"
        value={text}
        maxLength={SEARCH_MAX_LENGTH}
        autoComplete="off"
        onChange={(event) => setText(event.target.value)}
      />
      {genres.length > 0 && <Select label="Genre" options={options} value={genre} onChange={onGenreChange} />}
      <Select label="Trier par" options={SORT_OPTIONS} value={sort} onChange={onSortChange} />
    </form>
  )
}
