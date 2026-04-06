import { useState, useEffect } from 'react';
import axios from 'axios';
import { PlusCircle, Trash2, Mail, ShieldAlert, CheckCircle } from 'lucide-react';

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
      alert(err.response?.data?.error || "Failed to add account");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this account?")) return;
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
    <div className="animate-fade-in">
      <header className="page-header">
        <h1 className="page-title">Personalized Delivery Hub</h1>
        <p className="page-subtitle">Configure your SMTP rotator for mass personalization and reliable delivery.</p>
      </header>

      <div className="grid-2">
        {/* ADD NEW SENDER */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlusCircle size={20} className="text-accent-secondary" />
            Add New Zoho Account
          </h3>
          
          <form onSubmit={handleAddAccount}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                className="form-control" 
                placeholder="sender@zoho.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">App Password</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">SMTP Server</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="smtp.zoho.in"
                value={server}
                onChange={(e) => setServer(e.target.value)}
                required 
              />
            </div>
            
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Port</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={port}
                  onChange={(e) => setPort(parseInt(e.target.value))}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Daily Limit</label>
                <input 
                  type="number" 
                  className="form-control" 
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
              className="btn btn-primary" 
              disabled={isSubmitting}
              style={{ width: '100%' }}
            >
              {isSubmitting ? 'Adding...' : 'Add Account'}
            </button>
          </form>
        </div>

        {/* ACCOUNT LIST */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={20} className="text-accent-secondary" />
              Active Accounts
            </h3>
          </div>
          
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            {accounts.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No accounts configured yet.
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>SMTP</th>
                    <th>Usage</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map(acc => {
                    const limitReached = acc.sent_today >= acc.daily_limit;
                    return (
                      <tr key={acc.id}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{acc.email}</div>
                        </td>
                        <td style={{ fontSize: '0.875rem' }}>{acc.smtp_server || 'smtp.zoho.in'}:{acc.smtp_port || 587}</td>
                        <td>{acc.sent_today} / {acc.daily_limit}</td>
                        <td>
                          {limitReached ? (
                            <span className="status-badge status-warning">
                              <ShieldAlert size={12} style={{ marginRight: '4px' }} />
                              Limit Reached
                            </span>
                          ) : (
                            <span className="status-badge status-active">
                              <CheckCircle size={12} style={{ marginRight: '4px' }} />
                              Active
                            </span>
                          )}
                        </td>
                        <td>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.5rem', color: 'var(--error)', borderColor: 'transparent' }}
                            onClick={() => handleDelete(acc.id)}
                            title="Delete Account"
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
    </div>
  );
}
