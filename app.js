/**
 * SAJIL SHARON — EXPERIENCED VIDEO EDITOR (CAPCUT PC)
 * Budget-Friendly Pricing (₹350 – ₹2,000) Interactive Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 2. State & Sound FX Synthesizer (Web Audio API)
  const soundState = {
    enabled: true,
    audioCtx: null
  };

  function getAudioContext() {
    if (!soundState.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) soundState.audioCtx = new AudioCtx();
    }
    if (soundState.audioCtx && soundState.audioCtx.state === 'suspended') {
      soundState.audioCtx.resume();
    }
    return soundState.audioCtx;
  }

  function playUiTone(frequency = 600, type = 'sine', duration = 0.08, gainVal = 0.05) {
    if (!soundState.enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }

  function playWhooshSfx() {
    if (!soundState.enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch (e) {}
  }

  // SFX Toggle Button
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const sfxNotification = document.getElementById('sfxNotification');

  function showToast(msg) {
    if (!sfxNotification) return;
    const toast = document.createElement('div');
    toast.className = 'sfx-toast';
    toast.textContent = msg;
    sfxNotification.innerHTML = '';
    sfxNotification.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 2200);
  }

  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener('click', () => {
      soundState.enabled = !soundState.enabled;
      const onIcon = sfxToggleBtn.querySelector('.sfx-on-icon');
      const offIcon = sfxToggleBtn.querySelector('.sfx-off-icon');
      
      if (soundState.enabled) {
        onIcon?.classList.remove('hidden');
        offIcon?.classList.add('hidden');
        playUiTone(880, 'sine', 0.1, 0.08);
        showToast('🔊 Audio Effects Enabled');
      } else {
        onIcon?.classList.add('hidden');
        offIcon?.classList.remove('hidden');
        showToast('🔇 Audio Effects Muted');
      }
    });
  }

  // 3. Spotlight Cursor Tracker
  const spotlight = document.getElementById('spotlightCursor');
  if (spotlight) {
    window.addEventListener('pointermove', (e) => {
      spotlight.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    }, { passive: true });
  }

  // 4. Navbar Sticky State & Mobile Menu
  const navbar = document.getElementById('navbar');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const menuIcon = document.getElementById('menuIcon');
  const closeIcon = document.getElementById('closeIcon');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
    updateActiveNavHighlight();
  }, { passive: true });

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      playUiTone(450, 'sine', 0.06);
      const isClosed = mobileDrawer.classList.contains('hidden');
      if (isClosed) {
        mobileDrawer.classList.remove('hidden');
        menuIcon?.classList.add('hidden');
        closeIcon?.classList.remove('hidden');
      } else {
        mobileDrawer.classList.add('hidden');
        menuIcon?.classList.remove('hidden');
        closeIcon?.classList.add('hidden');
      }
    });

    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.add('hidden');
        menuIcon?.classList.remove('hidden');
        closeIcon?.classList.add('hidden');
      });
    });
  }

  // Active Nav Link Scrollspy
  function updateActiveNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY + 140;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        document.querySelectorAll('.desktop-nav .nav-link').forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // 5. Interactive 3D Poseiden Logo Card (Parallax Tilt, Dynamic Glare & Sound)
  const interactiveLogoCard = document.getElementById('interactiveLogoCard');
  const cardGlare = document.getElementById('cardGlare');

  if (interactiveLogoCard) {
    interactiveLogoCard.addEventListener('mousemove', (e) => {
      const rect = interactiveLogoCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate tilt angles (clamped to max ±14deg)
      const rotateX = ((centerY - y) / centerY) * 14;
      const rotateY = ((x - centerX) / centerX) * 14;

      interactiveLogoCard.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

      // Set dynamic glare position
      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;
      interactiveLogoCard.style.setProperty('--mouse-x', `${glareX}%`);
      interactiveLogoCard.style.setProperty('--mouse-y', `${glareY}%`);
    });

    interactiveLogoCard.addEventListener('mouseleave', () => {
      interactiveLogoCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      interactiveLogoCard.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });

    interactiveLogoCard.addEventListener('mouseenter', () => {
      interactiveLogoCard.style.transition = 'transform 0.1s ease-out';
      playUiTone(620, 'triangle', 0.05);
    });

    interactiveLogoCard.addEventListener('click', () => {
      playWhooshSfx();
      const showcaseSection = document.getElementById('showcase');
      if (showcaseSection) {
        showcaseSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // 6. Pricing Tier Quick Select from Cards
  const tierSelectButtons = document.querySelectorAll('.btn-select-tier');
  tierSelectButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      playWhooshSfx();
      const tierName = btn.getAttribute('data-tier') || 'Tier 2 (₹750-₹950)';
      const projectTypeSelect = document.getElementById('projectTypeSelect');
      const projectDetails = document.getElementById('projectDetails');

      if (projectTypeSelect) {
        if (tierName.includes('350')) projectTypeSelect.value = 'starter';
        else if (tierName.includes('750')) projectTypeSelect.value = 'reels';
        else if (tierName.includes('1,250')) projectTypeSelect.value = 'commercial';
        else if (tierName.includes('1,800')) projectTypeSelect.value = 'events';
      }

      if (projectDetails) {
        projectDetails.value = `Hi Sajil, I would like to book an edit under "${tierName}". Here are details about my video: `;
      }
    });
  });

  // 7. Video Showcase Filter Tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  const showcaseCards = document.querySelectorAll('.showcase-card');

  filterTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      const filterValue = tab.getAttribute('data-filter');
      if (!filterValue) return; // Allow normal link navigation for drive-tab
      
      playUiTone(550, 'triangle', 0.05);
      filterTabs.forEach(t => {
        if (t.hasAttribute('data-filter')) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        }
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      showcaseCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        if (filterValue === 'all' || categories.includes(filterValue)) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.transition = 'all 0.3s ease-out';
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 30);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 8. Raw Camera Footage vs. CapCut PC Edit Video Player Controller
  const comparisonVideo = document.getElementById('comparisonVideoPlayer');
  if (comparisonVideo) {
    comparisonVideo.addEventListener('play', () => {
      playUiTone(650, 'sine', 0.08);
    });
  }

  // 9. CapCut PC Studio Timeline Simulator
  const tlPlayBtn = document.getElementById('tlPlayBtn');
  const tlResetBtn = document.getElementById('tlResetBtn');
  const tlPlayIcon = document.getElementById('tlPlayIcon');
  const tlPlayhead = document.getElementById('tlPlayhead');
  const tlTimecode = document.getElementById('tlTimecode');

  let isTimelinePlaying = false;
  let timelineProgress = 45; // Percentage
  let timelineTimer = null;

  function updateTimelineUI() {
    if (!tlPlayhead || !tlTimecode) return;
    tlPlayhead.style.left = `${timelineProgress}%`;

    const totalFrames = Math.floor((timelineProgress / 100) * 30 * 60);
    const seconds = Math.floor(totalFrames / 60);
    const frames = totalFrames % 60;
    const secStr = seconds < 10 ? `0${seconds}` : `${seconds}`;
    const frameStr = frames < 10 ? `0${frames}` : `${frames}`;
    tlTimecode.textContent = `00:00:${secStr}:${frameStr}`;
  }

  function startTimelinePlayback() {
    isTimelinePlaying = true;
    if (tlPlayIcon) tlPlayIcon.setAttribute('data-lucide', 'pause');
    if (typeof lucide !== 'undefined') lucide.createIcons();

    timelineTimer = setInterval(() => {
      timelineProgress += 0.8;
      if (timelineProgress >= 98) {
        timelineProgress = 0;
      }
      updateTimelineUI();
    }, 50);
  }

  function pauseTimelinePlayback() {
    isTimelinePlaying = false;
    if (tlPlayIcon) tlPlayIcon.setAttribute('data-lucide', 'play');
    if (typeof lucide !== 'undefined') lucide.createIcons();
    if (timelineTimer) clearInterval(timelineTimer);
  }

  if (tlPlayBtn) {
    tlPlayBtn.addEventListener('click', () => {
      playUiTone(isTimelinePlaying ? 400 : 700, 'sine', 0.06);
      if (isTimelinePlaying) {
        pauseTimelinePlayback();
      } else {
        startTimelinePlayback();
      }
    });
  }

  if (tlResetBtn) {
    tlResetBtn.addEventListener('click', () => {
      playUiTone(500, 'triangle', 0.05);
      timelineProgress = 0;
      updateTimelineUI();
      if (isTimelinePlaying) {
        pauseTimelinePlayback();
      }
    });
  }

  // 10. Interactive Rate & Turnaround Estimator (₹350 – ₹2,000 base)
  const calcProjectButtons = document.querySelectorAll('#calcProjectType .calc-btn');
  const videoQtyRange = document.getElementById('videoQtyRange');
  const quantityBadge = document.getElementById('quantityBadge');
  const speedCards = document.querySelectorAll('.speed-card');
  const addonThumbnail = document.getElementById('addonThumbnail');

  const calcPriceAmount = document.getElementById('calcPriceAmount');
  const calcPriceInUSD = document.getElementById('calcPriceInUSD');
  const sumType = document.getElementById('sumType');
  const sumQty = document.getElementById('sumQty');
  const sumSpeed = document.getElementById('sumSpeed');
  const btnBookEstimate = document.getElementById('btnBookEstimate');

  let estimatorState = {
    type: 'reels',
    typeName: 'Tier 2: Viral Reel (₹750)',
    basePriceINR: 750,
    quantity: 4,
    speedMult: 1.0,
    speedLabel: '48h Standard',
    thumbAddon: false
  };

  function calculateEstimate() {
    let pricePerVideo = estimatorState.basePriceINR;
    
    // Volume discount: 4+ videos = 10% off, 8+ videos = 15% off, 12+ videos = 20% off
    let volumeDiscount = 1.0;
    let discountTag = "";
    if (estimatorState.quantity >= 12) { volumeDiscount = 0.80; discountTag = "(20% Bulk Off)"; }
    else if (estimatorState.quantity >= 8) { volumeDiscount = 0.85; discountTag = "(15% Bulk Off)"; }
    else if (estimatorState.quantity >= 4) { volumeDiscount = 0.90; discountTag = "(10% Batch Off)"; }

    let subtotalINR = (pricePerVideo * estimatorState.quantity * volumeDiscount);

    // Apply speed multiplier
    subtotalINR = subtotalINR * estimatorState.speedMult;

    // Add Thumbnail addon (+₹150 / video if checked)
    if (estimatorState.thumbAddon) {
      subtotalINR += (150 * estimatorState.quantity);
    }

    const totalINR = Math.round(subtotalINR);
    const totalUSD = Math.round(totalINR / 86);
    const perVideoINR = Math.round(totalINR / estimatorState.quantity);

    if (calcPriceAmount) calcPriceAmount.textContent = totalINR.toLocaleString();
    if (calcPriceInUSD) {
      calcPriceInUSD.textContent = `Approx. $${totalUSD} USD (~₹${perVideoINR.toLocaleString()}/video)`;
    }

    if (sumType) sumType.textContent = estimatorState.typeName;
    if (sumQty) sumQty.textContent = `${estimatorState.quantity} Video${estimatorState.quantity > 1 ? 's' : ''} ${discountTag}`;
    if (sumSpeed) sumSpeed.textContent = estimatorState.speedLabel;
  }

  calcProjectButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      playUiTone(500, 'sine', 0.05);
      calcProjectButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      estimatorState.type = btn.getAttribute('data-type') || 'reels';
      estimatorState.basePriceINR = parseFloat(btn.getAttribute('data-base') || '750');
      estimatorState.typeName = btn.querySelector('span')?.textContent || 'Custom Video';

      calculateEstimate();
    });
  });

  if (videoQtyRange && quantityBadge) {
    videoQtyRange.addEventListener('input', (e) => {
      estimatorState.quantity = parseInt(e.target.value, 10);
      let packageLabel = "Single Edit";
      if (estimatorState.quantity >= 12) packageLabel = "20% Bulk Retainer";
      else if (estimatorState.quantity >= 8) packageLabel = "15% Growth Batch";
      else if (estimatorState.quantity >= 4) packageLabel = "10% Starter Batch";

      quantityBadge.textContent = `${estimatorState.quantity} Video${estimatorState.quantity > 1 ? 's' : ''} (${packageLabel})`;
      calculateEstimate();
    });
  }

  speedCards.forEach(card => {
    card.addEventListener('click', () => {
      playUiTone(520, 'sine', 0.05);
      speedCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;

      estimatorState.speedMult = parseFloat(card.getAttribute('data-mult') || '1.0');
      const speedType = card.getAttribute('data-speed');
      estimatorState.speedLabel = speedType === 'rush' ? '24h Express Rush ⚡' : '48h Standard';

      calculateEstimate();
    });
  });

  if (addonThumbnail) {
    addonThumbnail.addEventListener('change', (e) => {
      playUiTone(600, 'triangle', 0.04);
      estimatorState.thumbAddon = e.target.checked;
      calculateEstimate();
    });
  }

  // Pre-fill contact form on "Lock in this rate"
  if (btnBookEstimate) {
    btnBookEstimate.addEventListener('click', () => {
      playWhooshSfx();
      const projectTypeSelect = document.getElementById('projectTypeSelect');
      const timelineSelect = document.getElementById('timelineSelect');
      const projectDetails = document.getElementById('projectDetails');

      if (projectTypeSelect) {
        projectTypeSelect.value = estimatorState.type;
      }
      if (timelineSelect) {
        timelineSelect.value = estimatorState.speedMult > 1.0 ? '24h' : '48h';
      }
      if (projectDetails) {
        projectDetails.value = `Hi Sajil, I want to book ${estimatorState.quantity} video(s) under "${estimatorState.typeName}" with ${estimatorState.speedLabel} turnaround. Estimated budget: ₹${calcPriceAmount?.textContent || '2,700'}.`;
      }
    });
  }

  // 11. Project Modal Showcase Inspector
  const projectModal = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const inspectButtons = document.querySelectorAll('.btn-inspect, .play-overlay-btn');

  const projectData = {
    "1": {
      title: "Shorts & Reels Interactive Editing",
      desc: "Hook-first, high-retention editing for Instagram Reels, YouTube Shorts, and vertical promo videos. Dynamic kinetic typography, whoosh audio design, and retention micro-cuts.",
      video: "assets/videos/shorts_reels_interactive.mp4",
      tags: ["Shorts & Reels", "Kinetic Captions", "₹350 – ₹750"],
      aspect: "9:16 Vertical • Shorts & Reels",
      retention: "₹350 – ₹750 Package",
      caption: '"INTERACTIVE SHORTS & REELS EDIT"',
      techniques: [
        "Word-by-word highlighted kinetic animated captions",
        "Micro-punch zooms at 1.2s intervals to eliminate dead pauses",
        "Custom audio sound effects (whooshes, pops, risers, impact hits)",
        "Pacing tailored for Instagram Reels and YouTube Shorts algorithms"
      ]
    },
    "2": {
      title: "Trending Product Speedrun Edit",
      desc: "A fast-paced, high-retention commercial speedrun edit highlighting viral product aesthetics. Features rapid cut transitions, kinetic typography, synchronized beat drops, and retention pacing.",
      video: "assets/videos/trending_product_speedrun.mp4",
      tags: ["Trending Product", "Speedrun Edit", "₹750 – ₹1,250"],
      aspect: "16:9 Horizontal Widescreen",
      retention: "₹750 – ₹1,250 Package",
      caption: '"TRENDING PRODUCT SPEEDRUN"',
      techniques: [
        "Rapid multi-cut pacing keyed to dynamic background rhythm",
        "Kinetic text animations highlighting key product specifications",
        "Frame-accurate sound design with whooshes, risers, and impact hits",
        "Optical-flow smooth transitions and punch-in zooms"
      ]
    },
    "3": {
      title: "Live Video Shoot Edit — Royal Mansions & Luxury Residencies",
      desc: "Cinematic edit for live camera-shot footage of royal heritage mansions, luxury hotels, private residencies, and premium camera-shot products. Features smooth architectural speed curves, atmospheric ambient sound design, golden-hour color grading, and elegant pacing.",
      video: "assets/videos/live_shoot_mansions_residency.mp4",
      tags: ["Live Video Shoot", "Mansions & Hotels", "₹1,500 – ₹2,000"],
      aspect: "9:16 Vertical / Live Shoot",
      retention: "₹1,500 – ₹2,000 Package",
      caption: '"ROYAL MANSIONS & LUXURY RESIDENCY EDIT"',
      techniques: [
        "Smooth architectural flow & speed ramps for majestic walkthroughs",
        "Rich ambient sound design with natural room acoustics and spatial layering",
        "High-dynamic-range color balancing for interior lighting and sunlit facades",
        "Pacing optimized for luxury hospitality marketing and social promotions"
      ]
    }
  };

  function openProjectModal(id) {
    const data = projectData[id] || projectData["1"];
    playWhooshSfx();

    const modalImg = document.getElementById('modalImg');
    const modalVideo = document.getElementById('modalVideo');
    const modalCaptionOverlay = document.getElementById('modalCaptionOverlay');
    const modalPlayerControls = document.getElementById('modalPlayerControls');
    const modalPlayerBox = document.getElementById('modalPlayerBox');

    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');
    const modalTags = document.getElementById('modalTags');
    const modalAspect = document.getElementById('modalAspect');
    const modalRetention = document.getElementById('modalRetention');
    const modalCaptionText = document.getElementById('modalCaptionText');
    const modalTechniques = document.getElementById('modalTechniques');

    if (modalTitle) modalTitle.textContent = data.title;
    if (modalDesc) modalDesc.textContent = data.desc;
    if (modalAspect) modalAspect.textContent = data.aspect;
    if (modalRetention) modalRetention.textContent = data.retention;
    if (modalCaptionText) modalCaptionText.textContent = data.caption;

    // Handle Video vs Image display
    if (data.video && modalVideo) {
      if (modalImg) modalImg.classList.add('hidden');
      modalVideo.classList.remove('hidden');
      modalVideo.src = data.video;
      modalCaptionOverlay?.classList.add('hidden');
      modalPlayerControls?.classList.add('hidden');
      if (modalPlayerBox) modalPlayerBox.style.aspectRatio = '16 / 9';
      modalVideo.play().catch(() => {});
    } else {
      if (modalVideo) {
        modalVideo.pause();
        modalVideo.src = '';
        modalVideo.classList.add('hidden');
      }
      if (modalImg) {
        modalImg.classList.remove('hidden');
        modalImg.src = data.image;
      }
      modalCaptionOverlay?.classList.remove('hidden');
      modalPlayerControls?.classList.remove('hidden');
      if (modalPlayerBox) {
        modalPlayerBox.style.aspectRatio = data.aspect.includes('9:16') ? '9 / 14' : '16 / 9';
      }
    }

    if (modalTags) {
      modalTags.innerHTML = data.tags.map((t, idx) => {
        const tagClass = idx === 0 ? 'tag-cyan' : (idx === 1 ? 'tag-purple' : 'tag-emerald');
        return `<span class="tag ${tagClass}">${t}</span>`;
      }).join('');
    }

    if (modalTechniques) {
      modalTechniques.innerHTML = data.techniques.map(tech => `
        <li>
          <i data-lucide="check-circle" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span>${tech}</span>
        </li>
      `).join('');
    }

    if (projectModal) {
      projectModal.classList.remove('hidden');
      projectModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function closeProjectModal() {
    playUiTone(400, 'sine', 0.05);
    const modalVideo = document.getElementById('modalVideo');
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.currentTime = 0;
    }

    if (projectModal) {
      projectModal.classList.add('hidden');
      projectModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  // Hover video playback on showcase cards
  document.querySelectorAll('.showcase-card').forEach(card => {
    const video = card.querySelector('.card-video-element');
    if (video) {
      card.addEventListener('mouseenter', () => {
        video.play().catch(() => {});
      });
      card.addEventListener('mouseleave', () => {
        video.pause();
      });
    }
  });

  inspectButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.showcase-card');
      const id = card ? card.getAttribute('data-id') : btn.getAttribute('data-project');
      openProjectModal(id || '1');
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) {
        closeProjectModal();
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectModal && !projectModal.classList.contains('hidden')) {
      closeProjectModal();
    }
  });

  const modalBookBtn = document.getElementById('modalBookBtn');
  if (modalBookBtn) {
    modalBookBtn.addEventListener('click', () => {
      closeProjectModal();
    });
  }

  // 12. Direct Contact Helpers (Copy Email & Form Submission)
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      playUiTone(700, 'triangle', 0.08);
      const email = 'sajilsharon78@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        copyEmailBtn.classList.add('copied');
        showToast('📋 Email copied to clipboard!');
        setTimeout(() => {
          copyEmailBtn.classList.remove('copied');
        }, 2500);
      });
    });
  }

  // Inquiry Form Validation & Submission Handling
  const inquiryForm = document.getElementById('projectInquiryForm');
  const formSuccessBox = document.getElementById('formSuccessMessage');
  const btnResetForm = document.getElementById('btnResetForm');
  const clientNameInput = document.getElementById('clientName');
  const clientEmailInput = document.getElementById('clientEmail');
  const projectDetailsInput = document.getElementById('projectDetails');

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // Validate Name
      if (!clientNameInput.value.trim()) {
        clientNameInput.closest('.form-field')?.classList.add('has-error');
        isValid = false;
      } else {
        clientNameInput.closest('.form-field')?.classList.remove('has-error');
      }

      // Validate Email / Contact
      if (!clientEmailInput.value.trim()) {
        clientEmailInput.closest('.form-field')?.classList.add('has-error');
        isValid = false;
      } else {
        clientEmailInput.closest('.form-field')?.classList.remove('has-error');
      }

      // Validate Message
      if (!projectDetailsInput.value.trim()) {
        projectDetailsInput.closest('.form-field')?.classList.add('has-error');
        isValid = false;
      } else {
        projectDetailsInput.closest('.form-field')?.classList.remove('has-error');
      }

      if (isValid) {
        const submitBtn = document.getElementById('submitFormBtn');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `<span>Sending Inquiry...</span> <i data-lucide="loader" class="w-4 h-4 animate-spin"></i>`;
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        playUiTone(880, 'sine', 0.15);

        setTimeout(() => {
          inquiryForm.classList.add('hidden');
          formSuccessBox?.classList.remove('hidden');
          showToast('✅ Project inquiry received!');
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }, 800);
      }
    });
  }

  if (btnResetForm && inquiryForm && formSuccessBox) {
    btnResetForm.addEventListener('click', () => {
      playUiTone(500, 'sine', 0.05);
      inquiryForm.reset();
      const submitBtn = document.getElementById('submitFormBtn');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span class="btn-text">Send Editing Inquiry</span> <i data-lucide="send" class="w-4 h-4"></i>`;
      }
      formSuccessBox.classList.add('hidden');
      inquiryForm.classList.remove('hidden');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    });
  }

  // 13. Current Year in Footer
  const currentYearSpan = document.getElementById('currentYear');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // Initial Calculation
  calculateEstimate();
  updateTimelineUI();
});
