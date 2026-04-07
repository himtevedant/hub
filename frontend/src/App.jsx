import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Mail, Activity, Layers, Send, LogOut, LogIn, Home as HomeIcon, BookOpen, HelpCircle, ShieldCheck, Zap, Menu, X } from 'lucide-react';
import { supabase } from './lib/supabase';
import Dashboard from './pages/Dashboard';
import SMTPSettings from './pages/SMTPSettings';
import Status from './pages/Status';
import Promotions from './pages/Promotions';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Docs from './pages/Docs';
import Guide from './pages/Guide';

// Protected Route Wrapper Component
const ProtectedRoute = ({ children, session }) => {
  const location = useLocation();
  if (!session) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }
  return children;
};

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen" style={{ height: '100vh', background: '#0a0a0c', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-secondary)' }}>
        <div className="animate-pulse" style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '2px' }}>
           <Layers /> HIMTE HUB
        </div>
      </div>
    );
  }

  const handleLogout = () => supabase.auth.signOut();

  return (
    <Router>
      <div className="app-container" style={{ background: '#0a0a0c' }}>
        
        {/* MOBILE OVERLAY */}
        <div className={`overlay ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}></div>

        {/* MOBILE NAV TOGGLE */}
        <button className="mobile-nav-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={24} /> : <Layers size={24} />}
        </button>

        {/* PREMIUM COMMAND SIDEBAR */}
        <aside className={`sidebar-command ${isMenuOpen ? 'open' : ''}`}>
          
          {/* BRANDING */}
          <div className="brand-terminal" style={{ padding: '2.5rem 2rem', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="logo-glow-inner"><Layers size={24} className="text-secondary" /></div>
              <span style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '-0.5px', color: 'white' }}>HIMTE HUB</span>
            </div>
            <div style={{ marginTop: '0.4rem', fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '2px' }}>ORCHESTRATION TERMINAL</div>
          </div>
          
          <nav className="nav-command-list" style={{ flex: 1, padding: '2rem 1.25rem', overflowY: 'auto' }}>
            
            <div className="nav-group-label" style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '1rem', paddingLeft: '0.75rem' }}>Public Intelligence</div>
            <NavLink to="/" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link-premium ${isActive ? 'active' : ''}`}>
              <HomeIcon size={18} /> Home Console
            </NavLink>
            <NavLink to="/docs" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link-premium ${isActive ? 'active' : ''}`}>
              <BookOpen size={18} /> Documentation
            </NavLink>
            <NavLink to="/guide" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link-premium ${isActive ? 'active' : ''}`}>
              <HelpCircle size={18} /> Beginner Guide
            </NavLink>

            {session && (
              <>
                <div style={{ margin: '2rem 0 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}></div>
                <div className="nav-group-label" style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '1rem', paddingLeft: '0.75rem' }}>Infrastructure</div>
                
                <NavLink to="/dashboard" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link-premium ${isActive ? 'active' : ''}`}>
                  <LayoutDashboard size={18} /> Assets Hub
                </NavLink>
                <NavLink to="/smtp" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link-premium ${isActive ? 'active' : ''}`}>
                  <Zap size={18} /> SMTP Monitor
                </NavLink>
                <NavLink to="/promote" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link-premium ${isActive ? 'active' : ''}`}>
                  <Send size={18} /> Orchestrator
                </NavLink>
                <NavLink to="/status" onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link-premium ${isActive ? 'active' : ''}`}>
                  <Activity size={18} /> Mission Pulse
                </NavLink>
              </>
            )}
          </nav>

          <footer className="sidebar-footer" style={{ borderTop: '1px solid var(--border)', padding: '2rem' }}>
            <div style={{ padding: '1rem', borderRadius: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
               <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Security Protocol</div>
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'white', fontWeight: 600 }}>
                  <ShieldCheck size={14} style={{ color: 'var(--accent-secondary)' }} />
                  {session ? 'Encrypted Session' : 'Protected Access'}
               </div>
            </div>

            {session ? (
              <button 
                onClick={handleLogout}
                className="btn-logout-premium" 
                style={{ 
                  width: '100%', padding: '0.875rem', borderRadius: '0.75rem', 
                  background: 'rgba(239, 68, 68, 0.05)', color: '#ef4444', 
                  border: '1px solid rgba(239, 68, 68, 0.1)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, fontSize: '0.9rem',
                  transition: 'all 0.3s ease'
                }}
              >
                <LogOut size={18} /> Sign Out
              </button>
            ) : (
              <NavLink to="/auth" onClick={() => setIsMenuOpen(false)} className="btn-login-premium" style={{ 
                width: '100%', padding: '0.875rem', borderRadius: '0.75rem', 
                background: 'linear-gradient(135deg, var(--accent-secondary), var(--accent-primary))',
                color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem',
                fontWeight: 800, fontSize: '0.95rem', justifyContent: 'center'
              }}>
                <LogIn size={18} /> Sign In
              </NavLink>
            )}
          </footer>
        </aside>

        {/* MAIN CONTENT CANVAS */}
        <main className="main-viewport">
          <Routes>
            {/* PUBLIC ROUTES */}
            <Route path="/" element={<Home session={session} />} />
            <Route path="/docs" element={<Docs session={session} />} />
            <Route path="/guide" element={<Guide session={session} />} />
            <Route path="/auth" element={!session ? <Auth /> : <Navigate to="/dashboard" replace />} />

            {/* PROTECTED ROUTES */}
            <Route path="/dashboard" element={<ProtectedRoute session={session}><Dashboard session={session} /></ProtectedRoute>} />
            <Route path="/smtp" element={<ProtectedRoute session={session}><SMTPSettings session={session} /></ProtectedRoute>} />
            <Route path="/promote" element={<ProtectedRoute session={session}><Promotions session={session} /></ProtectedRoute>} />
            <Route path="/status" element={<ProtectedRoute session={session}><Status session={session} /></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <style>{`
        .nav-link-premium {
          display: flex; align-items: center; gap: 0.875rem; 
          padding: 0.875rem 1rem; border-radius: 0.75rem; 
          color: var(--text-muted); text-decoration: none; font-weight: 600; font-size: 0.9rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          margin-bottom: 0.5rem;
          border: 1px solid transparent;
        }
        .nav-link-premium:hover {
          color: white; background: rgba(255,255,255,0.05);
          transform: translateX(4px);
        }
        .nav-link-premium.active {
          color: white; background: rgba(139, 92, 246, 0.1);
          border-color: rgba(139, 92, 246, 0.2);
          box-shadow: inset 0 0 20px rgba(139, 92, 246, 0.05);
        }
        .nav-link-premium.active svg { color: var(--accent-secondary); }
        .logo-glow-inner {
          background: rgba(139, 92, 246, 0.1); padding: 0.5rem; border-radius: 0.5rem;
          box-shadow: 0 0 20px rgba(139, 92, 246, 0.2);
        }
        .btn-logout-premium:hover { background: rgba(239, 68, 68, 0.1) !important; border-color: rgba(239, 68, 68, 0.3) !important; }
        .loading-screen svg { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </Router>
  );
}

export default App;
