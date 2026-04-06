import { useState, useEffect, useRef } from 'react';
import { UploadCloud, File, Image as ImageIcon, Send, Settings, MousePointer2, FileArchive } from 'lucide-react';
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
  
  const [emailSubject, setEmailSubject] = useState('Congratulations on your Certificate - {course}');
  const [emailBody, setEmailBody] = useState('Dear {name},<br><br>Please find attached your certificate for completing {course}.<br><br>Certificate ID: {cert_id}<br><br>Best Regards,<br>HIMTE Team');
  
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
    qr: { x: 80, y: 80, size: 4, label: "QR Code Box Size" } // Box size roughly translates to multiplier in qrcode lib
  });
  const [activeField, setActiveField] = useState('name');

  useEffect(() => {
    fetchSmtpAccounts();
    fetchSavedTemplates();
  }, []);

  const fetchSavedTemplates = async () => {
    try {
      const { data } = await axios.get('/api/templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedTemplates(data);
    } catch (err) {
      console.error(err);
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
      alert('Error fetching preview');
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
      setTemplateFile(null); // Clear manual file flag
      // Extract basename from path safely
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
    
    try {
      // 1. Upload files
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
        
        const processRes = await axios.post('/api/process', formData, {
          headers: { 
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        });
        taskId = processRes.data.task_id;
      } else {
        formData.append('zip', zipFile);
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
      alert("Failed to start generation. Check console for details.");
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
    <div className="animate-fade-in">
      <header className="page-header">
        <h1 className="page-title">Generator Hub</h1>
        <p className="page-subtitle">Personalize and distribute mass media assets with Ease.</p>
      </header>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <File size={20} className="text-accent-secondary" />
            1. Data Source (CSV)
          </h3>
          <div className="file-drop-area" style={{ padding: '2rem 1rem' }}>
            <input 
              type="file" 
              accept=".csv" 
              className="file-input" 
              onChange={(e) => setCsvFile(e.target.files[0])}
            />
            <UploadCloud size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
            {csvFile ? (
              <div style={{ color: 'var(--success)', fontWeight: '500' }}>{csvFile.name} Selected</div>
            ) : (
              <div>
                <div style={{ fontWeight: '500', marginBottom: '0.5rem' }}>Upload CSV</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Req Headers: Name, Email, Course, Date</div>
              </div>
            )}
          </div>
        </div>

        {processingMode === 'auto' ? (
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ImageIcon size={20} className="text-accent-secondary" />
              2. Multi-Asset Generation
            </h3>
            
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ fontWeight: '500' }}>Use a Saved Preset:</label>
              <select 
                className="form-control" 
                value={selectedPresetId} 
                onChange={handleSelectPreset}
                style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
              >
                <option value="">-- Upload a New Blank Template --</option>
                {savedTemplates.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            
            {!selectedPresetId && (
              <div className="file-drop-area" style={{ padding: '2rem 1rem' }}>
                <input 
                  type="file" 
                  accept="image/png, image/jpeg" 
                  className="file-input" 
                  onChange={handleTemplateUpload}
                />
                <UploadCloud size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                {templateFile ? (
                  <p style={{ color: templateFile ? 'var(--success)' : 'var(--text-muted)', fontWeight: 500 }}>
                  {templateFile ? templateFile.name : 'Select Media Template (PNG/JPG)'}
                </p>) : (
                  <div>
                    <div style={{ fontWeight: '500', marginBottom: '0.5rem' }}>Upload Blank PNG/JPG</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>From Canva</div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileArchive size={20} className="text-accent-secondary" />
              2. Certificates ZIP
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Upload a ZIP containing PDFs named exactly like the <b>verify_id</b> in your CSV (e.g., 2024AX1.pdf).
            </p>
            <div className="file-drop-area" style={{ padding: '2rem 1rem' }}>
              <input 
                type="file" 
                accept=".zip" 
                className="file-input" 
                onChange={(e) => setZipFile(e.target.files[0])}
              />
              <UploadCloud size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
              {zipFile ? (
                <div style={{ color: 'var(--success)', fontWeight: '500' }}>{zipFile.name} Selected</div>
              ) : (
                <div style={{ fontWeight: '500' }}>Upload ZIP file</div>
              )}
            </div>
          </div>
        )}
      </div>

      {processingMode === 'auto' && templatePreviewUrl && (
        <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MousePointer2 size={20} className="text-accent-secondary" />
            <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>3. Personalized Preview</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              Upload your design (e.g. Certificate, Invite, Badge) as a PNG/JPG.
            </p>
          </h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Select a field on the left, then click anywhere on your certificate to position it. You can adjust the font size and color below. Note: Text is left-aligned starting precisely from the point you click.
          </p>

          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            {/* Controls */}
            <div style={{ flex: '1', minWidth: '250px' }}>
              <div className="form-group">
                <label className="form-label">Active Field to Place</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {Object.keys(config).map(k => (
                    <button 
                      key={k}
                      className="btn" 
                      onClick={() => setActiveField(k)}
                      style={{ 
                        justifyContent: 'flex-start',
                        background: activeField === k ? 'rgba(139, 92, 246, 0.2)' : 'var(--bg-tertiary)',
                        border: `1px solid ${activeField === k ? 'var(--accent-secondary)' : 'var(--border)'}`,
                        color: activeField === k ? 'white' : 'var(--text-muted)'
                      }}
                    >
                      {config[k].label} 
                      <span style={{ marginLeft: 'auto', fontSize: '0.8rem', opacity: 0.7 }}>
                        {config[k].x.toFixed(1)}%, {config[k].y.toFixed(1)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group animate-fade-in">
                <label className="form-label">{config[activeField].label} Settings</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Size</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={config[activeField].size}
                      onChange={(e) => updateConfigValue('size', parseInt(e.target.value))}
                    />
                  </div>
                  {activeField !== 'qr' && (
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Color</label>
                      <input 
                        type="color" 
                        className="form-control" 
                        value={config[activeField].color}
                        onChange={(e) => updateConfigValue('color', e.target.value)}
                        style={{ padding: '0.2rem', height: '44px' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Preview Image */}
            <div 
              style={{ 
                flex: '2', 
                minWidth: '400px', 
                position: 'relative', 
                border: '1px solid var(--border)', 
                borderRadius: '0.5rem', 
                overflow: 'hidden', 
                cursor: 'crosshair', 
                background: '#fff' 
              }} 
              onClick={handleImageClick}
            >
              <img 
                src={templatePreviewUrl} 
                alt="Template" 
                style={{ display: 'block', width: '100%', height: 'auto' }} 
                draggable={false} 
                onLoad={(e) => {
                  const img = e.target;
                  const rect = img.getBoundingClientRect();
                  setImageScale(rect.width / img.naturalWidth);
                }}
              />
              
              {/* Overlays */}
              {Object.keys(config).map(k => {
                const isQR = k === 'qr';
                // Calculate visual size based on actual image scale
                // QR size: (approx 33 modules + 4 border modules) * box_size * scale
                const visualSize = isQR ? (config[k].size * 37 * imageScale) : (config[k].size * imageScale);

                return (
                  <div 
                    key={k}
                    style={{
                      position: 'absolute',
                      top: `${config[k].y}%`,
                      left: `${config[k].x}%`,
                      transform: isQR ? 'translate(-50%, -50%)' : 'translate(0, 0)',
                      pointerEvents: 'none',
                      background: activeField === k ? 'var(--accent-primary)' : 'rgba(0,0,0,0.5)',
                      color: '#fff',
                      padding: '0.1rem 0.3rem',
                      borderRadius: '4px',
                      fontSize: isQR ? '0.7rem' : `${Math.max(visualSize, 10)}px`,
                      fontWeight: 'bold',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
                      border: activeField === k ? '1px solid white' : 'none',
                      zIndex: activeField === k ? 10 : 1,
                      whiteSpace: 'nowrap',
                      width: isQR ? `${visualSize}px` : 'auto',
                      height: isQR ? `${visualSize}px` : 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      lineHeight: 1
                    }}
                  >
                    {isQR ? 'QR' : config[k].label}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* EMAIL TEMPLATE CONFIGURATION */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={20} className="text-accent-secondary" />
          4. Email Content (HTML Supported)
        </h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Customize the email sent to recipients. You can use the following placeholders: <code>{'{name}'}</code>, <code>{'{course}'}</code>, <code>{'{date}'}</code>, <code>{'{cert_id}'}</code>. Standard HTML tags like <code>&lt;b&gt;</code>, <code>&lt;br&gt;</code>, and <code>&lt;a&gt;</code> are fully supported!
        </p>
        
        <div className="form-group">
          <label className="form-label">Email Subject</label>
          <input 
            type="text" 
            className="form-control" 
            value={emailSubject}
            onChange={(e) => setEmailSubject(e.target.value)}
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Email Body (HTML)</label>
          <textarea 
            className="form-control" 
            rows="6"
            value={emailBody}
            onChange={(e) => setEmailBody(e.target.value)}
            style={{ fontFamily: 'monospace' }}
          ></textarea>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={20} className="text-accent-secondary" />
          5. Delivery Settings
        </h3>
        
        <div className="card" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.02)' }}>
        <button 
          className={`btn ${processingMode === 'auto' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setProcessingMode('auto')}
          style={{ flex: 1 }}
        >
          Auto Generation Mode
        </button>
        <button 
          className={`btn ${processingMode === 'direct' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setProcessingMode('direct')}
          style={{ flex: 1 }}
        >
          Direct Zip Sender Mode
        </button>
      </div>

      <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Sender Mode</label>
            <select 
              className="form-control" 
              value={senderMode}
              onChange={(e) => setSenderMode(e.target.value)}
            >
              <option value="auto">Auto-Rotate (Smart Load Balancing)</option>
              <option value="manual">Manual Selection</option>
            </select>
          </div>

          {senderMode === 'manual' && (
            <div className="form-group animate-fade-in">
              <label className="form-label">Select SMTP Account</label>
              <select 
                className="form-control"
                value={selectedSmtp}
                onChange={(e) => setSelectedSmtp(e.target.value)}
              >
                <option value="">-- Choose Account --</option>
                {smtpAccounts.map(acc => (
                  <option key={acc.id} value={acc.id} disabled={acc.sent_today >= acc.daily_limit}>
                    {acc.email} ({acc.sent_today}/{acc.daily_limit} used)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button 
            className="btn btn-primary" 
            onClick={handleUploadAndProcess}
            disabled={isProcessing || !csvFile || (processingMode === 'auto' && !templateFile && !selectedPresetId) || (processingMode === 'direct' && !zipFile) || (senderMode === 'manual' && !selectedSmtp)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1.5 }}
          >
            {isProcessing ? (
              <><span className="loader"></span> Process Data & Notify</>
            ) : (
              <><Send size={20} /> Process Data</>
            )}
          </button>
          
          {processingMode === 'auto' && (
            <>
              <button 
                className="btn btn-secondary" 
                onClick={handlePreview}
                disabled={isProcessing || (!templateFile && !selectedPresetId)}
                style={{ flex: 1 }}
              >
                Preview Config
              </button>
              
              <button 
                className="btn btn-secondary" 
                onClick={handleSavePreset}
                disabled={isProcessing || (!templateFile && !selectedPresetId)}
                style={{ flex: 1, backgroundColor: 'rgba(139, 92, 246, 0.1)', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}
              >
                Save as Preset
              </button>
            </>
          )}
        </div>
      </div>
      
      {previewImage && (
        <div 
          onClick={() => setPreviewImage(null)} 
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(4px)' }}
        >
          <div 
            onClick={e => e.stopPropagation()} 
            style={{ background: 'var(--bg-secondary)', padding: '2rem', borderRadius: '1rem', maxWidth: '90%', maxHeight: '90vh', overflow: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <h3 style={{ marginBottom: '1rem', width: '100%', textAlign: 'left' }}>Certificate Preview</h3>
            <img src={previewImage} alt="Certificate Preview" style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }} />
            <button className="btn btn-primary" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => setPreviewImage(null)}>Accept & Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
