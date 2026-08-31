import React, { useRef, useState, useEffect } from 'react';
import { Sparkles, Sliders, Play, Pause, Volume2, VolumeX, Maximize2, Palette, Waves } from 'lucide-react';

export default function ComparisonSection({ playTone }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [duration, setDuration] = useState('00:00');

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
      playTone(600, 'sine', 0.05);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      playTone(400, 'sine', 0.05);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
    playTone(550, 'sine', 0.04);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const curr = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 1;
    setProgress((curr / dur) * 100);
    setCurrentTime(formatTime(curr));
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(formatTime(videoRef.current.duration));
  };

  const handleScrubberClick = (e) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = pos * (videoRef.current.duration || 1);
  };

  const handleFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  return (
    <section id="comparison" className="section-py comparison-section">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto">
          <div className="eyebrow-tag">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>SIDE-BY-SIDE TRANSFORMATION</span>
          </div>
          <h2 className="section-title">
            Raw Camera Clips vs. <span className="gradient-text">CapCut PC Master Grade</span>
          </h2>
          <p className="section-subtitle">
            Witness how flat, unedited camera clips are transformed into dynamic, high-engagement content with optical-flow speed ramps, vibrant color grading, and multi-track sound effects.
          </p>
        </div>

        <div className="comparison-container">
          <div className="comp-video-showcase-card">
            {/* Top Bar */}
            <div className="comp-player-topbar">
              <div className="comp-badge-group">
                <span className="comp-badge badge-raw">Raw Footage</span>
                <span className="comp-arrow">➔</span>
                <span className="comp-badge badge-edit">CapCut PC Master</span>
              </div>
              <div className="comp-specs-tag">
                <span>4K 60FPS • Frame-Accurate Beat Cuts</span>
              </div>
            </div>

            {/* Video Screen Container */}
            <div className="comp-video-screen-wrap" onClick={togglePlay}>
              <video
                ref={videoRef}
                src="/assets/videos/raw_vs_edited_comparison.mp4"
                className="comp-video-player"
                playsInline
                loop
                muted
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />

              {!isPlaying && (
                <div className="comp-play-overlay">
                  <button className="comp-big-play-btn" aria-label="Play Comparison Video">
                    <Play className="w-8 h-8 fill-white text-white translate-x-0.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Custom Control Bar */}
            <div className="comp-controls-bar">
              <div className="comp-controls-left">
                <button 
                  className="comp-ctrl-btn" 
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause Video" : "Play Video"}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                </button>

                <button 
                  className="comp-ctrl-btn" 
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                </button>

                <span className="comp-timecode">{currentTime} / {duration}</span>
              </div>

              {/* Progress Bar */}
              <div className="comp-scrubber-track" onClick={handleScrubberClick}>
                <div className="comp-scrubber-fill" style={{ width: `${progress}%` }}></div>
              </div>

              <div className="comp-controls-right">
                <button 
                  className="comp-ctrl-btn" 
                  onClick={handleFullscreen}
                  aria-label="Fullscreen View"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Breakdown Detail Grid */}
          <div className="comparison-details-grid">
            <div className="comp-detail-box">
              <div className="comp-icon bg-cyan-500/20 text-cyan-400">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h5>Optical Flow Speed Ramping</h5>
                <p>Smooth velocity curve acceleration transforms normal raw movements into crisp, dynamic speed ramps.</p>
              </div>
            </div>

            <div className="comp-detail-box">
              <div className="comp-icon bg-purple-500/20 text-purple-400">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h5>Rec.709 Color Correction &amp; LUTs</h5>
                <p>Flat log and dull smartphone footage is color graded with rich saturation, skin tone preservation, and cinematic mood.</p>
              </div>
            </div>

            <div className="comp-detail-box">
              <div className="comp-icon bg-emerald-500/20 text-emerald-400">
                <Waves className="w-5 h-5" />
              </div>
              <div>
                <h5>Multi-Track Layered Sound FX</h5>
                <p>Custom layered whooshes, bass impacts, and kinetic text pops give every frame weight and immersive punch.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
