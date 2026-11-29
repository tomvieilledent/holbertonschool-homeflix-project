import { KNOWN_CODES, userMessage } from '@/services/errorMessages'

/** Explication à afficher pour un résultat de validation refusé : notre message pour un code connu, sinon celui du serveur. */
export function validationMessage({ code, message }) {
  if (KNOWN_CODES.includes(code)) return userMessage(code)
  return message || 'Ce dossier ne peut pas être utilisé.'
}
