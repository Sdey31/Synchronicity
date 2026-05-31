import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Video, Send, X, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const CampusBuzz = () => {
  const { currentUser } = useContext(AuthContext);
  const [reels, setReels] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [newReel, setNewReel] = useState({ videoUrl: '', caption: '', category: 'Cleanliness Drive' });
  const [activeComments, setActiveComments] = useState(null); // Reel ID for which comments are open
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    try {
      const res = await fetch('/api/reels');
      const data = await res.json();
      setReels(data);
    } catch {
      toast.error('Failed to load FixIt Buzz');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!newReel.videoUrl || !newReel.caption) return;

    try {
      const res = await fetch('/api/reels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newReel, authorId: currentUser.id })
      });
      if (res.ok) {
        toast.success('Reel published to FixIt!');
        setShowUpload(false);
        setNewReel({ videoUrl: '', caption: '', category: 'Cleanliness Drive' });
        fetchReels();
      }
    } catch {
      toast.error('Publishing failed');
    }
  };

  const handleLike = async (id) => {
    try {
      const res = await fetch(`/api/reels/${id}/like`, { method: 'POST' });
      if (res.ok) {
        setReels(reels.map(r => r.id === id ? { ...r, likes: r.likes + 1 } : r));
      }
    } catch {
      toast.error('Like failed');
    }
  };

  const openComments = async (id) => {
    setActiveComments(id);
    try {
      const res = await fetch(`/api/reels/${id}/comments`);
      const data = await res.json();
      setComments(data);
    } catch {
      toast.error('Failed to load comments');
    }
  };

  const postComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await fetch(`/api/reels/${activeComments}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          content: newComment
        })
      });
      if (res.ok) {
        setNewComment('');
        openComments(activeComments);
      }
    } catch {
      toast.error('Comment failed');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      style={{ height: 'calc(100vh - 80px)', overflowY: 'hidden', background: '#000', position: 'relative' }}
    >

      {/* Upload Interface - Admin Only */}
      {currentUser?.role === 'admin' && (
        <>
          <div style={{ position: 'fixed', top: '100px', right: '30px', zIndex: 100 }}>
            <button className="btn-primary" onClick={() => setShowUpload(!showUpload)} style={{ borderRadius: '30px', gap: '8px' }}>
              <Video size={18} /> {showUpload ? 'Close' : 'FixIt Upload'}
            </button>
          </div>

          <AnimatePresence>
            {showUpload && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                style={{ position: 'fixed', top: '160px', right: '30px', width: '350px', zIndex: 100 }}
                className="custom-glass-panel"
              >
                <form onSubmit={handleUpload} style={{ padding: '20px' }}>
                  <h3 style={{ marginBottom: '16px', fontSize: '1.2rem' }}>Share the Buzz</h3>
                  <div className="form-group">
                    <label className="form-label">FixIt Stream URL (.mp4)</label>
                    <input type="text" className="form-control" value={newReel.videoUrl} onChange={e => setNewReel({ ...newReel, videoUrl: e.target.value })} placeholder="https://..." required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-control" value={newReel.category} onChange={e => setNewReel({ ...newReel, category: e.target.value })} style={{ background: '#18181b', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <option value="Cleanliness Drive">Cleanliness Drive</option>
                      <option value="Resolved Issues">Resolved Issues</option>
                      <option value="Awareness">Awareness</option>
                      <option value="Achievement">Achievement</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Caption</label>
                    <textarea className="form-control" value={newReel.caption} onChange={e => setNewReel({ ...newReel, caption: e.target.value })} placeholder="What's happening on campus?" required></textarea>
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Launch Stream</button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Main Feed Container */}
      <div style={{ height: '100%', overflowY: 'auto', scrollSnapType: 'y mandatory' }}>
        {reels.map((reel) => (
          <div
            key={reel.id}
            style={{
              height: 'calc(100vh - 80px)',
              width: '100%',
              scrollSnapAlign: 'start',
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: '#000'
            }}
          >
            <video
              src={reel.videoUrl}
              autoPlay
              loop
              muted
              playsInline
              style={{ height: '100%', width: '100%', maxWidth: '500px', objectFit: 'cover' }}
            />

            {/* Overlay Info */}
            <div style={{ position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '500px', padding: '0 20px', pointerEvents: 'none' }}>
              <div style={{ pointerEvents: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ background: 'var(--accent-primary)', padding: '6px', borderRadius: '50%' }}><User size={14} /></div>
                  <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>@{reel.authorName || 'FixItUser'}</p>
                </div>
                {reel.category && (
                  <span style={{ display: 'inline-block', padding: '4px 8px', background: 'rgba(255,255,255,0.2)', borderRadius: '12px', fontSize: '0.75rem', marginBottom: '8px', border: '1px solid rgba(255,255,255,0.3)' }}>
                    {reel.category}
                  </span>
                )}
                <p style={{ fontSize: '1rem', textShadow: '0 2px 4px rgba(0,0,0,0.8)', color: '#eee' }}>{reel.caption}</p>
              </div>
            </div>

            {/* Interaction Sidebar */}
            <div style={{ position: 'absolute', bottom: '100px', right: '40px', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
              <button onClick={() => handleLike(reel.id)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ background: 'rgba(0,0,0,0.4)', padding: '12px', borderRadius: '50%', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <Heart size={28} fill={reel.likes > 0 ? "var(--accent-primary)" : "transparent"} color={reel.likes > 0 ? "var(--accent-primary)" : "#fff"} />
                </div>
                <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{reel.likes}</span>
              </button>

              <button onClick={() => openComments(reel.id)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ background: 'rgba(0,0,0,0.4)', padding: '12px', borderRadius: '50%', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <MessageCircle size={28} />
                </div>
                <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Buzz</span>
              </button>

              <button onClick={() => toast.success('Link copied!')} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ background: 'rgba(0,0,0,0.4)', padding: '12px', borderRadius: '50%', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <Share2 size={28} />
                </div>
                <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Share</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Comments Sidebar Overlay */}
      <AnimatePresence>
        {activeComments && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            style={{ position: 'fixed', top: 0, right: 0, width: '100%', maxWidth: '400px', height: '100%', background: 'rgba(9, 9, 11, 0.95)', borderLeft: '1px solid rgba(255,255,255,0.1)', zIndex: 1001, display: 'flex', flexDirection: 'column', padding: '40px 24px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><MessageCircle /> Buzz Hub</h2>
              <button onClick={() => setActiveComments(null)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}><X /></button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', marginBottom: '20px' }}>
              {comments.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>Be the first to buzz!</p>
              ) : comments.map(c => (
                <div key={c.id} style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)', fontSize: '0.9rem' }}>{c.userName}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(c.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p style={{ fontSize: '0.95rem' }}>{c.content}</p>
                </div>
              ))}
            </div>

            <form onSubmit={postComment} style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                className="form-control"
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn-primary" style={{ padding: '12px' }}>
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CampusBuzz;
