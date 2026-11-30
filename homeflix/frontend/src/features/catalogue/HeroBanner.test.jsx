import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import detail from '@fixtures/library/media-detail.json'
import ticket from '@fixtures/library/stream-ticket.json'
import HeroBanner from '@/features/catalogue/HeroBanner'
import { formatMeta } from '@/features/catalogue/format'

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const renderHero = (props) =>
  render(
    <MemoryRouter>
      <HeroBanner media={detail} {...props} />
    </MemoryRouter>,
  )

/** Libellé visible puis titre ; jsdom et les navigateurs ne placent pas l'espace avant « : » pareil. */
const linkName = (label) => new RegExp(`^${label} ?: ${detail.title}$`)
const video = () => document.querySelector('video')
const poster = () => document.querySelector('img')
const canvas = () => document.querySelector('canvas')

/** jsdom ne décode pas de vidéo : on annonce sa durée et la taille de son image, puis qu'elle est positionnée. */
function seekTo(duration, width, height) {
  const element = video()
  for (const [name, value] of Object.entries({ duration, videoWidth: width, videoHeight: height })) {
    Object.defineProperty(element, name, { configurable: true, value })
  }
  fireEvent.loadedMetadata(element)
  const position = element.currentTime
  fireEvent.seeked(element)
  return { element, position }
}

describe('HeroBanner', () => {
  let fetchMock
  let load
  let draw
  let context

  beforeEach(() => {
    fetchMock = vi.fn(async () => json(ticket))
    vi.stubGlobal('fetch', fetchMock)
    load = vi.spyOn(window.HTMLMediaElement.prototype, 'load').mockImplementation(() => {}) // absent de jsdom
    draw = vi.fn()
    context = vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: draw })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    load.mockRestore()
    context.mockRestore()
  })

  it('présente le film : titre, informations, résumé, lecture et fiche', () => {
    renderHero()
    expect(screen.getByRole('region', { name: `À la une ${detail.title}` })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: detail.title })).toBeInTheDocument()
    expect(screen.getByText(formatMeta(detail))).toBeInTheDocument()
    expect(screen.getByText(detail.description)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: linkName('Lecture') })).toHaveAttribute('href', `/watch/${detail.id}`)
    expect(screen.getByRole('link', { name: linkName('Voir le détail') })).toHaveAttribute('href', `/media/${detail.id}`)
  })

  it('propose la reprise d’un film en cours', () => {
    renderHero({ progress: { state: 'STARTED', positionSeconds: 212 } })
    expect(screen.getByRole('link', { name: linkName('Reprendre à 3:32') })).toBeInTheDocument()
  })

  it('montre l’affiche, puis une image fixe prise à 20 % de la vidéo, sans la lancer', async () => {
    renderHero()
    expect(poster()).toHaveAttribute('src', detail.posterUrl)
    await waitFor(() => expect(video()).toHaveAttribute('src', ticket.url))
    expect(String(fetchMock.mock.calls[0][0])).toBe(`/api/library/v1/media/${detail.id}/stream-ticket`)
    expect(video().muted).toBe(true)
    expect(video()).not.toHaveAttribute('autoplay')

    const { element, position } = seekTo(200, 640, 360)
    expect(position).toBe(40)
    expect(draw).toHaveBeenCalledWith(element, 0, 0)
    expect(canvas()).toHaveClass('still__frame--ready')
    expect(canvas()).toHaveAttribute('width', '640')
    expect(poster()).not.toBeInTheDocument()
  })

  it('n’affiche aucune vidéo : pas d’incrustation possible, et la connexion est libérée une fois l’image copiée', async () => {
    renderHero()
    await waitFor(() => expect(video()).toHaveAttribute('src', ticket.url))
    expect(video()).toHaveAttribute('disablepictureinpicture')
    expect(video()).toHaveClass('still__source')

    const { element } = seekTo(200, 640, 360)
    expect(video()).not.toBeInTheDocument()
    expect(element).not.toHaveAttribute('src')
    expect(load).toHaveBeenCalled()
  })

  it('garde l’affiche si la vidéo n’a pas d’image', async () => {
    renderHero()
    await waitFor(() => expect(video()).toBeInTheDocument())
    seekTo(200, 0, 0)
    expect(draw).not.toHaveBeenCalled()
    expect(poster()).toBeInTheDocument()
  })

  it('garde l’affiche si la vidéo ne peut pas être lue', async () => {
    renderHero()
    await waitFor(() => expect(video()).toBeInTheDocument())
    fireEvent.error(video())
    expect(video()).not.toBeInTheDocument()
    expect(poster()).toBeInTheDocument()
  })

  it('garde l’affiche si le ticket est refusé', async () => {
    fetchMock.mockImplementation(async () => json({ code: 'MEDIA_FILE_MISSING' }, 404))
    renderHero()
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(video()).not.toBeInTheDocument()
    expect(poster()).toBeInTheDocument()
  })

  it('coupe le chargement de la vidéo quand on quitte l’accueil', async () => {
    const { unmount } = renderHero()
    await waitFor(() => expect(video()).toHaveAttribute('src', ticket.url))
    const element = video()
    unmount()
    expect(element).not.toHaveAttribute('src')
    expect(load).toHaveBeenCalled()
  })
})
