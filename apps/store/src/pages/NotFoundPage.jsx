import { Link } from 'react-router-dom'
import TopBar from '../components/layout/TopBar'
import NavBar from '../components/layout/NavBar'
import Footer from '../components/layout/Footer'
import OriginButton from '../components/common/OriginButton'
import { usePageTitle } from '../hooks/usePageTitle'

// Shown for any URL that does not match a route.
const NotFoundPage = () => {
  usePageTitle('Page not found')
  return (
  <div className="min-h-screen flex flex-col bg-primary font-sans text-ink">
    <TopBar />
    <NavBar />
    <main className="flex-grow flex items-center">
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-24 sm:py-32">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Error 404</p>
        <h1 className="mt-4 font-serif text-4xl sm:text-6xl leading-none">We couldn’t find that page.</h1>
        <p className="mt-5 max-w-md text-base text-ink/75">
          The link may be old or mistyped. Try one of our departments, or head back home.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <OriginButton as={Link} to="/" variant="solid">Back to home</OriginButton>
          <OriginButton as={Link} to="/collections" variant="outline">Browse collections</OriginButton>
        </div>
      </div>
    </main>
    <Footer />
  </div>
  )
}

export default NotFoundPage
