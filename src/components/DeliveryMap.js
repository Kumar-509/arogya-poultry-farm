'use client';

import { useState } from 'react';
import { FARM_COORDS, haversineKm } from '@/lib/constants';
import { IconMapPin, IconTruck, IconArrowRight } from '@/components/Icons';

export default function DeliveryMap({
  order,
  height = 280,
  showNavButton = true,
  compact = false,
}) {
  const [mode, setMode] = useState('route');

  const tracking = order?.tracking || {};
  const farm = tracking.farm_coords || FARM_COORDS;
  const dest = tracking.dest_coords || {
    lat: 16.7465,
    lng: 77.9995,
    area: order?.city || 'Customer Doorstep',
  };
  const agent = {
    lat: typeof tracking.agent_lat === 'number' ? tracking.agent_lat : farm.lat,
    lng: typeof tracking.agent_lng === 'number' ? tracking.agent_lng : farm.lng,
  };

  const progress =
    typeof tracking.progress === 'number'
      ? Math.max(0, Math.min(100, tracking.progress))
      : order?.status === 'Delivered'
      ? 100
      : order?.status === 'Out for Delivery'
      ? 55
      : order?.status === 'Packed at Farm'
      ? 15
      : 0;

  const remainingKm =
    order?.status === 'Delivered' ? 0 : haversineKm(agent, dest);
  const totalKm = Math.max(0.5, haversineKm(farm, dest));
  const etaMins =
    order?.status === 'Delivered'
      ? 0
      : Math.max(4, Math.round(remainingKm * 7 + 3));

  // Project route along curved SVG coordinates (farm left-bottom -> dest right-top)
  const fx = 90;
  const fy = 210;
  const dx = 510;
  const dy = 72;
  const cx = 290;
  const cy = 62;

  const t = progress / 100;
  // Quadratic Bezier point at parameter t
  const ax = Math.round((1 - t) * (1 - t) * fx + 2 * (1 - t) * t * cx + t * t * dx);
  const ay = Math.round((1 - t) * (1 - t) * fy + 2 * (1 - t) * t * cy + t * t * dy);

  const minLng = Math.min(farm.lng, dest.lng, agent.lng) - 0.008;
  const maxLng = Math.max(farm.lng, dest.lng, agent.lng) + 0.008;
  const minLat = Math.min(farm.lat, dest.lat, agent.lat) - 0.006;
  const maxLat = Math.max(farm.lat, dest.lat, agent.lat) + 0.006;

  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${minLng.toFixed(
    5
  )}%2C${minLat.toFixed(5)}%2C${maxLng.toFixed(5)}%2C${maxLat.toFixed(
    5
  )}&layer=mapnik&marker=${agent.lat.toFixed(5)}%2C${agent.lng.toFixed(5)}`;

  const googleDirUrl = `https://www.google.com/maps/dir/?api=1&origin=${farm.lat},${farm.lng}&destination=${encodeURIComponent(
    order?.shipping_address
      ? `${order.shipping_address}, ${order.city || 'Mahbubnagar'}, ${order.pincode || ''}`
      : `${dest.lat},${dest.lng}`
  )}&travelmode=two-wheeler`;

  return (
    <div className={`delivery-map-card ${compact ? 'compact' : ''}`}>
      <div className="delivery-map-toolbar">
        <div className="map-mode-switch" role="tablist" aria-label="Map view mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'route'}
            className={mode === 'route' ? 'map-mode-btn active' : 'map-mode-btn'}
            onClick={() => setMode('route')}
          >
            Live Route
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'osm'}
            className={mode === 'osm' ? 'map-mode-btn active' : 'map-mode-btn'}
            onClick={() => setMode('osm')}
          >
            Street Map
          </button>
        </div>

        <div className="map-stats-pills">
          <span className="map-stat-pill">
            <IconTruck size={13} />
            {order?.status === 'Delivered'
              ? 'Delivered ✓'
              : `${remainingKm} km • ~${etaMins} min`}
          </span>
        </div>
      </div>

      <div className="delivery-map-canvas" style={{ height: `${height}px` }}>
        {mode === 'route' ? (
          <svg
            viewBox="0 0 600 280"
            className="route-svg"
            role="img"
            aria-label={`Delivery route map from Arogya Poultry Farm to ${dest.area}`}
          >
            <defs>
              <linearGradient id="mapBgGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E6F2E8" />
                <stop offset="55%" stopColor="#F4F0E3" />
                <stop offset="100%" stopColor="#DCECE1" />
              </linearGradient>
              <linearGradient id="routeActiveGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2F6F44" />
                <stop offset="100%" stopColor="#D98218" />
              </linearGradient>
            </defs>

            <rect width="600" height="280" fill="url(#mapBgGrad)" />

            {/* Subtle stylized parks & grid */}
            <ellipse cx="140" cy="70" rx="90" ry="42" fill="rgba(47,111,68,0.1)" />
            <ellipse cx="470" cy="210" rx="110" ry="48" fill="rgba(47,111,68,0.09)" />
            <path
              d="M 0 130 Q 190 110 310 155 T 600 135"
              fill="none"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="12"
            />
            <path
              d="M 165 0 L 220 280 M 385 0 L 420 280 M 0 218 L 600 198 M 0 65 L 600 45"
              fill="none"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="6"
            />

            {/* Landmark labels */}
            <text x="86" y="250" fill="#56635C" fontSize="10" fontWeight="700">
              Marlu • SBI Bank
            </text>
            <text x="268" y="182" fill="#6E7C74" fontSize="10" fontWeight="600">
              Shah Saheb Gutta
            </text>
            <text x="454" y="42" fill="#56635C" fontSize="10" fontWeight="700">
              {dest.area}
            </text>

            {/* Full planned route (dashed) */}
            <path
              d={`M ${fx} ${fy} Q ${cx} ${cy} ${dx} ${dy}`}
              fill="none"
              stroke="rgba(24,57,43,0.28)"
              strokeWidth="5"
              strokeDasharray="8 8"
              strokeLinecap="round"
            />

            {/* Completed progress path */}
            <path
              d={`M ${fx} ${fy} Q ${cx} ${cy} ${dx} ${dy}`}
              fill="none"
              stroke="url(#routeActiveGrad)"
              strokeWidth="5"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${progress} 100`}
            />

            {/* Farm origin marker */}
            <g transform={`translate(${fx}, ${fy})`}>
              <circle r="16" fill="rgba(47,111,68,0.18)" />
              <circle r="9" fill="#18392B" stroke="#fff" strokeWidth="3" />
              <text
                y="-18"
                textAnchor="middle"
                fill="#18392B"
                fontSize="11"
                fontWeight="800"
              >
                Farm
              </text>
            </g>

            {/* Customer destination marker */}
            <g transform={`translate(${dx}, ${dy})`}>
              <circle r="16" fill="rgba(217,130,24,0.2)" />
              <circle r="9" fill="#D98218" stroke="#fff" strokeWidth="3" />
              <text
                y="26"
                textAnchor="middle"
                fill="#8A4F07"
                fontSize="11"
                fontWeight="800"
              >
                Doorstep
              </text>
            </g>

            {/* Live Delivery Agent marker */}
            <g transform={`translate(${ax}, ${ay})`}>
              <circle r="20" fill="rgba(47,111,68,0.22)" className="agent-pulse-ring" />
              <circle r="12" fill="#2F6F44" stroke="#fff" strokeWidth="3" />
              <circle r="4" fill="#F8D48B" />
              <rect
                x="-34"
                y="-34"
                width="68"
                height="18"
                rx="9"
                fill="#10281E"
              />
              <text
                y="-21"
                textAnchor="middle"
                fill="#fff"
                fontSize="9.5"
                fontWeight="700"
              >
                {progress >= 100 ? 'Arrived!' : `Rider ${progress}%`}
              </text>
            </g>
          </svg>
        ) : (
          <iframe
            title={`OpenStreetMap tracking for ${order?.order_code || 'delivery'}`}
            src={osmUrl}
            className="osm-iframe"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>

      <div className="delivery-map-footer">
        <div className="map-footer-meta">
          <IconMapPin size={14} />
          <span>
            {totalKm} km route • Rider: <strong>{tracking.agent_name || 'Farm Rider'}</strong>
          </span>
        </div>

        {showNavButton && (
          <a
            href={googleDirUrl}
            target="_blank"
            rel="noreferrer"
            className="link-inline"
            style={{ fontSize: '0.82rem' }}
          >
            Open in Google Maps <IconArrowRight size={13} />
          </a>
        )}
      </div>
    </div>
  );
}
