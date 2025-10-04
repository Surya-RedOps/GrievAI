import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div style={{ padding: '4rem 0', textAlign: 'center' }}>
      <div className="container">
        <h1 style={{ 
          fontSize: '3rem', 
          marginBottom: '1rem',
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Centralized Grievance Cell
        </h1>
        
        <p style={{ 
          fontSize: '1.25rem', 
          color: '#6b7280', 
          marginBottom: '3rem',
          maxWidth: '600px',
          margin: '0 auto 3rem'
        }}>
          A modern, transparent, and efficient grievance management system 
          designed to ensure every concern is heard and resolved promptly.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/register" className="btn btn-primary" style={{ fontSize: '1.1rem' }}>
            Get Started
          </Link>
          <Link to="/track" className="btn btn-secondary" style={{ fontSize: '1.1rem' }}>
            Track Grievance
          </Link>
        </div>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '2rem',
          marginTop: '4rem'
        }}>
          <div className="card">
            <h3 style={{ color: '#3b82f6', marginBottom: '1rem' }}>🔒 Secure & Confidential</h3>
            <p>Your grievances are handled with utmost confidentiality and security.</p>
          </div>
          
          <div className="card">
            <h3 style={{ color: '#10b981', marginBottom: '1rem' }}>⚡ Quick Resolution</h3>
            <p>Automated escalation ensures timely resolution of your concerns.</p>
          </div>
          
          <div className="card">
            <h3 style={{ color: '#8b5cf6', marginBottom: '1rem' }}>📊 Transparent Process</h3>
            <p>Track your grievance status in real-time with complete transparency.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;