import { useState, useEffect } from 'react';
import axios from 'axios';
import { PlusCircle, Trash2, Mail, ShieldAlert, CheckCircle, Server, Activity, ShieldCheck, Zap } from 'lucide-react';

export default function SMTPSettings({ session }) {
  const token = session?.access_token;
  const [accounts, setAccounts] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [server, setServer] = useState('smtp.zoho.in');
  const [port, setPort] = useState(587);
  const [limit, setLimit] = useState(50);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const { data } = await axios.get('/api/smtp', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAccounts(data);
    } catch (err) {
      console.error("Failed to fetch SMTP accounts", err);
    }
  };

  const handleAddAccount = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post('/api/smtp', {
        email,
        password,
        server,
        port,
        daily_limit: limit
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmail('');
      setPassword('');
      setServer('smtp.zoho.in');
      setPort(587);
      setLimit(50);
      fetchAccounts();
    } catch (err) {
      const errorMessage = err.response?.data?.error 
        || (err.response?.data ? JSON.stringify(err.response.data) : null)
        || err.message 
        || "Failed to add account";
      alert("Error: " + errorMessage);
      console.error("Full SMTP Add Error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("CONFIRM DEPROVISIONING: Are you sure you want to remove this delivery node?")) return;
    try {
      await axios.delete(`/api/smtp/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAccounts();
    } catch (err) {
      console.error("Failed to delete account", err);
    }
  };

  return (
    <div className="animate-fade-in portal-container" style={{ padding: '1rem', maxWidth: '1400px', margin: '0 auto' }}>
      
      <header className="page-header" style={{ marginBottom: '2.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="icon-badge-large"><Server size={28} /></div>
          <div>
            <h1 className="page-title" style={{ margin: 0, fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>Infrastructure Node Monitor</h1>
            <p className="page-subtitle" style={{ margin: 0, color: 'var(--text-muted)' }}>Orchestrate and monitor your rotational delivery fleet.</p>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
             <div className="status-pill"><Activity size={14} /> SYSTEM: OPERATIONAL</div>
          </div>
        </div>
      </header>

      <div className="grid-portal">
        
        {/* PROVISION NEW NODE */}
        <div className="portal-panel" style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--border)' }}>
          <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.25rem', fontWeight: 700 }}>
            <PlusCircle size={22} className="text-accent-secondary" />
            Provision New Node
          </h3>
          
          <form onSubmit={handleAddAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group-premium">
              <label className="label-caps">Identity (Email Address)</label>
              <input 
                type="email" 
                className="input-premium" 
                placeholder="sender@zoho.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            
            <div className="form-group-premium">
              <label className="label-caps">Security (App Password)</label>
              <input 
                type="password" 
                className="input-premium" 
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
            
            <div className="form-group-premium">
              <label className="label-caps">Endpoint (SMTP Server)</label>
              <input 
                type="text" 
                className="input-premium" 
                placeholder="smtp.zoho.in"
                value={server}
                onChange={(e) => setServer(e.target.value)}
                required 
              />
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="form-group-premium" style={{ flex: 1 }}>
                <label className="label-caps">Port</label>
                <input 
                  type="number" 
                  className="input-premium" 
                  value={port}
                  onChange={(e) => setPort(parseInt(e.target.value))}
                  required 
                />
              </div>

              <div className="form-group-premium" style={{ flex: 1 }}>
                <label className="label-caps">Daily Quota</label>
                <input 
                  type="number" 
                  className="input-premium" 
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value))}
                  min="1"
                  max="500"
                  required 
                />
              </div>
            </div>
            
            <button 
              type="submit" 
              className="btn-launch-primary" 
              disabled={isSubmitting}
              style={{ marginTop: '1rem' }}
            >
              {isSubmitting ? 'PROVISIONING...' : 'AUTHORIZE & DEPLOY NODE'}
            </button>
          </form>
        </div>

        {/* NODE FLEET GRID */}
        <div className="portal-panel" style={{ background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--border)', overflow: 'hidden' }}>
          <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.25rem', fontWeight: 700 }}>
            <Zap size={22} className="text-accent-secondary" />
            Active Delivery Fleet
          </h3>
          
          <div className="fleet-grid" style={{ overflowX: 'auto' }}>
            {accounts.length === 0 ? (
              <div style={{ padding: '5rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Server size={48} style={{ opacity: 0.1, marginBottom: '1.5rem' }} />
                <div style={{ fontSize: '1.1rem' }}>No Active Delivery Nodes</div>
                <p style={{ fontSize: '0.85rem' }}>Provision your first SMTP node to begin distribution.</p>
              </div>
            ) : (
              <table className="portal-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                    <th className="th-caps">Identity</th>
                    <th className="th-caps">Infrastructure</th>
                    <th className="th-caps">Load Detail</th>
                    <th className="th-caps">Health Status</th>
                    <th className="th-caps">Ops</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map(acc => {
                    const limitReached = acc.sent_today >= acc.daily_limit;
                    return (
                      <tr key={acc.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'all 0.2s ease' }}>
                        <td style={{ padding: '1.25rem 0' }}>
                          <div style={{ fontWeight: 600, color: 'white' }}>{acc.email}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Node ID: {String(acc.id).slice(0,8)}</div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{acc.smtp_server || 'smtp.zoho.in'}:{acc.smtp_port || 587}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                             <div className="progress-bg"><div className="progress-bar" style={{ width: `${(acc.sent_today / acc.daily_limit) * 100}%` }}></div></div>
                             <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{acc.sent_today}/{acc.daily_limit}</span>
                          </div>
                        </td>
                        <td>
                          {limitReached ? (
                            <div className="node-status node-warning">
                              <div className="dot dot-warning"></div> RATE-LIMITED
                            </div>
                          ) : (
                            <div className="node-status node-active">
                              <div className="dot dot-active"></div> OPERATIONAL
                            </div>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button 
                            className="btn-deprovision" 
                            onClick={() => handleDelete(acc.id)}
                            title="Deprovision Node"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .icon-badge-large {
          background: rgba(139, 92, 246, 0.1);
          color: var(--accent-secondary);
          width: 56px; height: 56px;
          display: flex; alignItems: center; justifyContent: center;
          border-radius: 1rem; border: 1px solid rgba(139, 92, 246, 0.2);
        }
        .status-pill {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
          padding: 0.4rem 1rem;
          border-radius: 2rem;
          font-size: 0.75rem;
          font-weight: 800;
          display: flex; alignItems: center; gap: 0.5rem;
          border: 1px solid rgba(16, 185, 129, 0.2);
        }
        .label-caps {
          font-size: 0.7rem; font-weight: 800; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; display: block;
        }
        .input-premium {
          width: 100%; background: rgba(0,0,0,0.3); border: 1px solid var(--border);
          border-radius: 0.75rem; padding: 0.875rem 1rem; color: white;
          font-family: inherit; font-size: 0.95rem; outline: none; transition: all 0.3s ease;
        }
        .input-premium:focus { border-color: var(--accent-secondary); background: rgba(0,0,0,0.5); }
        .btn-launch-primary {
          background: linear-gradient(135deg, var(--accent-secondary), var(--accent-primary));
          color: white; border: none; padding: 1rem; border-radius: 1rem;
          font-weight: 700; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;
          box-shadow: 0 10px 20px rgba(109, 40, 217, 0.2);
        }
        .btn-launch-primary:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.1); }
        .th-caps {
          font-size: 0.7rem; font-weight: 800; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 1px; padding: 1rem 0;
        }
        .progress-bg { width: 60px; height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; }
        .progress-bar { height: 100%; background: var(--accent-secondary); border-radius: 3px; }
        .node-status { display: flex; alignItems: center; gap: 0.6rem; font-size: 0.75rem; font-weight: 700; }
        .node-active { color: #10b981; }
        .node-warning { color: #f59e0b; }
        .dot { width: 8px; height: 8px; border-radius: 50%; box-shadow: 0 0 10px currentColor; }
        .dot-active { background: #10b981; animation: pulse 2s infinite; }
        .dot-warning { background: #f59e0b; }
        .btn-deprovision {
          background: transparent; border: 1px solid transparent; color: var(--text-muted);
          padding: 0.5rem; border-radius: 0.5rem; cursor: pointer; transition: all 0.2s ease;
        }
        .btn-deprovision:hover { background: rgba(239, 68, 68, 0.1); color: #ef4444; border-color: rgba(239, 68, 68, 0.2); }
        @keyframes pulse { 0% { transform: scale(0.95); opacity: 0.8; } 70% { transform: scale(1.1); opacity: 1; } 100% { transform: scale(0.95); opacity: 0.8; } }
      `}</style>
    </div>
  );
}
