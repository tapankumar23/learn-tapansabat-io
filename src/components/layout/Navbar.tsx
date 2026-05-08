import { Link, NavLink } from 'react-router-dom'

const navLinks = [
  { to: '/dsa', label: 'DSA' },
  { to: '/principles', label: 'Principles' },
  { to: '/system-design', label: 'System Design' },
]

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-12 flex items-center gap-6 px-6 bg-bg/90 backdrop-blur border-b border-border">
      <Link to="/" className="font-bold text-accent text-sm">Learn</Link>
      <div className="flex gap-4 ml-4">
        {navLinks.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `text-xs transition-colors ${isActive ? 'text-text' : 'text-muted hover:text-text'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
