import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuthStore();

  return (
    <nav style={{
      background: '#fff',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      padding: '1rem 0'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#3b82f6',
          textDecoration: 'none'
        }}>
          🎓 Grievance Cell
        </Link>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/track" className="btn btn-secondary">Track Grievance</Link>
          
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn btn-primary">Dashboard</Link>
              <Link to="/submit-grievance" className="btn btn-primary">Submit</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="btn btn-primary">Admin</Link>
              )}
              <span>Hi, {user?.name}</span>
              <button onClick={logout} className="btn btn-secondary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">Login</Link>
              <Link to="/register" className="btn btn-secondary">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;