import { Outlet, ScrollRestoration } from 'react-router'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}
