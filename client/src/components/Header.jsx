import React from 'react';
import { Link, NavLink } from 'react-router-dom';

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo">STS</Link>
        <nav className="nav-links">
          <NavLink 
            to="/text" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            Text Translation
          </NavLink>
          <NavLink 
            to="/document" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            Document Translation
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;