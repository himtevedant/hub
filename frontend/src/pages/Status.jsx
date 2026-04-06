import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { RefreshCw, Download, CheckCircle, AlertCircle, Clock } from 'lucide-react';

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

  return (
    <div className="animate-fade-in">
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">HIMTE JI CERTIFICATION</h1>
          <p className="page-subtitle">Track the generation and dispatch of your certificates.</p>
        </div>
        
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Enter Task ID" 
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            style={{ width: '250px' }}
          />
          <button type="submit" className="btn btn-secondary">Search</button>
        </form>
      </header>

      {task ? (
        <div className="grid-2">
          {/* TASK OVERVIEW */}
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={20} className="text-accent-secondary" />
                Task Overview
              </h3>
              <span className={`status-badge status-${task.status}`}>
                {task.status}
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Records</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>{task.total_records}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Processed successfully</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--success)' }}>{task.processed_records}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Failed</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--error)' }}>{task.failed_records}</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ width: '100%', height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden', marginBottom: '1.5rem' }}>
              <div style={{ 
                height: '100%', 
                background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                width: `${Math.min(100, ((task.processed_records + task.failed_records) / task.total_records) * 100)}%`,
                transition: 'width 0.5s ease'
              }}></div>
            </div>

            {task.status === 'Completed' && (
              <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={handleDownloadZIP} style={{ background: 'var(--accent-secondary)' }}>
                  <Download size={18} />
                  Download All Certificates (ZIP)
                </button>
                {task.csv_path && (
                  <button className="btn btn-secondary" onClick={handleDownloadCSV}>
                    <Download size={18} />
                    Download Supabase Import CSV
                  </button>
                )}
              </div>
            )}
          </div>

          {/* LOGS */}
          <div className="card" style={{ gridColumn: 'span 2', padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RefreshCw size={20} className={isPolling ? "text-accent-secondary animate-pulse" : "text-accent-secondary"} style={{ animation: isPolling ? 'spin 2s linear infinite' : 'none' }} />
                Email Logs
              </h3>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {logs.length} entries
              </div>
            </div>
            
            <div className="table-container" style={{ border: 'none', borderRadius: 0, maxHeight: '400px' }}>
              <table className="table">
                <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                  <tr>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Error Message</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id}>
                      <td>{log.email}</td>
                      <td>
                        <span className={`status-badge status-${log.status}`}>
                          {log.status === 'Sent' ? <CheckCircle size={12} style={{ marginRight: '4px' }} /> : <AlertCircle size={12} style={{ marginRight: '4px' }} />}
                          {log.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--error)', fontSize: '0.875rem' }}>{log.error_msg || '-'}</td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No logs available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
          <CheckCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
          <h3>No Active Task</h3>
          <p>Please enter a Task ID above or start a new generation from the dashboard.</p>
        </div>
      )}
    </div>
  );
}
