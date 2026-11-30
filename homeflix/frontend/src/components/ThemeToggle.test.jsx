import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ThemeToggle from '@/components/ThemeToggle'
import { applyTheme, storedTheme } from '@/services/theme'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('ThemeToggle', () => {
  it('bascule entre sombre et clair, et retient le choix', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)

    await user.click(screen.getByRole('button', { name: 'Passer au thème clair' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(storedTheme()).toBe('light')

    await user.click(screen.getByRole('button', { name: 'Passer au thème sombre' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(storedTheme()).toBe('dark')
  })

  it('part du thème déjà affiché', () => {
    applyTheme('light')
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Passer au thème sombre' })).toBeInTheDocument()
  })

  it('sombre par défaut, y compris pour une valeur inconnue', () => {
    expect(storedTheme()).toBe('dark')
    localStorage.setItem('homeflix:theme', 'rose')
    expect(storedTheme()).toBe('dark')
  })

  it('change le thème même quand le navigateur refuse le stockage', async () => {
    const refuse = () => {
      throw new Error('stockage refusé')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
    const user = userEvent.setup()
    expect(storedTheme()).toBe('dark')
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button', { name: 'Passer au thème clair' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })
})
