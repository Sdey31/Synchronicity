import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, RefreshCw, Users, ArrowUpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SkeletonCard = () => (
  <div 
    className="custom-glass-panel animate-pulse" 
    style={{
      padding: '24px',
      display: 'flex',
      gap: '20px',
      alignItems: 'flex-start',
      marginBottom: '8px',
    }}
  >
    <div style={{ width: '110px', height: '100px', background: 'rgba(255,255,255,0.06)', borderRadius: '8px' }} />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ width: '30%', height: '16px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px' }} />
      <div style={{ width: '80%', height: '24px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px' }} />
      <div style={{ width: '50%', height: '14px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px' }} />
      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
        <div style={{ width: '80px', height: '24px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }} />
        <div style={{ width: '80px', height: '24px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }} />
      </div>
    </div>
  </div>
);

const LiveFeed = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchIssues = async () => {
    try {
      const res = await fetch('/api/issues');
      const data = await res.json();
      setIssues(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
    // Optional polling for a "live" feel
    const interval = setInterval(fetchIssues, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleConsensus = async (id) => {
    try {
      const res = await fetch(`/api/issues/${id}/consensus`, { method: 'POST' });
      if (res.ok) {
        toast.success("Consensus recorded!");
        fetchIssues();
      }
    } catch {
      toast.error("Failed to add consensus");
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'New': return <AlertCircle size={16} />;
      case 'In Progress': return <RefreshCw size={16} />;
      case 'Resolved': return <CheckCircle2 size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  const getStatusClass = (status) => {
    if (status === 'New') return 'status-new';
    if (status === 'In Progress') return 'status-progress';
    return 'status-resolved';
  };

  const timeAgo = (dateString) => {
    const min = Math.floor((new Date() - new Date(dateString)) / 60000);
    if (min < 60) return `${Math.max(0, min)}m ago`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="page-wrapper container"
    >
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>FixIt <span className="gradient-text">Dashboard</span></h1>
        <p style={{ color: 'var(--text-muted)' }}>Transparent, real-time oversight of campus anomalies.</p>
      </div>

      {/* Statistics Bar */}
      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div className="custom-glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px' }}>Reported Issues</p>
            <h2 style={{ fontSize: '2rem', color: '#fff' }}>{issues.length}</h2>
          </div>
          <div className="custom-glass-panel" style={{ padding: '20px', textAlign: 'center', borderLeft: '4px solid #10B981', background: 'rgba(16, 185, 129, 0.05)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px' }}>Report Resolved</p>
            <h2 style={{ fontSize: '2rem', color: '#10B981' }}>{issues.filter(i => i.status === 'Resolved').length}</h2>
          </div>
          <div className="custom-glass-panel" style={{ padding: '20px', textAlign: 'center', borderLeft: '4px solid #FCD34D', background: 'rgba(252, 211, 77, 0.05)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px' }}>Report Pending</p>
            <h2 style={{ fontSize: '2rem', color: '#FCD34D' }}>{issues.filter(i => i.status !== 'Resolved').length}</h2>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
          <AnimatePresence>
            {issues.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, rotateY: 35, scale: 0.9, y: 15 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 15 }}
                transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                className="custom-glass-panel hover-card"
                style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'flex-start' }}
              >
                <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'center',
                  minWidth: '110px'
                }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    <Clock size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                    {timeAgo(item.date)}
                  </div>
                  <div className={`status-badge ${getStatusClass(item.status)}`}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {getStatusIcon(item.status)}
                      {item.status}
                    </span>
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                      <h3 style={{ fontSize: '1.2rem', margin: 0, color: '#fff' }}>{item.category}</h3>
                      <span style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.2)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Users size={12} /> {item.consensus || 0} Consensus
                      </span>
                    </div>
                    <span style={{
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      background: item.priority === 'Critical' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(255,255,255,0.08)',
                      color: item.priority === 'Critical' ? '#FB7185' : 'var(--text-muted)'
                    }}>
                      {item.priority} Priority
                    </span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--accent-secondary)', marginBottom: '12px' }}>{item.location}</p>
                  <p style={{ color: 'var(--text-main)', lineHeight: '1.5' }}>{item.description}</p>

                  {item.photo && (
                    <div style={{ marginTop: '16px' }}>
                      <img
                        src={item.photo}
                        alt="Proof"
                        style={{
                          width: '100px',
                          height: '100px',
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--panel-border)'
                        }}
                      />
                    </div>
                  )}

                  {item.status !== 'Resolved' && (
                    <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                      <button className="btn-outline" onClick={() => handleConsensus(item.id)} style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'rgba(99,102,241,0.3)', color: 'var(--accent-primary)' }}>
                        <ArrowUpCircle size={16} /> Support Issue
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {issues.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              No anomalies detected in the current sector.
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default LiveFeed;
