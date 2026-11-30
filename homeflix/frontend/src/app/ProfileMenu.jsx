import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/authContext'
import ProfileAvatar from '@/features/auth/ProfileAvatar'
import useProfiles from '@/features/auth/useProfiles'

/**
 * Menu du profil actif, ouvert par son image : changer de profil, gérer son compte, se déconnecter. Échap, un clic ou
 * le focus à l'extérieur le ferme. Sans profil actif (« Mon compte »), l'image reprend l'initiale du compte.
 */
export default function ProfileMenu() {
  const { account, activeProfileId, logout } = useAuth()
  const { profiles } = useProfiles() // l'en-tête est remonté au retour des écrans qui modifient les profils
  const profile = Array.isArray(profiles) ? profiles.find((candidate) => candidate.id === activeProfileId) : undefined
  const label = profile ? `Menu du profil ${profile.name}` : 'Menu du compte'
  // Pendant le chargement du profil, l'image reste vide plutôt que de montrer le compte à sa place.
  const initialOf = profile?.name ?? (activeProfileId ? '' : (account?.username ?? ''))
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const toggleRef = useRef(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  const signOut = async () => {
    setOpen(false)
    // Navigation d'abord : l'écran quitté (le lecteur, par exemple) se ferme tant que la session est encore ouverte.
    navigate('/login', { replace: true })
    await logout()
  }

  return (
    <div
      className="profile-menu"
      ref={rootRef}
      onBlur={(event) => {
        // Tabulation hors du menu : on le ferme (un clic à l'extérieur est géré plus haut).
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={toggleRef}
        type="button"
        className="profile-menu__toggle"
        aria-label={label}
        title={profile?.name ?? label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <ProfileAvatar name={initialOf} size="sm" />
      </button>
      {open && (
        <div id={panelId} className="profile-menu__panel">
          {profile && <p className="profile-menu__name">{profile.name}</p>}
          <Link to="/profiles" onClick={() => setOpen(false)}>
            Changer de profil
          </Link>
          <Link to="/profiles/manage" onClick={() => setOpen(false)}>
            Gérer les profils
          </Link>
          <Link to="/compte" onClick={() => setOpen(false)}>
            Mon compte
          </Link>
          <button type="button" onClick={signOut}>
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  )
}
