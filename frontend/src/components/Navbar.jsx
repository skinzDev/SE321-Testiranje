import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Navbar() {
  const { user, logout, isEmployee, isAdmin, isClient, isLoggedIn } = useAuth();
  const { getItemCount } = useCart();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Auto<span>Delovi</span>
        </Link>

        <ul className="navbar-links">
          <li>
            <Link to="/" className={isActive('/')}>Početna</Link>
          </li>

          {/* Client / Guest links */}
          {!isEmployee() && !isAdmin() && (
            <>
              <li>
                <Link to="/special-order" className={isActive('/special-order')}>
                  Specijalno Poručivanje
                </Link>
              </li>
              <li className="cart-badge">
                <Link to="/cart" className={isActive('/cart')}>
                  Korpa
                  {getItemCount() > 0 && (
                    <span className="badge">{getItemCount()}</span>
                  )}
                </Link>
              </li>
            </>
          )}

          {/* Employee links */}
          {isEmployee() && (
            <>
              <li>
                <Link to="/employee/orders" className={isActive('/employee/orders')}>
                  Porudžbine
                </Link>
              </li>
              <li>
                <Link to="/employee/inventory" className={isActive('/employee/inventory')}>
                  Artikli
                </Link>
              </li>
            </>
          )}

          {/* Admin links */}
          {isAdmin() && (
            <li>
              <Link to="/admin" className={isActive('/admin')}>
                Upravljanje Zaposlenima
              </Link>
            </li>
          )}

          {/* Auth */}
          {isLoggedIn() ? (
            <>
              {isClient() && (
                <li>
                  <Link to="/profile" className={isActive('/profile')}>
                    Moj Profil
                  </Link>
                </li>
              )}
              <li>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  {user.firstName || user.username}
                </span>
              </li>
              <li>
                <button onClick={logout} className="btn btn-outline btn-sm">
                  Odjavi se
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className={isActive('/login')}>Prijava</Link>
              </li>
              <li>
                <Link to="/register" className={`btn btn-primary btn-sm ${isActive('/register')}`}>
                  Registracija
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
