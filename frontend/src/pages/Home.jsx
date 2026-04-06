import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Zap, Shield, Globe, ArrowRight, Github } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container animate-fade-in">
      <section className="hero-section">
        <h1 className="hero-title">
          Brilliantly Personalized <br />
          <span>Dynamic Media Assets</span>
        </h1>
        <p className="hero-subtitle">
          The all-in-one automation hub for bulk certificates, 
          event invitations, ID badges, and promotional media. 
          Built by Vedant Himte for speed and scale.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Go to Dashboard <ArrowRight size={18} />
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/guide')}>
            View Guide
          </button>
        </div>
      </section>

      <div className="feature-grid">
        <div className="feature-card">
          <div className="feature-icon"><Award size={24} /></div>
          <h3>Dynamic Assets</h3>
          <p>Generate thousands of personalized certificates, invites, or tickets in seconds.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><Shield size={24} /></div>
          <h3>QR Verification</h3>
          <p>Each asset includes a unique QR code for instant authenticity and check-in.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><Zap size={24} /></div>
          <h3>Mass Distribution</h3>
          <p>Deliver your media reliably with our intelligent SMTP rotation and mail engine.</p>
        </div>
      </div>

      <section className="creator-section">
        <div className="creator-avatar">VH</div>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Built by Vedant Himte</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto 2rem' }}>
          Himte Hub was designed and developed by Vedant Himte to revolutionize 
          how organizations create and distribute personalized media at scale.
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
          <a href="#" className="nav-link" style={{ padding: '0' }}><Github size={24} /></a>
          <a href="#" className="nav-link" style={{ padding: '0' }}><Globe size={24} /></a>
        </div>
      </section>
      
      <footer style={{ marginTop: '4rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        &copy; 2024 HIMTE JI CERTIFICATION. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;
