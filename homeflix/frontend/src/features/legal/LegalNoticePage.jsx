import { AUTHORS } from '@/app/authors'
import LegalPage from '@/features/legal/LegalPage'

const REPOSITORY = 'https://github.com/tomvieilledent/holbertonschool-homeflix-project'

const SECTIONS = [
  {
    title: 'Éditeurs',
    content: (
      <>
        <p>
          HomeFlix est un projet pédagogique de groupe réalisé à Holberton School par{' '}
          {AUTHORS.map(({ name, github }) => `${name} (${github})`).join(', ')}.
        </p>
        <p>
          Code source :{' '}
          <a href={REPOSITORY} target="_blank" rel="noreferrer">
            dépôt GitHub du projet
          </a>
          . © 2026 Holberton School.
        </p>
      </>
    ),
  },
  {
    title: 'Hébergement',
    content: (
      <p>
        HomeFlix n’est pas hébergé par ses auteurs : chaque installation fonctionne sur la machine de la personne qui
        l’a mise en place. Pour toute question sur cette installation, adressez-vous à son administrateur.
      </p>
    ),
  },
  {
    title: 'Données personnelles',
    content: (
      <>
        <p>
          Cette installation conserve, sur son propre serveur, ce qui est nécessaire à son fonctionnement : identifiant,
          adresse électronique, empreinte du mot de passe, profils, « Ma liste », positions de lecture et, pour
          l’administrateur, les téléchargements. L’application ne contient aucune mesure d’audience.
        </p>
        <p>
          Un téléchargement BitTorrent, lancé par l’administrateur, rend l’adresse IP publique de l’installation visible
          des serveurs de suivi et des autres participants.
        </p>
        <p>Vous pouvez supprimer votre compte, et les données qui s’y rattachent, depuis « Mon compte ».</p>
      </>
    ),
  },
  {
    title: 'Cookies et stockage du navigateur',
    content: (
      <p>
        Un cookie de session, inaccessible aux scripts, garde la connexion ouverte. Le navigateur retient aussi le thème
        choisi et, le temps d’un onglet, le profil actif et le passage de l’intro. Aucun cookie publicitaire.
      </p>
    ),
  },
]

/** Mentions légales. */
export default function LegalNoticePage() {
  return <LegalPage title="Mentions légales" sections={SECTIONS} />
}
