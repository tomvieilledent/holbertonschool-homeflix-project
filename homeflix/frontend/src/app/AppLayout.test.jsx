import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import profiles from '@fixtures/identity/profiles.json'
import { routes } from '@/app/router'
import { AuthContext } from '@/features/auth/authContext'

function open(role = 'USER') {
  const logout = vi.fn()
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  const account = { id: '1', username: 'camille', email: 'c@maison.fr', role }

  // Comme le vrai fournisseur : après la déconnexion, la session passe à « anonymous ».
  function Session({ children }) {
    const [status, setStatus] = useState('authenticated')
    const value = {
      status,
      activeProfileId: profiles[0].id, // sans profil actif, RequireProfile renverrait vers /profiles
      account: status === 'authenticated' ? account : null,
      login: vi.fn(),
      logout: async () => {
        logout()
        setStatus('anonymous')
      },
    }
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  }

  render(
    <Session>
      <RouterProvider router={router} />
    </Session>,
  )
  return { router, logout }
}

const menu = () => screen.findByRole('button', { name: `Menu du profil ${profiles[0].name}` })

// L'en-tête charge les profils du compte ; les autres requêtes de l'accueil ne sont pas le sujet ici.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      if (!String(url).endsWith('/v1/profiles')) throw new TypeError('network')
      return new Response(JSON.stringify(profiles), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }),
  )
})
afterEach(() => vi.unstubAllGlobals())

describe('AppLayout', () => {
  it('l’en-tête propose la recherche, qui mène au catalogue', () => {
    open()
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Rechercher' })).toHaveAttribute('href', '/catalogue')
  })

  it('l’en-tête propose de changer de thème', () => {
    open()
    expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Passer au thème clair' })).toBeInTheDocument()
  })

  it('le lien d’évitement est le premier élément focalisable et mène au contenu', async () => {
    const user = userEvent.setup()
    open()
    await user.tab()
    const skip = screen.getByRole('link', { name: 'Aller au contenu principal' })
    expect(skip).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('expose un seul repère principal et une navigation nommée', () => {
    open()
    expect(screen.getAllByRole('main')).toHaveLength(1)
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    expect(nav).toHaveTextContent('Accueil')
    expect(screen.getByRole('link', { name: 'Ma liste' })).toHaveAttribute('href', '/ma-liste')
  })

  it('marque la page courante dans la navigation', () => {
    open()
    expect(screen.getByRole('link', { name: 'Accueil' })).toHaveAttribute('aria-current', 'page')
  })

  it('n’affiche « Administration » qu’aux administrateurs', () => {
    open('USER')
    expect(screen.queryByRole('link', { name: 'Administration' })).not.toBeInTheDocument()
  })

  it('affiche « Administration » à un ADMIN', () => {
    open('ADMIN')
    expect(screen.getByRole('link', { name: 'Administration' })).toBeInTheDocument()
  })

  it('montre l’image du profil actif, pas le nom du compte', async () => {
    open()
    const toggle = await menu()
    expect(toggle).toHaveTextContent(profiles[0].name.charAt(0).toUpperCase())
    expect(toggle).not.toHaveTextContent('camille')
    expect(toggle).toHaveAttribute('title', profiles[0].name)
  })
})

describe('ProfileMenu', () => {
  it('s’ouvre et se ferme au clavier, et rend le focus au bouton', async () => {
    const user = userEvent.setup()
    open()
    const toggle = await menu()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Changer de profil' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Gérer les profils' })).toHaveAttribute('href', '/profiles/manage')
    expect(screen.getByRole('link', { name: 'Mon compte' })).toHaveAttribute('href', '/compte')

    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('se ferme au clic à l’extérieur', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await menu())
    await user.click(screen.getByRole('main'))
    expect(screen.queryByRole('link', { name: 'Changer de profil' })).not.toBeInTheDocument()
  })

  it('« Se déconnecter » déconnecte et mène à /login sans destination', async () => {
    const user = userEvent.setup()
    const { router, logout } = open()
    await user.click(await menu())
    await user.click(screen.getByRole('button', { name: 'Se déconnecter' }))
    expect(logout).toHaveBeenCalledTimes(1)
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toBe('')
  })
})
