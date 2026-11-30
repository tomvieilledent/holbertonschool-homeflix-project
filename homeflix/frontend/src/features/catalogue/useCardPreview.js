import { useEffect, useRef, useState } from 'react'

/** Écran tactile de tablette (pas de survol) assez grand pour la carte agrandie ; mêmes seuils que `CardPreview.css`. */
export const TOUCH_PREVIEW_QUERY = '(min-width: 37.5rem) and (min-height: 30rem) and (hover: none)'

export const HOVER_DELAY = 300 // ms : traverser la page ne fait pas s'ouvrir les cartes une à une

const PREVIEW_WIDTH = 320 // px, largeur de la carte agrandie (`CardPreview.css`)
const EDGE = 8

/** Côté sur lequel aligner la carte agrandie pour qu'elle reste dans la fenêtre. */
export function previewAlignment({ left, width }, viewportWidth) {
  const center = left + width / 2
  if (center - PREVIEW_WIDTH / 2 < EDGE) return 'start'
  if (center + PREVIEW_WIDTH / 2 > viewportWidth - EDGE) return 'end'
  return 'center'
}

/** Focus reçu au clavier (et non par un clic) ; vrai si le navigateur ne sait pas le dire. */
function isKeyboardFocus(element) {
  try {
    return element.matches(':focus-visible')
  } catch {
    return true
  }
}

/**
 * Ouverture de la carte agrandie : après un court survol à la souris, dès le focus clavier, ou au premier toucher sur
 * tablette (le second mène à la fiche). Échap la referme jusqu'à ce qu'on quitte la carte.
 * @returns {{open: boolean, align: 'start'|'center'|'end', cardProps: object, onLinkClick: (event: object) => void,
 *   close: () => void}}
 */
export default function useCardPreview() {
  const ref = useRef(null)
  const timer = useRef(null)
  const dismissed = useRef(false)
  const [open, setOpen] = useState(false)
  const [align, setAlign] = useState('center')

  const show = () => {
    if (dismissed.current || !ref.current) return
    setAlign(previewAlignment(ref.current.getBoundingClientRect(), document.documentElement.clientWidth))
    setOpen(true)
  }
  const close = () => {
    clearTimeout(timer.current)
    setOpen(false)
  }
  const dismiss = () => {
    dismissed.current = true
    close()
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  // Échap agit aussi sans focus dans la carte (survol, toucher) ; un toucher ailleurs la referme.
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      dismissed.current = true
      setOpen(false)
    }
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const onLinkClick = (event) => {
    // `detail` vaut 0 au clavier : Entrée mène directement à la fiche.
    if (open || event.detail === 0 || !window.matchMedia?.(TOUCH_PREVIEW_QUERY).matches) return
    event.preventDefault()
    dismissed.current = false
    show()
  }

  return {
    open,
    align,
    close,
    onLinkClick,
    cardProps: {
      ref,
      onPointerEnter: (event) => {
        if (event.pointerType !== 'mouse') return
        dismissed.current = false // un nouveau survol : un Échap précédent ne compte plus
        clearTimeout(timer.current)
        timer.current = setTimeout(show, HOVER_DELAY)
      },
      onPointerLeave: (event) => {
        if (event.pointerType !== 'mouse') return
        dismissed.current = false
        close()
      },
      onFocus: (event) => {
        if (isKeyboardFocus(event.target)) show()
      },
      onBlur: (event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return
        dismissed.current = false
        close()
      },
      onKeyDown: (event) => {
        if (event.key === 'Escape') dismiss()
      },
    },
  }
}
