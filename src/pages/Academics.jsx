import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, Send, User, ChevronRight, Pin, PinOff, Inbox, Calendar, 
  BookOpen, FileText, UploadCloud, Check, X, ShieldAlert, Eye, Award, Clock 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const departments = ['CSE', 'IT', 'ECE', 'ME', 'EE', 'EEE', 'CE', 'CSE AI/ML', 'CSBS'];
const departmentProfessors = {
  'CSE': 'SMC', 'IT': 'SBD', 'ECE': 'ACH', 'ME': 'CG',
  'EE': 'PGG', 'EEE': 'PGG', 'CE': 'SPN', 'CSE AI/ML': 'SRS', 'CSBS': 'DG'
};
const years = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const Academics = () => {
  const { currentUser } = useContext(AuthContext);
  
  // Tab control state
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'eca'

  // Academic Chats state
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selection, setSelection] = useState({ department: '', year: '' });
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  // ECA States
  const [ecaApplications, setEcaApplications] = useState([]);
  const [newEca, setNewEca] = useState({
    reason: 'Hackathon Event',
    startDate: '',
    endDate: '',
    details: '',
    document: null
  });
  const [previewDoc, setPreviewDoc] = useState(null);
  const [ecaLoading, setEcaLoading] = useState(false);

  useEffect(() => {
    fetchChats();
    fetchEcaApplications();
  }, [currentUser]);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat.id);
      const interval = setInterval(() => fetchMessages(activeChat.id), 3000);
      return () => clearInterval(interval);
    }
  }, [activeChat]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchChats = async () => {
    if (!currentUser?.id) return;
    try {
      const res = await fetch(`/api/academics/chats?userId=${currentUser.id}&role=${currentUser.role}`);
      const data = await res.json();
      setChats(data);
      setLoading(false);
    } catch {
      toast.error('Failed to sync Academic FixIt');
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      const res = await fetch(`/api/academics/chats/${chatId}/messages`);
      const data = await res.json();
      setMessages(data);
    } catch {
      console.error('Message sync failed');
    }
  };

  const startChat = async () => {
    if (!selection.department || !selection.year) { toast.error('Select Department and Year'); return; }
    if (!currentUser?.id) return;
    try {
      const res = await fetch('/api/academics/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, userName: currentUser.name, department: selection.department, year: selection.year })
      });
      const data = await res.json();
      setActiveChat(data);
      fetchMessages(data.id);
    } catch { toast.error('Failed to open session'); }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeChat || !currentUser?.id) return;
    try {
      const res = await fetch(`/api/academics/chats/${activeChat.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId: currentUser.id, senderName: currentUser.name, senderRole: currentUser.role, content: input })
      });
      if (res.ok) { setInput(''); fetchMessages(activeChat.id); }
    } catch { toast.error('Transmission failed'); }
  };

  const togglePin = async (msgId, currentPin) => {
    if (currentUser.role !== 'admin') return;
    try {
      const res = await fetch(`/api/academics/messages/${msgId}/pin`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPinned: !currentPin })
      });
      if (res.ok) fetchMessages(activeChat.id);
    } catch { toast.error('Pin operation failed'); }
  };

  // --- ECA Operations ---
  const fetchEcaApplications = async () => {
    if (!currentUser?.id) return;
    try {
      const res = await fetch(`/api/academics/eca?userId=${currentUser.id}&role=${currentUser.role}`);
      const data = await res.json();
      setEcaApplications(data);
    } catch {
      toast.error('Failed to sync ECA logs');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Supporting document must be under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewEca(prev => ({ ...prev, document: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleEcaSubmit = async (e) => {
    e.preventDefault();
    const { reason, startDate, endDate, details, document } = newEca;
    if (!startDate || !endDate || !details) {
      toast.error('Please fill in all waiver fields.');
      return;
    }
    if (!document) {
      toast.error('Please upload your supporting verification document.');
      return;
    }

    setEcaLoading(true);
    try {
      const res = await fetch('/api/academics/eca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          reason,
          startDate,
          endDate,
          document,
          details
        })
      });

      if (res.ok) {
        toast.success('ECA Application filed successfully!');
        setNewEca({
          reason: 'Hackathon Event',
          startDate: '',
          endDate: '',
          details: '',
          document: null
        });
        fetchEcaApplications();
      } else {
        toast.error('Failed to submit application.');
      }
    } catch {
      toast.error('Connection failure during submission');
    } finally {
      setEcaLoading(false);
    }
  };

  const handleEcaStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/academics/eca/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        toast.success(`Application marked as ${status}`);
        fetchEcaApplications();
      } else {
        toast.error('Moderation update failed');
      }
    } catch {
      toast.error('Connection failure during moderation');
    }
  };

  const profLabel = (dept) => departmentProfessors[dept] ? ` — ${departmentProfessors[dept]} Sir` : '';

  if (loading) return (
    <div style={{
      position: 'fixed', top: 72, left: 0, right: 0, bottom: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--text-muted)', fontSize: '1rem'
    }}>
      Syncing Academic FixIt…
    </div>
  );

  return (
    <div style={{
      position: 'fixed',
      top: 72, left: 0, right: 0, bottom: 0,
      display: 'flex',
      justifyContent: 'center',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex',
        gap: 20,
        padding: '20px 24px',
        width: '100%',
        maxWidth: 1200,
        height: '100%',
        boxSizing: 'border-box',
      }}>

        {/* ── Sidebar ── */}
        <div className="custom-glass-panel" style={{
          width: 300,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minHeight: 0,
        }}>
          {/* Tabs Selector */}
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0, background: 'rgba(255,255,255,0.01)' }}>
            <button 
              onClick={() => setActiveTab('chats')} 
              style={{
                flex: 1, padding: '16px 10px', background: 'transparent', border: 'none',
                color: activeTab === 'chats' ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: activeTab === 'chats' ? 700 : 500,
                borderBottom: activeTab === 'chats' ? '2.5px solid var(--accent-primary)' : '2.5px solid transparent',
                cursor: 'pointer', fontSize: '0.85rem', transition: 'all 0.2s'
              }}
            >
              Academic Chats
            </button>
            <button 
              onClick={() => { setActiveTab('eca'); fetchEcaApplications(); }} 
              style={{
                flex: 1, padding: '16px 10px', background: 'transparent', border: 'none',
                color: activeTab === 'eca' ? 'var(--accent-secondary)' : 'var(--text-muted)',
                fontWeight: activeTab === 'eca' ? 700 : 500,
                borderBottom: activeTab === 'eca' ? '2.5px solid var(--accent-secondary)' : '2.5px solid transparent',
                cursor: 'pointer', fontSize: '0.85rem', transition: 'all 0.2s'
              }}
            >
              ECA Center
            </button>
          </div>

          {/* Conditional Sidebar Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
            {activeTab === 'chats' ? (
              <>
                {currentUser.role === 'student' && chats.length === 0 && (
                  <div style={{
                    textAlign: 'center', color: 'var(--text-muted)',
                    paddingTop: 40, fontSize: '0.85rem', lineHeight: 1.6,
                  }}>
                    <BookOpen size={32} color="var(--accent-primary)"
                      style={{ margin: '0 auto 12px', display: 'block', opacity: 0.4 }} />
                    No active sessions.<br />Start one from the right panel.
                  </div>
                )}
                {chats.map(chat => (
                  <div
                    key={chat.id}
                    onClick={() => setActiveChat(chat)}
                    style={{
                      padding: '13px 16px',
                      borderRadius: 12,
                      cursor: 'pointer',
                      marginBottom: 10,
                      background: activeChat?.id === chat.id ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)',
                      border: activeChat?.id === chat.id ? '1px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.06)',
                      transition: 'all 0.18s',
                    }}
                  >
                    <p style={{ fontWeight: 700, margin: 0, fontSize: '0.87rem' }}>
                      {chat.department}{profLabel(chat.department)}
                    </p>
                    <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                      {chat.year} · {chat.userName}
                    </p>
                  </div>
                ))}
              </>
            ) : (
              /* ECA Sidebar Panel Summary Stats */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pending Review</h4>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '4px', color: '#FCD34D' }}>
                    {ecaApplications.filter(a => a.status === 'Pending').length} Request(s)
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Approved Waivers</h4>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '4px', color: '#6EE7B7' }}>
                    {ecaApplications.filter(a => a.status === 'Approved').length} Approved
                  </div>
                </div>

                <div style={{ padding: '8px', fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                  <ShieldAlert size={14} style={{ verticalAlign: 'middle', marginRight: '6px', color: 'var(--accent-secondary)' }} />
                  <strong>ECA Guidelines</strong>: Provide original documents (like medical prescriptions or official hackathon participation certs) to obtain attendance exceptions.
                </div>
              </div>
            )}
          </div>

          {/* New session button (students only under chats tab) */}
          {currentUser.role === 'student' && activeTab === 'chats' && (
            <div style={{ padding: 14, borderTop: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
              <button
                className="btn-outline"
                onClick={() => setActiveChat(null)}
                style={{ width: '100%', justifyContent: 'center', fontSize: '0.83rem', padding: '9px' }}
              >
                + New Session
              </button>
            </div>
          )}
        </div>

        {/* ── Main panel ── */}
        <div className="custom-glass-panel" style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minHeight: 0,
          minWidth: 0,
        }}>

          {activeTab === 'chats' ? (
            /* ── CHATS TAB VIEW ── */
            !activeChat ? (
              <div style={{
                flex: 1, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                padding: 32,
              }}>
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{ width: '100%', maxWidth: 420 }}
                >
                  <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(139,92,246,0.1)',
                      border: '1px solid rgba(139,92,246,0.25)',
                      borderRadius: '50%', width: 64, height: 64, marginBottom: 18,
                    }}>
                      <MessageSquare size={28} color="var(--accent-primary)" />
                    </div>
                    <h1 style={{ fontSize: '1.8rem', marginBottom: 8 }}>
                      Academic <span className="gradient-text">Hub</span>
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6 }}>
                      Select your department and year to open a direct channel with your professor.
                    </p>
                  </div>

                  <div className="form-group" style={{ marginBottom: 20 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Calendar size={14} /> Department
                    </label>
                    <select
                      className="form-control"
                      value={selection.department}
                      onChange={(e) => setSelection({ ...selection, department: e.target.value })}
                    >
                      <option value="">Select Department</option>
                      {departments.map(d => (
                        <option key={d} value={d}>
                          {d}{departmentProfessors[d] ? ` — ${departmentProfessors[d]} Sir` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 28 }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <BookOpen size={14} /> Academic Year
                    </label>
                    <select
                      className="form-control"
                      value={selection.year}
                      onChange={(e) => setSelection({ ...selection, year: e.target.value })}
                    >
                      <option value="">Select Year</option>
                      {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>

                  <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={startChat}>
                    Open Session <ChevronRight size={18} />
                  </button>
                </motion.div>
              </div>
            ) : (
              <>
                <div style={{
                  padding: '15px 24px',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                  background: 'rgba(255,255,255,0.02)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  flexShrink: 0,
                }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
                      {activeChat.department}{profLabel(activeChat.department)} &nbsp;·&nbsp; {activeChat.year}
                    </h3>
                    <p style={{ margin: '3px 0 0', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Student: {activeChat.userName}
                    </p>
                  </div>
                  <button
                    className="btn-outline"
                    onClick={() => setActiveChat(null)}
                    style={{ padding: '6px 14px', fontSize: '0.78rem' }}
                  >
                    ← Back
                  </button>
                </div>

                {messages.some(m => m.isPinned) && (
                  <div style={{ padding: '10px 24px 0', flexShrink: 0 }}>
                    {messages.filter(m => m.isPinned).map(msg => (
                      <motion.div
                        key={`pin-${msg.id}`}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                          background: 'rgba(252,211,77,0.08)',
                          border: '1px solid rgba(252,211,77,0.22)',
                          borderRadius: 10, padding: '10px 14px', marginBottom: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#FCD34D', fontSize: '0.7rem', fontWeight: 700, marginBottom: 4 }}>
                          <Pin size={11} fill="#FCD34D" /> PINNED
                        </div>
                        <p style={{ margin: 0, fontSize: '0.87rem' }}>{msg.content}</p>
                      </motion.div>
                    ))}
                  </div>
                )}

                <div style={{
                  flex: 1, overflowY: 'auto',
                  padding: '20px 24px',
                  display: 'flex', flexDirection: 'column', gap: 14,
                  minHeight: 0,
                }}>
                  <AnimatePresence>
                    {messages.map((msg) => {
                      const isAdmin = msg.senderRole === 'admin';
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, x: isAdmin ? 14 : -14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.18 }}
                          style={{
                            alignSelf: isAdmin ? 'flex-end' : 'flex-start',
                            maxWidth: '68%',
                            display: 'flex', flexDirection: 'column',
                            alignItems: isAdmin ? 'flex-end' : 'flex-start',
                          }}
                        >
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                            <User size={10} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                            {msg.senderName}
                            <span style={{ marginLeft: 4, opacity: 0.6 }}>({isAdmin ? 'Admin' : 'Student'})</span>
                          </div>
                          <div style={{
                            background: isAdmin
                              ? 'linear-gradient(135deg, var(--accent-secondary), #0891b2)'
                              : 'rgba(255,255,255,0.06)',
                            padding: '11px 16px',
                            borderRadius: isAdmin ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
                            position: 'relative',
                            border: isAdmin ? 'none' : '1px solid rgba(255,255,255,0.08)',
                            fontSize: '0.9rem', lineHeight: 1.5, wordBreak: 'break-word',
                          }}>
                            {msg.content}
                            {currentUser.role === 'admin' && (
                              <button
                                onClick={() => togglePin(msg.id, msg.isPinned)}
                                title={msg.isPinned ? 'Unpin' : 'Pin'}
                                style={{
                                  position: 'absolute',
                                  [isAdmin ? 'left' : 'right']: -28,
                                  top: '50%', transform: 'translateY(-50%)',
                                  background: 'transparent', border: 'none',
                                  cursor: 'pointer', padding: 0,
                                  color: msg.isPinned ? '#FCD34D' : 'rgba(255,255,255,0.25)',
                                }}
                              >
                                {msg.isPinned ? <PinOff size={15} /> : <Pin size={15} />}
                              </button>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  <div ref={chatEndRef} />
                </div>

                <form
                  onSubmit={sendMessage}
                  style={{
                    padding: '14px 24px',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    background: 'rgba(255,255,255,0.01)',
                    display: 'flex', gap: 12, flexShrink: 0, alignItems: 'center',
                  }}
                >
                  <input
                    type="text"
                    className="form-control"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your message…"
                    style={{ flex: 1, margin: 0 }}
                  />
                  <button type="submit" className="btn-primary" style={{ padding: '13px 18px', flexShrink: 0 }}>
                    <Send size={18} />
                  </button>
                </form>
              </>
            )
          ) : (
            /* ── ECA HUB TAB VIEW ── */
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)', flexShrink: 0 }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Award size={20} color="var(--accent-secondary)" /> Extra-Curricular Attendance (ECA) Waiver Center
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Submit certificates and medical documents to verify absence waivers.
                </p>
              </div>

              {currentUser.role === 'student' ? (
                /* STUDENT INTERFACE (Grid Split: Apply Form left, History logs right) */
                <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '20px', padding: '24px', flex: 1, overflowY: 'auto', boxSizing: 'border-box' }}>
                  
                  {/* Left Column: Waiver Application Form */}
                  <div className="custom-glass-panel" style={{ padding: '24px', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '16px', height: 'fit-content' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={18} color="var(--accent-secondary)" /> File Absence Waiver
                    </h4>

                    <form onSubmit={handleEcaSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Absence Category</label>
                        <select 
                          className="form-control"
                          value={newEca.reason}
                          onChange={e => setNewEca(prev => ({ ...prev, reason: e.target.value }))}
                        >
                          <option value="Hackathon Event">Hackathon Event</option>
                          <option value="Medical Emergency">Medical Emergency</option>
                        </select>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Start Date</label>
                          <input 
                            type="date"
                            className="form-control"
                            value={newEca.startDate}
                            onChange={e => setNewEca(prev => ({ ...prev, startDate: e.target.value }))}
                            required
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">End Date</label>
                          <input 
                            type="date"
                            className="form-control"
                            value={newEca.endDate}
                            onChange={e => setNewEca(prev => ({ ...prev, endDate: e.target.value }))}
                            required
                          />
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Supporting Verification Document</label>
                        <div style={{ position: 'relative' }}>
                          <input 
                            type="file"
                            id="eca-doc-file"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                          />
                          <label 
                            htmlFor="eca-doc-file"
                            style={{
                              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                              background: 'rgba(0,0,0,0.2)', border: '1.5px dashed rgba(255,255,255,0.15)',
                              borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'all 0.2s'
                            }}
                            onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent-secondary)'}
                            onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'}
                          >
                            <UploadCloud size={24} color="var(--accent-secondary)" style={{ marginBottom: '6px' }} />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {newEca.document ? '✓ Document Loaded Successfully' : 'Upload certificate or prescription (Max 2MB)'}
                            </span>
                          </label>
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Detailed Notes / Description</label>
                        <textarea 
                          className="form-control"
                          rows="3"
                          placeholder="Provide details regarding the event or medical issue..."
                          value={newEca.details}
                          onChange={e => setNewEca(prev => ({ ...prev, details: e.target.value }))}
                          required
                        />
                      </div>

                      <button type="submit" className="btn-primary" disabled={ecaLoading} style={{ width: '100%', justifyContent: 'center' }}>
                        {ecaLoading ? 'Submitting Application...' : 'Submit Application'}
                      </button>

                    </form>
                  </div>

                  {/* Right Column: History of Submissions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%', overflowY: 'auto' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={18} color="var(--accent-primary)" /> My Applications Log
                    </h4>

                    {ecaApplications.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginTop: '20px' }}>
                        No attendance waiver requests filed.
                      </p>
                    ) : (
                      ecaApplications.map(app => (
                        <div 
                          key={app.id} 
                          className="custom-glass-panel" 
                          style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '8px', border: '1px solid rgba(255,255,255,0.04)' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ 
                              fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', padding: '3px 8px', borderRadius: '12px',
                              background: app.reason.includes('Hackathon') ? 'rgba(139, 92, 246, 0.15)' : 'rgba(236, 72, 153, 0.15)',
                              color: app.reason.includes('Hackathon') ? '#A78BFA' : '#F472B6'
                            }}>
                              {app.reason}
                            </span>
                            <span style={{ 
                              fontSize: '0.72rem', padding: '3px 8px', borderRadius: '8px', fontWeight: 700,
                              background: app.status === 'Approved' ? 'rgba(16, 185, 129, 0.12)' : app.status === 'Rejected' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                              color: app.status === 'Approved' ? '#6EE7B7' : app.status === 'Rejected' ? '#FCA5A5' : '#FCD34D',
                              border: `1px solid ${app.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : app.status === 'Rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                            }}>
                              {app.status}
                            </span>
                          </div>

                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            Period: <strong>{app.startDate}</strong> to <strong>{app.endDate}</strong>
                          </div>

                          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-main)', opacity: 0.9 }}>
                            {app.details}
                          </p>

                          {app.document && (
                            <button 
                              className="btn-outline"
                              onClick={() => { setPreviewDoc(app.document); }}
                              style={{ padding: '4px 8px', fontSize: '0.72rem', width: 'fit-content', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}
                            >
                              <Eye size={12} /> View Certificate Attachment
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                </div>
              ) : (
                /* ADMIN MODERATION PANEL */
                <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Inbox size={18} color="var(--accent-secondary)" /> Review Pending Requests
                    </h4>

                    {ecaApplications.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginTop: '20px' }}>
                        No student ECA waiver applications submitted.
                      </p>
                    ) : (
                      ecaApplications.map(app => (
                        <div 
                          key={app.id} 
                          className="custom-glass-panel" 
                          style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '12px', border: '1px solid rgba(255,255,255,0.04)' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{app.userName}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Applied on {new Date(app.date).toLocaleDateString()}</div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <span style={{ 
                                fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', padding: '3px 8px', borderRadius: '12px',
                                background: app.reason.includes('Hackathon') ? 'rgba(139, 92, 246, 0.15)' : 'rgba(236, 72, 153, 0.15)',
                                color: app.reason.includes('Hackathon') ? '#A78BFA' : '#F472B6'
                              }}>
                                {app.reason}
                              </span>
                              
                              <span style={{ 
                                fontSize: '0.72rem', padding: '3px 8px', borderRadius: '8px', fontWeight: 700,
                                background: app.status === 'Approved' ? 'rgba(16, 185, 129, 0.12)' : app.status === 'Rejected' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                                color: app.status === 'Approved' ? '#6EE7B7' : app.status === 'Rejected' ? '#FCA5A5' : '#FCD34D',
                                border: `1px solid ${app.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : app.status === 'Rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                              }}>
                                {app.status}
                              </span>
                            </div>
                          </div>

                          <div style={{ padding: '10px', background: 'rgba(0,0,0,0.15)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                              Absence Window: <strong>{app.startDate}</strong> to <strong>{app.endDate}</strong>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-main)' }}>
                              {app.details}
                            </p>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                            {app.document ? (
                              <button 
                                className="btn-outline"
                                onClick={() => { setPreviewDoc(app.document); }}
                                style={{ padding: '6px 12px', fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                              >
                                <Eye size={13} /> View Verification Certificate
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No document attached</span>
                            )}

                            {app.status === 'Pending' && (
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button 
                                  onClick={() => handleEcaStatus(app.id, 'Rejected')}
                                  className="btn-outline"
                                  style={{ padding: '6px 12px', fontSize: '0.76rem', color: '#FB7185', borderColor: 'rgba(251, 113, 133, 0.2)', display: 'flex', alignItems: 'center', gap: '4px' }}
                                  title="Reject waiver"
                                >
                                  <X size={14} /> Reject
                                </button>
                                <button 
                                  onClick={() => handleEcaStatus(app.id, 'Approved')}
                                  className="btn-primary"
                                  style={{ padding: '6px 12px', fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                                  title="Approve waiver"
                                >
                                  <Check size={14} /> Approve
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Attachment Image Preview Modal Overlay */}
      <AnimatePresence>
        {previewDoc && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewDoc(null)}
            style={{
              position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
              background: 'rgba(0,0,0,0.85)', zIndex: 3000, display: 'flex',
              alignItems: 'center', justifyContent: 'center', padding: '20px'
            }}
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="custom-glass-panel"
              style={{ maxWidth: '600px', width: '100%', padding: '20px', position: 'relative' }}
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setPreviewDoc(null)}
                style={{
                  position: 'absolute', top: '15px', right: '15px', background: 'transparent',
                  border: 'none', color: 'var(--text-muted)', cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem' }}>Verification Document</h3>
              <img 
                src={previewDoc} 
                alt="Verification Document" 
                style={{ width: '100%', height: 'auto', maxHeight: '450px', objectFit: 'contain', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }} 
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Academics;
