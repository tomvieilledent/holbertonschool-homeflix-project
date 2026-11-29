import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect, useState } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/features/auth/authContext'
import ProfilesPage from '@/features/auth/ProfilesPage'
import RequireProfile from '@/features/auth/RequireProfile'
import { ApiError } from '@/services/apiError'

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const PROFILES = [
  { id: 'p1', name: 'Camille', avatar: 'avatar-1', createdAt: '2026-11-18T10:00:00Z' },
  { id: 'p2', name: 'Léo', avatar: 'avatar-kids', createdAt: '2026-11-18T10:00:00Z' },
]

const homeMounted = vi.fn() // compte les montages : un changement de profil doit remonter l'écran
function Home() {
  useEffect(() => {
    homeMounted()
  }, [])
  return <p>accueil</p>
}

/** Fournisseur minimal : `selectProfile` met à jour le profil actif comme le vrai. */
function Session({ children, selectProfile, logout, initialProfileId = null }) {
  const [activeProfileId, setActive] = useState(initialProfileId)
  const value = {
    status: 'authenticated',
    account: { id: 'a', username: 'camille', role: 'USER' },
    activeProfileId,
    login: vi.fn(),
    logout,
    selectProfile: async (id) => {
      await selectProfile(id)
      setActive(id)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function renderFlow({
  selectProfile = vi.fn().mockResolvedValue(undefined),
  url = '/profiles',
  initialProfileId = null,
  logout = vi.fn(),
} = {}) {
  const router = createMemoryRouter(
    [
      { path: '/profiles', element: <ProfilesPage /> },
      { element: <RequireProfile />, children: [{ path: '/', element: <Home /> }, { path: '/admin-ish', element: <p>fiche</p> }] },
    ],
    { initialEntries: [url] },
  )
  render(
    <Session selectProfile={selectProfile} logout={logout} initialProfileId={initialProfileId}>
      <RouterProvider router={router} />
    </Session>,
  )
  return { router, selectProfile, logout }
}

describe('ProfilesPage', () => {
  let fetchMock

  beforeEach(() => {
    homeMounted.mockClear()
    fetchMock = vi.fn(async () => json(PROFILES))
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('liste les profils et redirige vers l’accueil après la sélection', async () => {
    const user = userEvent.setup()
    const { router, selectProfile } = renderFlow()
    await user.click(await screen.findByRole('button', { name: 'Léo' }))
    expect(selectProfile).toHaveBeenCalledWith('p2')
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(fetchMock.mock.calls[0][0]).toBe('/api/identity/v1/profiles')
  })

  it('mène à la gestion des profils', async () => {
    renderFlow()
    expect(await screen.findByRole('link', { name: 'Gérer les profils' })).toHaveAttribute('href', '/profiles/manage')
  })

  it('revient à la destination demandée avant le choix du profil', async () => {
    const user = userEvent.setup()
    const { router } = renderFlow({ url: '/profiles?next=%2Fadmin-ish' })
    await user.click(await screen.findByRole('button', { name: 'Camille' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin-ish'))
  })

  it('affiche l’erreur de sélection et reste sur l’écran', async () => {
    const user = userEvent.setup()
    const { router } = renderFlow({
      selectProfile: vi.fn().mockRejectedValue(new ApiError(404, 'NOT_FOUND')),
    })
    await user.click(await screen.findByRole('button', { name: 'Camille' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('introuvable')
    expect(router.state.location.pathname).toBe('/profiles')
    expect(screen.getByRole('button', { name: 'Camille' })).toBeEnabled()
  })

  it('propose de réessayer quand le chargement échoue', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('network'))
    renderFlow()
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('indique l’absence de profil', async () => {
    fetchMock.mockImplementation(async () => json([]))
    renderFlow()
    expect(await screen.findByRole('heading', { name: 'Aucun profil' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Créer un profil' })).toHaveAttribute('href', '/profiles/manage')
  })

  it('remonte l’écran quand le profil actif change (rechargement des données)', async () => {
    const user = userEvent.setup()
    const { router } = renderFlow()
    await user.click(await screen.findByRole('button', { name: 'Camille' }))
    await waitFor(() => expect(homeMounted).toHaveBeenCalledTimes(1))

    await router.navigate('/profiles')
    await user.click(await screen.findByRole('button', { name: 'Léo' }))
    await waitFor(() => expect(homeMounted).toHaveBeenCalledTimes(2))
  })

  describe('déconnexion sans choisir de profil', () => {
    it.each([
      ['avec la liste des profils', () => json(PROFILES), 'Qui regarde ?'],
      ['sans aucun profil', () => json([]), 'Aucun profil'],
      ['quand le chargement échoue', () => json({ code: 'INTERNAL_ERROR' }, 500), 'Une erreur est survenue'],
    ])('propose « Se déconnecter » %s', async (_, response, heading) => {
      const user = userEvent.setup()
      fetchMock.mockImplementation(async () => response())
      const { logout, selectProfile } = renderFlow()
      await screen.findByRole('heading', { level: 1, name: heading })
      await user.click(screen.getByRole('button', { name: 'Se déconnecter' }))
      expect(logout).toHaveBeenCalledTimes(1)
      expect(selectProfile).not.toHaveBeenCalled()
    })

    it('ne se déconnecte pas pendant qu’un profil est en cours de sélection', async () => {
      const user = userEvent.setup()
      const { logout } = renderFlow({ selectProfile: vi.fn(() => new Promise(() => {})) })
      await user.click(await screen.findByRole('button', { name: 'Camille' }))
      const signOut = screen.getByRole('button', { name: 'Se déconnecter' })
      expect(signOut).toHaveAttribute('aria-disabled', 'true')
      await user.click(signOut)
      expect(logout).not.toHaveBeenCalled()
    })
  })

  describe('compte à un seul profil', () => {
    const ONE = [PROFILES[0]]

    it('sélectionne le profil automatiquement et passe l’écran « Qui regarde ? »', async () => {
      fetchMock.mockImplementation(async () => json(ONE))
      const { router, selectProfile } = renderFlow()
      await waitFor(() => expect(router.state.location.pathname).toBe('/'))
      expect(selectProfile).toHaveBeenCalledTimes(1)
      expect(selectProfile).toHaveBeenCalledWith('p1')
    })

    it('garde l’écran affiché quand un profil est déjà actif (menu « Changer de profil »)', async () => {
      fetchMock.mockImplementation(async () => json(ONE))
      const { selectProfile } = renderFlow({ initialProfileId: 'p1' })
      expect(await screen.findByRole('button', { name: 'Camille' })).toBeInTheDocument()
      expect(selectProfile).not.toHaveBeenCalled()
    })

    it('affiche la liste et l’erreur si la sélection automatique échoue', async () => {
      fetchMock.mockImplementation(async () => json(ONE))
      const { router, selectProfile } = renderFlow({
        selectProfile: vi.fn().mockRejectedValue(new ApiError(404, 'NOT_FOUND')),
      })
      expect(await screen.findByRole('alert')).toHaveTextContent('introuvable')
      expect(screen.getByRole('button', { name: 'Camille' })).toBeEnabled()
      expect(router.state.location.pathname).toBe('/profiles')
      expect(selectProfile).toHaveBeenCalledTimes(1)
    })
  })
})
