import useResource from '@/hooks/useResource'
import { listProfiles } from '@/services/profiles'

/**
 * Charge les profils du compte (`GET /profiles`) au montage.
 * @returns {{
 *   profiles: {id: string, name: string, avatar: string, createdAt: string}[]|null,
 *   setProfiles: React.Dispatch<React.SetStateAction<object[]|null>>,
 *   loadFailed: boolean,
 *   reload: () => void,
 * }} `profiles` vaut `null` pendant le chargement ; `setProfiles` sert à refléter une création, un changement
 *   de nom ou une suppression sans recharger la liste.
 */
export default function useProfiles() {
  const { data: profiles, setData: setProfiles, error, reload } = useResource(listProfiles)
  return { profiles, setProfiles, loadFailed: Boolean(error), reload }
}
