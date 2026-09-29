import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { useCart } from '../../hooks/useCart.js'
import { booksSearchPath } from '../../utils/bookFilters.js'
import SearchBar from '../books/SearchBar.jsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/books', label: 'Books' },
  { to: '/categories', label: 'Categories' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Cart' },
]

const linkClass = ({ isActive }) =>
  isActive ? 'text-blue-400' : 'text-slate-200 hover:text-white'

function NavItems({ user, loading, cartCount, onLogout, onNavigate }) {
  return (
    <>
      {links.map((link) => (
        <li key={link.to}>
          <NavLink
            to={link.to}
            end={link.to === '/'}
            className={linkClass}
            onClick={onNavigate}
          >
            {link.label}
            {link.to === '/cart' && cartCount > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="ml-1 rounded-full bg-blue-600 px-1.5 py-0.5 text-xs text-white"
                >
                  {cartCount}
                </span>
                <span className="sr-only"> ({cartCount} items)</span>
              </>
            )}
          </NavLink>
        </li>
      ))}

      {/* Session check hote waqt kuch nahi dikhate, taaki button flicker na kare */}
      {!loading &&
        (user ? (
          <>
            <li>
              <NavLink to="/profile" className={linkClass} onClick={onNavigate}>
                Profile
              </NavLink>
            </li>
            <li>
              <button
                type="button"
                onClick={onLogout}
                className="text-slate-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                Logout
              </button>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" className={linkClass} onClick={onNavigate}>
              Login
            </NavLink>
          </li>
        ))}
    </>
  )
}

export default function Navbar() {
  const { user, loading, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  async function handleLogout() {
    try {
      await logout()
      closeMenu()
      navigate('/', { replace: true })
    } catch {
      // Logout fail hua to user wahi rahega; dobara try kar sakta hai
    }
  }

  function handleSearch(term) {
    closeMenu()
    navigate(booksSearchPath(term))
  }

  return (
    <header className="bg-slate-900 text-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3"
      >
        <Link to="/" className="text-xl font-bold" onClick={closeMenu}>
          Read<span className="text-blue-500">ify</span>
        </Link>

        <ul className="hidden items-center gap-5 text-sm md:flex">
          <NavItems
            user={user}
            loading={loading}
            cartCount={itemCount}
            onLogout={handleLogout}
          />
        </ul>

        <SearchBar
          id="nav-search"
          onSearch={handleSearch}
          className="hidden w-64 lg:block"
        />

        <button
          type="button"
          className="rounded-lg p-2 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg
            aria-hidden="true"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            {menuOpen ? (
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-slate-700 px-4 pb-4 md:hidden">
          <SearchBar id="nav-search-mobile" onSearch={handleSearch} className="mt-3" />
          <ul className="mt-4 space-y-3 text-sm">
            <NavItems
              user={user}
              loading={loading}
              cartCount={itemCount}
              onLogout={handleLogout}
              onNavigate={closeMenu}
            />
          </ul>
        </div>
      )}
    </header>
  )
}