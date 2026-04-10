import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { RefreshCw, Download, CheckCircle, AlertCircle, Clock, Zap, Target, Activity, ShieldCheck, Search, ChevronRight } from 'lucide-react';

export default function Status({ session }) {
  const token = session?.access_token;
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [taskId, setTaskId] = useState(searchParams.get('task_id') || '');
  const [task, setTask] = useState(null);
  const [logs, setLogs] = useState([]);
  const [isPolling, setIsPolling] = useState(false);

  useEffect(() => {
    if (taskId) {
      fetchStatus();
      setIsPolling(true);
    }
  }, [taskId]);

  useEffect(() => {
    let interval;
    if (isPolling && taskId) {
      interval = setInterval(() => {
        fetchStatus();
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isPolling, taskId]);

  const fetchStatus = async () => {
    try {
      const { data } = await axios.get(`/api/status/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTask(data.task);
      setLogs(data.logs);
      
      if (data.task.status === 'Completed' || data.task.status.startsWith('Failed')) {
        setIsPolling(false);
      }
    } catch (err) {
      console.error(err);
      setIsPolling(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (taskId.trim()) {
      fetchStatus();
      setIsPolling(true);
    }
  };

  const handleDownloadCSV = async () => {
    if (!taskId) return;
    try {
      const response = await axios.get(`/api/download_csv/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `verified_leads_${taskId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Download failed", err);
      alert("Failed to download CSV");
    }
  };

  const handleDownloadZIP = async () => {
    if (!taskId) return;
    try {
      const response = await axios.get(`/api/download_zip/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `certificates_${taskId}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Download failed", err);
      alert("Failed to download ZIP");
    }
  };

  const completionPercent = task && task.total_records > 0 
    ? Math.min(100, (((task.processed_records || 0) + (task.failed_records || 0)) / task.total_records) * 100) 
    : 0;

  return (
    <div className="animate-fade-in portal-container" style={{ padding: '1rem', maxWidth: '1400px', margin: '0 auto' }}>
      
      <header className="page-header" style={{ marginBottom: '2.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div className="icon-badge-large"><Activity size={28} /></div>
        <div style={{ flex: 1, minWidth: '280px' }}>
          <h1 className="page-title" style={{ margin: 0, fontSize: '2rem', fontWeight: 800 }}>Mission Pulse Monitor</h1>
          <p className="page-subtitle" style={{ margin: 0, color: 'var(--text-muted)' }}>Track deployment, synthesis progress, and infrastructure health in real-time.</p>
        </div>
        
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', position: 'relative', width: '100%', maxWidth: '350px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="input-premium" 
            placeholder="Search Mission ID..." 
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            style={{ paddingLeft: '2.75rem', width: '100%' }}
          />
          <button type="submit" className="btn-launch-mini" style={{ padding: '0.5rem 1.25rem', borderRadius: '0.75rem', fontWeight: 700 }}>VERIFY</button>
        </form>
      </header>

      {task ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          
          {/* ORCHESTRATION OVERVIEW */}
          <div className="portal-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Clock size={20} className="text-accent-secondary" />
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Mission Orchestration Dashboard</h3>
              </div>
              <div className={`status-pill status-${task.status.toLowerCase()}`}>
                 <div className={`dot dot-${task.status.toLowerCase()}`}></div> {task.status.toUpperCase()}
              </div>
            </div>
            
            <div className="metrics-grid">
              <div className="metric-card">
                <span className="metric-label">Identified Targets</span>
                <span className="metric-value">{task.total_records}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Successful synthesis</span>
                <span className="metric-value" style={{ color: '#10b981' }}>{task.processed_records}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Failed ops</span>
                <span className="metric-value" style={{ color: '#ef4444' }}>{task.failed_records}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Completion %</span>
                <span className="metric-value" style={{ color: 'var(--accent-secondary)' }}>{completionPercent.toFixed(1)}%</span>
              </div>
            </div>

            {/* PROGRESS BAR */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                <span>Real-time deployment pulse</span>
                <span>{completionPercent.toFixed(0)}% Synchronized</span>
              </div>
              <div className="progress-track" style={{ width: '100%', height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '2rem', overflow: 'hidden' }}>
                <div 
                  className="progress-fill" 
                  style={{ width: `${completionPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '2rem', transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)' }}
                ></div>
              </div>
            </div>

            {task.status === 'Completed' && (
              <div className="action-row" style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border)', paddingTop: '2rem', marginTop: '2rem' }}>
                <button className="btn-launch-primary" onClick={handleDownloadZIP} style={{ flex: 1.5, gap: '0.75rem' }}>
                  <Download size={22} /> DOWNLOAD GENERATED ASSET ZIP
                </button>
                {task.csv_path && (
                  <button className="btn-launch-secondary" onClick={handleDownloadCSV} style={{ flex: 1, gap: '0.75rem' }}>
                    <ShieldCheck size={20} /> RETRIEVE VERIFIED LEADS
                  </button>
                )}
              </div>
            )}
          </div>

          {/* MISSION LOGS */}
          <div className="portal-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                <RefreshCw size={18} className={isPolling ? "spin-pulse text-accent-secondary" : "text-accent-secondary"} style={{ animation: isPolling ? 'spin 2s linear infinite' : 'none' }} />
                Mission Deployment Logs
              </h3>
              <div className="status-badge-premium" style={{ borderRadius: '0.5rem', fontSize: '0.7rem' }}>
                {logs.length} ENTRIES REGISTERED
              </div>
            </div>
            
            <div className="log-container" style={{ maxHeight: '500px', overflowY: 'auto' }}>
              <table className="portal-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ position: 'sticky', top: 0, background: '#0a0a0c', zIndex: 10 }}>
                  <tr style={{ textAlign: 'left' }}>
                    <th className="th-caps" style={{ padding: '1rem 2rem' }}>Target Email</th>
                    <th className="th-caps">Status</th>
                    <th className="th-caps">Incident Detail</th>
                    <th className="th-caps" style={{ textAlign: 'right', paddingRight: '2rem' }}>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '1rem 2rem', fontWeight: 600 }}>{log.email}</td>
                      <td>
                        <div className={`log-status-pill ${log.status === 'Sent' ? 'pill-success' : 'pill-error'}`}>
                          {log.status === 'Sent' ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                          {log.status.toUpperCase()}
                        </div>
                      </td>
                      <td style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600 }}>{log.error_msg || '-'}</td>
                      <td style={{ textAlign: 'right', paddingRight: '2rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>{new Date().toLocaleTimeString()}</td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
                        <RefreshCw size={48} className={isPolling ? "spin-pulse" : ""} style={{ opacity: 0.1, marginBottom: '1.5rem', animation: isPolling ? 'spin 2s linear infinite' : 'none' }} />
                        <div style={{ fontSize: '1rem', fontWeight: 600 }}>Awaiting Orchestration Nodes...</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="portal-panel" style={{ textAlign: 'center', padding: '8rem 2rem' }}>
          <Target size={64} style={{ margin: '0 auto 1.5rem', opacity: 0.1, color: 'var(--accent-secondary)' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>No Active Mission</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>Enter a valid Mission ID or initiate a new campaign from the orchestration portal to track deployment.</p>
        </div>
      )}

      <style>{`
        .portal-panel { background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border); border-radius: 1.5rem; }
        .metric-card { background: rgba(0,0,0,0.2); border: 1px solid var(--border); padding: 1.5rem; border-radius: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; }
        .metric-label { font-size: 0.7rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; }
        .metric-value { font-size: 2rem; font-weight: 800; letter-spacing: -1px; }
        .th-caps { font-size: 0.7rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; padding: 1rem 0; }
        .log-status-pill { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.25rem 0.6rem; border-radius: 0.5rem; font-size: 0.65rem; font-weight: 800; border: 1px solid transparent; }
        .pill-success { background: rgba(16, 185, 129, 0.1); color: #10b981; border-color: rgba(16, 185, 129, 0.2); }
        .pill-error { background: rgba(239, 68, 68, 0.1); color: #ef4444; border-color: rgba(239, 68, 68, 0.2); }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .status-pill { display: flex; align-items: center; gap: 0.6rem; font-size: 0.75rem; font-weight: 800; padding: 0.5rem 1rem; border-radius: 2rem; border: 1px solid var(--border); background: rgba(0,0,0,0.2); }
        .dot { width: 8px; height: 8px; border-radius: 50%; box-shadow: 0 0 10px currentColor; }
        .dot-completed { background: #10b981; color: #10b981; }
        .dot-processing { background: var(--accent-secondary); color: var(--accent-secondary); animation: pulse 2s infinite; }
        .status-badge-premium { background: rgba(255,255,255,0.05); color: var(--text-muted); padding: 0.25rem 0.75rem; font-weight: 700; letter-spacing: 0.5px; border: 1px solid var(--border); }
        .btn-launch-primary { background: linear-gradient(135deg, var(--accent-secondary), var(--accent-primary)); color: white; border: none; padding: 1rem; border-radius: 0.75rem; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; }
        .btn-launch-secondary { background: rgba(255,255,255,0.05); color: white; border: 1px solid var(--border); padding: 1rem; border-radius: 0.75rem; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; }
        .btn-launch-primary:hover { transform: translateY(-2px); filter: brightness(1.1); }
        .btn-launch-secondary:hover { background: rgba(255,255,255,0.1); border-color: var(--accent-secondary); }
        .btn-launch-mini { background: var(--accent-secondary); color: white; border: none; cursor: pointer; transition: all 0.2s ease; }
        .btn-launch-mini:hover { filter: brightness(1.1); }
        .icon-badge-large { background: rgba(139, 92, 246, 0.1); color: var(--accent-secondary); width: 56px; height: 56px; display: flex; alignItems: center; justifyContent: center; border-radius: 1rem; border: 1px solid rgba(139, 92, 246, 0.2); }
        @keyframes pulse { 0% { transform: scale(0.95); opacity: 0.8; } 70% { transform: scale(1.1); opacity: 1; } 100% { transform: scale(0.95); opacity: 0.8; } }
      `}</style>
    </div>
  );
}
