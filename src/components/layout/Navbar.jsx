import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

const links = [
  { to: '/', label: 'Home' },
  { to: '/books', label: 'Books' },
  { to: '/categories', label: 'Categories' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Cart' },
]

const linkClass = ({ isActive }) =>
  isActive ? 'text-blue-400' : 'text-slate-200 hover:text-white'

export default function Navbar() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch {
      // Logout fail hua to user wahi rahega; dobara try kar sakta hai
    }
  }

  return (
    <header className="bg-slate-900 text-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4"
      >
        <Link to="/" className="text-xl font-bold">
          Read<span className="text-blue-500">ify</span>
        </Link>

        <ul className="flex flex-wrap items-center gap-5 text-sm">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.to === '/'} className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}

          {/* Session check hote waqt kuch nahi dikhate, taaki button flicker na kare */}
          {!loading &&
            (user ? (
              <>
                <li>
                  <NavLink to="/profile" className={linkClass}>
                    Profile
                  </NavLink>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-slate-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li>
                <NavLink to="/login" className={linkClass}>
                  Login
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>
    </header>
  )
}