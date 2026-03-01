import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Header.css';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  // ✅ Helper function to get dashboard route based on role
  const getDashboardRoute = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'donor') return '/donor/dashboard';
    if (user.role === 'ngo') return '/ngo/dashboard';
    return '/';
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo" onClick={closeMenu}>
            <i className="fas fa-leaf"></i>
            <span>EcoDonate</span>
          </Link>

          {/* Navigation */}
          <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
            <ul className="nav-list">
              <li className="nav-item">
                <Link to="/" className={`nav-link ${isActive('/')}`} onClick={closeMenu}>
                  Home
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/browse" className={`nav-link ${isActive('/browse')}`} onClick={closeMenu}>
                  Browse Items
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/how-it-works" className={`nav-link ${isActive('/how-it-works')}`} onClick={closeMenu}>
                  How It Works
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/about" className={`nav-link ${isActive('/about')}`} onClick={closeMenu}>
                  About
                </Link>
              </li>
            </ul>

            {/* Auth Section */}
            <div className="auth-section">
              {isAuthenticated() ? (
                <div className="user-menu">
                  <div className="user-info">
                    <i className="fas fa-user-circle"></i>
                    <span className="user-name">{user?.name}</span>
                  </div>
                  <div className="dropdown">
                    <div className="dropdown-content">
                      <div className="user-role">
                        <span className={`role-badge ${user?.role}`}>
                          {user?.role === 'donor'
                            ? 'Donor'
                            : user?.role === 'ngo'
                            ? 'NGO'
                            : 'Admin'}
                        </span>
                      </div>
                      {/* ✅ Dynamic Dashboard link */}
                      <Link 
                        to={getDashboardRoute()} 
                        className="dropdown-link"
                        onClick={closeMenu}
                      >
                        <i className="fas fa-tachometer-alt"></i>
                        Dashboard
                      </Link>
                      {user?.role === 'donor' && (
                        <Link to="/add-item" className="dropdown-link" onClick={closeMenu}>
                          <i className="fas fa-plus"></i>
                          Add Item
                        </Link>
                      )}
                      <button onClick={handleLogout} className="dropdown-link logout-btn">
                        <i className="fas fa-sign-out-alt"></i>
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="auth-buttons">
                  <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMenu}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Toggle */}
          <button className="menu-toggle" onClick={toggleMenu}>
            <span className={`hamburger ${isMenuOpen ? 'active' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMenuOpen && <div className="mobile-overlay" onClick={closeMenu}></div>}
    </header>
  );
};

export default Header;
