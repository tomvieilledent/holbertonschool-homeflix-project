/** Les cinq états d'un téléchargement : texte et symbole (non coloré, pour ne pas dépendre de la seule couleur). */
export const DOWNLOAD_STATES = {
  QUEUED: { label: 'En file d’attente', glyph: '…' },
  DOWNLOADING: { label: 'En cours', glyph: '↓' },
  COMPLETED: { label: 'Terminé', glyph: '✓' },
  FAILED: { label: 'Échoué', glyph: '!' },
  CANCELLED: { label: 'Annulé', glyph: '–' },
}

/** Un téléchargement est actif tant qu'il est en file ou en cours : c'est ce qui justifie de le suivre. */
export const isActiveDownload = (download) => download.state === 'QUEUED' || download.state === 'DOWNLOADING'
