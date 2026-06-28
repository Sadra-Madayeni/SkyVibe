import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="bg-white/10 backdrop-blur-lg border-b border-white/20 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <Link to="/" className="text-2xl font-black text-white drop-shadow-md tracking-tight">
        SkyVibe
      </Link>
      
      <nav className="flex gap-6 items-center">
        <Link to="/" className="text-blue-50 hover:text-white transition-colors font-medium drop-shadow-sm">
          Home
        </Link>
        
        {user ? (
          <>
            <Link to="/dashboard" className="text-white hover:text-blue-100 transition-colors font-bold drop-shadow-sm">
              Dashboard
            </Link>
            <span className="text-white/30">|</span>
            <span className="text-blue-50 text-sm font-medium">Hi, {user.username}</span>
            <button 
              onClick={handleLogout}
              className="bg-red-500/80 hover:bg-red-500 text-white px-4 py-1.5 rounded-full text-sm font-bold transition-all shadow-md transform hover:-translate-y-0.5"
            >
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-blue-50 hover:text-white transition-colors text-sm font-medium drop-shadow-sm">
              Log In
            </Link>
            <Link to="/register" className="bg-white text-blue-600 hover:bg-blue-50 px-5 py-2 rounded-full text-sm font-bold transition-all shadow-md transform hover:-translate-y-0.5">
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}