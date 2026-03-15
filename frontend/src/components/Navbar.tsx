import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, PlusCircle, Home, List } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <Home size={20} />
          <span>Nachbarschaftshilfe</span>
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/tasks/new" className="nav-link" title="Auftrag erstellen">
                <PlusCircle size={20} />
                <span className="nav-label">Erstellen</span>
              </Link>
              <Link to="/my-tasks" className="nav-link" title="Meine Aufträge">
                <List size={20} />
                <span className="nav-label">Meine Aufträge</span>
              </Link>
              <Link to={`/profile/${user.id}`} className="nav-link" title="Profil">
                <User size={20} />
                <span className="nav-label">{user.firstName}</span>
              </Link>
              <button onClick={handleLogout} className="nav-link btn-icon" title="Abmelden">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Anmelden</Link>
              <Link to="/register" className="nav-link btn-primary">Registrieren</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
