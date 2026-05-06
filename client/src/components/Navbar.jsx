import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-navy-900 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/'}>
            <Logo size="sm" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {user && user.role !== 'admin' && (
              <>
                <Link
                  to="/dashboard"
                  className={`text-sm font-medium transition-colors ${location.pathname === '/dashboard' ? 'text-yellow-500' : 'text-gray-300 hover:text-white'}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/referrals/new"
                  className={`text-sm font-medium transition-colors ${location.pathname === '/referrals/new' ? 'text-yellow-500' : 'text-gray-300 hover:text-white'}`}
                >
                  New Referral
                </Link>
              </>
            )}
            {user && user.role === 'admin' && (
              <Link
                to="/admin"
                className={`text-sm font-medium transition-colors ${location.pathname === '/admin' ? 'text-yellow-500' : 'text-gray-300 hover:text-white'}`}
              >
                Admin Panel
              </Link>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-gray-400 text-sm">
                  {user.introducer?.contactName || user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm bg-yellow-500 hover:bg-yellow-400 text-navy-900 font-semibold px-4 py-2 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm text-gray-300 hover:text-white font-medium transition-colors">
                  Login
                </Link>
                <Link to="/register" className="text-sm bg-yellow-500 hover:bg-yellow-400 text-navy-900 font-semibold px-4 py-2 rounded-lg transition-colors">
                  Get Started
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-gray-300 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-navy-800 flex flex-col gap-3">
            {user && user.role !== 'admin' && (
              <>
                <Link to="/dashboard" className="text-gray-300 hover:text-white text-sm font-medium py-1" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <Link to="/referrals/new" className="text-gray-300 hover:text-white text-sm font-medium py-1" onClick={() => setMenuOpen(false)}>New Referral</Link>
              </>
            )}
            {user && user.role === 'admin' && (
              <Link to="/admin" className="text-gray-300 hover:text-white text-sm font-medium py-1" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
            )}
            {user ? (
              <button onClick={handleLogout} className="text-left text-sm text-yellow-500 font-medium py-1">Logout</button>
            ) : (
              <>
                <Link to="/login" className="text-gray-300 hover:text-white text-sm font-medium py-1" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="text-sm bg-yellow-500 text-navy-900 font-semibold px-4 py-2 rounded-lg text-center" onClick={() => setMenuOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
