import { Link } from 'react-router-dom'
import { Car, House, UsersRound, ArrowRight, ArrowUpRight, FileText, type LucideIcon } from 'lucide-react'
import './LandingPage.css'

type ClaimTypeId = 'car' | 'home' | 'life'

interface ClaimType {
  id: ClaimTypeId
  label: string
  description: string
  Icon: LucideIcon
}

const CLAIM_TYPES: ClaimType[] = [
  {
    id: 'car',
    label: 'Car',
    description: 'Vehicle incidents',
    Icon: Car,
  },
  {
    id: 'home',
    label: 'Home',
    description: 'Property damage',
    Icon: House,
  },
  {
    id: 'life',
    label: 'Life',
    description: 'Policy updates',
    Icon: UsersRound,
  },
]

export function LandingPage() {
  return (
    <div className="landing">
      <main className="landing__hero">
        <div className="landing__hero-illustration">
          <img src="landing-family.png" alt="Family at home filing an insurance claim" />
        </div>

        <div className="landing__hero-content">
          <h1 className="landing__title">Submit an Insurance Claim</h1>
          <p className="landing__lede">
            This demo application allows you to experience the convenience of a self-service
            insurance claim portal. Simply enter your claim details and sign the claim form
            using BoldSign embedded signatures.
          </p>

          <p className="landing__prompt">What kind of claim do you want to file?</p>

          <div className="landing__cards" role="list">
            {CLAIM_TYPES.map(({ id, label, description, Icon }) => (
              <Link
                key={id}
                to={`/${id}`}
                className="landing__card e-card"
                role="listitem"
                aria-label={`File a ${label} claim`}
              >
                <div className="landing__card-icon" aria-hidden="true">
                  <Icon size={36} strokeWidth={1.7} />
                </div>
                <div className="landing__card-body">
                  <span className="landing__card-label">{label}</span>
                  {/* <span className="landing__card-sub">{description}</span> */}
                </div>
                <span className="landing__card-arrow" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2} />
                </span>
              </Link>
            ))}
          </div>

          <section className="landing__signing" aria-labelledby="landing-signing-title">
            <div className="landing__signing-icon" aria-hidden="true">
              <FileText size={22} strokeWidth={1.8} />
            </div>
            <div className="landing__signing-content">
              <p className="landing__signing-kicker">DOCUMENT SIGNING · SYNCFUSION PDF VIEWER</p>
              <h2 id="landing-signing-title">Review, navigate, and sign with ease</h2>
              <p className="landing__signing-description">
                The claim workflow uses Syncfusion PDF Viewer for seamless PDF viewing, form field
                navigation, and digital signatures.
              </p>
              <a
                className="landing__signing-link"
                href="https://ej2.syncfusion.com/react/demos/#/tailwind3/pdfviewer/default"
                target="_blank"
                rel="noreferrer"
              >
                Explore the PDF Viewer demo
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>
      </main>

      <footer className="landing__footer">
        <span>© {new Date().getFullYear()} Cubeflakes demo · Powered by BoldSign</span>
      </footer>
    </div>
  )
}
