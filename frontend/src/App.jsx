import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Mail, Activity, Layers, Send, LogOut } from 'lucide-react';
import { supabase } from './lib/supabase';
import Dashboard from './pages/Dashboard';
import SMTPSettings from './pages/SMTPSettings';
import Status from './pages/Status';
import Promotions from './pages/Promotions';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Docs from './pages/Docs';
import Guide from './pages/Guide';
import { Home as HomeIcon, BookOpen, HelpCircle } from 'lucide-react';

function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!session) {
    return <Auth />;
  }

  const handleLogout = () => supabase.auth.signOut();

  return (
    <Router>
      <div className="app-container">
        <aside className="sidebar">
          <div className="brand">
            <Layers className="text-accent-secondary" />
            <span>HIMTE HUB</span>
          </div>
          
          <nav className="nav-menu">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <HomeIcon size={20} />
              Home
            </NavLink>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              Assets Hub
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
            <div style={{ margin: '1rem 0', borderTop: '1px solid var(--border)' }}></div>
            <NavLink to="/docs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <BookOpen size={20} />
              Documentation
            </NavLink>
            <NavLink to="/guide" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <HelpCircle size={20} />
              Beginner Guide
            </NavLink>
          </nav>

          <footer style={{ marginTop: 'auto', padding: '1.5rem' }}>
            <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.03)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Built by <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>Vedant Himte</span>
            </div>
            <button 
              onClick={handleLogout}
              className="nav-link" 
              style={{ width: '100%', background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', padding: '0.75rem 1rem' }}
            >
              <LogOut size={20} />
              Sign Out
            </button>
          </footer>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home session={session} />} />
            <Route path="/dashboard" element={<Dashboard session={session} />} />
            <Route path="/smtp" element={<SMTPSettings session={session} />} />
            <Route path="/promote" element={<Promotions session={session} />} />
            <Route path="/status" element={<Status session={session} />} />
            <Route path="/docs" element={<Docs session={session} />} />
            <Route path="/guide" element={<Guide session={session} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
