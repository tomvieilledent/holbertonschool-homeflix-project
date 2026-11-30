import { Link } from 'react-router-dom'
import '@/features/legal/LegalPage.css'

/**
 * Page d'information légale, publique : un titre, des sections et le retour à l'accueil.
 * @param {object} props
 * @param {string} props.title
 * @param {{title: string, content: React.ReactNode}[]} props.sections
 */
export default function LegalPage({ title, sections }) {
  return (
    <article className="legal">
      <h1>{title}</h1>
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.content}
        </section>
      ))}
      <p>
        <Link className="touch-link" to="/">
          Retour à l’accueil
        </Link>
      </p>
    </article>
  )
}
