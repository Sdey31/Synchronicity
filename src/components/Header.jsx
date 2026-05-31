/* eslint-disable react/prop-types */
import React, { useContext, useEffect, useState, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Rocket, LogOut, Zap, Sun, Moon } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── keyframe injected once ─── */
const injectKeyframes = () => {
  if (document.getElementById('profile-kf')) return;
  const s = document.createElement('style');
  s.id = 'profile-kf';
  s.textContent = `
    @keyframes profileSlideIn {
      from { opacity:0; transform: translateY(-12px) scale(0.96); }
      to   { opacity:1; transform: translateY(0)     scale(1); }
    }
  `;
  document.head.appendChild(s);
};

const BRANCHES = [
  'Computer Science', 'Information Technology', 'Electronics & Communication',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering',
  'Biotechnology', 'Chemical Engineering', 'Other',
];

const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

const roleColor = (role) =>
  role === 'admin' ? 'var(--accent-secondary)' : 'var(--accent-primary)';

/* ═══════════════════════════════════════
   InfoRow – read-only field
═══════════════════════════════════════ */
const InfoRow = ({ icon, label, value, valueColor }) => (
  <div>
    <div style={{
      fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600,
      textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5,
    }}>
      {icon} {label}
    </div>
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 10, padding: '9px 14px',
      fontSize: '0.88rem', color: valueColor || '#e2e8f0',
      fontWeight: 500, wordBreak: 'break-all',
    }}>
      {value || <span style={{ color: 'var(--text-muted)' }}>—</span>}
    </div>
  </div>
);

/* ═══════════════════════════════════════
   Profile Dropdown
═══════════════════════════════════════ */
const ProfileDropdown = ({ currentUser, onLogout, setCurrentUser }) => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', branch: '', avatar: '' });
  const fileRef = useRef();
  const wrapRef = useRef();

  useEffect(() => { injectKeyframes(); }, []);

  useEffect(() => {
    if (currentUser) {
      setForm({
        name: currentUser.name || '',
        branch: currentUser.branch || '',
        avatar: currentUser.avatar || '',
      });
    }
  }, [currentUser]);

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(f => ({ ...f, avatar: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, branch: form.branch, avatar: form.avatar }),
      });
      const updated = await res.json();
      const merged = { ...currentUser, ...updated };
      setCurrentUser(merged);
      localStorage.setItem('FixIt_user', JSON.stringify(merged));
      setEditing(false);
    } catch (err) {
      console.error('Profile save error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setForm({
      name: currentUser?.name || '',
      branch: currentUser?.branch || '',
      avatar: currentUser?.avatar || '',
    });
  };

  const avatarSrc = form.avatar || currentUser?.avatar || '';
  const color = roleColor(currentUser?.role);

  return (
    <div ref={wrapRef} style={{ position: 'relative', flexShrink: 0 }}>
      {/* ── Avatar chip ── */}
      <button
        id="profile-avatar-btn"
        onClick={() => setOpen(o => !o)}
        style={{
          width: 42, height: 42, borderRadius: '50%',
          border: `2px solid ${color}`,
          background: avatarSrc ? 'transparent' : `linear-gradient(135deg, ${color}88, #0f0f1a)`,
          cursor: 'pointer', padding: 0, overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 16px ${color}55`,
          transition: 'box-shadow 0.25s, transform 0.15s',
        }}
        onMouseOver={e => { e.currentTarget.style.boxShadow = `0 0 28px ${color}88`; e.currentTarget.style.transform = 'scale(1.06)'; }}
        onMouseOut={e => { e.currentTarget.style.boxShadow = `0 0 16px ${color}55`; e.currentTarget.style.transform = 'scale(1)'; }}
        title="My Profile"
      >
        {avatarSrc
          ? <img src={avatarSrc} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <span style={{ color: '#fff', fontWeight: 800, fontSize: '0.82rem', pointerEvents: 'none' }}>
            {getInitials(currentUser?.name)}
          </span>
        }
      </button>

      {/* ── Slide-in panel ── */}
      {open && (
        <div
          id="profile-panel"
          style={{
            position: 'fixed', top: 70, right: 20,
            width: 340,
            background: 'var(--dropdown-bg)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            border: `1px solid ${color}30`,
            borderRadius: 24,
            boxShadow: `0 32px 80px rgba(0,0,0,0.7), 0 0 60px ${color}18`,
            zIndex: 4000,
            overflow: 'hidden',
            animation: 'profileSlideIn 0.28s cubic-bezier(0.34,1.15,0.64,1)',
          }}
        >
          {/* ── Header section ── */}
          <div style={{
            background: `linear-gradient(160deg, ${color}20 0%, transparent 60%)`,
            padding: '28px 24px 22px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
          }}>
            {/* Photo */}
            <div style={{ position: 'relative', marginBottom: 4 }}>
              <div style={{
                width: 90, height: 90, borderRadius: '50%',
                border: `3px solid ${color}`,
                boxShadow: `0 0 32px ${color}55`,
                overflow: 'hidden',
                background: `linear-gradient(135deg, ${color}44, #0d0b1e)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {avatarSrc
                  ? <img src={avatarSrc} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ color: '#fff', fontWeight: 800, fontSize: '2rem' }}>
                    {getInitials(currentUser?.name)}
                  </span>
                }
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                title="Upload photo"
                style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 30, height: 30, borderRadius: '50%',
                  background: color,
                  border: '2px solid #08061a',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 0 12px ${color}99`,
                  fontSize: '0.8rem',
                }}
              >📷</button>
              <input
                ref={fileRef} type="file" accept="image/*"
                onChange={handlePhoto} style={{ display: 'none' }}
              />
            </div>

            {/* Name */}
            {editing ? (
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: `1px solid ${color}66`,
                  borderRadius: 10, padding: '8px 14px',
                  color: '#fff', fontSize: '1rem', fontWeight: 700,
                  width: '100%', textAlign: 'center',
                  fontFamily: 'inherit', outline: 'none',
                }}
              />
            ) : (
              <h3 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: '#fff' }}>
                {currentUser?.name || 'Unknown User'}
              </h3>
            )}

            {/* Role badge */}
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: `${color}20`,
              border: `1px solid ${color}44`,
              borderRadius: 20, padding: '4px 14px',
              fontSize: '0.76rem', fontWeight: 700, color,
              letterSpacing: '0.03em',
            }}>
              {currentUser?.role === 'admin' ? '🛡️ Administrator' : '🎓 Student'}
            </span>
          </div>

          {/* ── Info fields ── */}
          <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <InfoRow icon="✉️" label="Email" value={currentUser?.email} />

            {/* Branch — editable */}
            <div>
              <div style={{
                fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5,
              }}>
                🏫 Branch / Department
              </div>
              {editing ? (
                <select
                  value={form.branch}
                  onChange={e => setForm(f => ({ ...f, branch: e.target.value }))}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.07)',
                    border: `1px solid ${color}55`,
                    borderRadius: 10, padding: '9px 14px',
                    color: '#fff', fontSize: '0.88rem',
                    fontFamily: 'inherit', outline: 'none',
                  }}
                >
                  <option value="" style={{ background: 'var(--dropdown-bg)', color: 'var(--text-main)' }}>Select branch…</option>
                  {BRANCHES.map(b => (
                    <option key={b} value={b} style={{ background: 'var(--dropdown-bg)', color: 'var(--text-main)' }}>{b}</option>
                  ))}
                </select>
              ) : (
                <div style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 10, padding: '9px 14px',
                  fontSize: '0.88rem',
                  color: form.branch ? '#e2e8f0' : 'var(--text-muted)',
                }}>
                  {form.branch || 'Not set — click Edit to add'}
                </div>
              )}
            </div>

            {currentUser?.role === 'student' && (
              <InfoRow icon="⚡" label="Neural Credits" value={`${currentUser?.credits ?? 0} NC`} valueColor="#FCD34D" />
            )}

            <InfoRow icon="🔑" label="Account Type" value={currentUser?.role === 'admin' ? 'Administrator' : 'Student'} valueColor={color} />
          </div>

          {/* ── Actions ── */}
          <div style={{ padding: '4px 22px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {editing ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  style={{
                    flex: 1, padding: '11px 0', borderRadius: 12, border: 'none',
                    background: `linear-gradient(135deg, ${color}, #4F46E5)`,
                    color: '#fff', fontWeight: 700,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    fontSize: '0.88rem', fontFamily: 'inherit',
                    boxShadow: `0 4px 20px ${color}44`,
                    opacity: saving ? 0.7 : 1,
                    transition: 'opacity 0.2s',
                  }}
                >
                  {saving ? '⏳ Saving…' : '✅ Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  style={{
                    padding: '11px 16px', borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'transparent', color: 'var(--text-muted)',
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.88rem',
                  }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditing(true)}
                style={{
                  width: '100%', padding: '11px', borderRadius: 12,
                  border: `1px solid ${color}44`,
                  background: `${color}12`,
                  color, fontWeight: 700, cursor: 'pointer',
                  fontSize: '0.88rem', fontFamily: 'inherit',
                  transition: 'background 0.2s',
                }}
                onMouseOver={e => e.currentTarget.style.background = `${color}22`}
                onMouseOut={e => e.currentTarget.style.background = `${color}12`}
              >
                ✏️ Edit Profile
              </button>
            )}

            <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />

            <button
              id="logout-btn"
              onClick={onLogout}
              style={{
                width: '100%', padding: '11px', borderRadius: 12,
                border: '1px solid rgba(239,68,68,0.25)',
                background: 'rgba(239,68,68,0.08)',
                color: '#FCA5A5', fontWeight: 700, cursor: 'pointer',
                fontSize: '0.88rem', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'background 0.2s',
              }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
              onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════
   CreditsDisplay Component with Burst Particle effects & Count-up XP levels
═══════════════════════════════════════ */
const CreditsDisplay = ({ credits = 0 }) => {
  const [prevCredits, setPrevCredits] = useState(credits);
  const [coins, setCoins] = useState([]);
  const [displayCredits, setDisplayCredits] = useState(credits);
  const [levelUp, setLevelUp] = useState(false);

  // Level logic: Level = floor(credits / 100) + 1. Progress = credits % 100.
  const level = Math.floor(credits / 100) + 1;
  const progress = credits % 100;

  useEffect(() => {
    if (credits > prevCredits) {
      // 1. Trigger coin burst
      const newCoins = Array.from({ length: 6 }).map((_, i) => ({
        id: Math.random(),
        angle: (i * 360) / 6 + Math.random() * 20,
        distance: 40 + Math.random() * 30,
      }));
      setCoins(newCoins);
      setTimeout(() => setCoins([]), 1000);

      // 2. Count up credits
      let start = displayCredits;
      const end = credits;
      const duration = 800; // ms
      const stepTime = Math.max(Math.floor(duration / (end - start)), 15);
      const timer = setInterval(() => {
        start += 1;
        setDisplayCredits(start);
        if (start >= end) {
          clearInterval(timer);
        }
      }, stepTime);

      // 3. Level up check
      const oldLevel = Math.floor(prevCredits / 100) + 1;
      const newLevel = Math.floor(credits / 100) + 1;
      if (newLevel > oldLevel) {
        setLevelUp(true);
        setTimeout(() => setLevelUp(false), 2000);
      }

      setPrevCredits(credits);
    } else if (credits < prevCredits) {
      // Direct update on decrease
      setDisplayCredits(credits);
      setPrevCredits(credits);
    }
  }, [credits]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        
        {/* Credits Badge with spring zoom on credits increase */}
        <motion.div
          animate={credits > prevCredits ? { scale: [1, 1.25, 1] } : {}}
          transition={{ type: 'spring', stiffness: 200, damping: 10 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(252,211,77,0.1)',
            color: '#FCD34D',
            padding: '5px 12px',
            borderRadius: 20,
            fontWeight: 700,
            fontSize: '0.83rem',
            border: '1px solid rgba(252,211,77,0.2)',
            position: 'relative',
            boxShadow: credits > prevCredits ? '0 0 15px rgba(252,211,77,0.4)' : 'none',
          }}
        >
          <Zap size={15} color="#FCD34D" style={{ animation: 'rbt-glow 2s infinite' }} />
          <span>{displayCredits} NC</span>

          {/* Level text */}
          <span style={{ fontSize: '0.7rem', opacity: 0.8, borderLeft: '1px solid rgba(252,211,77,0.3)', paddingLeft: 6, marginLeft: 2 }}>
            Lvl {level}
          </span>

          {/* Coins Burst Particles */}
          <AnimatePresence>
            {coins.map((coin) => {
              const rad = (coin.angle * Math.PI) / 180;
              const targetX = Math.cos(rad) * coin.distance;
              const targetY = Math.sin(rad) * coin.distance;

              return (
                <motion.div
                  key={coin.id}
                  initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                  animate={{
                    opacity: 0,
                    scale: [1, 1.2, 0.4],
                    x: targetX,
                    y: targetY,
                    rotate: 360,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    top: '30%',
                    left: '40%',
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: '#FCD34D',
                    boxShadow: '0 0 8px #FCD34D',
                    pointerEvents: 'none',
                    zIndex: 100,
                  }}
                />
              );
            })}
          </AnimatePresence>

          {/* Level Up Celebration Text */}
          <AnimatePresence>
            {levelUp && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.6 }}
                animate={{ opacity: 1, y: -25, scale: 1 }}
                exit={{ opacity: 0, y: -40 }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '10%',
                  background: 'linear-gradient(135deg, #10B981, #059669)',
                  color: '#fff',
                  fontSize: '0.75rem',
                  fontWeight: 900,
                  padding: '3px 8px',
                  borderRadius: 10,
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                  whiteSpace: 'nowrap',
                  zIndex: 200,
                }}
              >
                LEVEL UP! 🚀
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Progress/XP Bar below Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100px', pointerEvents: 'none' }}>
        <div style={{
          width: '100%',
          height: '4px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: 2,
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.05)',
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 80, damping: 12 }}
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, #FCD34D, #F59E0B)',
              borderRadius: 2,
            }}
          />
        </div>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>{progress}%</span>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════
   Main Header
═══════════════════════════════════════ */
const Header = () => {
  const { currentUser, logout, setCurrentUser, theme, toggleTheme } = useContext(AuthContext);
  const navigate = useNavigate();

  // Poll for live credit updates
  useEffect(() => {
    if (currentUser?.role === 'student' && currentUser?.id) {
      const iv = setInterval(async () => {
        try {
          const res = await fetch(`/api/users/${currentUser.id}`);
          const data = await res.json();
          if (data && data.credits !== currentUser.credits) {
            setCurrentUser(prev => ({ ...prev, credits: data.credits }));
          }
        } catch (err) { console.error(err); }
      }, 5000);
      return () => clearInterval(iv);
    }
  }, [currentUser?.role, currentUser?.id, setCurrentUser, currentUser?.credits]);

  const handleLogout = () => { logout(); navigate('/'); };

  const nl = (active, c) => ({
    color: active ? c : 'var(--text-main)',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.88rem',
    transition: 'color 0.2s',
  });

  const c1 = 'var(--accent-primary)';
  const c2 = 'var(--accent-secondary)';

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, width: '100%',
      padding: '13px 0',
      background: 'var(--header-bg)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--header-border)',
      zIndex: 1000,
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

        {/* Logo */}
        <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <Rocket size={30} color="var(--accent-primary)" />
          <span style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-1px', color: '#fff' }}>
            Fix<span className="gradient-text">It</span>
          </span>
        </NavLink>

        {/* Nav links */}
        <nav style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
          <NavLink to="/feed" style={({ isActive }) => nl(isActive, currentUser?.role === 'admin' ? c2 : c1)}>Dashboard</NavLink>
          {currentUser?.role === 'admin' ? (<>
            <NavLink to="/admin" style={({ isActive }) => nl(isActive, c2)}>Central Command</NavLink>
            <NavLink to="/events" style={({ isActive }) => nl(isActive, c2)}>Event Hub</NavLink>
            <NavLink to="/buzz" style={({ isActive }) => nl(isActive, c2)}>Campus Buzz</NavLink>
            <NavLink to="/consensus" style={({ isActive }) => nl(isActive, c2)}>Consensus</NavLink>
            <NavLink to="/academics" style={({ isActive }) => nl(isActive, c2)}>Academics</NavLink>
          </>) : (<>
            <NavLink to="/student" style={({ isActive }) => nl(isActive, c1)}>Dispatch Console</NavLink>
            <NavLink to="/events" style={({ isActive }) => nl(isActive, c1)}>Event Hub</NavLink>
            <NavLink to="/library" style={({ isActive }) => nl(isActive, c1)}>Smart Library</NavLink>
            <NavLink to="/Leaderboard" style={({ isActive }) => nl(isActive, c1)}>Rewards</NavLink>
            <NavLink to="/canteen" style={({ isActive }) => nl(isActive, c1)}>Canteen</NavLink>
            <NavLink to="/buzz" style={({ isActive }) => nl(isActive, c1)}>Campus Buzz</NavLink>
            <NavLink to="/consensus" style={({ isActive }) => nl(isActive, c1)}>Consensus</NavLink>
            <NavLink to="/academics" style={({ isActive }) => nl(isActive, c1)}>Academics</NavLink>
          </>)}
        </nav>

        {/* Right controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {currentUser?.role === 'student' && (
            <CreditsDisplay credits={currentUser.credits} />
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--panel-border)',
              borderRadius: '50%',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-main)',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            title={theme === 'dark' ? "Switch to Bright Mode" : "Switch to Dark Mode"}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <ProfileDropdown
            currentUser={currentUser}
            onLogout={handleLogout}
            setCurrentUser={setCurrentUser}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
