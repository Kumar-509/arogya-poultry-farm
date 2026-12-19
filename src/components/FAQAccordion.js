'use client';

import { useState } from 'react';

export default function FAQAccordion({ items = [], heading = 'Frequently Asked Questions About Arogya Poultry Farm & Desi Eggs' }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="faq-section" aria-labelledby="faq-heading">
      <div className="faq-head">
        <span className="eyebrow">Honest Answers</span>
        <h2 id="faq-heading" className="display-lg">
          {heading}
        </h2>
      </div>

      <div className="faq-list">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              >
                <span>{item.q}</span>
                <span className="faq-chevron" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen && (
                <div className="faq-panel">
                  <p>{item.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
