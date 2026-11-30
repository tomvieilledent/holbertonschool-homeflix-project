import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDuration } from '@/features/catalogue/format'
import MovieCard from '@/features/catalogue/MovieCard'
import { HOVER_DELAY, previewAlignment, TOUCH_PREVIEW_QUERY } from '@/features/catalogue/useCardPreview'

const MEDIA = {
  id: 'm1',
  title: 'Big Buck Bunny',
  posterUrl: null,
  genres: ['Animation', 'Comédie'],
  durationSeconds: 596,
  availability: 'AVAILABLE',
}

function renderCard(props = {}, media = {}) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <MovieCard media={{ ...MEDIA, ...media }} {...props} /> },
      { path: '/media/:mediaId', element: <p>fiche du film</p> },
    ],
    { initialEntries: ['/'] },
  )
  render(<RouterProvider router={router} />)
  return router
}

describe('MovieCard', () => {
  it.each([
    ['AVAILABLE', 'Disponible'],
    ['UNAVAILABLE', 'Indisponible'],
    ['DOWNLOADING', 'En téléchargement'],
  ])('affiche le badge textuel pour %s', (availability, label) => {
    renderCard({}, { availability })
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('affiche titre, genre et durée', () => {
    renderCard()
    expect(screen.getByRole('heading', { name: 'Big Buck Bunny' })).toBeInTheDocument()
    expect(screen.getByText('Animation · 10 min')).toBeInTheDocument()
  })

  it('utilise un placeholder sans image quand il n’y a pas d’affiche', () => {
    renderCard()
    expect(document.querySelector('img')).toBeNull()
  })

  it('affiche l’affiche quand elle existe', () => {
    renderCard({}, { posterUrl: '/poster.jpg' })
    expect(document.querySelector('img')).toHaveAttribute('src', '/poster.jpg')
  })

  it('rend le titre comme du texte, jamais comme du HTML', () => {
    renderCard({}, { title: '<img src=x onerror=alert(1)> <b>gras</b>' })
    expect(screen.getByRole('heading').textContent).toBe('<img src=x onerror=alert(1)> <b>gras</b>')
    expect(document.querySelector('img')).toBeNull()
    expect(document.querySelector('b')).toBeNull()
  })

  it('est focalisable et s’active au clavier', async () => {
    const user = userEvent.setup()
    const router = renderCard()
    await user.tab()
    expect(screen.getByRole('link', { name: /^Big Buck Bunny/ })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(router.state.location.pathname).toBe('/media/m1')
  })

  it('bascule « Ma liste » sans ouvrir la fiche', async () => {
    const user = userEvent.setup()
    const onToggleFavourite = vi.fn()
    const router = renderCard({ onToggleFavourite })
    const button = screen.getByRole('button', { name: /^Ajouter à ma liste/ })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    await user.click(button)
    expect(onToggleFavourite).toHaveBeenCalledWith(expect.objectContaining({ id: 'm1' }))
    expect(router.state.location.pathname).toBe('/')
  })

  it('indique l’état « dans ma liste »', () => {
    renderCard({ isFavourite: true, onToggleFavourite: vi.fn() })
    expect(screen.getByRole('button', { name: /Dans ma liste/ })).toHaveAttribute('aria-pressed', 'true')
  })

  it('n’affiche pas le bouton sans gestionnaire', () => {
    renderCard()
    expect(screen.queryByRole('button', { name: /ma liste/i })).not.toBeInTheDocument()
  })

  describe('carte agrandie', () => {
    const body = () => document.querySelector('.movie-card__body')
    const preview = () => document.querySelector('.card-preview')
    const link = () => screen.getByRole('link', { name: /Animation/ })
    const touchTablet = (matches) => vi.stubGlobal('matchMedia', (query) => ({ matches: matches && query === TOUCH_PREVIEW_QUERY }))
    const touch = () => fireEvent.click(link(), { detail: 1 })
    const isOpen = () => preview().classList.contains('card-preview--open')

    // L'image de la carte agrandie demande un ticket de lecture : sans réponse, elle garde l'affiche.
    beforeEach(() => vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('network')))))
    afterEach(() => {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    })

    it('propose lecture, « Ajouter à ma liste » et plus d’infos, sans charger d’image tant qu’elle est fermée', () => {
      renderCard({ onToggleFavourite: vi.fn() })
      const actions = within(preview())
      expect(actions.getByRole('link', { name: 'Lecture : Big Buck Bunny' })).toHaveAttribute('href', '/watch/m1')
      expect(actions.getByRole('button', { name: /^Ajouter à ma liste/ })).toBeInTheDocument()
      expect(actions.getByRole('button', { name: 'Plus d’infos : Big Buck Bunny' })).toBeInTheDocument()
      expect(isOpen()).toBe(false)
      expect(fetch).not.toHaveBeenCalled()
    })

    it('ne propose pas la lecture d’un film indisponible', () => {
      renderCard({}, { availability: 'UNAVAILABLE' })
      expect(within(preview()).queryByRole('link', { name: /^Lecture/ })).not.toBeInTheDocument()
      expect(within(preview()).getByRole('button', { name: 'Lecture indisponible : Big Buck Bunny' })).toHaveAttribute('aria-disabled', 'true')
    })

    it('s’ouvre après un court survol à la souris et se referme quand on s’en va', async () => {
      vi.useFakeTimers()
      renderCard({}, { genres: ['Animation', 'Comédie'], year: 2008 })
      fireEvent.pointerEnter(body(), { pointerType: 'mouse' })
      expect(isOpen()).toBe(false)
      await act(async () => vi.advanceTimersByTime(HOVER_DELAY))
      expect(isOpen()).toBe(true)
      expect(within(preview()).getAllByRole('listitem', { hidden: true }).map((item) => item.textContent)).toEqual(['Animation', 'Comédie'])
      fireEvent.pointerLeave(body(), { pointerType: 'mouse' })
      expect(isOpen()).toBe(false)
    })

    it('s’ouvre au survol même après un Échap donné hors du survol', async () => {
      vi.useFakeTimers()
      renderCard()
      fireEvent.keyDown(link(), { key: 'Escape' })
      fireEvent.pointerEnter(body(), { pointerType: 'mouse' })
      await act(async () => vi.advanceTimersByTime(HOVER_DELAY))
      expect(isOpen()).toBe(true)
    })

    it('sur tablette, le premier toucher l’ouvre et le second mène à la fiche', () => {
      touchTablet(true)
      const router = renderCard()
      touch()
      expect(router.state.location.pathname).toBe('/')
      expect(isOpen()).toBe(true)
      touch()
      expect(router.state.location.pathname).toBe('/media/m1')
    })

    it('un toucher ailleurs la referme', () => {
      touchTablet(true)
      renderCard()
      touch()
      fireEvent.pointerDown(document.body)
      expect(isOpen()).toBe(false)
    })

    it('à la souris ou sur téléphone, un clic mène directement à la fiche', () => {
      touchTablet(false)
      const router = renderCard()
      touch()
      expect(router.state.location.pathname).toBe('/media/m1')
    })

    it('s’ouvre au focus clavier ; Échap la referme', async () => {
      // jsdom ne sait pas qu'un focus vient du clavier : on le lui fait dire.
      const matches = window.Element.prototype.matches
      const keyboard = vi.spyOn(window.Element.prototype, 'matches').mockImplementation(function match(selector) {
        return selector === ':focus-visible' ? this === document.activeElement : matches.call(this, selector)
      })
      const user = userEvent.setup()
      renderCard()
      await user.tab()
      expect(isOpen()).toBe(true)
      await user.keyboard('{Escape}')
      expect(isOpen()).toBe(false)
      keyboard.mockRestore()
    })

    it('la flèche ouvre la grande fenêtre avec la description, rendue comme du texte', async () => {
      const user = userEvent.setup()
      const onToggleFavourite = vi.fn()
      renderCard({ onToggleFavourite }, { description: 'Un <b>lapin</b> géant.' })
      await user.click(screen.getByRole('button', { name: 'Plus d’infos : Big Buck Bunny' }))

      const dialog = within(screen.getByRole('dialog', { name: 'Big Buck Bunny' }))
      expect(dialog.getByText('Un <b>lapin</b> géant.')).toBeInTheDocument()
      expect(dialog.getByRole('link', { name: 'Lecture' })).toHaveAttribute('href', '/watch/m1')
      await user.click(dialog.getByRole('button', { name: 'Ajouter à ma liste' }))
      expect(onToggleFavourite).toHaveBeenCalledWith(expect.objectContaining({ id: 'm1' }))
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('reste dans la fenêtre : alignée à gauche, au centre ou à droite', () => {
      expect(previewAlignment({ left: 10, width: 200 }, 1280)).toBe('start')
      expect(previewAlignment({ left: 500, width: 200 }, 1280)).toBe('center')
      expect(previewAlignment({ left: 1060, width: 200 }, 1280)).toBe('end')
    })
  })
})

describe('formatDuration', () => {
  it.each([
    [596, '10 min'],
    [5400, '1 h 30'],
    [7200, '2 h'],
    [3900, '1 h 05'],
    [null, ''],
    [0, ''],
  ])('%s s → « %s »', (seconds, text) => {
    expect(formatDuration(seconds)).toBe(text)
  })
})
