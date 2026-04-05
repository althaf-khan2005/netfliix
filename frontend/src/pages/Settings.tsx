import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { VerifiedBadge, isPremium } from '../components/Verified'

const API = import.meta.env.VITE_API_URL;

export default function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const saveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setMsg('');
    try {
      const res = await axios.put(`${API}/api/user/${user.id}`, { name });
      const updated = res.data;
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      setEditing(false);
      setMsg('Name updated!');
      setTimeout(() => setMsg(''), 2000);
    } catch (e: any) {
      console.error('Update error:', e);
      setMsg(e.response?.data?.error || e.message || 'Update failed - check backend');
    }
    setSaving(false);
  };

  const card: React.CSSProperties = {
    background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '20px 24px',
    marginBottom: 16, border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(10px)',
  };
  const label: React.CSSProperties = {
    color: 'rgba(255,255,255,0.35)', fontSize: 11, textTransform: 'uppercase',
    letterSpacing: 1.5, marginBottom: 8, fontWeight: 600,
  };
  const value: React.CSSProperties = { fontSize: 17, fontWeight: 600, color: '#fff' };
  const glassBtn: React.CSSProperties = {
    padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
    background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.12)',
    backdropFilter: 'blur(10px)',
  };

  return (
    <div style={{ background: '#000', minHeight: '100vh', color: '#fff' }}>
      <nav className="navbar">
        <div className="logo" onClick={() => navigate('/home')}>MyTube</div>
        <div className="nav-links">
          <a href="#" onClick={() => navigate('/home')}>Home</a>
          <a href="#" className="active">Settings</a>
        </div>
      </nav>

      <div style={{ padding: '100px 0 40px', maxWidth: 520, margin: '0 auto' }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8 }}>Account</h1>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, marginBottom: 32 }}>Manage your profile and subscription</p>

        {msg && <div style={{ padding: '10px 16px', borderRadius: 8, marginBottom: 16, fontSize: 13, background: msg.includes('failed') ? 'rgba(255,80,80,0.1)' : 'rgba(0,200,120,0.1)', color: msg.includes('failed') ? '#ff6b6b' : '#00e68a' }}>{msg}</div>}

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, rgba(0,168,225,0.2), rgba(229,9,20,0.2))',
            border: '1px solid rgba(255,255,255,0.08)', fontSize: 22, fontWeight: 800
          }}>
            {(user.name || 'U')[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{user.name || 'User'} {isPremium(user) && <VerifiedBadge size={18} />}</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>Member since 2026</div>
          </div>
        </div>

        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={label}>Full Name</div>
            <button onClick={() => setEditing(!editing)} style={{
              background: 'none', border: 'none', color: '#00a8e1', cursor: 'pointer', fontSize: 12, fontWeight: 600
            }}>{editing ? 'Cancel' : 'Edit'}</button>
          </div>
          {editing ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={name} onChange={e => setName(e.target.value)}
                style={{
                  flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 14, outline: 'none'
                }}
              />
              <button onClick={saveName} disabled={saving} style={glassBtn}>{saving ? '...' : 'Save'}</button>
            </div>
          ) : (
            <div style={value}>{user.name || 'User'}</div>
          )}
        </div>

        <div style={card}>
          <div style={label}>Email Address</div>
          <div style={value}>{user.email || 'user@example.com'}</div>
        </div>

        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={label}>Subscription</div>
            <button onClick={() => navigate('/upgrade')} style={{
              background: 'none', border: 'none', color: '#00a8e1', cursor: 'pointer', fontSize: 12, fontWeight: 600
            }}>Change Plan</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <span style={value}>{user.plan || 'Free'} Plan</span>
            <span style={{
              background: isPremium(user) ? 'rgba(255,215,0,0.12)' : 'rgba(0,168,225,0.12)',
              color: isPremium(user) ? '#ffd700' : '#00a8e1',
              padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700
            }}>ACTIVE</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>
              {isPremium(user)
                ? 'You are on a paid plan. Enjoy ad-free streaming and premium features.'
                : 'Enjoy free content with ads. Upgrade for ad-free streaming.'}
            </p>
            <span style={{ fontSize: 18, fontWeight: 800, color: isPremium(user) ? '#ffd700' : 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap', marginLeft: 16 }}>
              {user.plan === 'Standard' ? '₹99' : user.plan === 'Premium' ? '₹149' : user.plan === 'Family' ? '₹199' : '₹0'}
              <span style={{ fontSize: 12, fontWeight: 400, color: 'rgba(255,255,255,0.3)' }}>/mo</span>
            </span>
          </div>
        </div>

        <div style={card}>
          <div style={label}>Account ID</div>
          <div style={{ ...value, fontSize: 14, color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace' }}>#{user.id || '0000'}</div>
        </div>

        <button onClick={() => navigate('/home')} style={{
          marginTop: 16, padding: '8px 18px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600,
          background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(16px)',
        }}>← Back to Home</button>
      </div>
    </div>
  );
}
