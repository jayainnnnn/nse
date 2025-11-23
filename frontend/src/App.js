import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Holdings from './pages/Holdings';
import Trades from './pages/Trades';
import Upload from './pages/Upload';
import KiteLogin from './components/KiteLogin';
import DataFetch from './components/DataFetch';
import StrategyDashboard from './components/StrategyDashboard';
import './App.css';

function App() {
  const [isKiteAuthenticated, setIsKiteAuthenticated] = useState(false);

  return (
    <Router>
      <div className="App">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/holdings" element={<Holdings />} />
            <Route path="/trades" element={<Trades />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/kite" element={<KiteLogin onAuthChange={setIsKiteAuthenticated} />} />
            <Route path="/data-fetch" element={<DataFetch />} />
            <Route path="/strategies" element={<StrategyDashboard isKiteAuthenticated={isKiteAuthenticated} />} />
            <Route path="/callback" element={<KiteLogin onAuthChange={setIsKiteAuthenticated} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Navigation() {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">
          <h1>Trading Portfolio</h1>
        </div>
        <ul className="nav-menu">
          <li className={`nav-item ${isActive('/')}`}>
            <Link to="/">Dashboard</Link>
          </li>
          <li className={`nav-item ${isActive('/strategies')}`}>
            <Link to="/strategies">Strategies</Link>
          </li>
          <li className={`nav-item ${isActive('/holdings')}`}>
            <Link to="/holdings">Holdings</Link>
          </li>
          <li className={`nav-item ${isActive('/trades')}`}>
            <Link to="/trades">Trades</Link>
          </li>
          <li className={`nav-item ${isActive('/data-fetch')}`}>
            <Link to="/data-fetch">Fetch Data</Link>
          </li>
          <li className={`nav-item ${isActive('/kite')}`}>
            <Link to="/kite">Kite Login</Link>
          </li>
          <li className={`nav-item ${isActive('/upload')}`}>
            <Link to="/upload">Upload Data</Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default App;
