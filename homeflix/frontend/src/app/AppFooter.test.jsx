import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/router'
import { AuthContext } from '@/features/auth/authContext'

function open(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AuthContext.Provider value={{ status: 'anonymous', account: null }}>
      <RouterProvider router={router} />
    </AuthContext.Provider>,
  )
  return router
}

describe('pied de page et informations légales', () => {
  it('donne les droits, les auteurs et leurs profils', () => {
    open('/cgu')
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveTextContent('© 2026 Holberton School')
    expect(footer).toHaveTextContent(/Fait par Jason.*, Tom.* et Haï-Tu/)
    for (const github of ['ToujoursPareil8', 'tomvieilledent', 'N-Haitu31']) {
      expect(screen.getByRole('link', { name: new RegExp(`profil GitHub ${github}`) })).toHaveAttribute('href', `https://github.com/${github}`)
    }
  })

  it('ouvre les conditions et les mentions légales sans être connecté', async () => {
    const user = userEvent.setup()
    const router = open('/cgu')
    expect(screen.getByRole('heading', { level: 1, name: 'Conditions générales d’utilisation' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Mentions légales' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Mentions légales' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/mentions-legales')
    expect(screen.getAllByRole('main')).toHaveLength(1)
  })
})
