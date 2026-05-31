import React from 'react';

const Footer = () => {
  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      padding: '12px',
      textAlign: 'center',
      zIndex: 50,
      pointerEvents: 'none', // Allow clicks through if needed
    }}>
      <p style={{
        margin: 0,
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        fontWeight: 500,
        letterSpacing: '0.05em',
        opacity: 0.8,
        textShadow: '0 2px 4px rgba(0,0,0,0.5)'
      }}>
        Made with <span style={{ color: '#EF4444' }}>❤️</span> & care by <span className="gradient-text" style={{ fontWeight: 700 }}>Team Classmates</span>
      </p>
    </div>
  );
};

export default Footer;
