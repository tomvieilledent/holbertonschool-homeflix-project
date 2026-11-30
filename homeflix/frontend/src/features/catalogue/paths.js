/** Chemin de la fiche d'un film. */
export const mediaPath = (mediaId) => `/media/${encodeURIComponent(mediaId)}`

/** Chemin du lecteur : il reprend de lui-même à la position enregistrée du profil. */
export const watchPath = (mediaId) => `/watch/${encodeURIComponent(mediaId)}`
