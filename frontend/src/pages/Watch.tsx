import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useCallback } from 'react'
import { videos } from './Home'

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);

  let video: any;
  if (id === 'slide') {
    video = JSON.parse(localStorage.getItem('slideVideo') || '{}');
    video = { title: video.title, channel: video.desc, ytId: video.ytId, start: video.start };
  } else {
    video = videos.find(v => v.id === Number(id));
  }

  const goBack = useCallback(() => navigate('/home'), [navigate]);

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.requestFullscreen?.().catch(() => {});
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') goBack(); };
    const onExit = () => { if (!document.fullscreenElement) goBack(); };
    document.addEventListener('fullscreenchange', onExit);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onExit);
      document.removeEventListener('keydown', onKey);
    };
  }, [goBack]);

  if (!video || !video.ytId) return <div style={{ background: '#000', color: '#fff', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h1>Video not found</h1></div>;

  return (
    <div ref={containerRef} style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 9999 }}>
      <iframe
        src={`https://www.youtube.com/embed/${video.ytId}?autoplay=1&rel=0&modestbranding=1${video.start ? `&start=${video.start}` : ''}`}
        title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
        style={{ width: '100%', height: '100%', border: 'none' }}
        loading="eager"
      />
    </div>
  );
}
