import React from 'react';
import { Tag, Check, Sparkles, ArrowRight, MessageCircle } from 'lucide-react';
import { pricingPackages } from '../data/pricingData';

export default function PricingSection({ onSelectTier, playTone, playWhoosh }) {
  return (
    <section id="pricing" className="section-py pricing-section">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto">
          <div className="eyebrow-tag">
            <Tag className="w-3.5 h-3.5 text-cyan-400" />
            <span>TRANSPARENT CREATOR RATES</span>
          </div>
          <h2 className="section-title">
            Budget-Friendly Packages for <span className="gradient-text">Every Creator</span>
          </h2>
          <p className="section-subtitle">
            Honest rates ranging from <strong>₹350 to ₹2,000</strong> with no hidden costs. High-retention editing, custom sound design, and speed curves included.
          </p>
        </div>

        <div className="pricing-cards-grid">
          {pricingPackages.map(pkg => (
            <div 
              key={pkg.id} 
              className={`pricing-card ${pkg.featured ? 'featured' : ''}`}
            >
              {pkg.badge && (
                <div className="card-top-badge">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{pkg.badge}</span>
                </div>
              )}

              <div className="card-header">
                <h3 className="plan-name">{pkg.name}</h3>
                <p className="plan-desc">{pkg.description}</p>
              </div>

              <div className="plan-price-box">
                <div className="price-main">
                  <span className="price-num">{pkg.price}</span>
                  <span className="price-range-sub">({pkg.priceRange})</span>
                </div>
                <div className="price-period">{pkg.period}</div>
              </div>

              <ul className="plan-features">
                {pkg.features.map((feat, idx) => (
                  <li key={idx}>
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="plan-footer">
                <a
                  href="#estimator"
                  className={`btn ${pkg.featured ? 'btn-primary' : 'btn-glass'} btn-full`}
                  onClick={() => {
                    playWhoosh();
                    if (onSelectTier) onSelectTier(pkg);
                  }}
                >
                  <span>{pkg.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href={`https://wa.me/919025969792?text=${encodeURIComponent(`Hi Sajil! I want to order the ${pkg.name} (${pkg.priceRange}) from Poseiden Edits.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="quick-whatsapp-link"
                  onClick={() => playTone(680, 'sine', 0.05)}
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Direct WhatsApp Order</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
