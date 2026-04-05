import { useEffect, useRef, useState, createContext, useContext } from 'react'

type PlayerCtx = { toggleMute: () => void; muted: boolean };
const PlayerContext = createContext<PlayerCtx>({ toggleMute: () => {}, muted: true });
export const usePlayer = () => useContext(PlayerContext);

export default function BgPlayer({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    const create = () => {
      if (playerRef.current) return;
      playerRef.current = new (window as any).YT.Player('bg-player-global', {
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
    if ((window as any).YT?.Player) create();
    else {
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
      (window as any).onYouTubeIframeAPIReady = create;
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const toggleMute = () => {
    if (!playerRef.current || !ready) return;
    try {
      if (muted) { playerRef.current.unMute(); playerRef.current.setVolume(80); }
      else { playerRef.current.mute(); }
      setMuted(!muted);
    } catch (_) {}
  };

  return (
    <PlayerContext.Provider value={{ toggleMute, muted }}>
      <div className="auth-bg-iframe"><div id="bg-player-global" /></div>
      <div className="auth-overlay" />
      {children}
    </PlayerContext.Provider>
  );
}
