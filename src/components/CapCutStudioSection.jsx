import React, { useState, useEffect } from 'react';
import { Monitor, Cpu, Sparkles, Zap, Layers, Play, Pause, RotateCcw } from 'lucide-react';

export default function CapCutStudioSection({ playTone }) {
  const [playheadPos, setPlayheadPos] = useState(45);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setPlayheadPos(prev => (prev >= 85 ? 20 : prev + 0.6));
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <section id="why-capcut" className="section-py capcut-studio-section">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto">
          <div className="eyebrow-tag">
            <Monitor className="w-3.5 h-3.5 text-cyan-400" />
            <span>DESKTOP PERFORMANCE SUITE</span>
          </div>
          <h2 className="section-title">
            The Precision of <span className="gradient-text">CapCut PC Desktop</span>
          </h2>
          <p className="section-subtitle">
            Why CapCut PC? Because it delivers the multi-track keyframe precision, optical-flow speed curves, and 4K 60FPS rendering speed of high-end suites at a fraction of turnaround time and cost.
          </p>
        </div>

        {/* Studio Timeline Visualizer */}
        <div className="timeline-visualizer-card">
          <div className="timeline-window-header">
            <div className="window-controls">
              <span className="win-btn win-close"></span>
              <span className="win-btn win-min"></span>
              <span className="win-btn win-max"></span>
              <div className="window-title">
                <span className="capcut-tag">CAPCUT PC v5.2</span>
                <span>Poseiden_Edit_Master_Sequence_4K.cpk</span>
              </div>
            </div>

            <div className="timeline-playback-bar">
              <button 
                className="t-btn" 
                onClick={() => {
                  setPlayheadPos(20);
                  playTone(450, 'sine', 0.04);
                }}
                title="Rewind Sequence"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button 
                className="t-btn" 
                onClick={() => {
                  setIsPlaying(!isPlaying);
                  playTone(isPlaying ? 400 : 650, 'sine', 0.05);
                }}
                title={isPlaying ? "Pause Timeline" : "Play Timeline"}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
              </button>
              <span className="timecode-display font-mono text-cyan-400">
                00:01:24:18
              </span>
            </div>
          </div>

          <div className="timeline-body">
            {/* Playhead */}
            <div className="timeline-playhead" style={{ left: `${playheadPos}%` }}>
              <div className="playhead-head"></div>
              <div className="playhead-line"></div>
            </div>

            <div className="timeline-ruler">
              <span className="ruler-marker">00:00</span>
              <span className="ruler-marker">00:15</span>
              <span className="ruler-marker">00:30</span>
              <span className="ruler-marker">00:45</span>
              <span className="ruler-marker">01:00</span>
            </div>

            {/* Track 1: Kinetic Text */}
            <div className="track-row">
              <div className="track-header">
                <span className="track-name text-amber-400">T1: Kinetic Text</span>
              </div>
              <div className="track-lane">
                <div className="track-clip clip-text" style={{ left: '15%', width: '32%' }}>
                  <span className="clip-label">Word_Bounce_Captions</span>
                  <span className="keyframe-point kf-1"></span>
                </div>
                <div className="track-clip clip-text" style={{ left: '55%', width: '30%' }}>
                  <span className="clip-label">Callout_Highlight_Glow</span>
                  <span className="keyframe-point kf-2"></span>
                </div>
              </div>
            </div>

            {/* Track 2: LUTs & Grading */}
            <div className="track-row">
              <div className="track-header">
                <span className="track-name text-purple-400">T2: LUTs &amp; Color</span>
              </div>
              <div className="track-lane">
                <div className="track-clip clip-lut" style={{ left: '5%', width: '85%' }}>
                  <span className="clip-label">Poseiden_Cinematic_Rec709.cube</span>
                </div>
              </div>
            </div>

            {/* Track 3: Main Video Footage */}
            <div className="track-row">
              <div className="track-header">
                <span className="track-name text-cyan-400">V1: Main 4K Video</span>
              </div>
              <div className="track-lane">
                <div className="track-clip clip-video" style={{ left: '5%', width: '28%' }}>
                  <span className="clip-label">Raw_Shoot_Mansions.mp4</span>
                </div>
                <div className="track-clip clip-video" style={{ left: '34%', width: '26%' }}>
                  <span className="clip-label">Speed_Ramp_Curve_B.mp4</span>
                </div>
                <div className="track-clip clip-video" style={{ left: '61%', width: '29%' }}>
                  <span className="clip-label">Product_Speedrun_End.mp4</span>
                </div>
              </div>
            </div>

            {/* Track 4: SFX & Foley */}
            <div className="track-row">
              <div className="track-header">
                <span className="track-name text-emerald-400">A1: Sound FX Layer</span>
              </div>
              <div className="track-lane">
                <div className="track-clip clip-sfx" style={{ left: '8%', width: '12%' }}>
                  <span className="clip-label">Whoosh_Fast.wav</span>
                </div>
                <div className="track-clip clip-sfx" style={{ left: '33%', width: '14%' }}>
                  <span className="clip-label">Sub_Bass_Drop.wav</span>
                </div>
                <div className="track-clip clip-sfx" style={{ left: '60%', width: '15%' }}>
                  <span className="clip-label">Kinetic_Riser.wav</span>
                </div>
              </div>
            </div>

            {/* Track 5: Background Beat */}
            <div className="track-row">
              <div className="track-header">
                <span className="track-name text-blue-400">A2: Master Audio Beat</span>
              </div>
              <div className="track-lane">
                <div className="track-clip clip-audio" style={{ left: '5%', width: '85%' }}>
                  <div className="audio-waveform-svg"></div>
                  <span className="clip-label">Trending_Trap_Beat_140BPM.mp3</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 CapCut Pillars */}
        <div className="capcut-pillars-grid">
          <div className="pillar-card">
            <div className="pillar-icon bg-cyan-500/20 text-cyan-400">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="pillar-title">Optical-Flow Speed Curves</h4>
            <p className="pillar-desc">
              Multi-point bezier curves and optical motion interpolation produce buttery-smooth slow-motion and whip-fast transitions.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon bg-purple-500/20 text-purple-400">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="pillar-title">Multi-Track Layering</h4>
            <p className="pillar-desc">
              Desktop multi-layer capabilities allow synchronized kinetic text, custom adjustment layers, mask tracking, and multi-mic audio mixing.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon bg-emerald-500/20 text-emerald-400">
              <Cpu className="w-6 h-6" />
            </div>
            <h4 className="pillar-title">Hardware 4K 60FPS Output</h4>
            <p className="pillar-desc">
              Full GPU acceleration provides lightning-fast export times in crisp 4K 60FPS vertical format without compression banding.
            </p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon bg-amber-500/20 text-amber-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="pillar-title">Budget-Friendly Efficiency</h4>
            <p className="pillar-desc">
              High workflow speed translates directly into lower costs for you — premium results starting from just ₹350 per video.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
