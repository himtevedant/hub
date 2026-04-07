import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Zap, Shield, Globe, ArrowRight, Github, Cpu, Mail, Layers, Database } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container animate-fade-in">
      {/* HERO SECTION: High-Impact Authority */}
      <section className="hero-section" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
        <div className="badge animate-bounce-subtle" style={{ margin: '0 auto 2rem', background: 'rgba(14, 165, 233, 0.1)', color: 'var(--accent-secondary)', padding: '0.5rem 1.25rem', borderRadius: '2rem', fontSize: '0.875rem', fontWeight: 600, border: '1px solid rgba(14, 165, 233, 0.2)', width: 'fit-content' }}>
          PRODUCTION READY | V2.1.0
        </div>
        <h1 className="hero-title" style={{ fontSize: '4.5rem', lineHeight: '1.1', marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
          Enterprise-Grade <br />
          <span style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            Asset Orchestration
          </span>
        </h1>
        <p className="hero-subtitle" style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto 3rem', lineHeight: '1.6' }}>
          Himte Hub is the definitive high-throughput engine for generating and distributing verifiable 
          digital assets. Engineered by **Vedant Himte** for organizations that demand precision, 
          security, and absolute scale.
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', alignItems: 'center' }}>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ padding: '1rem 2rem', fontSize: '1rem' }}>
            Enter Orchestrator <ArrowRight size={20} />
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/docs')} style={{ padding: '1rem 2rem', fontSize: '1rem' }}>
            Read Technical Manual
          </button>
        </div>
      </section>

      {/* CORE CAPABILITIES: Technical Focus */}
      <div className="feature-grid" style={{ padding: '4rem 2rem', gap: '2.5rem' }}>
        <div className="feature-card" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', padding: '3rem' }}>
          <div className="feature-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', marginBottom: '2rem' }}><Layers size={28} /></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Mass Media Synthesis</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Engineered to process massive CSV datasets into high-fidelity certificates, invitations, 
            and tickets with zero latency.
          </p>
        </div>
        <div className="feature-card" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', padding: '3rem' }}>
          <div className="feature-icon" style={{ background: 'rgba(14, 165, 233, 0.1)', color: 'var(--accent-secondary)', marginBottom: '2rem' }}><Shield size={28} /></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Universal Verification</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Every asset is tethered to a unique, cryptographic QR identifier, ensuring 
            tamper-proof authenticity and lightning-fast entry check-ins.
          </p>
        </div>
        <div className="feature-card" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', padding: '3rem' }}>
          <div className="feature-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', marginBottom: '2rem' }}><Mail size={28} /></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Reputation-Aware SMTP</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Intelligent SMTP rotation logic maximizes inbox delivery rates while safeguarding 
            your organization's primary domain reputation.
          </p>
        </div>
      </div>

      {/* ARCHITECTURE PREVIEW */}
      <section style={{ padding: '6rem 2rem', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', textAlign: 'center', background: 'rgba(255,255,255,0.01)' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '3rem' }}>Designed for Architectural Integrity</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem', maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Cpu className="text-accent-secondary" size={20} />
              <h4 style={{ fontWeight: 600 }}>Decoupled Microservices</h4>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Separate Flask/React containers for independent scaling and failure isolation.</p>
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Database className="text-accent-secondary" size={20} />
              <h4 style={{ fontWeight: 600 }}>PostgreSQL RLS</h4>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Military-grade data isolation using Row Level Security on the Supabase data layer.</p>
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Globe className="text-accent-secondary" size={20} />
              <h4 style={{ fontWeight: 600 }}>Global Availability</h4>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Containerized deployment ensures consistent performance across AWS regions.</p>
          </div>
        </div>
      </section>

      {/* THE ENGINEER */}
      <section className="creator-section" style={{ padding: '8rem 2rem' }}>
        <div className="creator-avatar" style={{ border: '4px solid #d97706', boxShadow: '0 0 30px rgba(217, 119, 6, 0.2)' }}>VH</div>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', fontWeight: 700 }}>Vedant Himte</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto 3rem', lineHeight: '1.6' }}>
          Lead Architect & Engineer. <br />
          Fusing high-performance computing with elegant automation to solve 
          complex asset distribution challenges for global organizations.
        </p>
        <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
          <a href="#" className="nav-link" style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '50%' }}><Github size={24} /></a>
          <a href="#" className="nav-link" style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '50%' }}><Globe size={24} /></a>
        </div>
      </section>
      
      <footer style={{ padding: '4rem 2rem', textAlign: 'center', borderTop: '1px solid var(--border)', background: '#050505', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        <div style={{ marginBottom: '1rem', fontWeight: 600, letterSpacing: '0.1rem', color: 'var(--text-main)' }}>HIMTE HUB</div>
        &copy; 2024 HIMTE HUB | ARCHITECTED EXCELLENCE. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;
