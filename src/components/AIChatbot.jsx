import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, Mic } from 'lucide-react';
import toast from 'react-hot-toast';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I am your AI Academic Assistant. Need help routing a query or finding resources?", sender: "ai" }
  ]);
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI Response with typing delay
    setTimeout(() => {
      let reply = "I've successfully logged your query and routed it to the designated professor.";
      const textLower = userMsg.text.toLowerCase();
      if (textLower.includes('library') || textLower.includes('book')) {
        reply = "You can request or vote on library textbooks directly in the Smart Library module!";
      } else if (textLower.includes('credits') || textLower.includes('anomaly')) {
        reply = "Earn Neural Credits by reporting anomalies in the Dispatch Console. They double as canteen vouchers!";
      } else if (textLower.includes('canteen') || textLower.includes('food')) {
        reply = "The Canteen module features a secure UPI digital check-out. You can apply NC credits for active discounts!";
      } else if (textLower.includes('event') || textLower.includes('hackathon')) {
        reply = "Check out the Tech Event Hub to suggest, coordinate, and view upcoming digital hackathons!";
      }
      
      setMessages(prev => [...prev, { text: reply, sender: 'ai' }]);
      setIsTyping(false);
    }, 1500);
  };

  const startVoiceInput = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    
    setIsListening(true);
    toast.success("Voice recognition activated...");
    
    // Mock capturing voice input
    setTimeout(() => {
      setInput("Check upcoming hackathon events");
      setIsListening(false);
      toast.success("Voice decrypted!");
    }, 2500);
  };

  const TypingIndicator = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      style={{
        alignSelf: 'flex-start',
        background: 'rgba(255,255,255,0.06)',
        padding: '12px 18px',
        borderRadius: '18px 18px 18px 4px',
        display: 'flex',
        gap: '6px',
        alignItems: 'center',
        marginBottom: '10px'
      }}
    >
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{ y: [0, -6, 0] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.15,
            ease: 'easeInOut',
          }}
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: 'var(--accent-secondary)',
          }}
        />
      ))}
    </motion.div>
  );

  const VoiceWaveform = () => (
    <div style={{ display: 'flex', gap: '3px', alignItems: 'center', height: '24px', padding: '0 8px' }}>
      {[0, 1, 2, 3, 4, 5].map((bar) => (
        <motion.div
          key={bar}
          animate={{ scaleY: [0.3, 1.8, 0.3] }}
          transition={{
            duration: 0.4 + Math.random() * 0.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            width: '3px',
            height: '14px',
            background: 'linear-gradient(180deg, var(--accent-secondary), var(--accent-primary))',
            borderRadius: '2px',
            transformOrigin: 'center',
          }}
        />
      ))}
    </div>
  );

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            style={styles.chatbotWindow}
          >
            {/* Header */}
            <div style={styles.chatHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <motion.div
                  animate={isTyping ? { scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] } : {}}
                  transition={{ repeat: Infinity, duration: 1.2 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Bot size={20} color="var(--accent-secondary)" style={{ filter: 'drop-shadow(0 0 8px var(--accent-secondary))' }} />
                </motion.div>
                <span style={{ fontWeight: '700', fontSize: '0.92rem' }}>Academic Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} style={styles.closeBtn}>
                <X size={18} />
              </button>
            </div>

            {/* Chat Messages */}
            <div style={styles.chatBody}>
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    style={{ 
                      alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      background: msg.sender === 'user' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.06)',
                      padding: '11px 16px',
                      borderRadius: msg.sender === 'user' ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
                      maxWidth: '80%',
                      fontSize: '0.88rem',
                      lineHeight: '1.45',
                      marginBottom: '12px',
                      boxShadow: msg.sender === 'user' ? '0 4px 12px rgba(139, 92, 246, 0.25)' : 'none',
                      border: msg.sender === 'user' ? 'none' : '1px solid rgba(255,255,255,0.04)'
                    }}
                  >
                    {msg.text}
                  </motion.div>
                ))}
                
                {isTyping && <TypingIndicator />}
              </AnimatePresence>
              <div ref={chatEndRef} />
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSend} style={styles.chatFooter}>
              {isListening ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', padding: '10px 16px', border: '1px dashed var(--accent-secondary)' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', flex: 1 }}>Listening neural nodes...</span>
                  <VoiceWaveform />
                </div>
              ) : (
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..." 
                  style={styles.chatInput}
                />
              )}
              
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={startVoiceInput} style={{ ...styles.voiceBtn, border: isListening ? '1px solid var(--accent-secondary)' : 'none' }}>
                  <Mic size={16} color={isListening ? 'var(--accent-secondary)' : '#fff'} />
                </button>
                <button type="submit" disabled={isListening} style={{ ...styles.sendBtn, opacity: isListening ? 0.5 : 1 }}>
                  <Send size={16} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <motion.button 
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setIsOpen(!isOpen)}
        style={styles.fab}
        title="AI Chatbot Assistant"
      >
        <MessageSquare size={24} color="#fff" />
      </motion.button>
    </>
  );
};

const styles = {
  fab: {
    position: 'fixed',
    bottom: '28px',
    right: '100px', // Shifted left to sit alongside Robot Mascot beautifully
    width: '54px',
    height: '54px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
    border: 'none',
    boxShadow: '0 8px 24px rgba(139, 92, 246, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 2000
  },
  chatbotWindow: {
    position: 'fixed',
    bottom: '96px',
    right: '100px',
    width: '360px',
    height: '480px',
    background: 'rgba(10, 10, 16, 0.95)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    zIndex: 2000,
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.05)'
  },
  chatHeader: {
    padding: '16px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.02)'
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  chatBody: {
    flex: 1,
    padding: '20px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column'
  },
  chatFooter: {
    padding: '16px 20px',
    borderTop: '1px solid rgba(255,255,255,0.05)',
    display: 'flex',
    gap: '8px',
    background: 'rgba(0,0,0,0.1)'
  },
  chatInput: {
    flex: 1,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px',
    padding: '10px 18px',
    color: '#fff',
    outline: 'none',
    fontSize: '0.88rem',
    transition: 'all 0.2s',
  },
  voiceBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: 'none',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  sendBtn: {
    background: 'var(--accent-primary)',
    border: 'none',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#fff'
  }
};

export default AIChatbot;
