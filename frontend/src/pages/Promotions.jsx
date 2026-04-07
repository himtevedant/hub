import { useState, useEffect } from 'react';
import { UploadCloud, File, Send, Mail, Image as ImageIcon, FileText, Target, Zap, ShieldCheck, Database, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Promotions({ session }) {
  const token = session?.access_token;
  const [csvFile, setCsvFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [subject, setSubject] = useState('Invitation to our Special Workshop');
  const [body, setBody] = useState('<p>Dear {name},</p><p>We are excited to invite you to our upcoming workshop!</p><p>Best Regards,<br>HIMTE Team</p>');
  const [senderMode, setSenderMode] = useState('auto');
  const [selectedSmtp, setSelectedSmtp] = useState('');
  const [smtpAccounts, setSmtpAccounts] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSmtpAccounts();
  }, []);

  const fetchSmtpAccounts = async () => {
    try {
      const { data } = await axios.get('/api/smtp', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSmtpAccounts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async () => {
    if (!csvFile) {
      alert("MISSION DENIED: Please provide a Target Intelligence (CSV) file.");
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('csv', csvFile);
      if (posterFile) {
        formData.append('poster', posterFile);
      }
      formData.append('subject', subject);
      formData.append('body', body);
      formData.append('sender_mode', senderMode);
      formData.append('selected_smtp', selectedSmtp);
      
      const res = await axios.post('/api/promote', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      
      const taskId = res.data.task_id;
      navigate(`/status?task_id=${taskId}`);
    } catch (err) {
      alert("Failed to initiate campaign: " + (err.response?.data?.error || err.message));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="animate-fade-in portal-container" style={{ padding: '1rem', maxWidth: '1400px', margin: '0 auto' }}>
      
      <header className="page-header" style={{ marginBottom: '2.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="icon-badge-large"><Target size={28} /></div>
          <div>
            <h1 className="page-title" style={{ margin: 0, fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>Campaign Orchestrator</h1>
            <p className="page-subtitle" style={{ margin: 0, color: 'var(--text-muted)' }}>Mass-distribute personalized invitations and digital assets with precision.</p>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
             <div className="status-pill"><Zap size={14} /> CAMPAIGN ENGINE: READY</div>
          </div>
        </div>
      </header>

      <div className="grid-portal" style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 2fr', gap: '2rem' }}>
        
        {/* ASSET INGESTION */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="portal-panel">
            <h3 className="section-title-premium"><Database size={18} /> 1. Target Intelligence</h3>
            <p className="section-desc">Provide your recipient list in CSV format (Required headers: name, email).</p>
            <div className="file-drop-area-premium">
              <input type="file" accept=".csv" className="hidden-input" onChange={(e) => setCsvFile(e.target.files[0])} />
              <UploadCloud size={32} className="text-muted-icon" />
              <div className="file-status">
                {csvFile ? <span className="text-success-premium">{csvFile.name} Verified</span> : "Upload Target CSV"}
              </div>
            </div>
          </div>

          <div className="portal-panel">
            <h3 className="section-title-premium"><ImageIcon size={18} /> 2. Visual Payload</h3>
            <p className="section-desc">Attach an event poster or promotional visual for high-impact engagement.</p>
            <div className="file-drop-area-premium">
              <input type="file" accept="image/*" className="hidden-input" onChange={(e) => setPosterFile(e.target.files[0])} />
              <ImageIcon size={32} className="text-muted-icon" />
              <div className="file-status">
                {posterFile ? <span className="text-success-premium">{posterFile.name} Verified</span> : "Upload Media Asset (Optional)"}
              </div>
            </div>
          </div>

        </div>

        {/* CAMPAIGN CONFIG */}
        <div className="portal-panel">
          <h3 className="section-title-premium"><FileText size={18} /> 3. Strategic Payload</h3>
          <p className="section-desc">Compose your message utilizing professional HTML syntax and dynamic placeholders.</p>
          
          <div className="form-group-premium" style={{ marginBottom: '1.5rem' }}>
            <label className="label-caps">Subject Line Template</label>
            <input 
              className="input-premium" 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Exclusive Invitation for {name}"
            />
            <div className="placeholder-hint">Available: {'{name}, {email}'}</div>
          </div>

          <div className="form-group-premium">
            <label className="label-caps">Message Body (HTML Core)</label>
            <textarea 
              className="input-premium" 
              rows="12"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{ fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: '1.6' }}
            />
            <div className="placeholder-hint">Supports &lt;p&gt;, &lt;b&gt;, &lt;br&gt;, and &lt;a&gt; tags for professional layouts.</div>
          </div>
        </div>
      </div>

      {/* DEPLOYMENT CONTROL */}
      <div className="portal-panel" style={{ marginTop: '2rem', padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
           <div>
              <h3 className="section-title-premium" style={{ margin: 0 }}><Layers size={18} /> 4. Deployment Logic</h3>
              <p className="section-desc" style={{ maxWidth: '600px' }}>Select your orchestration mode. Smart Balancing will automatically rotate across all verified SMTP nodes to maximize delivery rates.</p>
           </div>
           <div style={{ width: '400px' }}>
              <div className="grid-2-mini" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group-premium">
                  <label className="label-caps">Rotation Mode</label>
                  <select className="input-premium" value={senderMode} onChange={(e) => setSenderMode(e.target.value)}>
                    <option value="auto">Smart Balance (All Nodes)</option>
                    <option value="manual">Single Node Lock</option>
                  </select>
                </div>
                {senderMode === 'manual' && (
                  <div className="form-group-premium">
                    <label className="label-caps">Selected Node</label>
                    <select className="input-premium" value={selectedSmtp} onChange={(e) => setSelectedSmtp(e.target.value)}>
                      <option value="">-- Select --</option>
                      {smtpAccounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.email}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
           </div>
        </div>

        <button 
          className="btn-launch" 
          onClick={handleSend}
          disabled={isProcessing || !csvFile}
          style={{
            width: '100%', padding: '1.25rem', borderRadius: '1rem',
            background: 'linear-gradient(135deg, var(--accent-secondary), var(--accent-primary))',
            color: 'white', border: 'none', fontWeight: 800, fontSize: '1.2rem',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '1rem', boxShadow: '0 10px 40px rgba(109, 40, 217, 0.3)', transition: 'all 0.3s ease'
          }}
        >
          {isProcessing ? <><span className="loader"></span> INITIATING CAMPAIGN...</> : <><Send size={24} /> LAUNCH ORCHESTRATION MISSION</>}
        </button>
      </div>

      <style>{`
        .portal-panel {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border);
          border-radius: 1.5rem;
          padding: 1.5rem;
          transition: all 0.3s ease;
        }
        .section-title-premium {
          display: flex; alignItems: center; gap: 0.75rem;
          font-size: 1.1rem; fontWeight: 700; margin-bottom: 0.5rem;
          color: white;
        }
        .section-desc {
          font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem;
        }
        .file-drop-area-premium {
          position: relative; height: 120px;
          background: rgba(0,0,0,0.2); border: 2px dashed var(--border);
          border-radius: 1rem; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 0.5rem;
          transition: all 0.3s ease; cursor: pointer;
        }
        .file-drop-area-premium:hover { border-color: var(--accent-secondary); background: rgba(0,0,0,0.4); }
        .hidden-input { position: absolute; inset: 0; opacity: 0; cursor: pointer; z-index: 2; }
        .text-muted-icon { color: var(--text-muted); opacity: 0.3; }
        .file-status { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); }
        .text-success-premium { color: var(--accent-secondary); text-shadow: 0 0 15px rgba(139, 92, 246, 0.4); }
        .label-caps {
          font-size: 0.7rem; font-weight: 800; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; display: block;
        }
        .input-premium {
          width: 100%; background: rgba(0,0,0,0.4); border: 1px solid var(--border);
          border-radius: 0.75rem; padding: 0.875rem 1rem; color: white;
          outline: none; transition: all 0.3s ease;
        }
        .input-premium:focus { border-color: var(--accent-secondary); box-shadow: 0 0 15px rgba(109, 40, 217, 0.1); }
        .placeholder-hint { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem; }
        .btn-launch:hover:not(:disabled) { transform: translateY(-3px); filter: brightness(1.2); }
        .btn-launch:disabled { opacity: 0.5; filter: grayscale(1); cursor: not-allowed; }
        .icon-badge-large {
          background: rgba(139, 92, 246, 0.1); color: var(--accent-secondary);
          width: 56px; height: 56px; display: flex; alignItems: center; justifyContent: center;
          border-radius: 1rem; border: 1px solid rgba(139, 92, 246, 0.2);
        }
        .status-pill {
          background: rgba(139, 92, 246, 0.1); color: var(--accent-secondary);
          padding: 0.4rem 1rem; border-radius: 2rem; font-size: 0.7rem;
          font-weight: 800; display: flex; alignItems: center; gap: 0.5rem;
          border: 1px solid rgba(139, 92, 246, 0.2);
        }
      `}</style>
    </div>
  );
}
