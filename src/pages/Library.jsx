/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ThumbsUp, Plus, Clock, CheckCircle, AlertCircle, Bookmark, Award, Sparkles, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const Library = () => {
  const { currentUser } = useContext(AuthContext);
  const [books, setBooks] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [showSuggestForm, setShowSuggestForm] = useState(false);
  const [showBorrowForm, setShowBorrowForm] = useState(false);
  const [newBook, setNewBook] = useState({ title: '', author: '', subject: '' });
  const [borrowRequest, setBorrowRequest] = useState({ bookTitle: '', author: '', semester: 'Semester 1' });

  const semesters = ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'];

  const fetchBooks = async () => {
    try {
      const res = await fetch('/api/library');
      const data = await res.json();
      setBooks(data);
    } catch (e) {
      toast.error('Failed to load library data');
    }
  };

  const fetchMyRequests = async () => {
    try {
      const res = await fetch(`/api/library/borrow/user/${currentUser.id}`);
      const data = await res.json();
      setMyRequests(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchBooks();
    fetchMyRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSuggest = async (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) return;
    try {
      const res = await fetch('/api/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBook)
      });
      if (res.ok) {
        toast.success('Book suggested successfully!');
        setNewBook({ title: '', author: '', subject: '' });
        setShowSuggestForm(false);
        fetchBooks();
      }
    } catch {
      toast.error('Failed to suggest book');
    }
  };

  const handleBorrowRequest = async (e) => {
    e.preventDefault();
    if (!borrowRequest.bookTitle || !borrowRequest.author) return;

    try {
      const res = await fetch('/api/library/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...borrowRequest,
          userId: currentUser.id,
          userName: currentUser.name
        })
      });
      if (res.ok) {
        toast.success(`Request for "${borrowRequest.bookTitle}" sent!`);
        setShowBorrowForm(false);
        setBorrowRequest({ bookTitle: '', author: '', semester: 'Semester 1' });
        fetchMyRequests();
      }
    } catch {
      toast.error('Request failed');
    }
  };

  const handleVote = async (id) => {
    try {
      const res = await fetch(`/api/library/${id}/vote`, { method: 'POST' });
      if (res.ok) {
        setBooks(books.map(b => b.id === id ? { ...b, votes: b.votes + 1 } : b));
      }
    } catch {
      toast.error('Failed to vote');
    }
  };

  // Live calculated stats
  const totalSuggestions = books.length;
  const activeRequests = myRequests.filter(r => r.status === 'Approved' || r.status === 'Awaiting Admin Review').length;
  const topVotedBook = books.reduce((max, b) => b.votes > max.votes ? b : max, books[0] || { title: 'None', votes: 0 });

  // Colorful subject badges map
  const getSubjectBadgeStyle = (subject = '') => {
    const sub = subject.toLowerCase();
    if (sub.includes('math')) return { bg: 'rgba(139, 92, 246, 0.15)', text: '#A78BFA', border: 'rgba(139, 92, 246, 0.3)' };
    if (sub.includes('comp') || sub.includes('cs') || sub.includes('algorithm') || sub.includes('software') || sub.includes('neural') || sub.includes('network')) {
      return { bg: 'rgba(6, 182, 212, 0.15)', text: '#67E8F9', border: 'rgba(6, 182, 212, 0.3)' };
    }
    if (sub.includes('physics') || sub.includes('science') || sub.includes('eng')) return { bg: 'rgba(236, 72, 153, 0.15)', text: '#F472B6', border: 'rgba(236, 72, 153, 0.3)' };
    if (sub.includes('general') || sub.includes('novel')) return { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24', border: 'rgba(245, 158, 11, 0.3)' };
    return { bg: 'rgba(255, 255, 255, 0.08)', text: 'var(--text-muted)', border: 'rgba(255, 255, 255, 0.15)' };
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="page-wrapper container"
    >
      {/* Header Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1 style={{ fontSize: '3rem', marginBottom: '8px' }}>Smart <span className="gradient-text">Library</span></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Borrow essentials or suggest the next classic.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => setShowSuggestForm(!showSuggestForm)}>
            <Plus size={18} /> Suggest Book
          </button>
          <button className="btn-primary animate-pulse" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => setShowBorrowForm(!showBorrowForm)}>
            <Bookmark size={18} /> Borrow Book
          </button>
        </div>
      </div>

      {/* Dynamic Performance Stats */}
      <div className="stats-grid">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="custom-glass-panel" 
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', borderLeft: '4px solid var(--accent-primary)' }}
        >
          <div className="stat-icon-wrapper" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-primary)' }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Library Assets</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '2px', color: 'var(--text-main)' }}>{totalSuggestions} Suggestions</div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="custom-glass-panel" 
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', borderLeft: '4px solid var(--accent-secondary)' }}
        >
          <div className="stat-icon-wrapper" style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-secondary)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>My Active Tracker</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '2px', color: 'var(--text-main)' }}>{activeRequests} Active</div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="custom-glass-panel" 
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', borderLeft: '4px solid #EC4899' }}
        >
          <div className="stat-icon-wrapper" style={{ background: 'rgba(236, 72, 153, 0.1)', color: '#EC4899' }}>
            <Award size={24} />
          </div>
          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Top Suggestion</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '4px', color: 'var(--text-main)', textTransform: 'capitalize', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {topVotedBook.title !== 'None' ? topVotedBook.title : 'No Suggestions'}
            </div>
            {topVotedBook.title !== 'None' && (
              <div style={{ fontSize: '0.75rem', color: '#EC4899', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                <ThumbsUp size={10} /> {topVotedBook.votes} community upvotes
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Forms Overlay Block */}
      <AnimatePresence>
        {showSuggestForm && (
          <motion.form 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="custom-glass-panel" 
            style={{ marginBottom: '35px', padding: '30px', border: '1px solid rgba(139, 92, 246, 0.25)', boxShadow: '0 10px 40px rgba(139, 92, 246, 0.1)' }}
            onSubmit={handleSuggest}
          >
            <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Plus size={20} color="var(--accent-primary)" /> Suggest a Library Asset
            </h3>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ flex: 1, minWidth: '240px', marginBottom: 0 }}>
                <label className="form-label">Suggestion Title</label>
                <input type="text" className="form-control" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} placeholder="e.g. Clean Code" required />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: '240px', marginBottom: 0 }}>
                <label className="form-label">Author Name</label>
                <input type="text" className="form-control" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} placeholder="e.g. Robert C. Martin" required />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: '240px', marginBottom: 0 }}>
                <label className="form-label">Subject Category</label>
                <input type="text" className="form-control" value={newBook.subject} onChange={e => setNewBook({...newBook, subject: e.target.value})} placeholder="e.g. Software Engineering" required />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn-outline" onClick={() => setShowSuggestForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Submit Suggestion</button>
              </div>
            </div>
          </motion.form>
        )}

        {showBorrowForm && (
          <motion.form 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="custom-glass-panel" 
            style={{ marginBottom: '35px', padding: '30px', border: '1px solid rgba(6, 182, 212, 0.25)', boxShadow: '0 10px 40px rgba(6, 182, 212, 0.1)' }}
            onSubmit={handleBorrowRequest}
          >
            <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Bookmark size={20} color="var(--accent-secondary)" /> Request a Physical Book
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Book Title</label>
                <input type="text" className="form-control" value={borrowRequest.bookTitle} onChange={e => setBorrowRequest({...borrowRequest, bookTitle: e.target.value})} placeholder="Title of the book..." required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Author Name</label>
                <input type="text" className="form-control" value={borrowRequest.author} onChange={e => setBorrowRequest({...borrowRequest, author: e.target.value})} placeholder="Author's name..." required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Target Semester</label>
                <select className="form-control" value={borrowRequest.semester} onChange={e => setBorrowRequest({...borrowRequest, semester: e.target.value})}>
                  {semesters.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={() => setShowBorrowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Submit Request</button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Main Symmetrical Dashboard Grid */}
      <div className="library-grid">
        
        {/* Left Column: Shelf of Suggestions */}
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={20} color="var(--accent-primary)" /> Community Shelf
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {books.map((book) => {
              const subStyle = getSubjectBadgeStyle(book.subject);
              const isAvailable = book.available_copies === undefined || book.available_copies > 0;
              
              return (
                <motion.div 
                  key={book.id} 
                  layout
                  initial={{ opacity: 0, rotateY: 35, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 15 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                  className="custom-glass-panel hover-card" 
                  style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', minHeight: '200px' }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: '14px', marginBottom: '14px', alignItems: 'flex-start' }}>
                      <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '12px', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen size={20} />
                      </div>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <h3 style={{ fontSize: '1.1rem', margin: 0, textTransform: 'capitalize', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-main)' }}>{book.title}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px', textTransform: 'capitalize', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>by {book.author}</p>
                        
                        {book.subject && (
                          <span style={{ 
                            display: 'inline-block', 
                            marginTop: '8px', 
                            fontSize: '0.72rem', 
                            padding: '3px 10px', 
                            borderRadius: '20px', 
                            background: subStyle.bg, 
                            color: subStyle.text, 
                            border: `1px solid ${subStyle.border}`,
                            fontWeight: '600',
                            textTransform: 'uppercase',
                            letterSpacing: '0.03em'
                          }}>
                            {book.subject}
                          </span>
                        )}

                        {book.available_copies !== undefined && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
                            <span className={isAvailable ? 'pulse-dot-green' : 'pulse-dot-red'} />
                            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: isAvailable ? '#6EE7B7' : '#FB7185' }}>
                              {isAvailable ? `${book.available_copies} Copies Available` : 'All Copies Borrowed'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <span style={{ 
                      fontSize: '0.72rem', 
                      padding: '3px 8px', 
                      borderRadius: '8px', 
                      background: book.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                      color: book.status === 'Approved' ? '#6EE7B7' : '#FCD34D',
                      border: `1px solid ${book.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
                      fontWeight: '600'
                    }}>
                      {book.status}
                    </span>
                    <button 
                      className="btn-outline" 
                      style={{ padding: '5px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s ease' }} 
                      onClick={() => handleVote(book.id)}
                      onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                      onMouseOut={e => e.currentTarget.style.borderColor = 'var(--btn-outline-border)'}
                    >
                      <ThumbsUp size={12} color="var(--accent-primary)" /> {book.votes}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Tracking Console & Rules */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* My Requests Card */}
          <div className="custom-glass-panel" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>
              <Clock size={20} color="var(--accent-secondary)" /> Tracking Console
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {myRequests.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 20px', border: '1px dashed rgba(255, 255, 255, 0.08)', borderRadius: '16px', background: 'rgba(0,0,0,0.1)' }}>
                  <Clock size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                  <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '6px' }}>No Active Requests</h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.4', marginBottom: '16px' }}>You haven't requested any books from the smart archive yet.</p>
                  <button className="btn-outline" style={{ padding: '6px 14px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={() => setShowBorrowForm(true)}>
                    <Plus size={14} /> Request a Book
                  </button>
                </div>
              ) : (
                myRequests.map(req => {
                  const isApproved = req.status === 'Approved';
                  const isRejected = req.status === 'Rejected';
                  return (
                    <div 
                      key={req.id} 
                      style={{ 
                        padding: '16px', 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid rgba(255,255,255,0.04)', 
                        borderRadius: '16px', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '8px', 
                        transition: 'all 0.3s ease' 
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'capitalize', color: 'var(--text-main)' }}>{req.bookTitle}</div>
                        <span style={{ 
                          fontSize: '0.72rem', 
                          padding: '3px 8px', 
                          borderRadius: '8px',
                          background: isApproved ? 'rgba(16, 185, 129, 0.12)' : isRejected ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                          color: isApproved ? '#6EE7B7' : isRejected ? '#FCA5A5' : '#FCD34D',
                          border: `1px solid ${isApproved ? 'rgba(16, 185, 129, 0.2)' : isRejected ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
                          fontWeight: '600'
                        }}>
                          {req.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span>{req.semester}</span>
                        <span>•</span>
                        <span style={{ textTransform: 'capitalize' }}>{req.author}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: '0.78rem' }}>
                        {isApproved ? (
                          <><CheckCircle size={14} color="#6EE7B7" /> <span style={{ color: '#6EE7B7', fontWeight: '500' }}>Ready for Pickup at Counter B</span></>
                        ) : isRejected ? (
                          <><AlertCircle size={14} color="#FB7185" /> <span style={{ color: '#FB7185', fontWeight: '500' }}>Not Available (Out of Catalog)</span></>
                        ) : (
                          <><Clock size={14} color="#FCD34D" /> <span style={{ color: '#FCD34D', fontWeight: '500' }}>Pending Central Command Review</span></>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Symmetrical Guide Widget Card */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="custom-glass-panel" 
            style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.03) 0%, rgba(6, 182, 212, 0.03) 100%)', border: '1px solid rgba(255, 255, 255, 0.05)' }}
          >
            <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>
              <Sparkles size={18} color="var(--accent-secondary)" /> Library Guild Rules
            </h2>
            <ul className="rules-list">
              <li><strong>Earn Credits</strong>: Approved book suggestions earn you <span style={{ color: '#FCD34D', fontWeight: 'bold' }}>+10 Neural Credits</span> instantly.</li>
              <li><strong>Borrowing Period</strong>: Books are issued for a maximum of <strong>14 days</strong> before automatic return logic kicks in.</li>
              <li><strong>Zero Delay Penalties</strong>: Late returns do not charge cash fees, but deduct <strong>5 NC</strong> per day from your balance.</li>
              <li><strong>Dynamic Review</strong>: Student suggestions are voted on by the community and verified by the Central Command.</li>
            </ul>
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
};

export default Library;

