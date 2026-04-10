import { useState, useEffect, useRef } from 'react';
import { UploadCloud, File, Image as ImageIcon, Send, Settings, MousePointer2, FileArchive, Layers, Zap, Target, ShieldCheck, ChevronRight, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Dashboard({ session }) {
  const token = session?.access_token;
  const [csvFile, setCsvFile] = useState(null);
  const [zipFile, setZipFile] = useState(null);
  const [templateFile, setTemplateFile] = useState(null);
  const [templatePreviewUrl, setTemplatePreviewUrl] = useState(null);
  
  const [processingMode, setProcessingMode] = useState('auto'); // 'auto' or 'direct'
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  
  const [smtpAccounts, setSmtpAccounts] = useState([]);
  const [senderMode, setSenderMode] = useState('auto');
  const [selectedSmtp, setSelectedSmtp] = useState('');
  
  const [emailSubject, setEmailSubject] = useState(localStorage.getItem('hcas_email_subject') || 'Congratulations on your Certificate - {course}');
  const [emailBody, setEmailBody] = useState(localStorage.getItem('hcas_email_body') || 'Dear {name},<br><br>Please find attached your certificate for completing {course}.<br><br>Certificate ID: {cert_id}<br><br>Best Regards,<br>HIMTE Team');
  
  useEffect(() => {
    localStorage.setItem('hcas_email_subject', emailSubject);
    localStorage.setItem('hcas_email_body', emailBody);
  }, [emailSubject, emailBody]);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [imageScale, setImageScale] = useState(1);
  const navigate = useNavigate();

  // Template Config State
  const [config, setConfig] = useState({
    name: { x: 50, y: 40, size: 60, color: '#000000', label: "Participant Name" },
    course: { x: 50, y: 50, size: 40, color: '#000000', label: "Event Body/Course" },
    date: { x: 50, y: 60, size: 40, color: '#000000', label: "Date" },
    verify_id: { x: 50, y: 70, size: 30, color: '#000000', label: "Verify ID" },
    qr: { x: 80, y: 80, size: 4, label: "QR Code Box Size" } 
  });
  const [activeField, setActiveField] = useState('name');

  useEffect(() => {
    fetchSmtpAccounts();
    fetchSavedTemplates();
  }, []);

  const handleUnauthorized = (error) => {
    const serverMessage = error?.response?.data?.error;
    const message = serverMessage || 'Unauthorized. Please sign in again.';
    alert(message);
    navigate('/auth');
  };

  const getErrorMessage = (error, fallback) => {
    if (error?.response?.status === 401) {
      return 'Unauthorized. Please sign in again.';
    }
    return error?.response?.data?.error || error?.message || fallback;
  };

  const fetchSavedTemplates = async () => {
    try {
      const { data } = await axios.get('/api/templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedTemplates(data);
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        handleUnauthorized(err);
      }
    }
  };

  const fetchSmtpAccounts = async () => {
    try {
      const { data } = await axios.get('/api/smtp', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSmtpAccounts(data);
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        handleUnauthorized(err);
      }
    }
  };

  const handlePreview = async () => {
    if (!templateFile && !selectedPresetId) {
      alert('Please upload a Template PNG/JPG or select a preset first.');
      return;
    }
    
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('template_config', JSON.stringify(config));
      
      if (templateFile) {
         formData.append('template', templateFile);
      } else if (selectedPresetId) {
         formData.append('preset_id', selectedPresetId);
      }
      
      if (csvFile) {
        formData.append('csv', csvFile);
      }
      
      const res = await axios.post('/api/preview', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      setPreviewImage(res.data.preview_base64);
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        handleUnauthorized(err);
      } else {
        alert(getErrorMessage(err, 'Error fetching preview'));
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTemplateUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedPresetId('');
      setTemplateFile(file);
      setTemplatePreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSelectPreset = (e) => {
    const val = e.target.value;
    setSelectedPresetId(val);
    
    if (!val) {
      setTemplateFile(null);
      setTemplatePreviewUrl(null);
      return;
    }
    
    const preset = savedTemplates.find(x => x.id == val);
    if (preset) {
      setTemplateFile(null); 
      const basename = preset.template_path.split(/[\\/]/).pop();
      setTemplatePreviewUrl(`/api/public/uploads/${basename}`);
      
      if (preset.config && Object.keys(preset.config).length > 0) {
        setConfig(preset.config);
      }
    }
  };

  const handleImageClick = (e) => {
    const rect = e.target.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    
    setConfig(prev => ({
      ...prev,
      [activeField]: { ...prev[activeField], x: xPercent, y: yPercent }
    }));
  };

  const updateConfigValue = (key, val) => {
    setConfig(prev => ({
      ...prev,
      [activeField]: { ...prev[activeField], [key]: val }
    }));
  };

  const handleUploadAndProcess = async () => {
    if (!csvFile) {
      alert("Please select a CSV file.");
      return;
    }
    
    if (processingMode === 'auto' && !templateFile && !selectedPresetId) {
      alert("Please select a template or preset for auto-generation.");
      return;
    }
    
    if (processingMode === 'direct' && !zipFile) {
      alert("Please upload a ZIP file containing the certificates.");
      return;
    }
    
    setIsProcessing(true);
    let taskId = null;
    
    try {
      const formData = new FormData();
      formData.append('csv', csvFile);
      if (processingMode === 'auto') {
        let finalTemplatePath = '';
        if (templateFile) {
          formData.append('template', templateFile);
        } else if (selectedPresetId) {
          const preset = savedTemplates.find(x => x.id == selectedPresetId);
          if (preset) finalTemplatePath = preset.template_path;
          formData.append('template_path', finalTemplatePath);
        }
        formData.append('template_config', JSON.stringify(config));
        formData.append('email_subject', emailSubject);
        formData.append('email_body', emailBody);
        formData.append('sender_mode', senderMode);
        if (senderMode === 'manual') formData.append('selected_smtp', selectedSmtp);
        
        const processRes = await axios.post('/api/process', formData, {
          headers: { 
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        });
        taskId = processRes.data.task_id;
      } else {
        formData.append('csv', csvFile);
        formData.append('zip', zipFile);
        formData.append('email_subject', emailSubject);
        formData.append('email_body', emailBody);
        formData.append('sender_mode', senderMode);
        if (senderMode === 'manual') formData.append('selected_smtp', selectedSmtp);

        const processRes = await axios.post('/api/process_zip', formData, {
          headers: { 
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        });
        taskId = processRes.data.task_id;
      }
      
      navigate(`/status?task_id=${taskId}`);
    } catch (error) {
      console.error("Error during generation", error);
      if (error?.response?.status === 401) {
        handleUnauthorized(error);
      } else {
        alert(getErrorMessage(error, 'Failed to start generation. Check console for details.'));
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSavePreset = async () => {
    const name = prompt("Enter a unique name for this Template Preset:");
    if (!name) return;
    
    if (!templateFile && !selectedPresetId) {
      alert("No active template found to save.");
      return;
    }
    
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('template_config', JSON.stringify(config));
      
      if (templateFile) {
        formData.append('template', templateFile);
      } else {
        const preset = savedTemplates.find(x => x.id == selectedPresetId);
        formData.append('template_path', preset.template_path);
      }
      
      await axios.post('/api/templates', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      alert("Template Preset Saved successfully!");
      fetchSavedTemplates();
    } catch (e) {
      alert(e.response?.data?.error || "Error saving preset.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="dashboard-portal animate-fade-in">
      
      {/* LEFT: ORCHESTRATION SIDEBAR */}
      <div className="orchestration-sidebar">
        
        {/* PHASE 1: INGESTION */}
        <section className="portal-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div className="icon-badge"><File size={18} /></div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>1. Data Ingestion</h3>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Upload CSV Source</p>
            </div>
          </div>

          <div className="file-drop-area-mini">
            <input 
              type="file" 
              accept=".csv" 
              onChange={(e) => setCsvFile(e.target.files[0])}
            />
            {csvFile ? (
              <div style={{ color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.9rem' }}>
                <ShieldCheck size={24} style={{ margin: '0 auto 0.5rem' }} />
                {csvFile.name} Verified
              </div>
            ) : (
              <div style={{ pointerEvents: 'none' }}>
                <UploadCloud size={24} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Drop CSV Source File</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Headers: name, email, course...</div>
              </div>
            )}
          </div>
        </section>

        {/* PHASE 2: MODE & ASSETS */}
        <section className="portal-section">
          <div className="glass-toggle" style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '0.75rem', padding: '0.25rem', marginBottom: '1.25rem' }}>
            <button 
              onClick={() => setProcessingMode('auto')}
              style={{ 
                flex: 1, padding: '0.6rem', border: 'none', borderRadius: '0.5rem', fontSize: '0.8rem', fontWeight: 600,
                background: processingMode === 'auto' ? 'var(--accent-primary)' : 'transparent',
                color: processingMode === 'auto' ? 'white' : 'var(--text-muted)',
                transition: 'all 0.3s ease'
              }}
            >Auto Synthesis</button>
            <button 
              onClick={() => setProcessingMode('direct')}
              style={{ 
                flex: 1, padding: '0.6rem', border: 'none', borderRadius: '0.5rem', fontSize: '0.8rem', fontWeight: 600,
                background: processingMode === 'direct' ? 'var(--accent-primary)' : 'transparent',
                color: processingMode === 'direct' ? 'white' : 'var(--text-muted)',
                transition: 'all 0.3s ease'
              }}
            >Direct Inject</button>
          </div>

          {processingMode === 'auto' ? (
            <div className="form-group">
              <label className="form-label-small">Template Preset</label>
              <select className="form-control-premium" value={selectedPresetId} onChange={handleSelectPreset}>
                <option value="">-- Manual Template Upload --</option>
                {savedTemplates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              
              {!selectedPresetId && (
                <div className="file-drop-area-mini" style={{ marginTop: '0.75rem' }}>
                   <input type="file" accept="image/*" onChange={handleTemplateUpload} />
                   <ImageIcon size={18} style={{ marginBottom: '0.25rem' }} />
                   <span style={{ fontSize: '0.75rem' }}>{templateFile ? templateFile.name : 'Upload Blank Base'}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="file-drop-area-mini">
               <input type="file" accept=".zip" onChange={(e) => setZipFile(e.target.files[0])} />
               <FileArchive size={24} />
               <span style={{ fontSize: '0.75rem' }}>{zipFile ? zipFile.name : 'Drop Asset ZIP'}</span>
            </div>
          )}
        </section>

        {/* PHASE 3: ORCHESTRATION CONFIG */}
        <section className="portal-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div className="icon-badge"><Zap size={18} /></div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>3. Deployment Config</h3>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <label className="form-label-small">Subject Line Template</label>
               <span style={{ fontSize: '0.6rem', color: 'var(--accent-secondary)' }}>Auto-Saved</span>
            </div>
            <input 
              className="form-control-premium" 
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <label className="form-label-small">Email Body (HTML Supported)</label>
               <span style={{ fontSize: '0.6rem', color: 'var(--accent-secondary)' }}>Variables: {"{name}"}, {"{course}"}, {"{cert_id}"}</span>
            </div>
            <textarea 
              className="form-control-premium" 
              style={{ minHeight: '120px', resize: 'vertical', fontFamily: 'monospace', fontSize: '0.8rem' }}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label-small">Delivery Node</label>
            <select className="form-control-premium" value={senderMode} onChange={(e) => setSenderMode(e.target.value)}>
               <option value="auto">Rotational Balancing (Smart)</option>
               <option value="manual">Specific Infrastructure Node</option>
            </select>
            {senderMode === 'manual' && (
              <select className="form-control-premium" style={{ marginTop: '0.5rem' }} value={selectedSmtp} onChange={(e) => setSelectedSmtp(e.target.value)}>
                 <option value="">-- Select Active Node --</option>
                 {smtpAccounts.map(acc => <option key={acc.id} value={acc.id}>{acc.email}</option>)}
              </select>
            )}
          </div>
        </section>

        {/* LAUNCH BUTTON */}
        <button 
          className="btn-launch" 
          onClick={handleUploadAndProcess}
          disabled={isProcessing || !csvFile}
          style={{
            background: 'linear-gradient(135deg, var(--accent-secondary), var(--accent-primary))',
            color: 'white', border: 'none', padding: '1.25rem', borderRadius: '1rem',
            fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: '1rem',
            boxShadow: '0 10px 30px rgba(109, 40, 217, 0.3)',
            marginTop: 'auto'
          }}
        >
          {isProcessing ? <span className="loader"></span> : <><Target size={24} /> INITIATE DEPLOYMENT</>}
        </button>
      </div>

      {/* RIGHT: SYNTHESIS CANVAS */}
      <div className="synthesis-canvas">
        
        {processingMode === 'auto' && templatePreviewUrl ? (
          <>
            <div className="canvas-header" style={{ display: 'flex', justifySelf: 'flex-start', alignItems: 'center', gap: '1rem' }}>
               <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Media Synthesis Canvas</h2>
               <div className="status-badge-premium"><Zap size={14} /> LIVE PREVIEW</div>
               
               <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem' }}>
                 <button className="btn-canvas-action" onClick={handlePreview} disabled={isProcessing}>
                    <Zap size={16} /> REGENERATE PREVIEW
                 </button>
                 <button className="btn-canvas-action" onClick={handleSavePreset} disabled={isProcessing}>
                    <Save size={16} /> SAVE PRESET
                 </button>
               </div>
            </div>

            <div className="canvas-container" style={{ 
              flex: 1, background: 'rgba(0,0,0,0.5)', borderRadius: '1.5rem', 
              border: '1px solid var(--border)', position: 'relative', overflow: 'hidden',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              
              {/* FIELD SELECTOR OVERLAY */}
              <div className="field-selector" style={{ 
                position: 'absolute', top: '1.5rem', left: '1.5rem', zIndex: 10,
                background: 'rgba(15, 15, 20, 0.8)', backdropFilter: 'blur(10px)',
                padding: '0.75rem', borderRadius: '1rem', border: '1px solid var(--border)',
                display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '200px'
              }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '1px', marginBottom: '0.25rem' }}>ACTIVE FIELD</span>
                {Object.keys(config).map(k => (
                  <button 
                    key={k}
                    onClick={() => setActiveField(k)}
                    style={{
                      background: activeField === k ? 'var(--accent-primary)' : 'transparent',
                      color: activeField === k ? 'white' : 'var(--text-muted)',
                      border: 'none', padding: '0.5rem 0.75rem', borderRadius: '0.5rem',
                      fontSize: '0.8rem', textAlign: 'left', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                    }}
                  >
                    {config[k].label}
                    {activeField === k && <ChevronRight size={14} />}
                  </button>
                ))}

                <div className="field-properties" style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>FONT SIZE</label>
                      <input 
                        type="number" className="mini-input" value={config[activeField].size} 
                        onChange={(e) => updateConfigValue('size', parseInt(e.target.value))} 
                      />
                    </div>
                    {activeField !== 'qr' && (
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>COLOR</label>
                        <input 
                          type="color" className="mini-color" value={config[activeField].color} 
                          onChange={(e) => updateConfigValue('color', e.target.value)} 
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* THE IMAGE CANVAS */}
              <div 
                style={{ position: 'relative', cursor: 'crosshair', boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }}
                onClick={handleImageClick}
              >
                <img 
                  src={templatePreviewUrl} 
                  alt="Template Canvas"
                  style={{ display: 'block', maxWidth: '100%', maxHeight: '75vh', borderRadius: '2px' }}
                  onLoad={(e) => {
                    const img = e.target;
                    const rect = img.getBoundingClientRect();
                    setImageScale(rect.width / img.naturalWidth);
                  }}
                />
                
                {/* Visual Field Markers */}
                {Object.keys(config).map(k => {
                  const isQR = k === 'qr';
                  const visualSize = isQR ? (config[k].size * 37 * imageScale) : (config[k].size * imageScale);
                    return (
                      <div 
                        key={k}
                        style={{
                          position: 'absolute', top: `${config[k].y}%`, left: `${config[k].x}%`,
                          transform: 'translate(-50%, -50%)',
                          pointerEvents: 'none',
                          background: activeField === k ? 'var(--accent-primary)' : 'rgba(0,0,0,0.7)',
                          border: activeField === k ? '2px solid white' : '1px solid rgba(255,255,255,0.3)',
                          color: '#fff', padding: '2px 8px', borderRadius: '4px',
                          fontSize: isQR ? '0.6rem' : `${Math.max(visualSize, 8)}px`,
                          fontWeight: 600, 
                          zIndex: activeField === k ? 100 : 50,
                          whiteSpace: 'nowrap', width: isQR ? `${visualSize}px` : 'auto',
                          height: isQR ? `${visualSize}px` : 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}
                      >
                        {isQR ? 'QR' : config[k].label}
                        {/* Center Anchor Point Indicator */}
                        <div style={{ position: 'absolute', width: '4px', height: '4px', background: 'white', borderRadius: '50%', border: '1px solid black' }}></div>
                      </div>
                    );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="empty-canvas" style={{ 
            flex: 1, display: 'flex', flexDirection: 'column', 
            alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.3)', borderRadius: '1.5rem',
            border: '2px dashed var(--border)', color: 'var(--text-muted)'
          }}>
            <Layers size={64} style={{ marginBottom: '1.5rem', opacity: 0.2 }} />
            <h3 style={{ margin: 0 }}>Waiting for Assets</h3>
            <p style={{ fontSize: '0.9rem' }}>Upload a media base or select a preset to begin synthesis.</p>
          </div>
        )}
      </div>

      {/* PREVIEW MODAL */}
      {previewImage && (
        <div 
          onClick={() => setPreviewImage(null)} 
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(8px)' }}
        >
          <div 
            onClick={e => e.stopPropagation()} 
            style={{ background: '#111', padding: '2rem', borderRadius: '1.5rem', maxWidth: '85%', maxHeight: '90vh', overflow: 'auto', border: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
               <ShieldCheck className="text-success" />
               <h3 style={{ margin: 0 }}>Synthesis Validation</h3>
               <button className="btn-close" onClick={() => setPreviewImage(null)} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>×</button>
            </div>
            <img src={previewImage} alt="Validation Preview" style={{ maxWidth: '100%', maxHeight: '65vh', borderRadius: '0.5rem', border: '1px solid #333' }} />
            <button className="btn-launch" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => setPreviewImage(null)}>CONFIRM & CONTINUE</button>
          </div>
        </div>
      )}

      {/* CSS Overrides for Portal UI */}
      <style>{`
        .portal-section {
          background: rgba(255, 255, 255, 0.03);
          padding: 1.5rem;
          border-radius: 1.25rem;
          border: 1px solid var(--border);
        }
        .form-label-small {
          display: block;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          margin-bottom: 0.5rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .form-control-premium {
          width: 100%;
          background: rgba(0,0,0,0.2);
          border: 1px solid var(--border);
          border-radius: 0.75rem;
          padding: 0.75rem;
          color: white;
          font-size: 0.9rem;
          outline: none;
          transition: all 0.3s ease;
        }
        .form-control-premium:focus {
          border-color: var(--accent-secondary);
          background: rgba(0,0,0,0.4);
        }
        .btn-launch:hover:not(:disabled) {
          transform: translateY(-2px);
          filter: brightness(1.1);
        }
        .btn-launch:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          filter: grayscale(1);
        }
        .btn-canvas-action {
          background: rgba(255,255,255,0.05);
          border: 1px solid var(--border);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.75rem;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
        }
        .btn-canvas-action:hover {
          background: rgba(255,255,255,0.1);
          border-color: var(--accent-secondary);
        }
        .status-badge-premium {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
          padding: 0.25rem 0.75rem;
          border-radius: 2rem;
          font-size: 0.7rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          border: 1px solid rgba(16, 185, 129, 0.2);
        }
        .mini-input, .mini-color {
          width: 100%;
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--border);
          border-radius: 4px;
          color: white;
          font-size: 0.75rem;
          padding: 2px 4px;
        }
        .mini-color {
          height: 24px;
          padding: 0;
        }
        .icon-badge {
          background: rgba(139, 92, 246, 0.1);
          color: var(--accent-secondary);
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
}
