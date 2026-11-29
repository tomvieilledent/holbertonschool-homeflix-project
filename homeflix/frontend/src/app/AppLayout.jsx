import { useRef } from 'react'
import { Link, Outlet } from 'react-router-dom'
import AppFooter from '@/app/AppFooter'
import MainNav from '@/app/MainNav'
import ProfileMenu from '@/app/ProfileMenu'
import SearchLink from '@/app/SearchLink'
import Logo from '@/components/Logo'
import ThemeToggle from '@/components/ThemeToggle'
import { useAuth } from '@/features/auth/authContext'
import '@/app/AppLayout.css'

/** Mise en page des écrans connectés : lien d'évitement, en-tête, navigation, menu profil et contenu. */
export default function AppLayout() {
  const { account } = useAuth()
  const mainRef = useRef(null)

  const skipToContent = (event) => {
    event.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipToContent}>
        Aller au contenu principal
      </a>
      <header className="app-header">
        <Link to="/" className="app-header__logo" aria-label="Homeflix, accueil">
          <Logo height={32} />
        </Link>
        <MainNav isAdmin={account?.role === 'ADMIN'} />
        <div className="app-header__actions">
          <SearchLink />
          <ThemeToggle />
          <ProfileMenu />
        </div>
      </header>
      <main id="main-content" ref={mainRef} tabIndex={-1} className="app-main">
        <Outlet />
      </main>
      <AppFooter aboveNav />
    </>
  )
}
