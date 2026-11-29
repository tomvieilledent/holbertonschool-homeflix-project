import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import useFocusRecovery from '@/hooks/useFocusRecovery'

function Page({ pathname }) {
  useFocusRecovery(pathname)
  return (
    <>
      <a href="/catalogue">Catalogue</a>
      <main tabIndex={-1}>
        <h1>{pathname}</h1>
      </main>
    </>
  )
}

describe('useFocusRecovery au changement de page', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.documentElement.scrollTop = 0
  })

  it('donne le focus au contenu et affiche la nouvelle page depuis le haut, en-tête compris', () => {
    const focus = vi.spyOn(window.HTMLElement.prototype, 'focus')
    const { rerender } = render(<Page pathname="/" />)
    document.documentElement.scrollTop = 400
    rerender(<Page pathname="/media/1" />)

    expect(screen.getByRole('main')).toHaveFocus()
    expect(focus).toHaveBeenCalledWith({ preventScroll: true }) // pas de défilement jusqu'au contenu
    expect(document.documentElement.scrollTop).toBe(0)
  })

  it('ne touche ni au focus ni au défilement quand un lien de l’en-tête garde le focus', () => {
    const { rerender } = render(<Page pathname="/" />)
    screen.getByRole('link', { name: 'Catalogue' }).focus()
    document.documentElement.scrollTop = 400
    rerender(<Page pathname="/catalogue" />)

    expect(screen.getByRole('link', { name: 'Catalogue' })).toHaveFocus()
    expect(document.documentElement.scrollTop).toBe(400)
  })
})
