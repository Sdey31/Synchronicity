import React, { useState, useContext, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { Rocket, GraduationCap, ShieldCheck, ArrowRight, Zap, User, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import RobotMascot from '../components/RobotMascot';

const CuteRoboCampusLogo = () => {
  return (
    <motion.div
      animate={{
        y: [0, -8, 0],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        marginBottom: '15px',
      }}
    >
      {/* Background Neon Glow */}
      <div style={{
        position: 'absolute',
        width: '120px',
        height: '120px',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.25) 0%, transparent 70%)',
        filter: 'blur(12px)',
        zIndex: 0,
      }} />

      <svg
        width="105"
        height="105"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter: 'drop-shadow(0 0 12px rgba(139, 92, 246, 0.45))',
          overflow: 'visible',
          zIndex: 1,
        }}
      >
        <defs>
          <linearGradient id="roboGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <radialGradient id="screenGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#0B091A" />
          </radialGradient>
        </defs>

        {/* Ear Antennas */}
        <rect x="16" y="44" width="8" height="16" rx="4" fill="url(#roboGrad)" />
        <rect x="76" y="44" width="8" height="16" rx="4" fill="url(#roboGrad)" />
        <circle cx="20" cy="44" r="3.5" fill="#06B6D4" style={{ animation: 'rbt-glow 1.5s infinite alternate' }} />
        <circle cx="80" cy="44" r="3.5" fill="#06B6D4" style={{ animation: 'rbt-glow 1.5s infinite alternate 0.3s' }} />

        {/* Main Head */}
        <rect x="22" y="32" width="56" height="46" rx="16" fill="url(#roboGrad)" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" />

        {/* Face Screen */}
        <rect x="28" y="38" width="44" height="32" rx="10" fill="url(#screenGrad)" stroke="#8B5CF6" strokeWidth="1" strokeOpacity="0.4" />

        {/* Glowing Eyes */}
        <motion.ellipse
          animate={{ scaleY: [1, 0.1, 1] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2.2 }}
          cx="40"
          cy="52"
          rx="5"
          ry="5"
          fill="#06B6D4"
        />
        <motion.ellipse
          animate={{ scaleY: [1, 0.1, 1] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2.2 }}
          cx="60"
          cy="52"
          rx="5"
          ry="5"
          fill="#06B6D4"
        />
        <circle cx="41.5" cy="50.5" r="1.2" fill="#fff" />
        <circle cx="61.5" cy="50.5" r="1.2" fill="#fff" />

        {/* Happy Mouth */}
        <path d="M 44 60 Q 50 66 56 60" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Cheeks Blush */}
        <circle cx="34" cy="58" r="2.5" fill="#EC4899" fillOpacity="0.6" />
        <circle cx="66" cy="58" r="2.5" fill="#EC4899" fillOpacity="0.6" />

        {/* Cute Graduation Cap (Campus Theme!) */}
        <g style={{ transform: 'translate(0px, -4px)' }}>
          {/* Cap Base */}
          <path d="M 36 32 L 64 32 L 60 28 L 40 28 Z" fill="#1E1B4B" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
          {/* Mortarboard Diamond */}
          <path d="M 50 14 L 82 23 L 50 32 L 18 23 Z" fill="#0B091A" stroke="#8B5CF6" strokeWidth="1.5" />
          {/* Tassel */}
          <path d="M 50 23 L 74 27 L 76 38" stroke="#FCD34D" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <circle cx="76" cy="38" r="2" fill="#FCD34D" />
        </g>
      </svg>
    </motion.div>
  );
};

const Landing = () => {
  const { login } = useContext(AuthContext);
  const [portal, setPortal] = useState(''); // 'student' or 'admin'
  const [authMode, setAuthMode] = useState('signin'); // 'signin', 'signup', 'forgot-password', 'verify-otp'
  const [isLoading, setIsLoading] = useState(false);
  const [robotStatus, setRobotStatus] = useState('neutral');
  const [robotMessage, setRobotMessage] = useState('');

  // Password Recovery States
  const [showForgotPrompt, setShowForgotPrompt] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth out coordinate changes using spring physics
  const springConfig = { damping: 30, stiffness: 200, mass: 0.5 };
  const bgX = useSpring(mouseX, springConfig);
  const bgY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX - innerWidth / 2) / 35; // Move up to ~25px
      const y = (e.clientY - innerHeight / 2) / 35;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const { name, email, password } = formData;

    if (!email || !password || (authMode === 'signup' && !name)) {
      toast.error('Please fill all required fields.');
      return;
    }

    setIsLoading(true);
    setRobotStatus('neutral');

    // Pre-flight validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setRobotStatus('error');
      setRobotMessage('Transmission failed. Email format is irregular!');
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setRobotStatus('error');
      setRobotMessage('Security alert. Password must be at least 6 characters!');
      setIsLoading(false);
      return;
    }

    try {
      const endpoint = authMode === 'signup' ? '/api/auth/register' : '/api/auth/login';
      const body = authMode === 'signup'
        ? { name, email, password, role: portal }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        setRobotStatus('error');
        throw new Error('Backend server is offline! Use: npm run dev:full');
      }

      const data = await res.json();
      if (!res.ok) {
        setRobotStatus('error');
        throw new Error(data.error || 'Invalid email or password.');
      }

      // Role enforcement
      if (data.role !== portal) {
        setRobotStatus('error');
        throw new Error(`Unauthorized. This is the ${portal} portal.`);
      }

      setRobotStatus('success');
      setRobotMessage(authMode === 'signup' ? 'Authentication secured! Welcome to FixIt.' : `Neural link established! Welcome back, ${data.name}.`);

      setTimeout(() => {
        toast.success(authMode === 'signup' ? 'Account created!' : `Welcome, ${data.name}!`);
        login(data);
      }, 1000);
    } catch (err) {
      setRobotStatus('error');
      if (authMode === 'signin') {
        setShowForgotPrompt(true);
        setRobotMessage("Neural mismatch. Wrong password? Reset option is now active below.");
      } else {
        setRobotMessage(err.message || 'Authentication failed.');
      }
      toast.error(err.message || 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!recoveryEmail) {
      toast.error('Please input your registered email address.');
      return;
    }
    setIsLoading(true);
    setRobotStatus('neutral');
    setRobotMessage('Generating unique security code for verification...');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoveryEmail })
      });
      const data = await res.json();
      if (!res.ok) {
        setRobotStatus('error');
        setRobotMessage(data.error || 'Failed to dispatch security code.');
        throw new Error(data.error);
      }

      setRobotStatus('success');
      setRobotMessage('Security key dispatched successfully! Check your Gmail.');
      toast.success(data.message || 'Verification code sent to email.');
      setAuthMode('verify-otp');
    } catch (err) {
      setRobotStatus('error');
      toast.error(err.message || 'Failed to send OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otpCode || !newPassword || !confirmPassword) {
      toast.error('All security fields must be complete.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setRobotStatus('error');
      setRobotMessage('Password confirmation mismatch. Keys must be identical!');
      toast.error('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setRobotStatus('error');
      setRobotMessage('Security alert. New key must be at least 6 characters!');
      toast.error('Password is too short.');
      return;
    }

    setIsLoading(true);
    setRobotStatus('neutral');
    setRobotMessage('Re-encrypting security credentials...');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoveryEmail, otp: otpCode, password: newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setRobotStatus('error');
        setRobotMessage(data.error || 'Credential reset rejected.');
        throw new Error(data.error);
      }

      setRobotStatus('success');
      setRobotMessage('Credentials successfully updated. Secure link restored!');
      toast.success('Password successfully reset!');
      
      // Reset form variables
      setOtpCode('');
      setNewPassword('');
      setConfirmPassword('');
      setShowForgotPrompt(false);
      
      // Go back to Sign In
      setAuthMode('signin');
    } catch (err) {
      setRobotStatus('error');
      toast.error(err.message || 'Failed to reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>

      {/* Movable Parallax Background Layer */}
      <motion.div 
        style={{
          position: 'absolute',
          top: '-10%',
          left: '-10%',
          width: '120%',
          height: '120%',
          x: bgX,
          y: bgY,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        {/* Glow 1 */}
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '15%',
          width: '450px',
          height: '450px',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
        {/* Glow 2 */}
        <div style={{
          position: 'absolute',
          bottom: '15%',
          right: '10%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }} />
        
        {/* Floating tech background shapes/particles */}
        <div style={{ position: 'absolute', top: '15%', right: '25%', opacity: 0.15, fontSize: '4rem', fontWeight: 900, color: 'var(--accent-primary)', fontFamily: 'monospace' }}>{'</>'}</div>
        <div style={{ position: 'absolute', bottom: '25%', left: '20%', opacity: 0.12, fontSize: '5rem', fontWeight: 900, color: 'var(--accent-secondary)', fontFamily: 'monospace' }}>{'{ }'}</div>
        <div style={{ position: 'absolute', top: '45%', left: '8%', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-primary)', opacity: 0.3 }} />
        <div style={{ position: 'absolute', bottom: '35%', right: '12%', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--accent-secondary)', opacity: 0.3 }} />
        
        {/* Subtle grid mesh overlay */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, width: '100%', height: '100%',
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
          opacity: 0.8,
        }} />
      </motion.div>

      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        style={{ textAlign: 'center', marginBottom: '40px' }}
      >
        <CuteRoboCampusLogo />
        <h1 style={{ fontSize: '3.5rem', marginBottom: '8px' }}>Fix<span className="gradient-text">It</span></h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '400px' }}>
          The Campus Super-App. Zero friction, total transparency.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!portal ? (
          <motion.div
            key="portal-select"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <div
              className="custom-glass-panel hover-card"
              onClick={() => { setPortal('student'); setAuthMode('signin'); }}
              style={{ cursor: 'pointer', textAlign: 'center', width: '280px', padding: '40px 20px' }}
            >
              <GraduationCap size={48} color="var(--accent-primary)" style={{ margin: '0 auto 20px' }} />
              <h3>Student</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '10px' }}>For Students. Dispatch issues, earn credits, and connect.</p>
            </div>

            <div
              className="custom-glass-panel hover-card"
              onClick={() => { setPortal('admin'); setAuthMode('signin'); }}
              style={{ cursor: 'pointer', textAlign: 'center', width: '280px', padding: '40px 20px' }}
            >
              <ShieldCheck size={48} color="var(--accent-secondary)" style={{ margin: '0 auto 20px' }} />
              <h3>Admin</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '10px' }}>Authorized Command. Resolve anomalies and curate updates.</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="auth-form"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className="custom-glass-panel"
            style={{ width: '100%', maxWidth: '400px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
              <RobotMascot status={robotStatus} message={robotMessage} mode="hero" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <button
                type="button"
                className="btn-outline"
                onClick={() => { setPortal(''); setRobotStatus('neutral'); setRobotMessage(''); setShowForgotPrompt(false); }}
                style={{ padding: '8px', border: 'none' }}
              >
                &larr;
              </button>
              <h2 style={{ fontSize: '1.5rem', margin: 0 }}>
                {portal === 'student' ? 'Student' : 'Admin'} Portal
              </h2>
            </div>

            {/* Global Auth Toggle: Only show for students */}
            {portal === 'student' && (authMode === 'signin' || authMode === 'signup') ? (
              <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '4px', marginBottom: '30px' }}>
                <button
                  onClick={() => setAuthMode('signin')}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: authMode === 'signin' ? 'var(--accent-primary)' : 'transparent', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setAuthMode('signup')}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: authMode === 'signup' ? 'var(--accent-primary)' : 'transparent', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Sign Up
                </button>
              </div>
            ) : (authMode === 'forgot-password' || authMode === 'verify-otp') ? (
              <div style={{ textAlign: 'center', marginBottom: '30px', padding: '12px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)', color: 'var(--accent-primary)', fontWeight: 'bold', fontSize: '0.85rem' }}>
                🔑 Recovery Control Center
              </div>
            ) : (
              <div style={{ textAlign: 'center', marginBottom: '30px', padding: '12px', borderRadius: '12px', background: 'rgba(251, 113, 133, 0.1)', border: '1px solid rgba(251, 113, 133, 0.2)', color: '#FB7185', fontWeight: 'bold', fontSize: '0.85rem' }}>
                Authorized Personnel Only
              </div>
            )}

            {/* Render conditional password recovery forms or original forms */}
            {authMode === 'forgot-password' ? (
              <form onSubmit={handleSendOTP} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Mail size={16} /> Registered Email Address
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Enter your registered email..."
                    value={recoveryEmail}
                    onChange={e => setRecoveryEmail(e.target.value)}
                    required
                  />
                </div>
                
                <button type="submit" className="btn-primary" disabled={isLoading} style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                  {isLoading ? 'Transmitting Key...' : 'Generate & Send OTP'} <ArrowRight size={18} />
                </button>
                
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => { setAuthMode('signin'); setRobotStatus('neutral'); setRobotMessage(''); }}
                  style={{ width: '100%', border: 'none', background: 'transparent' }}
                >
                  Return to Sign In
                </button>
              </form>
            ) : authMode === 'verify-otp' ? (
              <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={16} /> Security OTP Key
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="6-digit verification code"
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Lock size={16} /> New Security Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Min 6 characters..."
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Lock size={16} /> Confirm Security Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Confirm password..."
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary" disabled={isLoading} style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                  {isLoading ? 'Updating Credentials...' : 'Finalize Password Reset'} <ArrowRight size={18} />
                </button>

                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => { setAuthMode('forgot-password'); setRobotStatus('neutral'); setRobotMessage(''); }}
                  style={{ width: '100%', border: 'none', background: 'transparent' }}
                >
                  Resend OTP Code
                </button>
              </form>
            ) : (
              <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {authMode === 'signup' && portal === 'student' && (
                  <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <User size={16} /> Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      placeholder="Alice Freeman"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Mail size={16} /> {portal === 'admin' ? 'Command Email' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder={portal === 'admin' ? 'subhamdey123@gmail.com' : 'alice@FixIt.edu'}
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                      <Lock size={16} /> {authMode === 'signup' ? 'Create Password' : 'Password'}
                    </label>
                    {authMode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => { setAuthMode('forgot-password'); setRecoveryEmail(formData.email); setRobotStatus('neutral'); setRobotMessage(''); }}
                        style={{ background: 'transparent', border: 'none', color: 'var(--accent-secondary)', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary" disabled={isLoading} style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                  {isLoading ? 'Decrypting...' : (authMode === 'signup' ? 'Create Account' : 'Engage Portal')} <ArrowRight size={18} />
                </button>

                {/* Wrong password prompt dynamically showing reset password button */}
                {authMode === 'signin' && showForgotPrompt && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    type="button"
                    onClick={() => { setAuthMode('forgot-password'); setRecoveryEmail(formData.email); setRobotStatus('neutral'); setRobotMessage(''); }}
                    className="btn-outline"
                    style={{
                      width: '100%',
                      borderColor: 'rgba(239, 68, 68, 0.4)',
                      background: 'rgba(239, 68, 68, 0.05)',
                      color: '#FCA5A5',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <Zap size={14} color="#EF4444" /> Recover Password with OTP
                  </motion.button>
                )}
              </form>
            )}

            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '24px' }}>
              <Zap size={14} style={{ verticalAlign: 'middle', marginRight: '4px', color: '#FCD34D' }} />
              Secure Neural Access
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Landing;
