import LegalPage from '@/features/legal/LegalPage'

const SECTIONS = [
  {
    title: 'Objet',
    content: (
      <p>
        HomeFlix est un serveur multimédia personnel, réalisé dans le cadre d’un projet de groupe à Holberton School. Il
        s’installe sur la machine de la personne qui l’utilise, pour les membres de son foyer. Utiliser HomeFlix, c’est
        accepter les présentes conditions.
      </p>
    ),
  },
  {
    title: 'Accès et comptes',
    content: (
      <p>
        Les comptes sont créés par l’administrateur de l’installation. Chacun garde son mot de passe pour lui et signale
        à l’administrateur toute utilisation qu’il n’a pas faite. Des essais de connexion répétés et ratés bloquent
        temporairement l’accès.
      </p>
    ),
  },
  {
    title: 'Contenus et droits d’auteur',
    content: (
      <>
        <p>
          HomeFlix ne fournit aucun film. N’ajoutez à votre bibliothèque que des fichiers que vous avez le droit
          d’utiliser. Un client BitTorrent partage aussi les morceaux qu’il reçoit : ne téléchargez que des contenus dont
          la licence autorise la redistribution.
        </p>
        <p>
          Les films de démonstration sont publiés par la Blender Foundation sous licence Creative Commons Attribution ;
          l’attribution de chacun figure sur sa fiche.
        </p>
      </>
    ),
  },
  {
    title: 'Usage autorisé',
    content: (
      <p>
        HomeFlix est prévu pour un réseau local privé. Il n’est pas fait pour être publié sur Internet ni pour donner
        accès à des films protégés à des personnes extérieures au foyer.
      </p>
    ),
  },
  {
    title: 'Responsabilité',
    content: (
      <p>
        HomeFlix est fourni en l’état, sans garantie. L’administrateur de l’installation est responsable de son
        fonctionnement, de ses sauvegardes et des contenus qu’il y ajoute.
      </p>
    ),
  },
]

/** Conditions générales d’utilisation. */
export default function TermsPage() {
  return <LegalPage title="Conditions générales d’utilisation" sections={SECTIONS} />
}
