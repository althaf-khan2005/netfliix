import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { VerifiedBadge, isPremium } from '../components/Verified'

const categories = ['Trending', 'Melody', 'Mass', 'Love', 'Kuthu', 'Sad', 'Devotional'];

const videos = [
  { id: 1, title: 'Aura - Hiphop Tamizha 🔥', channel: 'Hiphop Tamizha', views: '45M views', time: '1 year ago', cat: 'Mass', ytId: 'K5KAc5CoCuk' },
  { id: 2, title: 'Naan Pizhai - Kadhal Ondru Kanden', channel: 'Sony Music South', views: '120M views', time: '2 years ago', cat: 'Love', ytId: 'Aze7zTyIRtk' },
  { id: 3, title: 'Vaathi Coming - Master', channel: 'Sony Music South', views: '350M views', time: '3 years ago', cat: 'Kuthu', ytId: 'hRSGbwSJCWQ' },
  { id: 4, title: 'Kadhalaada - Vivegam', channel: 'Sony Music South', views: '180M views', time: '5 years ago', cat: 'Melody', ytId: 'aatr_2MstrI' },
  { id: 5, title: 'Arabic Kuthu - Beast', channel: 'Sun Music', views: '500M views', time: '2 years ago', cat: 'Kuthu', ytId: 'sFMRqxCexDk' },
  { id: 6, title: 'Oo Solriya - Pushpa', channel: 'T-Series', views: '280M views', time: '2 years ago', cat: 'Mass', ytId: 'PoVYsTGsVyI' },
  { id: 7, title: 'Kannazhaga - 3 Moonu', channel: 'Sony Music South', views: '200M views', time: '10 years ago', cat: 'Love', ytId: 'ihDGECR-T48' },
  { id: 8, title: 'Why This Kolaveri Di', channel: 'Sony Music South', views: '400M views', time: '12 years ago', cat: 'Trending', ytId: 'YR12Z8f1Dh8' },
  { id: 9, title: 'Rowdy Baby - Maari 2', channel: 'Think Music', views: '1.2B views', time: '5 years ago', cat: 'Kuthu', ytId: 'x0K4vT5eYMQ' },
  { id: 10, title: 'Enna Solla - Thangamagan', channel: 'Sony Music South', views: '150M views', time: '7 years ago', cat: 'Sad', ytId: 'ByMRDFMSbYA' },
  { id: 11, title: 'Nenjame - Jai Bhim', channel: 'Sony Music South', views: '90M views', time: '3 years ago', cat: 'Melody', ytId: 'xtjQ0Axe8fc' },
  { id: 12, title: 'Aalaporan Tamizhan - Mersal', channel: 'Sony Music South', views: '220M views', time: '6 years ago', cat: 'Mass', ytId: 'p7bfOZek9t4' },
  { id: 13, title: 'Ilamai Thirumbi - Petta', channel: 'Sun Music', views: '130M views', time: '5 years ago', cat: 'Kuthu', ytId: 'EvqbFwDUBnQ' },
  { id: 14, title: 'Thalli Pogathey - AYM', channel: 'Sony Music South', views: '170M views', time: '7 years ago', cat: 'Love', ytId: 'ByMRDFMSbYA' },
  { id: 15, title: 'Om Sivoham - Naan Kadavul', channel: 'Sony Music South', views: '60M views', time: '14 years ago', cat: 'Devotional', ytId: 'bJUiWdM__Qw' },
  { id: 16, title: 'Chellamma - Doctor', channel: 'Sony Music South', views: '250M views', time: '3 years ago', cat: 'Trending', ytId: 'cuHDQhDhvPE' },
];

const slides = [
  { title: 'Pavazha Malli', desc: 'Sai Abhyankkar ft. Kayadu & Shruti Haasan | Music by Vivek & Thejo | Think Indie', ytId: 'b68HETiNO98', start: 60, thumb: 'https://i.ytimg.com/vi_webp/b68HETiNO98/maxresdefault.webp' },
  { title: 'Mutta Kalakki', desc: 'Youth | Ken Karunaas | Suraj Venjaramoodu | GV Prakash Kumar', ytId: 'jZEA2mMwL1k', start: 28, thumb: 'https://i.ytimg.com/vi_webp/jZEA2mMwL1k/maxresdefault.webp' },
  { title: 'Aasa Pulla', desc: 'GV Prakash Kumar | Ken Karunaas | Youth', ytId: 'JpQWcziZSxY', start: 114, thumb: 'https://i.ytimg.com/vi_webp/JpQWcziZSxY/maxresdefault.webp' },
  { title: 'Aura 10/10', desc: 'Meesaya Murukku 2 | Hiphop Tamizha | Ketika Sharma', ytId: 'Aze7zTyIRtk', start: 43, thumb: 'https://i.ytimg.com/vi_webp/Aze7zTyIRtk/maxresdefault.webp' },
];

export default function Home() {
  const [current, setCurrent] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const timerRef = useRef<any>(null);
  const slideRef = useRef<any>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const logout = () => { setLogoutLoading(true); setTimeout(() => { localStorage.clear(); navigate('/'); }, 1200); };
  const slide = slides[current];

  const playSlide = () => {
    localStorage.setItem('slideVideo', JSON.stringify(slide));
    navigate('/watch/slide');
  };

  const startSlider = () => {
    clearInterval(slideRef.current);
    slideRef.current = setInterval(() => {
      setCurrent(prev => (prev + 1) % slides.length);
      setShowVideo(false);
    }, 5000);
  };

  useEffect(() => {
    startSlider();
    return () => clearInterval(slideRef.current);
  }, []);

  const onHeroEnter = () => {
    clearInterval(slideRef.current);
    timerRef.current = setTimeout(() => setShowVideo(true), 1000);
  };
  const onHeroLeave = () => {
    clearTimeout(timerRef.current);
    setShowVideo(false);
    startSlider();
  };

  return (
    <div className="home">
      {logoutLoading && <div className="loading-overlay"><div className="spinner" /><p>Logging out...</p></div>}
      <nav className="navbar">
        <div className="logo" onClick={() => navigate('/home')}>MyTube {isPremium(user) && <VerifiedBadge size={22} />}</div>
        <div className="nav-links">
          <a href="#" className="active">Home</a>
          <a href="#">Explore</a>
          <a href="#">Library</a>
          <span className="user-info">Hi, {user.name || 'User'} {isPremium(user) && <VerifiedBadge size={14} />}</span>
          <a href="#" onClick={() => navigate('/settings')} className="logout-btn" style={{ textDecoration: 'none' }}>Settings</a>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </nav>

      <div
        className="hero"
        style={{ backgroundImage: `url(${slide.thumb}), url(https://img.youtube.com/vi/${slide.ytId}/maxresdefault.jpg)` }}
        onMouseEnter={onHeroEnter}
        onMouseLeave={onHeroLeave}
      >
        {showVideo && (
          <div className="hero-video">
            <iframe
              src={`https://www.youtube.com/embed/${slide.ytId}?autoplay=1&mute=1&loop=1&playlist=${slide.ytId}&controls=0&showinfo=0&modestbranding=1&start=${slide.start}`}
              title={slide.title} allow="autoplay; encrypted-media"
            />
          </div>
        )}
        <div className="hero-content">
          <h1>{slide.title}</h1>
          <p>{slide.desc}</p>
          <div className="hero-btns">
            <button className="play-btn" onClick={playSlide}>▶ Play</button>
            <button className="info-btn">ℹ More Info</button>
          </div>
          <div className="slide-dots">
            <span className="dot active" />
            <span className="dot" />
          </div>
        </div>
      </div>

      <div className="rows">
        {categories.map(cat => {
          const items = videos.filter(v => v.cat === cat);
          if (!items.length) return null;
          return (
            <div className="row" key={cat}>
              <div className="row-title">{cat}</div>
              <div className="row-scroll">
                {items.map(v => (
                  <div className="row-card" key={v.id} onClick={() => navigate(`/watch/${v.id}`)}>
                    <img src={`https://img.youtube.com/vi/${v.ytId}/hqdefault.jpg`} alt={v.title} />
                    <div className="row-card-info">
                      <h4>{v.title}</h4>
                      <span>{v.channel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { videos };
