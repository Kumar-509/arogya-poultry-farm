'use client';

import { useState } from 'react';
import { NUTRITION_COMPARISON } from '@/lib/constants';
import { IconCheck } from '@/components/Icons';

export default function NutritionCompare() {
  const [focus, setFocus] = useState('all');

  const items =
    focus === 'desi'
      ? NUTRITION_COMPARISON.slice(0, 3)
      : focus === 'freshness'
      ? NUTRITION_COMPARISON.slice(3)
      : NUTRITION_COMPARISON;

  return (
    <div className="compare-card">
      <div className="compare-head">
        <div>
          <span className="eyebrow" style={{ marginBottom: '4px' }}>
            Side-by-Side Comparison
          </span>
          <h3 className="display-md">Why Families Switch to Arogya Desi Eggs</h3>
        </div>
        <div className="compare-tabs" role="tablist" aria-label="Filter comparison">
          <button
            type="button"
            role="tab"
            aria-selected={focus === 'all'}
            className={`feed-chip ${focus === 'all' ? 'active' : ''}`}
            onClick={() => setFocus('all')}
          >
            All (6)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={focus === 'desi'}
            className={`feed-chip ${focus === 'desi' ? 'active' : ''}`}
            onClick={() => setFocus('desi')}
          >
            Nutrition &amp; Feed
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={focus === 'freshness'}
            className={`feed-chip ${focus === 'freshness' ? 'active' : ''}`}
            onClick={() => setFocus('freshness')}
          >
            Freshness &amp; Quality
          </button>
        </div>
      </div>

      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>Quality Check</th>
              <th className="col-desi">Arogya Desi Eggs</th>
              <th>Regular Store Eggs</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.metric}>
                <td className="col-metric">{row.metric}</td>
                <td className="col-desi">
                  <span className="desi-val">
                    <IconCheck size={14} /> {row.desi}
                  </span>
                </td>
                <td className="col-regular">{row.regular}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
