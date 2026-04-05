import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL;

const plans = [
  { name: 'Free', price: '₹0', period: '/mo', color: '#00a8e1', desc: 'Basic streaming with ads.', features: ['Stream with ads', 'SD quality (480p)', '1 device', 'Limited library', 'No downloads'] },
  { name: 'Standard', price: '₹99', period: '/mo', color: '#00e68a', desc: 'Ad-free HD streaming.', features: ['Ad-free', 'HD 1080p', '2 devices', 'Full library', 'Mobile downloads'] },
  { name: 'Premium', price: '₹149', period: '/mo', color: '#ffd700', popular: true, desc: '4K streaming, offline downloads.', features: ['Ad-free', '4K Ultra HD', '4 devices', 'Exclusives', 'All downloads'] },
  { name: 'Family', price: '₹199', period: '/mo', color: '#a855f7', desc: 'Share with family.', features: ['All Premium', '4K HDR', '6 devices', '5 profiles', 'Parental controls'] },
];

export default function Upgrade() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [hover, setHover] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState<number | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cancelModal, setCancelModal] = useState(false);
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');

  const selectPlan = async (planName: string) => {
    setConfirm(null);
    setLoading(true);
    try {
      const res = await axios.put(`${API}/api/user/${user.id}/plan`, { plan: planName });
      localStorage.setItem('user', JSON.stringify(res.data));
      setUser(res.data);
      await new Promise(r => setTimeout(r, 1500));
      setLoading(false);
      setSuccess(planName);
    } catch (_) {
      const updated = { ...user, plan: planName };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      await new Promise(r => setTimeout(r, 1500));
      setLoading(false);
      setSuccess(planName);
    }
  };

  const cancelPlan = async () => {
    if (!reason) return;
    setCancelModal(false);
    setLoading(true);
    try {
      await axios.post(`${API}/api/feedback`, { userId: user.id, reason, comment });
    } catch (_) {}
    try {
      const res = await axios.put(`${API}/api/user/${user.id}/plan`, { plan: 'Free' });
      localStorage.setItem('user', JSON.stringify(res.data));
      setUser(res.data);
    } catch (_) {
      const updated = { ...user, plan: 'Free' };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
    }
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    setReason('');
    setComment('');
  };

  return (
    <div style={{ background: '#000', minHeight: '100vh', color: '#fff' }}>
      {loading && <div className="loading-overlay"><div className="spinner" /><p>Upgrading...</p></div>}

      {/* Cancel Feedback Modal */}
      {cancelModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
          <div style={{ background: '#111', borderRadius: 16, padding: '32px 36px', maxWidth: 420, width: '100%', border: '1px solid rgba(255,60,60,0.15)' }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>We're sorry to see you go</h2>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginBottom: 20 }}>Please tell us why you're cancelling</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {['Price is too high', 'Not enough content', 'Found a better alternative', 'Not using it enough', 'Technical issues', 'Other'].map(r => (
                <button key={r} onClick={() => setReason(r)} style={{
                  padding: '10px 16px', borderRadius: 8, fontSize: 13, textAlign: 'left', cursor: 'pointer',
                  background: reason === r ? 'rgba(255,60,60,0.12)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${reason === r ? '#ff4444' : 'rgba(255,255,255,0.06)'}`,
                  color: reason === r ? '#ff6b6b' : 'rgba(255,255,255,0.6)',
                  transition: 'all 0.2s',
                }}>{r}</button>
              ))}
            </div>

            <textarea
              placeholder="Any additional feedback? (optional)"
              value={comment} onChange={e => setComment(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 13, minHeight: 60, resize: 'vertical',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                color: '#fff', outline: 'none', marginBottom: 16,
              }}
            />

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { setCancelModal(false); setReason(''); setComment(''); }} style={{
                flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
              }}>Keep Plan</button>
              <button onClick={cancelPlan} disabled={!reason} style={{
                flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: reason ? 'pointer' : 'default',
                background: reason ? 'rgba(255,60,60,0.15)' : 'rgba(255,255,255,0.04)',
                color: reason ? '#ff4444' : 'rgba(255,255,255,0.2)', border: 'none',
              }}>Cancel Plan</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {confirm !== null && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
          <div style={{ background: '#111', borderRadius: 16, padding: '36px 40px', maxWidth: 380, textAlign: 'center', border: `1px solid ${plans[confirm].color}30` }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🔄</div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>Switch to {plans[confirm].name}?</h2>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>
              You'll be upgraded to the <span style={{ color: plans[confirm].color, fontWeight: 600 }}>{plans[confirm].name}</span> plan at <span style={{ fontWeight: 600 }}>{plans[confirm].price}{plans[confirm].period}</span>
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setConfirm(null)} style={{
                flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
              }}>Cancel</button>
              <button onClick={() => selectPlan(plans[confirm].name)} style={{
                flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer',
                background: `${plans[confirm].color}20`, color: plans[confirm].color, border: 'none',
              }}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Success - Fullscreen Celebration */}
      {success && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'radial-gradient(circle at center, rgba(0,168,225,0.15) 0%, rgba(0,0,0,0.95) 70%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', backdropFilter: 'blur(12px)' }}>
          <div style={{ animation: 'pulse 2s ease-in-out infinite', marginBottom: 24 }}>
            <svg width="100" height="100" viewBox="0 0 24 24" style={{ filter: 'drop-shadow(0 0 30px rgba(0,168,225,0.6))' }}>
              <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z" fill="#00a8e1"/>
            </svg>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}>🎉 Congratulations!</h1>
          <div style={{ fontSize: 28, fontWeight: 800, color: plans.find(p => p.name === success)?.color, marginBottom: 12 }}>
            {success} Plan ✨
          </div>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15, marginBottom: 32, maxWidth: 400, textAlign: 'center', lineHeight: 1.6 }}>
            Your account has been upgraded successfully. Enjoy all the premium features!
          </p>
          <button onClick={() => { setSuccess(null); navigate('/home'); }} style={{
            padding: '14px 40px', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer',
            background: 'rgba(0,230,138,0.15)', color: '#00e68a', border: '1px solid rgba(0,230,138,0.2)',
            backdropFilter: 'blur(10px)',
          }}>Start Watching →</button>
        </div>
      )}

      <nav className="navbar">
        <div className="logo" onClick={() => navigate('/home')}>MyTube</div>
        <div className="nav-links"><a href="#" onClick={() => navigate('/settings')}>Settings</a></div>
      </nav>

      <div style={{ padding: '100px 40px 60px', maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Choose Your Plan</h1>
        <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14, marginBottom: 36 }}>Upgrade anytime. Cancel anytime.</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16 }}>
          {plans.map((plan, i) => {
            const isActive = user.plan === plan.name || (!user.plan && plan.name === 'Free');
            const isHover = hover === i;
            return (
              <div key={plan.name}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                style={{
                  background: 'rgba(255,255,255,0.03)', borderRadius: 14, padding: '28px 20px',
                  border: `1px solid ${isActive || isHover ? plan.color : 'rgba(255,255,255,0.06)'}`,
                  backdropFilter: 'blur(10px)', position: 'relative', textAlign: 'left',
                  boxShadow: isActive || isHover ? `0 0 25px ${plan.color}20` : 'none',
                  transition: 'all 0.3s', cursor: 'pointer',
                }}>
                {plan.popular && (
                  <div style={{ position: 'absolute', top: -10, right: 16, background: plan.color, color: '#000', padding: '3px 10px', borderRadius: 10, fontSize: 10, fontWeight: 800 }}>POPULAR</div>
                )}
                {isActive && (
                  <div style={{ position: 'absolute', top: -10, left: 16, background: plan.color, color: '#000', padding: '3px 10px', borderRadius: 10, fontSize: 10, fontWeight: 800 }}>ACTIVE</div>
                )}
                <div style={{ color: plan.color, fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{plan.name}</div>
                <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>
                  {plan.price}<span style={{ fontSize: 13, fontWeight: 400, color: 'rgba(255,255,255,0.35)' }}>{plan.period}</span>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, lineHeight: 1.5, marginBottom: 14 }}>{plan.desc}</p>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
                  {plan.features.map((f, j) => (
                    <div key={j} style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8, display: 'flex', gap: 6 }}>
                      <span style={{ color: plan.color }}>✓</span> {f}
                    </div>
                  ))}
                </div>
                <button onClick={() => !isActive ? setConfirm(i) : plan.name !== 'Free' ? setCancelModal(true) : null} style={{
                  width: '100%', marginTop: 16, padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 700,
                  cursor: isActive && plan.name === 'Free' ? 'default' : 'pointer', border: 'none',
                  background: isActive ? (plan.name === 'Free' ? 'rgba(255,255,255,0.05)' : 'rgba(255,60,60,0.15)') : `${plan.color}20`,
                  color: isActive ? (plan.name === 'Free' ? 'rgba(255,255,255,0.3)' : '#ff4444') : plan.color,
                }}>
                  {isActive ? (plan.name === 'Free' ? 'Current Plan' : 'Cancel Plan') : 'Get Started'}
                </button>
              </div>
            );
          })}
        </div>

        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 12, marginTop: 24 }}>All plans include a 7-day free trial.</p>
        <button onClick={() => navigate('/settings')} style={{
          marginTop: 16, padding: '8px 18px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600,
          background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)',
        }}>← Back to Settings</button>
      </div>
    </div>
  );
}
