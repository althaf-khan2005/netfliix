import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL;

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    const loadAPI = () => {
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
    };
    const createPlayer = () => {
      if (playerRef.current) return;
      playerRef.current = new (window as any).YT.Player('bg-player-signup', {
        videoId: 'Aze7zTyIRtk',
        playerVars: { autoplay: 1, mute: 1, controls: 0, showinfo: 0, modestbranding: 1, start: 48, disablekb: 1, rel: 0, playsinline: 1 },
        events: {
          onReady: (e: any) => {
            setReady(true);
            e.target.playVideo();
            intervalRef.current = setInterval(() => {
              try { const t = e.target.getCurrentTime(); if (t >= 88) e.target.seekTo(48, true); } catch (_) {}
            }, 500);
          }
        }
      });
    };
    if ((window as any).YT?.Player) createPlayer();
    else { loadAPI(); const prev = (window as any).onYouTubeIframeAPIReady; (window as any).onYouTubeIframeAPIReady = () => { if (prev) prev(); createPlayer(); }; }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const toggleMute = () => {
    const p = playerRef.current;
    if (!p || !ready) return;
    try { if (muted) { p.unMute(); p.setVolume(80); } else { p.mute(); } setMuted(!muted); } catch (_) {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/signup`, { name, email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setTimeout(() => navigate('/home'), 1200);
    } catch (err: any) {
      setLoading(false);
      setError(err.response?.data?.error || 'Signup failed');
    }
  };

  return (
    <div className="auth-container">
      {loading && <div className="loading-overlay"><div className="spinner" /><p>Creating account...</p></div>}
      <div className="auth-bg-iframe"><div id="bg-player-signup" /></div>
      <div className="auth-overlay" />
      <button type="button" className="volume-btn" onClick={toggleMute}>{muted ? '🔇' : '🔊'}</button>
      <form className="auth-box" onSubmit={handleSubmit}>
        <div className="auth-logo">
          <div className="prime">MyTube</div>
          <div className="sub">Create Account</div>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="auth-row">
          <div className="field">
            <label>Name</label>
            <input type="text" placeholder="Full name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <div className="pw-field">
              <input type={showPw ? 'text' : 'password'} placeholder="At least 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" className="eye-btn" onClick={() => setShowPw(!showPw)}>
                {showPw
                  ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                }
              </button>
            </div>
          </div>
        </div>
        <button type="submit">Create Account</button>
        <p>Already have an account? <Link to="/">Sign in</Link></p>
        <div className="terms">By creating an account you agree to our Terms of Use & Privacy Policy</div>
      </form>
    </div>
  );
}
