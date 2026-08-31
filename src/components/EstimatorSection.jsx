import React, { useState, useMemo } from 'react';
import { Calculator, Clock, Sparkles, MessageCircle, Check, ArrowRight } from 'lucide-react';

export default function EstimatorSection({ selectedTier, playTone }) {
  const [videoType, setVideoType] = useState('reels');
  const [duration, setDuration] = useState(45);
  const [speed, setSpeed] = useState('express');
  const [addons, setAddons] = useState({
    sfx: true,
    captions: true,
    color: false,
    projectFile: false
  });

  const typeBasePrices = {
    reels: { min: 350, max: 600, name: "Instagram Reel / Short" },
    commercial: { min: 850, max: 1300, name: "Product Commercial Ad" },
    hospitality: { min: 1500, max: 2000, name: "Live Shoot / Real Estate" },
    vlog: { min: 600, max: 950, name: "Creator Vlog / Talking Head" }
  };

  const speedCosts = {
    standard: 0,
    express: 100,
    urgent: 250
  };

  const addonPrices = {
    sfx: 100,
    captions: 100,
    color: 150,
    projectFile: 300
  };

  const toggleAddon = (key) => {
    playTone(520, 'sine', 0.03);
    setAddons(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const { minTotal, maxTotal } = useMemo(() => {
    const base = typeBasePrices[videoType] || typeBasePrices.reels;
    let extra = speedCosts[speed] || 0;

    // Duration scaling (base covers up to 60s)
    if (duration > 60) {
      const extraMinutes = Math.ceil((duration - 60) / 30);
      extra += extraMinutes * 150;
    }

    // Addons
    Object.keys(addons).forEach(key => {
      if (addons[key]) extra += addonPrices[key] || 0;
    });

    return {
      minTotal: base.min + extra,
      maxTotal: base.max + extra
    };
  }, [videoType, duration, speed, addons]);

  const whatsappMessage = useMemo(() => {
    const typeName = typeBasePrices[videoType]?.name || "Video Edit";
    const selectedAddonNames = [];
    if (addons.sfx) selectedAddonNames.push("Layered Sound FX");
    if (addons.captions) selectedAddonNames.push("Kinetic Captions");
    if (addons.color) selectedAddonNames.push("Color Grade");
    if (addons.projectFile) selectedAddonNames.push("CapCut Project File");

    return `Hi Sajil! I configured an estimate on your website:%0A%0A• Video Type: ${typeName}%0A• Duration: ${duration} seconds%0A• Speed: ${speed.toUpperCase()}%0A• Add-ons: ${selectedAddonNames.join(', ') || 'None'}%0A• Estimated Total: ₹${minTotal} - ₹${maxTotal}%0A%0AI would like to start this project!`;
  }, [videoType, duration, speed, addons, minTotal, maxTotal]);

  return (
    <section id="estimator" className="section-py estimator-section">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto">
          <div className="eyebrow-tag">
            <Calculator className="w-3.5 h-3.5 text-cyan-400" />
            <span>INSTANT PROJECT CALCULATOR</span>
          </div>
          <h2 className="section-title">
            Estimate Your <span className="gradient-text">Editing Cost</span>
          </h2>
          <p className="section-subtitle">
            Configure your project specifications and receive an instant transparent price range with zero surprise fees.
          </p>
        </div>

        <div className="estimator-wrapper">
          {/* Controls Column */}
          <div className="estimator-controls">
            {/* 1. Project Type */}
            <div className="calc-group">
              <label className="calc-label">1. Select Video Format / Category</label>
              <div className="calc-option-grid">
                <button
                  type="button"
                  className={`calc-option-btn ${videoType === 'reels' ? 'active' : ''}`}
                  onClick={() => {
                    playTone(550, 'sine', 0.03);
                    setVideoType('reels');
                  }}
                >
                  <div className="font-bold">Instagram Reel / Short</div>
                  <div className="text-xs text-cyan-400 font-mono">From ₹350</div>
                </button>

                <button
                  type="button"
                  className={`calc-option-btn ${videoType === 'commercial' ? 'active' : ''}`}
                  onClick={() => {
                    playTone(550, 'sine', 0.03);
                    setVideoType('commercial');
                  }}
                >
                  <div className="font-bold">Product Commercial Ad</div>
                  <div className="text-xs text-cyan-400 font-mono">From ₹850</div>
                </button>

                <button
                  type="button"
                  className={`calc-option-btn ${videoType === 'hospitality' ? 'active' : ''}`}
                  onClick={() => {
                    playTone(550, 'sine', 0.03);
                    setVideoType('hospitality');
                  }}
                >
                  <div className="font-bold">Live Shoot / Real Estate</div>
                  <div className="text-xs text-cyan-400 font-mono">From ₹1,500</div>
                </button>

                <button
                  type="button"
                  className={`calc-option-btn ${videoType === 'vlog' ? 'active' : ''}`}
                  onClick={() => {
                    playTone(550, 'sine', 0.03);
                    setVideoType('vlog');
                  }}
                >
                  <div className="font-bold">Creator Vlog / Talking Head</div>
                  <div className="text-xs text-cyan-400 font-mono">From ₹600</div>
                </button>
              </div>
            </div>

            {/* 2. Duration Slider */}
            <div className="calc-group">
              <div className="flex justify-between items-center mb-2">
                <label className="calc-label mb-0">2. Target Video Duration</label>
                <span className="font-mono text-cyan-400 font-bold">{duration} Seconds</span>
              </div>
              <input
                type="range"
                min="15"
                max="180"
                step="5"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="calc-range-slider"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>15s (Snappy Short)</span>
                <span>60s (Standard Reel)</span>
                <span>180s (Longer Feature)</span>
              </div>
            </div>

            {/* 3. Delivery Speed */}
            <div className="calc-group">
              <label className="calc-label">3. Turnaround Speed</label>
              <div className="calc-speed-options">
                <button
                  type="button"
                  className={`speed-option-btn ${speed === 'standard' ? 'active' : ''}`}
                  onClick={() => {
                    playTone(500, 'sine', 0.03);
                    setSpeed('standard');
                  }}
                >
                  <div className="font-semibold">Standard</div>
                  <div className="text-xs text-slate-400">48h Delivery (+₹0)</div>
                </button>

                <button
                  type="button"
                  className={`speed-option-btn ${speed === 'express' ? 'active' : ''}`}
                  onClick={() => {
                    playTone(500, 'sine', 0.03);
                    setSpeed('express');
                  }}
                >
                  <div className="font-semibold">Express 24h</div>
                  <div className="text-xs text-cyan-400">+₹100</div>
                </button>

                <button
                  type="button"
                  className={`speed-option-btn ${speed === 'urgent' ? 'active' : ''}`}
                  onClick={() => {
                    playTone(500, 'sine', 0.03);
                    setSpeed('urgent');
                  }}
                >
                  <div className="font-semibold">Rush 12h</div>
                  <div className="text-xs text-amber-400">+₹250</div>
                </button>
              </div>
            </div>

            {/* 4. Add-on Enhancements */}
            <div className="calc-group">
              <label className="calc-label">4. Optional Creative Enhancements</label>
              <div className="addons-list">
                <label className="addon-checkbox-row">
                  <input
                    type="checkbox"
                    checked={addons.sfx}
                    onChange={() => toggleAddon('sfx')}
                  />
                  <div className="addon-info">
                    <span className="addon-name">Multi-Layered Sound FX &amp; Risers</span>
                    <span className="addon-desc">Foley, whooshes, bass drops, and rhythm sync</span>
                  </div>
                  <span className="addon-price">+₹100</span>
                </label>

                <label className="addon-checkbox-row">
                  <input
                    type="checkbox"
                    checked={addons.captions}
                    onChange={() => toggleAddon('captions')}
                  />
                  <div className="addon-info">
                    <span className="addon-name">Kinetic Bouncing Subtitles</span>
                    <span className="addon-desc">High-retention animated words &amp; glowing highlights</span>
                  </div>
                  <span className="addon-price">+₹100</span>
                </label>

                <label className="addon-checkbox-row">
                  <input
                    type="checkbox"
                    checked={addons.color}
                    onChange={() => toggleAddon('color')}
                  />
                  <div className="addon-info">
                    <span className="addon-name">Cinematic Color Correction &amp; LUTs</span>
                    <span className="addon-desc">Skin tone grading, vibrant contrast &amp; mood lighting</span>
                  </div>
                  <span className="addon-price">+₹150</span>
                </label>

                <label className="addon-checkbox-row">
                  <input
                    type="checkbox"
                    checked={addons.projectFile}
                    onChange={() => toggleAddon('projectFile')}
                  />
                  <div className="addon-info">
                    <span className="addon-name">CapCut PC Project File Archive</span>
                    <span className="addon-desc">Receive full editable project draft files</span>
                  </div>
                  <span className="addon-price">+₹300</span>
                </label>
              </div>
            </div>
          </div>

          {/* Live Investment Summary Column */}
          <div className="estimator-summary">
            <div className="summary-card">
              <div className="summary-header">
                <h4 className="text-white font-bold">Estimated Investment</h4>
                <span className="summary-badge">Transparent Pricing</span>
              </div>

              <div className="summary-price-box">
                <div className="price-range">
                  <span className="currency">₹</span>
                  <span className="amount">{minTotal}</span>
                  <span className="currency mx-1">–</span>
                  <span className="currency">₹</span>
                  <span className="amount">{maxTotal}</span>
                </div>
                <div className="period">Estimated Total / Completed Video</div>
              </div>

              <div className="summary-breakdown">
                <div className="summary-row">
                  <span>Selected Category:</span>
                  <strong className="text-white">{typeBasePrices[videoType]?.name}</strong>
                </div>
                <div className="summary-row">
                  <span>Duration:</span>
                  <strong className="text-cyan-400">{duration} Seconds</strong>
                </div>
                <div className="summary-row">
                  <span>Turnaround Speed:</span>
                  <strong className="text-emerald-400">{speed.toUpperCase()} Delivery</strong>
                </div>
                <div className="summary-row">
                  <span>Included Revisions:</span>
                  <strong className="text-white">2 Rounds Included</strong>
                </div>
              </div>

              <a
                href={`https://wa.me/919025969792?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-emerald-drive btn-full shadow-glow"
                onClick={() => playTone(720, 'sine', 0.08)}
              >
                <MessageCircle className="w-5 h-5" />
                <span>Book on WhatsApp with This Estimate</span>
              </a>

              <div className="text-center text-[11px] text-slate-400">
                ⚡ Direct chat with Sajil Sharon • No advance upfront commitment required
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
