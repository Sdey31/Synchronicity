import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap, Star, Award, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const Leaderboard = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      setUsers(data);
    } catch {
      toast.error('Failed to load leaderboard');
    }
  };

  const getRankBadge = (index) => {
    switch (index) {
      case 0: return <Trophy color="#FCD34D" size={24} />;
      case 1: return <Award color="#e2e8f0" size={22} />;
      case 2: return <Star color="#b45309" size={20} />;
      default: return <Shield color="rgba(255,255,255,0.2)" size={18} />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="page-wrapper container"
    >
      <div style={{ marginBottom: '60px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Neural <span className="gradient-text">Elite</span></h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Only the most dedicated campus citizens earn a place here.</p>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {users.length === 0 ? (
          <div className="custom-glass-panel" style={{ textAlign: 'center', padding: '60px' }}>
            <Zap size={48} color="rgba(255,255,255,0.05)" style={{ marginBottom: '20px' }} />
            <p style={{ color: 'var(--text-muted)' }}>No rewards earned yet. Start resolving campus issues to appear on the elite board!</p>
          </div>
        ) : (
          <div className="custom-glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
              <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Trophy size={20} color="#FCD34D" /> Live Rankings
              </h2>
            </div>
            
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 120px', padding: '12px 24px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                <span>Rank</span>
                <span>Name</span>
                <span style={{ textAlign: 'right' }}>Neural Credits</span>
              </div>

              {users.map((u, i) => (
                <motion.div 
                  key={u.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '80px 1fr 120px', 
                    alignItems: 'center', 
                    padding: '20px 24px', 
                    background: i === 0 ? 'rgba(252, 211, 77, 0.05)' : 'transparent', 
                    borderRadius: '16px', 
                    border: i === 0 ? '1px solid rgba(252, 211, 77, 0.2)' : '1px solid transparent',
                    marginBottom: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {getRankBadge(i)}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: '700', fontSize: '1.1rem', color: i < 3 ? '#fff' : 'var(--text-main)' }}>{u.name || u.username}</span>
                    {i === 0 && <span style={{ fontSize: '0.7rem', color: '#FCD34D', textTransform: 'uppercase', fontWeight: 'bold' }}>Campus Guardian</span>}
                  </div>
                  <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', color: i === 0 ? '#FCD34D' : 'var(--text-main)', fontWeight: '800', fontSize: '1.2rem' }}>
                    <Zap size={16} /> {u.credits}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Leaderboard;
