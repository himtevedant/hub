import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Mail, Activity, Award, Send, LogOut } from 'lucide-react';
import { supabase } from './lib/supabase';
import Dashboard from './pages/Dashboard';
import SMTPSettings from './pages/SMTPSettings';
import Status from './pages/Status';
import Promotions from './pages/Promotions';
import Auth from './pages/Auth';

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

          <footer style={{ marginTop: 'auto', padding: '1.5rem' }}>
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
            <Route path="/" element={<Dashboard session={session} />} />
            <Route path="/smtp" element={<SMTPSettings session={session} />} />
            <Route path="/promote" element={<Promotions session={session} />} />
            <Route path="/status" element={<Status session={session} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
