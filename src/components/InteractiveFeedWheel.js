'use client';

import SiteImage from '@/components/SiteImage';

import { useState } from 'react';
import { FEED_ITEMS } from '@/lib/constants';
import { IconCheck } from '@/components/Icons';

function handleImgFallback(e) {
  const src = e.currentTarget.getAttribute('src') || '';
  if (src.endsWith('.jpg')) {
    e.currentTarget.src = src.replace(/\.jpg$/, '.jpeg');
  } else if (src.endsWith('.jpeg')) {
    e.currentTarget.src = src.replace(/\.jpeg$/, '.png');
  }
}

export default function InteractiveFeedWheel() {
  const [activeId, setActiveId] = useState(FEED_ITEMS[0].id);
  const activeItem = FEED_ITEMS.find((item) => item.id === activeId) || FEED_ITEMS[0];

  return (
    <div className="feed-layout">
      <div className="feed-wheel-solo">
        <div
          className="feed-wheel-box"
          role="region"
          aria-label="Interactive natural hen feed wheel"
        >
          {/* Fixed SVG curved connector lines strictly between outer rim and center circle */}
          <svg className="feed-lines-svg" viewBox="0 0 500 500" aria-hidden="true">
            <circle
              cx="250"
              cy="250"
              r="180"
              fill="none"
              stroke="rgba(24, 57, 43, 0.08)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            {FEED_ITEMS.map((item) => {
              const rad = (item.angle * Math.PI) / 180;
              const perp = rad + Math.PI / 2;
              const x1 = Math.round(250 + 96 * Math.cos(rad));
              const y1 = Math.round(250 + 96 * Math.sin(rad));
              const x2 = Math.round(250 + 178 * Math.cos(rad));
              const y2 = Math.round(250 + 178 * Math.sin(rad));
              const cx = Math.round((x1 + x2) / 2 + 16 * Math.cos(perp));
              const cy = Math.round((y1 + y2) / 2 + 16 * Math.sin(perp));
              const isHot = item.id === activeId;
              return (
                <path
                  key={item.id}
                  d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                  fill="none"
                  stroke={isHot ? '#D98218' : 'rgba(24, 57, 43, 0.28)'}
                  strokeWidth={isHot ? '3' : '1.8'}
                  strokeDasharray={isHot ? 'none' : '4 5'}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Center Hens Photo */}
          <div className="feed-center-circle">
            <SiteImage
              src="/images/feed/hens-center.jpg"
              alt="Arogya Poultry Farm free-range hens eating natural grain feed"
            />
          </div>

          {/* 7 Interactive Feed Medallions */}
          {FEED_ITEMS.map((item) => {
            const rad = (item.angle * Math.PI) / 180;
            const leftPct = Math.round((50 + 36 * Math.cos(rad)) * 100) / 100;
            const topPct = Math.round((50 + 36 * Math.sin(rad)) * 100) / 100;
            const isHot = item.id === activeId;

            return (
              <div
                key={item.id}
                className={`feed-node-wrap ${isHot ? 'active' : ''}`}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              >
                <button
                  type="button"
                  className={`feed-node ${isHot ? 'active' : ''}`}
                  aria-pressed={isHot}
                  aria-label={`Inspect ${item.name}`}
                  onMouseEnter={() => setActiveId(item.id)}
                  onFocus={() => setActiveId(item.id)}
                  onClick={() => setActiveId(item.id)}
                >
                  <SiteImage src={item.img} alt={item.name} onError={handleImgFallback} />
                  <span className="feed-node-label">{item.shortName}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accompanying Detail Panel (works beautifully on both desktop and mobile) */}
      <div className="feed-detail-panel" aria-live="polite">
        <div className="feed-detail-head">
          <SiteImage
            src={activeItem.img}
            alt={activeItem.name}
            className="feed-detail-thumb"
            onError={handleImgFallback}
          />
          <div>
            <span className="feed-detail-tag">{activeItem.tag}</span>
            <h3>{activeItem.name}</h3>
          </div>
        </div>

        <ul className="feed-detail-list">
          {activeItem.bullets.map((b) => (
            <li key={b}>
              <IconCheck size={16} />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="feed-chip-row" role="tablist" aria-label="Select feed ingredient">
          {FEED_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === activeId}
              className={`feed-chip ${item.id === activeId ? 'active' : ''}`}
              onClick={() => setActiveId(item.id)}
            >
              {item.shortName}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

