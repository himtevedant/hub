import React from 'react';
import { Terminal, Box, Database, Mail, ShieldCheck, Cpu, ExternalLink, Activity, Server, Lock } from 'lucide-react';

const Docs = () => {
  return (
    <div className="docs-layout animate-fade-in">
      {/* SIDEBAR NAVIGATION */}
      <aside className="docs-nav" style={{ position: 'sticky', top: '2rem', height: 'fit-content' }}>
        <h4 className="docs-nav-title" style={{ color: 'var(--text-main)', letterSpacing: '0.05rem', marginBottom: '1.5rem' }}>SYSTEM MANUAL</h4>
        <nav className="nav-menu">
          <a href="#architecture" className="nav-link active"><Server size={18} /> Core Architecture</a>
          <a href="#deployment" className="nav-link"><Terminal size={18} /> Infrastructure</a>
          <a href="#data-spec" className="nav-link"><Database size={18} /> Data Schemas</a>
          <a href="#smtp-engine" className="nav-link"><Mail size={18} /> SMTP Orchestration</a>
          <a href="#security" className="nav-link"><Lock size={18} /> Security Model</a>
          <a href="#verification" className="nav-link"><ShieldCheck size={18} /> Asset Integrity</a>
        </nav>
      </aside>

      {/* MAIN DOCUMENTATION CONTENT */}
      <main className="docs-content" style={{ paddingBottom: '8rem' }}>
        <header style={{ marginBottom: '5rem' }}>
          <div style={{ color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '1rem', letterSpacing: '0.1rem' }}>TECHNICAL DOCUMENTATION</div>
          <h1 className="page-title" style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>Engineering Specification</h1>
          <p className="page-subtitle" style={{ fontSize: '1.125rem' }}>The definitive guide to the architecture, deployment, and operation of the Himte Hub platform.</p>
        </header>

        {/* 1. CORE ARCHITECTURE */}
        <section id="architecture" style={{ marginBottom: '6rem' }}>
          <h2 style={{ fontSize: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
            Core Architecture
          </h2>
          <p style={{ lineHeight: '1.8', color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Himte Hub is built on a **Decoupled Micro-Platform architecture**, ensuring fault tolerance 
            and independent scalability for both the processing engine and the distribution layer.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div className="card" style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>Processing Layer</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Python-based media synth engine utilizing OpenCV and Pillow for high-throughput image manipulation and PDF encoding.</p>
            </div>
            <div className="card" style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>Persistence Layer</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Supabase PostgreSQL with Row Level Security (RLS) ensures absolute multi-tenant data isolation and cryptographic integrity.</p>
            </div>
          </div>
        </section>

        {/* 2. INFRASTRUCTURE & DEPLOYMENT */}
        <section id="deployment" style={{ marginBottom: '6rem' }}>
          <h2 style={{ fontSize: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
            Production Infrastructure
          </h2>
          <p style={{ marginBottom: '2rem' }}>
            Containerization is the standard for Himte Hub deployment. Our production-ready Docker 
            Compose configuration manages cross-container communication and dynamic runtime environment injection.
          </p>
          <div className="code-block" style={{ padding: '2rem', fontSize: '0.9rem' }}>
            <span style={{ color: '#6ee7b7' }}># Clone Infrastructure Repository</span><br />
            git clone [repository_url]<br />
            cd "CERTIFICATION SYSTEM"<br /><br />
            <span style={{ color: '#6ee7b7' }}># Orchestrate Services</span><br />
            docker-compose -f docker-compose.prod.yml up -d --build
          </div>
          <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(14, 165, 233, 0.05)', borderRadius: '1rem', borderLeft: '4px solid var(--accent-secondary)' }}>
            <h5 style={{ marginBottom: '0.5rem' }}>Dynamic Runtime Injection</h5>
            <p style={{ fontSize: '0.875rem', margin: 0 }}>
              The platform utilizes a standalone entrypoint script to inject server-side secrets (VITE_SUPABASE_URL) 
              into static JS assets at runtime, enabling secure, generic images.
            </p>
          </div>
        </section>

        {/* 3. DATA SPECIFICATION */}
        <section id="data-spec" style={{ marginBottom: '6rem' }}>
          <h2 style={{ fontSize: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
            Data Layer Specification
          </h2>
          <p style={{ marginBottom: '2rem' }}>
            The Hub's ingestion engine requires structured CSV input. Precision in header naming 
            is critical for correct data mapping and asset rendering.
          </p>
          <div className="table-container" style={{ border: '1px solid var(--border)', borderRadius: '1rem', overflow: 'hidden' }}>
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: 'rgba(255,255,255,0.03)' }}>
                <tr>
                  <th style={{ padding: '1.25rem', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Primary Entity</th>
                  <th style={{ padding: '1.25rem', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Schema Key</th>
                  <th style={{ padding: '1.25rem', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Type</th>
                </tr>
              </thead>
              <tbody>
                <tr><td style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>Recipient Name</td><td style={{ color: 'var(--accent-secondary)' }}>name</td><td>String</td></tr>
                <tr><td style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>Delivery Endpoint</td><td style={{ color: 'var(--accent-secondary)' }}>email</td><td>String (Email)</td></tr>
                <tr><td style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>Event Identifier</td><td style={{ color: 'var(--accent-secondary)' }}>event</td><td>String</td></tr>
                <tr><td style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>Issuance Date</td><td style={{ color: 'var(--accent-secondary)' }}>issued_on</td><td>Date (ISO)</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. VERIFICATION LOBBY */}
        <section id="verification" style={{ marginBottom: '6rem' }}>
          <h2 style={{ fontSize: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
            Cryptographic Integrity
          </h2>
          <p>
            Every digital asset synthesized by the engine is tethered to a unique **Asset UUID**. 
            This UUID is encoded into a high-density QR code for universal verification.
          </p>
          <div className="card" style={{ marginTop: '2rem', padding: '2rem', border: '1px dashed var(--border)' }}>
            <h5 style={{ marginBottom: '1rem' }}>Verification Endpoint Pattern</h5>
            <code>https://hub.vedanthimte.in/verify/[ASSET_UUID]</code>
          </div>
        </section>

        {/* 5. SMTP ENGINE */}
        <section id="smtp-engine" style={{ marginBottom: '6rem' }}>
          <h2 style={{ fontSize: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
            SMTP Distribution Strategy
          </h2>
          <p>
            Our intelligent distribution engine implements **Temporal Rate Limiting** and 
            **Sender Account Rotation** to maintain optimal domain health and deliverability.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
            <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(34, 197, 94, 0.05)', borderRadius: '1rem' }}>
              <Activity className="text-success" style={{ marginBottom: '1rem' }} />
              <div style={{ fontWeight: 600 }}>Daily Limits</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Automated tracking per sender account</div>
            </div>
            <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '1rem' }}>
              <ShieldCheck className="text-error" style={{ marginBottom: '1rem' }} />
              <div style={{ fontWeight: 600 }}>Spam Mitigation</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Reputation-aware distribution logic</div>
            </div>
          </div>
        </section>

        <footer style={{ marginTop: '10rem', padding: '4rem 0', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            &copy; 2024 HIMTE HUB | ARCHITECTURAL SPECIFICATION & PRODUCT DOCUMENTATION
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Docs;
