import React, { useEffect, useState, useContext } from 'react';
import { Users, Plus, Vote, RefreshCw, BarChart, ExternalLink, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const Consensus = () => {
  const { currentUser } = useContext(AuthContext);
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newPoll, setNewPoll] = useState({ question: '', options: ['', ''] });

  const fetchData = async () => {
    try {
      const res = await fetch('/api/polls');
      const data = await res.json();
      setPolls(data);
    } catch (e) {
      toast.error("Failed to sync polls");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    if (!newPoll.question.trim() || newPoll.options.some(o => !o.trim())) {
      toast.error("Complete the question and all options.");
      return;
    }

    try {
      const res = await fetch('/api/polls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newPoll,
          authorId: currentUser.id,
          authorName: currentUser.name
        })
      });
      if (res.ok) {
        toast.success("Poll published!");
        setNewPoll({ question: '', options: ['', ''] });
        setIsCreating(false);
        fetchData();
      }
    } catch {
      toast.error("Transmission failed");
    }
  };

  const handleVote = async (pollId, optionIndex) => {
    try {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, optionIndex })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Vote cast!");
        fetchData();
      } else {
        toast.error(data.error || "Voting failed");
      }
    } catch {
      toast.error("Sync failed");
    }
  };

  const addOption = () => {
    if (newPoll.options.length >= 5) {
      toast.error("Maximum 5 options allowed.");
      return;
    }
    setNewPoll({ ...newPoll, options: [...newPoll.options, ''] });
  };

  const calculatePercentage = (poll, optionIndex) => {
    const totalVotes = poll.userVotes.length;
    if (totalVotes === 0) return 0;
    const optionVotes = poll.voteCounts.find(v => v.optionIndex === optionIndex)?.count || 0;
    return Math.round((optionVotes / totalVotes) * 100);
  };

  const hasVoted = (poll) => {
    return poll.userVotes.some(v => v.userId === currentUser.id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="page-wrapper container"
    >
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '12px' }}>Campus <span className="gradient-text">Consensus</span></h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Drive mission-critical changes. Start a poll or vote to build consensus on key campus issues.
        </p>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        {/* Create Poll Button / Form */}
        {!isCreating ? (
          <button 
            className="btn-primary" 
            onClick={() => setIsCreating(true)}
            style={{ width: '100%', marginBottom: '40px', justifyContent: 'center', height: '60px', fontSize: '1.1rem' }}
          >
            <Plus size={24} /> Initiate New Poll
          </button>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="custom-glass-panel" 
            style={{ padding: '30px', marginBottom: '40px' }}
          >
            <form onSubmit={handleCreatePoll}>
              <div className="form-group">
                <label className="form-label">Poll Question</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g., Should we install more EV charging stations?"
                  value={newPoll.question}
                  onChange={e => setNewPoll({...newPoll, question: e.target.value})}
                />
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <label className="form-label">Options</label>
                {newPoll.options.map((opt, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder={`Option ${i + 1}`}
                      value={opt}
                      onChange={e => {
                        const nextOptions = [...newPoll.options];
                        nextOptions[i] = e.target.value;
                        setNewPoll({...newPoll, options: nextOptions});
                      }}
                    />
                    {newPoll.options.length > 2 && (
                       <button 
                        type="button" 
                        onClick={() => setNewPoll({...newPoll, options: newPoll.options.filter((_, idx) => idx !== i)})}
                        style={{ background: 'transparent', border: 'none', color: '#FB7185', cursor: 'pointer' }}
                       >
                         <Trash2 size={18} />
                       </button>
                    )}
                  </div>
                ))}
                <button 
                  type="button" 
                  onClick={addOption}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-secondary)', fontSize: '0.9rem', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  + Add Option
                </button>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <button type="button" className="btn-outline" onClick={() => setIsCreating(false)} style={{ flex: 1 }}>Discard</button>
                <button type="submit" className="btn-primary" style={{ flex: 2 }}>Publish Poll</button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Polls Feed */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <RefreshCw className="animate-spin" size={32} style={{ margin: '0 auto', color: 'var(--accent-primary)' }} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
            <AnimatePresence>
              {polls.map((poll, index) => (
                <motion.div 
                  key={poll.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="custom-glass-panel" 
                  style={{ padding: '30px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.4rem', marginBottom: '4px' }}>{poll.question}</h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Initiated by {poll.authorName} • {poll.userVotes.length} votes cast</p>
                    </div>
                    {hasVoted(poll) && (
                      <span style={{ fontSize: '0.75rem', padding: '4px 12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.2)', fontWeight: 'bold' }}>
                        SECURED
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {poll.options.map((opt, i) => {
                      const pct = calculatePercentage(poll, i);
                      const isSelected = poll.userVotes.find(v => v.userId === currentUser.id)?.optionIndex === i;
                      
                      return (
                        <div 
                          key={i} 
                          onClick={() => !hasVoted(poll) && handleVote(poll.id, i)}
                          style={{
                            position: 'relative',
                            padding: '16px 20px',
                            background: 'rgba(255,255,255,0.03)',
                            borderRadius: '12px',
                            cursor: hasVoted(poll) ? 'default' : 'pointer',
                            overflow: 'hidden',
                            border: isSelected ? '1px solid var(--accent-primary)' : '1px solid transparent',
                            transition: 'all 0.2s'
                          }}
                        >
                          <div 
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              height: '100%',
                              width: `${pct}%`,
                              background: isSelected ? 'rgba(139, 92, 246, 0.2)' : 'rgba(255,255,255,0.05)',
                              transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
                              zIndex: 0
                            }}
                          />
                          <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: isSelected ? 'bold' : '500' }}>{opt}</span>
                            <span style={{ opacity: hasVoted(poll) ? 1 : 0, fontWeight: 'bold', fontSize: '0.9rem' }}>{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {polls.length === 0 && (
              <div style={{ textAlign: 'center', padding: '100px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                <BarChart size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
                <p style={{ color: 'var(--text-muted)' }}>No active polls found. Be the first to initiate one!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Consensus;
