import { useState, useEffect } from 'react';
import { UploadCloud, File, Send, Mail, Image as ImageIcon, FileText } from 'lucide-react';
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
      alert("Please upload a CSV file with lead data.");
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
      alert("Failed to start promotion: " + (err.response?.data?.error || err.message));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="page-header">
        <h1 className="page-title">HIMTE JI CERTIFICATION - Promotions</h1>
        <p className="page-subtitle">Send beautifully crafted workshop invitations and promotional event posters.</p>
      </header>

      <div className="grid-2">
        {/* STEP 1 & 2 */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <File size={20} className="text-accent-secondary" />
            1. Target Leads (CSV)
          </h3>
          <div className="file-drop-area" style={{ marginBottom: '2rem' }}>
            <input type="file" accept=".csv" className="file-input" onChange={(e) => setCsvFile(e.target.files[0])} />
            <UploadCloud size={30} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
            {csvFile ? <div className="text-success">{csvFile.name}</div> : <div style={{ fontSize: '0.875rem' }}>Upload Leads CSV (Email, Name)</div>}
          </div>

          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ImageIcon size={20} className="text-accent-secondary" />
            2. Event Poster (Optional)
          </h3>
          <div className="file-drop-area">
            <input type="file" accept="image/*" className="file-input" onChange={(e) => setPosterFile(e.target.files[0])} />
            <ImageIcon size={30} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
            {posterFile ? <div className="text-success">{posterFile.name}</div> : <div style={{ fontSize: '0.875rem' }}>Upload JPG/PNG Poster</div>}
          </div>
        </div>

        {/* STEP 3 */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={20} className="text-accent-secondary" />
            3. Email Content (HTML Supported)
          </h3>
          
          <div className="form-group">
            <label className="form-label">Email Subject</label>
            <input 
              className="form-control" 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. You are invited to {course}"
            />
            <small style={{ color: 'var(--text-muted)' }}>Placeholders: {'{name}, {email}'}</small>
          </div>

          <div className="form-group">
            <label className="form-label">Email Body (HTML)</label>
            <textarea 
              className="form-control" 
              rows="8"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
            />
            <small style={{ color: 'var(--text-muted)' }}>Feel free to use &lt;p&gt;, &lt;b&gt;, &lt;br&gt; tags.</small>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Mail size={20} className="text-accent-secondary" />
          4. SMTP Delivery Settings
        </h3>
        
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Sender Mode</label>
            <select className="form-control" value={senderMode} onChange={(e) => setSenderMode(e.target.value)}>
              <option value="auto">Auto-Rotate All Accounts (Recommended)</option>
              <option value="manual">Use Specific Account</option>
            </select>
          </div>

          {senderMode === 'manual' && (
            <div className="form-group">
              <label className="form-label">Select Sender</label>
              <select className="form-control" value={selectedSmtp} onChange={(e) => setSelectedSmtp(e.target.value)}>
                <option value="">-- Choose Account --</option>
                {smtpAccounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.email} (Sent: {acc.sent_today}/{acc.daily_limit})</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <button 
          className="btn btn-primary" 
          onClick={handleSend}
          disabled={isProcessing}
          style={{ width: '100%', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          {isProcessing ? <><span className="loader"></span> Sending...</> : <><Send size={20} /> Launch Promotional Campaign</>}
        </button>
      </div>
    </div>
  );
}
