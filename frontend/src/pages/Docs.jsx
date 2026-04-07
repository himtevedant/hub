import React from 'react';
import { Terminal, Box, Database, Mail, ShieldCheck, Cpu, ExternalLink } from 'lucide-react';

const Docs = () => {
  return (
    <div className="docs-layout animate-fade-in">
      <aside className="docs-nav" style={{ top: '2rem' }}>
        <h4 className="docs-nav-title">Manual</h4>
        <nav className="nav-menu">
          <a href="#overview" className="nav-link active"><Box size={18} /> Overview</a>
          <a href="#docker" className="nav-link"><Terminal size={18} /> Docker Setup</a>
          <a href="#env" className="nav-link"><ShieldCheck size={18} /> Environment</a>
          <a href="#csv" className="nav-link"><Database size={18} /> Data Layer</a>
          <a href="#smtp" className="nav-link"><Mail size={18} /> SMTP Engine</a>
          <a href="#verification" className="nav-link"><ExternalLink size={18} /> Verification</a>
        </nav>
      </aside>

      <main className="docs-content">
        <header style={{ marginBottom: '4rem' }}>
          <h1 className="page-title">Technical Manual</h1>
          <p className="page-subtitle">The definitive guide to deploying and mastering Himte Hub.</p>
        </header>

        <section id="overview" style={{ marginBottom: '5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Cpu className="text-accent-secondary" /> System Architecture
          </h2>
          <p>
            Himte Hub is a distributed SaaS designed for extreme scalability. 
            It leverages **React (Vite)** for the frontend, **Flask (Waitress)** for the processing engine, 
            and **Supabase (PostgreSQL)** for multi-tenant data isolation.
          </p>
          <div className="card" style={{ background: 'rgba(255,255,255,0.02)', marginTop: '1.5rem' }}>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ marginBottom: '0.75rem' }}>🔹 <strong>Frontend:</strong> React 18 + Tailwind + Lucide Icons</li>
              <li style={{ marginBottom: '0.75rem' }}>🔹 <strong>Backend:</strong> Python 3.9 + OpenCV (Media Processing)</li>
              <li style={{ marginBottom: '0.75rem' }}>🔹 <strong>Auth:</strong> Supabase JWT-based Row Level Security</li>
            </ul>
          </div>
        </section>

        <section id="docker" style={{ marginBottom: '5rem' }}>
          <h2>🚀 Docker Deployment (Recommended)</h2>
          <p>
            The easiest way to run Himte Hub in production is using Docker Compose. 
            Our pre-configured containers handle networking and environment injection automatically.
          </p>
          <div className="code-block">
            git clone [repository_url]<br />
            cd "CERTIFICATION SYSTEM"<br />
            # Create your .env file in the root<br />
            docker-compose -f docker-compose.prod.yml up -d --build
          </div>
          <p style={{ marginTop: '1.5rem' }}>
            <strong>Ports:</strong><br />
            • Frontend: <code>http://localhost:8080</code> (Production Port)<br />
            • API Target: <code>http://localhost:5000</code> (Internal)
          </p>
        </section>

        <section id="env" style={{ marginBottom: '5rem' }}>
          <h2>🔑 Environment Configuration</h2>
          <p>
            Himte Hub uses a <strong>Dynamic Runtime Injector</strong>. This allows the same Docker image 
            to be reused with different keys without rebuilding. Create a <code>.env</code> file in the 
            project root:
          </p>
          <div className="code-block">
            VITE_SUPABASE_URL=https://[id].supabase.co<br />
            VITE_SUPABASE_ANON_KEY=[your_anon_key]
          </div>
          <div className="card" style={{ background: 'rgba(239, 68, 68, 0.05)', borderLeft: '4px solid #ef4444', marginTop: '1.5rem' }}>
            <p style={{ fontSize: '0.875rem', margin: 0 }}>
              <strong>⚠️ CRITICAL:</strong> Frontend keys MUST be prefixed with <code>VITE_</code>. 
              If the app shows a blank screen, ensure your <code>.env</code> names match the template above 
              and restart the container.
            </p>
          </div>
        </section>

        <section id="csv" style={{ marginBottom: '5rem' }}>
          <h2>📊 Data Specification (CSV)</h2>
          <p>
            The generation engine is strictly mapped to CSV headers. Below are 
            the required and optional fields for various use cases:
          </p>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Required?</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Name</strong></td><td>✅ Yes</td><td>Rendered as the primary recipient.</td></tr>
                <tr><td><strong>Email</strong></td><td>✅ Yes</td><td>Target for delivery.</td></tr>
                <tr><td><strong>Event</strong></td><td>✅ Yes</td><td>Rendered as the sub-title (e.g. Workshop Name).</td></tr>
                <tr><td><strong>CustomId</strong></td><td>Optional</td><td>Encoded into the QR code for verification.</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="verification" style={{ marginBottom: '5rem' }}>
          <h2>🔍 Universal Verification</h2>
          <p>
            Every asset generated on Himte Hub includes a unique QR code. 
            When scanned, it redirects to your verification endpoint:
          </p>
          <div className="code-block" style={{ color: 'var(--accent-secondary)' }}>
            https://hub.vedanthimte.in/verify/[ASSET_UUID]
          </div>
          <p style={{ marginTop: '1rem' }}>
            This is perfect for Certificates (authenticity) or Event Tickets 
            (entry check-ins).
          </p>
        </section>

        <section id="smtp" style={{ marginBottom: '5rem' }}>
          <h2>🛡️ SMTP Rotator Ethics</h2>
          <p>
            To prevent your emails from landing in spam, Himte Hub uses an 
            <strong>Intelligent SMTP Rotator</strong>. 
          </p>
          <div className="card" style={{ borderLeft: '4px solid var(--accent-secondary)' }}>
            <p style={{ fontSize: '0.9rem' }}>
              <strong>Optimization Tips:</strong><br />
              1. <strong>App Passwords:</strong> Never use your real password. Generate an 
              App Password in Zoho/Gmail settings.<br />
              2. <strong>Rate Limiting:</strong> We recommend 50-100 emails per sender per day 
              to maintain domain reputation.
            </p>
          </div>
        </section>

        <footer style={{ marginTop: '4rem', padding: '2rem 0', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>&copy; 2024 Himte Hub | Built with Engineering Excellence by Vedant Himte</p>
        </footer>
      </main>
    </div>
  );
};

export default Docs;
