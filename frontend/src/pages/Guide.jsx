import React from 'react';
import { Layers, Mail, Upload, Star, CheckCircle, Smartphone, Layout, Shield, Target, Zap } from 'lucide-react';

const Guide = () => {
  return (
    <div className="guide-container animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', padding: '4rem 2rem' }}>
      <header className="page-header" style={{ textAlign: 'center', marginBottom: '6rem' }}>
        <div style={{ color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '1.5rem', letterSpacing: '0.2rem' }}>GETTING STARTED</div>
        <h1 className="page-title" style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>Implementation Lifecycle</h1>
        <p className="page-subtitle" style={{ fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto' }}>A comprehensive path to mastering high-throughput asset distribution on the Himte Hub platform.</p>
      </header>

      <section className="guide-steps" style={{ display: 'grid', gap: '6rem' }}>
        
        {/* PHASE 1: PREPARATION */}
        <div className="guide-step" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '3rem' }}>
          <div className="step-number" style={{ height: '100px', width: '100px', background: 'rgba(255,255,255,0.03)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, color: 'var(--accent-secondary)', border: '1px solid var(--border)' }}>01</div>
          <div>
            <h3 style={{ fontSize: '1.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Layout size={28} className="text-accent-secondary" /> Asset Design & Prep
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', fontSize: '1.1rem' }}>
              Successful orchestration begins with high-fidelity design. Ensure your certificate or 
              ticket templates are exported in **high-resolution PNG/JPG** (1920x1080px recommended).
            </p>
            <div className="card" style={{ marginTop: '2rem', padding: '2rem', background: 'rgba(14, 165, 233, 0.05)', borderLeft: '4px solid var(--accent-secondary)' }}>
              <h5 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Design Constraint Checklist:</h5>
              <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                <li style={{ marginBottom: '0.5rem' }}>✅ Logical whitespace for dynamic text injection</li>
                <li style={{ marginBottom: '0.5rem' }}>✅ High contrast for automated QR readability</li>
                <li style={{ marginBottom: '0.5rem' }}>✅ Standardized 16:9 aspect ratio</li>
              </ul>
            </div>
          </div>
        </div>

        {/* PHASE 2: SMTP CONFIGURATION */}
        <div className="guide-step" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '3rem' }}>
          <div className="step-number" style={{ height: '100px', width: '100px', background: 'rgba(255,255,255,0.03)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, color: 'var(--accent-secondary)', border: '1px solid var(--border)' }}>02</div>
          <div>
            <h3 style={{ fontSize: '1.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Mail size={28} className="text-secondary" /> SMTP Orchestration
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', fontSize: '1.1rem' }}>
              Navigate to the **Mailing Hub** to configure your distribution nodes. To maintain 
              absolute security, always use **App-Specific Passwords** rather than primary credentials.
            </p>
            <div className="card" style={{ marginTop: '2rem', padding: '2rem', background: 'rgba(239, 68, 68, 0.05)', borderLeft: '4px solid #ef4444' }}>
              <h5 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Reputation Guardrail:</h5>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                Set a strict **Daily Limit of 100** per sender node. This prevents algorithmic 
                flagging by major providers (Gmail/Outlook) and safeguards your domain reputation.
              </p>
            </div>
          </div>
        </div>

        {/* PHASE 3: DATA MAPPING */}
        <div className="guide-step" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '3rem' }}>
          <div className="step-number" style={{ height: '100px', width: '100px', background: 'rgba(255,255,255,0.03)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, color: 'var(--accent-secondary)', border: '1px solid var(--border)' }}>03</div>
          <div>
            <h3 style={{ fontSize: '1.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Layers size={28} className="text-secondary" /> Data Layer Configuration
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', fontSize: '1.1rem' }}>
              Upload your distribution CSV to the **Assets Hub**. Use the interactive coordinate 
              picker to map dynamic data (Name, ID, Event) onto your visual template.
            </p>
            <div className="card" style={{ marginTop: '2rem', padding: '2rem', border: '1px dashed var(--border)' }}>
              <h5 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>Verification Pre-Flight:</h5>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                Always utilize the **Simulated Preview** engine to verify text alignment and font 
                scaling across multiple test cases before committing to a production batch.
              </p>
            </div>
          </div>
        </div>

        {/* PHASE 4: EXECUTION */}
        <div className="guide-step" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '3rem' }}>
          <div className="step-number" style={{ height: '100px', width: '100px', background: 'rgba(255,255,255,0.03)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, color: 'var(--accent-secondary)', border: '1px solid var(--border)' }}>04</div>
          <div>
            <h3 style={{ fontSize: '1.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Zap size={28} className="text-success" /> Batch Launch & Monitoring
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', fontSize: '1.1rem' }}>
              Execute the synthesis. Monitor the real-time **Progress Hub** for delivery status 
              and cryptographic QR verification links.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CHECKLIST */}
      <section style={{ marginTop: '10rem', padding: '5rem', background: 'rgba(255,255,255,0.01)', borderRadius: '2rem', border: '1px solid var(--border)', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '4rem' }}>Production Readiness Checklist</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem' }}>
          <div>
            <CheckCircle className="text-success" style={{ margin: '0 auto 1.5rem' }} size={32} />
            <h5 style={{ marginBottom: '0.5rem' }}>Visual Consistency</h5>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Verified template DPI and text coordinate mapping.</p>
          </div>
          <div>
            <Target className="text-accent-secondary" style={{ margin: '0 auto 1.5rem' }} size={32} />
            <h5 style={{ marginBottom: '0.5rem' }}>Data Integrity</h5>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Confirmed CSV header alignment with synthesis engine.</p>
          </div>
          <div>
            <Shield className="text-secondary" style={{ margin: '0 auto 1.5rem' }} size={32} />
            <h5 style={{ marginBottom: '0.5rem' }}>Security Protocol</h5>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Implemented SMTP App Passwords and Rate Limits.</p>
          </div>
        </div>
      </section>

      <footer style={{ marginTop: '10rem', textAlign: 'center', paddingBottom: '4rem' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Documented for Organizational Success by **Vedant Himte**. 🛡️
        </p>
      </footer>
    </div>
  );
};

export default Guide;
