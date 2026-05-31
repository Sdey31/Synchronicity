import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Zap, Utensils, CheckCircle, IndianRupee, AlertCircle, Smartphone, QrCode, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const Canteen = () => {
  const { currentUser, login } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [useCredits, setUseCredits] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/canteen');
      if (!res.ok) throw new Error('Canteen API failure');
      const data = await res.json();
      if (Array.isArray(data)) {
        setItems(data);
      } else {
        setItems([]);
      }
    } catch (e) {
      toast.error('Failed to sync FixIt Hub Menu');
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
    toast.success(`${item.name} added to basket`);
  };

  const removeFromCart = (id) => setCart(cart.filter(item => item.id !== id));

  const calculateTotal = () => cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const calculateDiscount = () => {
    if (!useCredits) return 0;
    const maxDiscount = Math.floor(currentUser.credits / 10);
    return Math.min(maxDiscount, calculateTotal());
  };

  const finalPrice = calculateTotal() - calculateDiscount();

  const handlePlaceOrder = () => {
    if (finalPrice > 0) {
      setShowPaymentModal(true);
    } else {
      finalizeOrder(); // Free order if credits cover everything
    }
  };

  const finalizeOrder = async () => {
    try {
      const res = await fetch('/api/canteen/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          items: cart,
          total: calculateTotal(),
          discount: calculateDiscount(),
          finalPrice
        })
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(`Success! Order confirmed.`);
        login(data.user);
        setCart([]);
        setShowCheckout(false);
        setShowPaymentModal(false);
        setUseCredits(false);
      }
    } catch (e) {
      toast.error('Connection failure during finalization');
    }
  };

  const upiId = "7003489239@axl";
  const upiLink = `upi://pay?pa=${upiId}&pn=FixItCanteen&am=${finalPrice}&cu=INR&tn=CanteenOrder_${Date.now()}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiLink)}`;

  const categories = ['Starter', 'Drinks', 'Main Course'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="page-wrapper container"
    >
      <div style={{ position: 'absolute', top: '-10%', left: '50%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)', zIndex: -1 }}></div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '50px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1 style={{ fontSize: '3rem', margin: 0 }}>Campus <span className="gradient-text">Canteen</span></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Smart Meals. Seamless Payments. 10:1 Reward Logic.</p>
        </div>
        <button className="btn-outline" onClick={() => setShowCheckout(true)} style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.05)' }}>
          <ShoppingCart size={24} />
          <span style={{ fontWeight: 'bold' }}>View Basket</span>
          {cart.length > 0 && <span style={{ background: 'var(--accent-primary)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.8rem' }}>{cart.reduce((a, b) => a + b.qty, 0)}</span>}
        </button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '100px' }}>
          <Utensils className="animate-spin" size={48} color="var(--accent-primary)" />
          <p style={{ marginTop: '20px', color: 'var(--text-muted)' }}>Retrieving secure menu feed...</p>
        </div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '24px' }}>
          <AlertCircle size={48} color="var(--text-muted)" style={{ marginBottom: '20px' }} />
          <h3 style={{ color: 'var(--text-muted)' }}>Canteen Portion is Offline</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Please ensure your backend server (FixIt Core) is running on Port 3000.</p>
          <button className="btn-primary" onClick={fetchItems}>Retry Sync</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '60px' }}>
          {categories.map((cat) => {
            const catItems = items.filter(i => i.category === cat);
            if (catItems.length === 0) return null;
            return (
              <div key={cat}>
                <h2 style={{ fontSize: '2rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '8px', height: '36px', background: 'var(--accent-primary)', borderRadius: '4px' }}></div>{cat}
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                  {catItems.map((item) => (
                    <motion.div layout key={item.id} className="custom-glass-panel hover-card" style={{ padding: 0, overflow: 'hidden' }}>
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                      <div style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{item.name}</h3>
                          <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold', fontSize: '1.2rem' }}>₹{item.price}</span>
                        </div>
                        <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => addToCart(item)}>Add to Basket</button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Checkout Sidebar */}
      <AnimatePresence>
        {showCheckout && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCheckout(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end' }}>
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="custom-glass-panel" style={{ width: '100%', maxWidth: '400px', height: '100%', borderRadius: 0, padding: '40px 24px', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '30px' }}><ShoppingCart /> Order Summary</h2>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {cart.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>Basket is empty.</p> : cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div><strong>{item.name} x {item.qty}</strong><br /><small style={{ color: 'var(--text-muted)' }}>₹{item.price * item.qty}</small></div>
                    <button onClick={() => removeFromCart(item.id)} style={{ color: '#FB7185', background: 'transparent', border: 'none', cursor: 'pointer' }}><Trash2 size={18} /></button>
                  </div>
                ))}
              </div>
              {cart.length > 0 && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}><span>Subtotal</span><span>₹{calculateTotal()}</span></div>
                  <div className="custom-glass-panel" style={{ padding: '16px', background: 'rgba(252, 211, 77, 0.05)', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Zap size={18} color="#FCD34D" /><strong>Apply Neural Rewards</strong></div>
                      <input type="checkbox" checked={useCredits} onChange={() => setUseCredits(!useCredits)} style={{ width: '20px', height: '20px' }} />
                    </div>
                    {useCredits && <div style={{ marginTop: '10px', fontSize: '0.85rem', color: '#6EE7B7', display: 'flex', justifyContent: 'space-between' }}><span>Credits Discount (-₹{calculateDiscount()})</span><span>{currentUser.credits} Credits Available</span></div>}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                    <span>Final Amount</span><span>₹{finalPrice}</span>
                  </div>
                  <button className="btn-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem' }} onClick={handlePlaceOrder}>Initialize Payment <CheckCircle size={20} style={{ marginLeft: '10px' }} /></button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UPI Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.95)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <motion.div className="custom-glass-panel" style={{ maxWidth: '450px', width: '100%', padding: '40px', textAlign: 'center', position: 'relative' }}>
              <button onClick={() => setShowPaymentModal(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={24} /></button>

              <h2 style={{ marginBottom: '10px' }}>Digital <span className="gradient-text">UPI Terminal</span></h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Secure Payment for ₹{finalPrice}</p>

              {/* Desktop QR Code */}
              <div style={{ background: '#fff', padding: '16px', borderRadius: '16px', display: 'inline-block', marginBottom: '30px', boxShadow: '0 0 40px rgba(139, 92, 246, 0.3)' }}>
                <img src={qrUrl} alt="UPI QR Code" style={{ width: '220px', height: '220px' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <a href={upiLink} className="btn-primary" style={{ width: '100%', textDecoration: 'none' }}>
                  <Smartphone size={20} /> Open UPI App (Mobile)
                </a>
                <button className="btn-outline" style={{ width: '100%', color: '#6EE7B7', borderColor: 'rgba(110, 231, 183, 0.3)' }} onClick={finalizeOrder}>
                  I have completed the payment
                </button>
              </div>

              <p style={{ marginTop: '24px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Supports: <span style={{ color: '#fff' }}>GPay, PhonePe, Paytm, BHIM</span>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Canteen;
