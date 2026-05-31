import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut } from 'lucide-react';

/* ─────────────────────────────────────────
   Pure-CSS animated cute robot  
   (no framer-motion on SVG children)
───────────────────────────────────────── */

const ROBOT_CSS = `
@keyframes rbt-blink {
  0%,90%,100% { transform: scaleY(1); }
  95%          { transform: scaleY(0.08); }
}
@keyframes rbt-float {
  0%,100% { transform: translateY(0px); }
  50%     { transform: translateY(-10px); }
}
@keyframes rbt-shake {
  0%,100% { transform: translateX(0); }
  20%     { transform: translateX(-7px); }
  40%     { transform: translateX(7px); }
  60%     { transform: translateX(-7px); }
  80%     { transform: translateX(7px); }
}
@keyframes rbt-bounce {
  0%,100% { transform: scale(1) rotate(0deg); }
  25%     { transform: scale(1.08) rotate(-3deg); }
  75%     { transform: scale(1.08) rotate(3deg); }
}
@keyframes rbt-led {
  0%,100% { opacity:0.8; }
  50%     { opacity:0.2; }
}
@keyframes rbt-arm-l {
  0%,100% { transform: rotate(-4deg); }
  50%     { transform: rotate(4deg); }
}
@keyframes rbt-arm-r {
  0%,100% { transform: rotate(4deg); }
  50%     { transform: rotate(-4deg); }
}
@keyframes rbt-wave-l {
  0%,100% { transform: rotate(-8deg); }
  50%     { transform: rotate(18deg); }
}
@keyframes rbt-wave-r {
  0%,100% { transform: rotate(8deg); }
  50%     { transform: rotate(-18deg); }
}
@keyframes rbt-glow {
  0%,100% { opacity:1; }
  50%     { opacity:0.35; }
}
@keyframes rbt-error-blink {
  0%,100% { filter: drop-shadow(0 0 15px #EF4444); opacity: 1; }
  50%     { filter: drop-shadow(0 0 5px rgba(239, 68, 68, 0.3)); opacity: 0.7; }
}
`;

const injectRobotCSS = () => {
  if (document.getElementById('rbt-css')) return;
  const s = document.createElement('style');
  s.id = 'rbt-css';
  s.textContent = ROBOT_CSS;
  document.head.appendChild(s);
};

/* ─── CuteRobot SVG ─── */
const CuteRobot = ({ status, size }) => {
  useEffect(() => { injectRobotCSS(); }, []);

  const isSuccess = status === 'success';
  const isError = status === 'error';

  const ec = isSuccess ? '#10B981' : isError ? '#EF4444' : '#A78BFA'; // eye color
  const bc1 = isSuccess ? '#065F46' : isError ? '#7F1D1D' : '#1E1B4B'; // body dark
  const bc2 = isSuccess ? '#10B981' : isError ? '#EF4444' : '#4F46E5'; // body light

  const wrapAnim =
    isSuccess ? 'rbt-bounce 0.5s ease-in-out 2' :
      isError ? 'rbt-shake 0.45s ease-in-out infinite' : // infinite shake/vibration for error
        'rbt-float 4s ease-in-out infinite';

  const armAnim = isSuccess
    ? 'rbt-wave-l 0.5s ease-in-out infinite'
    : 'rbt-arm-l 3s ease-in-out infinite';
  const armAnimR = isSuccess
    ? 'rbt-wave-r 0.5s ease-in-out infinite'
    : 'rbt-arm-r 3s ease-in-out infinite 0.3s';

  const blinkAnim = 'rbt-blink 3.5s ease-in-out infinite';

  // Mouth path
  const mouth =
    isSuccess ? 'M 36 68 Q 50 80 64 68' :
      isError ? 'M 36 74 Q 50 64 64 74' :
        'M 38 70 Q 50 76 62 70';

  return (
    <div style={{ animation: wrapAnim, display: 'inline-block', lineHeight: 0 }}>
      <svg
        width={size}
        height={size * 1.55}
        viewBox="0 0 100 155"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter: `drop-shadow(0 0 ${size * 0.18}px ${ec}66)`,
          overflow: 'visible',
          animation: isError ? 'rbt-error-blink 0.8s ease-in-out infinite' : undefined
        }}
      >
        <defs>
          <linearGradient id={`bg${status}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={bc2} stopOpacity="0.95" />
            <stop offset="100%" stopColor={bc1} stopOpacity="1" />
          </linearGradient>
          <radialGradient id="scrGrad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#0F0A1E" />
          </radialGradient>
        </defs>

        {/* Antenna */}
        <line x1="50" y1="3" x2="50" y2="14" stroke={ec} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="50" cy="3" r="4" fill={ec}
          style={{ animation: 'rbt-glow 1.8s ease-in-out infinite', transformOrigin: '50px 3px' }} />

        {/* Head */}
        <rect x="18" y="14" width="64" height="56" rx="20" fill={`url(#bg${status})`} />
        <ellipse cx="50" cy="22" rx="22" ry="8" fill="rgba(255,255,255,0.07)" />

        {/* Face screen */}
        <rect x="26" y="22" width="48" height="38" rx="12" fill="url(#scrGrad)" />
        <rect x="26" y="22" width="48" height="38" rx="12" stroke={ec} strokeWidth="1.2" strokeOpacity="0.4" />

        {/* Eyes */}
        {isSuccess ? (
          <>
            <path d="M 33 42 Q 38 36 43 42" stroke={ec} strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M 57 42 Q 62 36 67 42" stroke={ec} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        ) : isError ? (
          <>
            <line x1="32" y1="34" x2="43" y2="44" stroke={ec} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="43" y1="34" x2="32" y2="44" stroke={ec} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="57" y1="34" x2="68" y2="44" stroke={ec} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="68" y1="34" x2="57" y2="44" stroke={ec} strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="38" cy="39" rx="6" ry="6" fill={ec}
              style={{ animation: blinkAnim, transformOrigin: '38px 39px' }} />
            <ellipse cx="62" cy="39" rx="6" ry="6" fill={ec}
              style={{ animation: blinkAnim, transformOrigin: '62px 39px', animationDelay: '0.07s' }} />
            <circle cx="40" cy="37" r="1.5" fill="rgba(255,255,255,0.8)" />
            <circle cx="64" cy="37" r="1.5" fill="rgba(255,255,255,0.8)" />
          </>
        )}

        {/* Mouth */}
        <path d={mouth} stroke={ec} strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Cheek blush */}
        <ellipse cx="26" cy="50" rx="5" ry="3" fill="#F472B6" fillOpacity="0.35" />
        <ellipse cx="74" cy="50" rx="5" ry="3" fill="#F472B6" fillOpacity="0.35" />

        {/* Ear nubs */}
        <rect x="10" y="32" width="10" height="16" rx="5" fill={`url(#bg${status})`} />
        <rect x="80" y="32" width="10" height="16" rx="5" fill={`url(#bg${status})`} />
        <circle cx="15" cy="40" r="3" fill={ec} fillOpacity="0.6" />
        <circle cx="85" cy="40" r="3" fill={ec} fillOpacity="0.6" />

        {/* Neck */}
        <rect x="43" y="70" width="14" height="10" rx="4" fill={`url(#bg${status})`} />

        {/* Body */}
        <rect x="22" y="80" width="56" height="44" rx="16" fill={`url(#bg${status})`} />
        <ellipse cx="50" cy="88" rx="18" ry="6" fill="rgba(255,255,255,0.06)" />

        {/* Chest panel */}
        <rect x="34" y="90" width="32" height="22" rx="8" fill="rgba(0,0,0,0.22)" stroke={ec} strokeWidth="1" strokeOpacity="0.3" />
        {/* Chest center light */}
        <circle cx="50" cy="101" r="5" fill={ec}
          style={{ animation: 'rbt-glow 2s ease-in-out infinite', transformOrigin: '50px 101px' }} />
        {/* LED row */}
        {[-8, 0, 8].map((dx, i) => (
          <circle key={i} cx={50 + dx} cy="88" r="2" fill={ec} fillOpacity="0.7"
            style={{ animation: `rbt-led 1.2s ease-in-out infinite ${i * 0.25}s` }} />
        ))}

        {/* Left arm */}
        <g style={{ animation: armAnim, transformOrigin: '14px 92px' }}>
          <rect x="6" y="82" width="16" height="32" rx="8" fill={`url(#bg${status})`} />
          <circle cx="14" cy="118" r="7" fill={`url(#bg${status})`} />
        </g>

        {/* Right arm */}
        <g style={{ animation: armAnimR, transformOrigin: '86px 92px' }}>
          <rect x="78" y="82" width="16" height="32" rx="8" fill={`url(#bg${status})`} />
          <circle cx="86" cy="118" r="7" fill={`url(#bg${status})`} />
        </g>

        {/* Legs */}
        <rect x="32" y="122" width="14" height="24" rx="7" fill={`url(#bg${status})`} />
        <rect x="54" y="122" width="14" height="24" rx="7" fill={`url(#bg${status})`} />

        {/* Feet */}
        <ellipse cx="39" cy="146" rx="10" ry="6" fill={`url(#bg${status})`} />
        <ellipse cx="61" cy="146" rx="10" ry="6" fill={`url(#bg${status})`} />

        {/* Shadow */}
        <ellipse cx="50" cy="154" rx="22" ry="4" fill="rgba(0,0,0,0.28)" />
      </svg>
    </div>
  );
};

/* ═══════════════════════════════════════
   Main RobotMascot Component
═══════════════════════════════════════ */
const RobotMascot = ({ status = 'neutral', mode = 'hero', message = '' }) => {
  const [showBubble, setShowBubble] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (message) {
      setShowBubble(true);
      const t = setTimeout(() => setShowBubble(false), 5000);
      return () => clearTimeout(t);
    }
  }, [message]);

  const borderColor =
    status === 'success' ? '#10B981' :
      status === 'error' ? '#EF4444' :
        '#8B5CF6';

  const isHero = mode === 'hero';
  const robotSize = isHero ? 120 : 76;

  if (isHero) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: 15 }}
              transition={{ type: 'spring', stiffness: 200, damping: 12 }}
              style={{
                background: 'rgba(20,18,40,0.92)',
                backdropFilter: 'blur(12px)',
                border: `1.5px solid ${borderColor}`,
                padding: '12px 18px',
                borderRadius: '18px 18px 4px 18px',
                color: '#fff', fontSize: '0.88rem',
                marginBottom: 12, maxWidth: 260,
                lineHeight: 1.5,
                boxShadow: `0 0 24px ${borderColor}44`,
                textAlign: 'center',
              }}
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* 3D Flip Entrance for Robot */}
        <motion.div
          initial={{ rotateY: 180, scale: 0.3, opacity: 0 }}
          animate={{ rotateY: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 15 }}
          style={{ display: 'inline-block' }}
        >
          <CuteRobot status={status} size={robotSize} />
        </motion.div>
      </div>
    );
  }

  /* Floating popup mode */
  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28,
      zIndex: 2000,
      display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10,
    }}>
      <AnimatePresence>
        {(isOpen || (showBubble && message)) && (
          <motion.div
            key="chat-bubble"
            initial={{ opacity: 0, scale: 0.7, y: 20, x: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 20, x: 10 }}
            transition={{ type: 'spring', stiffness: 220, damping: 13 }}
            style={{
              background: 'rgba(18,15,40,0.95)',
              backdropFilter: 'blur(16px)',
              border: `1.5px solid ${borderColor}`,
              padding: '14px 18px',
              borderRadius: '18px 18px 4px 18px',
              color: '#fff', fontSize: '0.85rem',
              maxWidth: 220, lineHeight: 1.5,
              boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 20px ${borderColor}33`,
            }}
          >
            {message || "Hey! I'm your FixIt AI buddy 👋"}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Robot Button with 3D Entrance and Interactive Hover & Tap micro-animations */}
      <motion.div
        onClick={() => setIsOpen(o => !o)}
        initial={{ rotateY: 180, scale: 0.3, opacity: 0 }}
        animate={{ rotateY: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 180, damping: 15, delay: 0.2 }}
        whileHover={{ scale: 1.12, rotate: [0, -6, 6, 0] }}
        whileTap={{ scale: 0.95 }}
        style={{ cursor: 'pointer', position: 'relative' }}
      >
        <CuteRobot status={status} size={robotSize} />
        {/* Notification dot */}
        <div
          style={{
            position: 'absolute', top: 4, right: 2,
            width: 12, height: 12,
            background: borderColor,
            borderRadius: '50%',
            border: '2px solid #050508',
            boxShadow: `0 0 8px ${borderColor}`,
            animation: 'rbt-glow 1.5s ease-in-out infinite',
          }}
        />
      </motion.div>
    </div>
  );
};

export default RobotMascot;
