import { Link, NavLink } from 'react-router'
import { useAuth } from '../lib/auth'

export default function Header() {
  const { user } = useAuth()
  return (
    <header className="header">
      <Link to="/" className="brand" aria-label="CampusFind home">
        <img src="/favicon.svg" alt="" width="34" height="34" />
        <span>CampusFind</span>
      </Link>
      <nav aria-label="Main">
        <NavLink to="/board">Board</NavLink>
        {user ? <NavLink to="/mine">My items</NavLink> : <NavLink to="/login">Log in</NavLink>}
        <Link to="/report/lost" className="button small">Report</Link>
      </nav>
    </header>
  )
}
