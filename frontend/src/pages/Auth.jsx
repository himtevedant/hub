import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Mail, Lock, LogIn, UserPlus, Award, ShieldCheck, AlertCircle } from 'lucide-react';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [signupsEnabled, setSignupsEnabled] = useState(true);

  // FETCH GOVERNANCE STATUS ON MOUNT
  useEffect(() => {
    async function checkGovernance() {
      try {
        const { data, error } = await supabase
          .from('system_configs')
          .select('value')
          .eq('key', 'signups_enabled')
          .single();
        
        if (error) {
          console.warn("Governance Check: Configuration not found. Defaulting to open registrations.");
          return;
        }

        if (data) {
          setSignupsEnabled(data.value === true);
        }
      } catch (err) {
        console.error("Governance Error: Network failure while fetching platform state.");
        // We default to true to allow standard operation during network instability
        setSignupsEnabled(true);
      }
    }
    checkGovernance();
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isRegister) {
        if (!signupsEnabled) {
          throw new Error("Registrations are currently closed by the administrator.");
        }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } }
        });
        if (error) throw error;
        alert('Verification email dispatched. Please check your inbox.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container animate-fade-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#0a0a0a',
      backgroundImage: 'radial-gradient(circle at 50% 50%, #111 0%, #0a0a0a 100%)'
    }}>
      <div className="card" style={{ 
        width: '100%', 
        maxWidth: '450px', 
        padding: '3.5rem',
        background: 'rgba(255, 255, 255, 0.02)',
        border: '1px solid rgba(212, 175, 55, 0.15)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        borderRadius: '1.5rem'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ 
            display: 'inline-flex', 
            padding: '1.25rem', 
            borderRadius: '1.25rem', 
            background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(212, 175, 55, 0.05))', 
            marginBottom: '1.5rem',
            border: '1px solid rgba(212, 175, 55, 0.2)'
          }}>
            <Award size={48} style={{ color: '#d4af37' }} />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#fff' }}>
            {isRegister ? 'Orchestrator Access' : 'Secure Entry'}
          </h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem', fontSize: '1rem' }}>
            {isRegister ? 'Initialize your industrial-grade account' : 'Authenticate to your distribution hub'}
          </p>
        </div>

        {isRegister && !signupsEnabled ? (
          <div style={{ 
            padding: '2rem', 
            background: 'rgba(239, 68, 68, 0.05)', 
            border: '1px solid rgba(239, 68, 68, 0.2)', 
            borderRadius: '1rem', 
            textAlign: 'center' 
          }}>
            <AlertCircle size={32} style={{ color: '#ef4444', marginBottom: '1rem' }} />
            <h4 style={{ color: '#fff', marginBottom: '0.5rem' }}>Registrations Closed</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Public signups are currently restricted by the root administrator. 
              Please contact the organization for invitation access.
            </p>
            <button 
              onClick={() => setIsRegister(false)}
              style={{ 
                marginTop: '1.5rem', 
                background: 'none', 
                border: 'none', 
                color: '#d4af37', 
                fontWeight: 600, 
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleAuth}>
            {isRegister && (
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem' }}>FULL NAME</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }}>
                    <UserPlus size={18} />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Engineering Lead"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{ paddingLeft: '3.5rem', background: 'rgba(255,255,255,0.03)', height: '3.5rem', border: '1px solid rgba(255,255,255,0.1)' }}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem' }}>AUTH ENDPOINT (EMAIL)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }}>
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  className="form-control"
                  placeholder="name@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '3.5rem', background: 'rgba(255,255,255,0.03)', height: '3.5rem', border: '1px solid rgba(255,255,255,0.1)' }}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label className="form-label" style={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem' }}>ENCRYPTED SECRET (PASSWORD)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }}>
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '3.5rem', background: 'rgba(255,255,255,0.03)', height: '3.5rem', border: '1px solid rgba(255,255,255,0.1)' }}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ 
                width: '100%', 
                height: '4rem', 
                fontSize: '1rem', 
                fontWeight: 800, 
                letterSpacing: '0.1rem',
                background: 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)',
                color: '#000',
                border: 'none',
                boxShadow: '0 10px 20px -5px rgba(212, 175, 55, 0.3)'
              }}
            >
              {loading ? 'Processing Cryptography...' : isRegister ? 'INITIALIZE ACCOUNT' : 'SECURE LOG IN'}
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>
            {isRegister ? 'Already within the ecosystem? ' : 'New to Himte Hub? '}
          </span>
          <button 
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: '#d4af37', 
              fontWeight: '800', 
              cursor: 'pointer',
              padding: 0,
              textDecoration: 'underline'
            }}
          >
            {isRegister ? 'Authenticate' : 'Initiate Access'}
          </button>
        </div>

        <div style={{ marginTop: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>
          <ShieldCheck size={14} />
          <span>AES-256 ENCRYPTED DISTRIBUTION HUB</span>
        </div>
      </div>
    </div>
  );
}
