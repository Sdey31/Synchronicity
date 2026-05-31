import React, { useState, useEffect } from 'react';
import { Filter, Trash2, RefreshCw, BookOpen, CheckCircle, AlertCircle, Clock, Zap, MapPin, Bookmark, XCircle, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('issues'); // 'issues', 'library', 'borrowing'
  const [issues, setIssues] = useState([]);
  const [books, setBooks] = useState([]);
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resIssues, resBooks, resBorrow] = await Promise.all([
        fetch('/api/issues'),
        fetch('/api/library'),
        fetch('/api/library/borrow')
      ]);
      setIssues(await resIssues.json());
      setBooks(await resBooks.json());
      setBorrowRequests(await resBorrow.json());
    } catch (e) {
      toast.error('Failed to sync FixIt Command Data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateIssueStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/issues/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        toast.success(`Anomaly ${newStatus}! Credits awarded.`);
        fetchData();
      }
    } catch {
      toast.error('Update failed');
    }
  };

  const updateBookStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/library/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        toast.success('Suggestion approved');
        fetchData();
      }
    } catch {
      toast.error('Update failed');
    }
  };

  const manageBorrowRequest = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/library/borrow/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        toast.success(`Request ${newStatus}! User notified.`);
        fetchData();
      }
    } catch {
      toast.error('Operation failed');
    }
  };

  const deleteIssue = async (id) => {
    if (!window.confirm('Delete this anomaly report?')) return;
    try {
      const res = await fetch(`/api/issues/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="page-wrapper container"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>FixIt <span className="gradient-text">Command Center</span></h1>
          <p style={{ color: 'var(--text-muted)' }}>Authority Dashboard: Resolve anomalies and moderate community requests.</p>
        </div>

        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '4px' }}>
          {[
            { id: 'issues', label: 'Issues', icon: <AlertCircle size={14} /> },
            { id: 'library', label: 'Suggestions', icon: <BookOpen size={14} /> },
            { id: 'borrowing', label: 'Borrowing', icon: <Bookmark size={14} /> }
          ].map(tab => (
            <button
              key={tab.id}
              className={activeTab === tab.id ? 'btn-primary' : 'btn-outline'}
              onClick={() => setActiveTab(tab.id)}
              style={{ border: 'none', gap: '8px' }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '100px' }}><RefreshCw className="animate-spin" size={32} /></div>
      ) : (
        <AnimatePresence mode="wait">
          {activeTab === 'issues' && (
            <motion.div key="issues" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {issues.map(item => (
                <div key={item.id} className="custom-glass-panel" style={{ padding: '24px', display: 'flex', gap: '24px', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0 }}>{item.category}</h3>
                      <span style={{ fontSize: '0.75rem', padding: '2px 10px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>{item.status}</span>
                      <span style={{ fontSize: '0.75rem', padding: '2px 10px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                        <Users size={12} /> {item.consensus || 0} Supporters
                      </span>
                      {item.priority === 'Critical' && (
                        <span style={{ fontSize: '0.75rem', padding: '2px 10px', borderRadius: '12px', background: 'rgba(244, 63, 94, 0.1)', color: '#FB7185', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                          Critical Priority
                        </span>
                      )}
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{item.location} • {new Date(item.date).toLocaleDateString()}</p>
                    <p style={{ marginTop: '12px' }}>{item.description}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {item.status !== 'Resolved' && (
                      <button className="btn-primary" onClick={() => updateIssueStatus(item.id, 'Resolved')} style={{ background: '#10B981', gap: '8px' }}>
                        <CheckCircle size={18} /> Resolve
                      </button>
                    )}
                    <button className="btn-outline" onClick={() => deleteIssue(item.id)} style={{ color: '#FB7185' }}><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'library' && (
            <motion.div key="library" className="custom-glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <th style={{ padding: '20px 24px' }}>Book Title</th>
                    <th style={{ padding: '20px 24px' }}>Author</th>
                    <th style={{ padding: '20px 24px' }}>Votes</th>
                    <th style={{ padding: '20px 24px' }}>Status</th>
                    <th style={{ padding: '20px 24px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map(book => (
                    <tr key={book.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '20px 24px' }}><strong>{book.title}</strong></td>
                      <td style={{ padding: '20px 24px' }}>{book.author}</td>
                      <td style={{ padding: '20px 24px' }}>{book.votes}</td>
                      <td style={{ padding: '20px 24px' }}>{book.status}</td>
                      <td style={{ padding: '20px 24px' }}>
                        {book.status === 'Pending' && (
                          <button className="btn-outline" onClick={() => updateBookStatus(book.id, 'Approved')} style={{ color: '#6EE7B7', borderColor: 'rgba(110, 231, 183, 0.3)' }}><CheckCircle size={18} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {activeTab === 'borrowing' && (
            <motion.div key="borrowing" className="custom-glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <th style={{ padding: '20px 24px' }}>Student</th>
                    <th style={{ padding: '20px 24px' }}>Book Details</th>
                    <th style={{ padding: '20px 24px' }}>Semester</th>
                    <th style={{ padding: '20px 24px' }}>Status</th>
                    <th style={{ padding: '20px 24px' }}>Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowRequests.map(req => (
                    <tr key={req.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '20px 24px' }}><strong>{req.userName}</strong></td>
                      <td style={{ padding: '20px 24px' }}>{req.bookTitle} <br /><small style={{ color: 'var(--text-muted)' }}>{req.author}</small></td>
                      <td style={{ padding: '20px 24px' }}>{req.semester}</td>
                      <td style={{ padding: '20px 24px' }}>
                        <span style={{
                          color: req.status === 'Approved' ? '#6EE7B7' : req.status === 'Rejected' ? '#FB7185' : '#FCD34D'
                        }}>{req.status}</span>
                      </td>
                      <td style={{ padding: '20px 24px', display: 'flex', gap: '8px' }}>
                        {req.status === 'Pending' && (
                          <>
                            <button className="btn-outline" onClick={() => manageBorrowRequest(req.id, 'Approved')} style={{ color: '#6EE7B7', borderColor: 'rgba(110, 231, 183, 0.2)' }} title="Accept Request"><CheckCircle size={18} /></button>
                            <button className="btn-outline" onClick={() => manageBorrowRequest(req.id, 'Rejected')} style={{ color: '#FB7185', borderColor: 'rgba(251, 113, 133, 0.2)' }} title="Mark as Not Available"><XCircle size={18} /></button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.div>
  );
};

export default AdminDashboard;
