import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Mail, Lock, LogIn, UserPlus, Award, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [signupsEnabled, setSignupsEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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
    setErrorMsg('');
    setSuccessMsg('');
    
    try {
      if (isRegister) {
        if (!signupsEnabled) {
          throw new Error("Registrations are currently closed by the administrator.");
        }

        if (password.length < 6) {
          throw new Error("Password must be at least 6 characters long.");
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } }
        });

        if (error) throw error;

        // Check if user already exists (Supabase returns a fake user with no identities)
        if (data?.user?.identities?.length === 0) {
          throw new Error("An account with this email already exists. Please sign in instead.");
        }

        setSuccessMsg('Account created! Check your email for a verification link.');
        setEmail('');
        setPassword('');
        setFullName('');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          // Provide more user-friendly error messages
          if (error.message.includes('Invalid login credentials')) {
            throw new Error('Invalid email or password. Please try again.');
          } else if (error.message.includes('Email not confirmed')) {
            throw new Error('Please verify your email before signing in. Check your inbox for the confirmation link.');
          } else {
            throw error;
          }
        }
      }
    } catch (error) {
      const message = error?.message || 'An unexpected error occurred. Please try again.';
      
      // Detect network/fetch errors specifically
      if (message === 'Failed to fetch' || message.includes('fetch') || message.includes('NetworkError')) {
        setErrorMsg('Unable to connect to the authentication server. Please check your internet connection and try again.');
      } else {
        setErrorMsg(message);
      }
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

        {/* ERROR MESSAGE */}
        {errorMsg && (
          <div style={{ 
            padding: '1rem 1.25rem', 
            background: 'rgba(239, 68, 68, 0.08)', 
            border: '1px solid rgba(239, 68, 68, 0.25)', 
            borderRadius: '0.75rem', 
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            <AlertCircle size={18} style={{ color: '#ef4444', flexShrink: 0, marginTop: '2px' }} />
            <span style={{ color: '#fca5a5', fontSize: '0.875rem', lineHeight: '1.5' }}>{errorMsg}</span>
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {successMsg && (
          <div style={{ 
            padding: '1rem 1.25rem', 
            background: 'rgba(16, 185, 129, 0.08)', 
            border: '1px solid rgba(16, 185, 129, 0.25)', 
            borderRadius: '0.75rem', 
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            <ShieldCheck size={18} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
            <span style={{ color: '#6ee7b7', fontSize: '0.875rem', lineHeight: '1.5' }}>{successMsg}</span>
          </div>
        )}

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
              onClick={() => { setIsRegister(false); setErrorMsg(''); setSuccessMsg(''); }}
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
                  minLength={6}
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
                background: loading ? 'rgba(212, 175, 55, 0.5)' : 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)',
                color: '#000',
                border: 'none',
                boxShadow: '0 10px 20px -5px rgba(212, 175, 55, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem'
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="spin-icon" />
                  Processing...
                </>
              ) : isRegister ? 'INITIALIZE ACCOUNT' : 'SECURE LOG IN'}
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>
            {isRegister ? 'Already within the ecosystem? ' : 'New to Himte Hub? '}
          </span>
          <button 
            type="button"
            onClick={() => { setIsRegister(!isRegister); setErrorMsg(''); setSuccessMsg(''); }}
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

      <style>{`
        .spin-icon {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
