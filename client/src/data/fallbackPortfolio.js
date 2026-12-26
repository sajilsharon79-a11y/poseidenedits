export const GOOGLE_DRIVE_PORTFOLIO_URL =
  'https://drive.google.com/drive/folders/1twP1aUkBpvkL0PS80LDtRyUGHtOXldkU';

export const fallbackPortfolioData = {
  driveUrl: GOOGLE_DRIVE_PORTFOLIO_URL,
  items: [
    {
      id: 'shorts-interactive',
      title: 'Shorts & Reels Interactive Editing',
      subtitle: 'High-Retention Dynamic Captions & Kinetic Cuts',
      category: 'reels',
      categoryLabel: 'Reels',
      format: '9:16 Vertical (1080x1920)',
      aspectClass: 'vertical',
      videoUrl: '/assets/videos/shorts_reels_interactive.mp4',
      tags: ['CapCut PC', 'Reels', 'Sound FX', 'Kinetic Captions'],
      specs: {
        software: 'CapCut Desktop (PC)',
        resolution: '1080x1920 @ 60 FPS',
        aspect: '9:16 Vertical',
        turnaround: '24 Hours Express',
      },
      description:
        'Tailored for social media creators aiming for maximum retention. Features dynamic bouncing kinetic subtitles with glowing highlights, frame-accurate punch zooms, multi-layer SFX (whooshes, risers, pop cues), and smooth optical-flow speed transitions.',
      techniques: [
        'Dynamic auto-synced kinetic subtitles with color-coded key phrases',
        'Optical flow velocity ramping and speed curve snapping',
        'Multi-track layered SFX design (riser, whoosh, click, bell, bass drop)',
        'Audio normalization and punchy vocal clarity mastering in CapCut PC',
      ],
    },
    {
      id: 'product-speedrun',
      title: 'Trending Product Speedrun Edit',
      subtitle: 'High-Paced Commercial Beat-Sync & Speed Ramping',
      category: 'promos',
      categoryLabel: 'Promos',
      format: '9:16 Vertical (1080x1920)',
      aspectClass: 'vertical',
      videoUrl: '/assets/videos/trending_product_speedrun.mp4',
      tags: ['Commercial', 'Speed Ramps', 'Beat Sync', 'Color Pop'],
      specs: {
        software: 'CapCut Desktop (PC)',
        resolution: '1080x1920 @ 60 FPS',
        aspect: '9:16 Vertical',
        turnaround: '24–48 Hours',
      },
      description:
        'Designed for e-commerce products, fashion apparel, and digital advertising campaigns. Uses tight beat-sync cutting, custom speed ramping curves, optical motion blur, and vibrant cinematic color balancing to keep viewer engagement high.',
      techniques: [
        'Micro-frame beat alignment mapped precisely to high-energy rhythm',
        'Seamless whip pans and directional zoom transitions',
        'High-contrast color grading and product highlight luminance boost',
        'Custom kinetic text overlays highlighting key features',
      ],
    },
    {
      id: 'live-shoot-mansions',
      title: 'Royal Mansions & Hotels Live Shoot',
      subtitle: 'Real Camera Footage • Luxury Architecture & Hospitality',
      category: 'events',
      categoryLabel: 'Events',
      format: '9:16 Vertical (1080x1920)',
      aspectClass: 'vertical',
      videoUrl: '/assets/videos/live_shoot_mansions_residency.mp4',
      tags: ['Real Camera', 'Mansions', 'Hotels', 'Color Grade'],
      specs: {
        software: 'CapCut Desktop (PC)',
        resolution: '4K UHD @ 60 FPS',
        aspect: '9:16 Vertical',
        turnaround: '48 Hours',
      },
      description:
        'Authentic live camera footage edited for luxury residencies, royal hotels, mansions, and high-end venues. Combines cinematic slow-motion stabilization, ambient acoustic soundscapes, and rich highlight recovery for an elegant master presentation.',
      techniques: [
        'Custom LUT application and Rec.709 color space balancing',
        'Smooth gimbal stabilization and gentle panoramic easing',
        'Ambient architectural audio design (spatial reverbs & subtle chimes)',
        'High-bitrate 4K 60FPS master rendering for social and commercial upload',
      ],
    },
  ],
  comparison: {
    id: 'raw-vs-edited',
    title: 'Raw Camera Clips vs. CapCut PC Master Grade',
    subtitle:
      'Witness how flat, unedited camera clips are transformed into dynamic, high-engagement content with optical-flow speed ramps, vibrant color grading, and multi-track sound effects.',
    videoUrl: '/assets/videos/raw_vs_edited_comparison.mp4',
    specs: '4K 60FPS • Frame-Accurate Beat Cuts',
  },
};
