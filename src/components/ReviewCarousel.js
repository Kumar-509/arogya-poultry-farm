'use client';

import { useEffect, useRef, useState } from 'react';

export default function ReviewCarousel({ children }) {
  const track = useRef(null);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  function move(direction) {
    const el = track.current;
    if (!el || !el.firstElementChild) return;
    const step = el.firstElementChild.getBoundingClientRect().width + 16;
    const max = el.scrollWidth - el.clientWidth;
    let next = el.scrollLeft + direction * step;
    if (next > max + 2) next = 0;
    if (next < -2) next = max;
    el.scrollTo({ left: Math.max(0, Math.min(next, max)), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (paused || interacting || reduced.matches) return;
    const timer = window.setInterval(() => {
      const el = track.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden) move(1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, interacting]);

  return (
    <div className="review-carousel" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false); }}>
      <div className="review-carousel-track" ref={track} tabIndex={0} aria-label="Customer reviews">
        {children}
      </div>
    </div>
  );
}

