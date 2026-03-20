import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/auth';
import './Navigation.css';

function Navigation({ onLogout }) {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          💰 Expense Tracker
        </Link>

        <div className="navbar-menu">
          <Link to="/" className="nav-link">
            Dashboard
          </Link>
          <span className="nav-divider">|</span>
          <span className="nav-user">
            {user?.email}
          </span>
          <button onClick={handleLogout} className="btn btn-small">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
