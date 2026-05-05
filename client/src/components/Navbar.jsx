import { Link, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, ShieldCheck, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-navy-900 border-b border-navy-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2">
          <span className="text-yhire font-extrabold text-xl tracking-tight">HIRE</span>
          <span className="text-white font-extrabold text-xl tracking-tight">HERO</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-2">
            <span className="hidden sm:block text-navy-300 text-sm mr-2">
              {user.businessName}
            </span>

            {isAdmin && (
              <Link to="/admin" className="btn-ghost text-navy-300 hover:text-white text-sm">
                <ShieldCheck size={16} />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}

            <Link to="/dashboard" className="btn-ghost text-navy-300 hover:text-white text-sm">
              <LayoutDashboard size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>

            <Link to="/referrals/new" className="btn-primary text-sm py-2 px-4">
              <PlusCircle size={15} />
              New Referral
            </Link>

            <button onClick={handleLogout} className="btn-ghost text-navy-400 hover:text-white ml-1">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-navy-300 hover:text-white text-sm font-medium transition-colors">
              Sign in
            </Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">
              Register Free
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
