import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Mail, Activity, Award, Send } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import SMTPSettings from './pages/SMTPSettings';
import Status from './pages/Status';
import Promotions from './pages/Promotions';

function App() {
  return (
    <Router>
      <div className="app-container">
        <aside className="sidebar">
          <div className="brand">
            <Award className="text-accent-secondary" />
            <span>HIMTE JI CERTIFICATION</span>
          </div>
          
          <nav className="nav-menu">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              Dashboard
            </NavLink>
            <NavLink to="/smtp" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Mail size={20} />
              SMTP Settings
            </NavLink>
            <NavLink to="/promote" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Send size={20} />
              Promotions
            </NavLink>
            <NavLink to="/status" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Activity size={20} />
              Progress & Status
            </NavLink>
          </nav>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/smtp" element={<SMTPSettings />} />
            <Route path="/promote" element={<Promotions />} />
            <Route path="/status" element={<Status />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
