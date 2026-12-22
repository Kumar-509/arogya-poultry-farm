'use client';

import { useEffect, useRef, useState } from 'react';

export default function ScrollReel({ src, title }) {
  const video = useRef(null);
  const manuallyPaused = useRef(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6 && !manuallyPaused.current) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    }, { threshold: [0, 0.6] });
    observer.observe(el);
    return () => { observer.disconnect(); el.pause(); };
  }, [src]);

  function togglePlayback() {
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      manuallyPaused.current = false;
      el.play().catch(() => {});
    } else {
      manuallyPaused.current = true;
      el.pause();
    }
  }

  function toggleMute() {
    const el = video.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }

  return (
    <div className="reel-player">
      <video ref={video} src={src} aria-label={title || 'Farm reel'} muted playsInline loop preload="metadata" onClick={togglePlayback} />
      <button type="button" className="reel-mute" onClick={toggleMute} aria-label={muted ? 'Unmute reel' : 'Mute reel'}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5 6 9H3v6h3l5 4z" />
          {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></>}
        </svg>
      </button>
    </div>
  );
}
