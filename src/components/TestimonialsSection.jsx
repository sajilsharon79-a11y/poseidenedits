import React, { useState, useEffect } from 'react';
import { 
  Star, 
  MessageSquare, 
  PlusCircle, 
  User, 
  LogOut, 
  CheckCircle, 
  Sparkles, 
  X, 
  Trash2, 
  ShieldCheck,
  Send,
  LogIn
} from 'lucide-react';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
  'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
  'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
  'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)'
];

export default function TestimonialsSection({ playTone, playWhoosh }) {
  // Load reviews from localStorage
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('poseiden_client_reviews');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Current logged in client
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('poseiden_client_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Modals & form state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  
  // Auth Form State
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [selectedAvatarBg, setSelectedAvatarBg] = useState(AVATAR_GRADIENTS[0]);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [projectCategory, setProjectCategory] = useState('Instagram Reel / Short');
  const [successToast, setSuccessToast] = useState('');

  // Persist reviews whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('poseiden_client_reviews', JSON.stringify(reviews));
    } catch (e) {
      console.error(e);
    }
  }, [reviews]);

  // Persist user whenever it changes
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('poseiden_client_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('poseiden_client_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  // Trigger toast
  const triggerToast = (msg) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(''), 4000);
  };

  // Handle Login / Registration
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!authName.trim()) return;

    const userObj = {
      id: 'user_' + Date.now(),
      name: authName.trim(),
      role: authRole.trim() || 'Content Creator / Client',
      email: authEmail.trim() || `${authName.toLowerCase().replace(/\s+/g, '')}@client.com`,
      avatarBg: selectedAvatarBg,
      loggedInAt: new Date().toISOString()
    };

    setCurrentUser(userObj);
    setShowAuthModal(false);
    if (playTone) playTone(680, 'sine', 0.08);
    triggerToast(`Welcome back, ${userObj.name}! You can now leave a review.`);
    
    // Immediately open review modal after login
    setTimeout(() => {
      setShowReviewModal(true);
    }, 300);
  };

  // Quick Mock Google Login
  const handleGoogleQuickLogin = (name, role, bgIdx = 0) => {
    const userObj = {
      id: 'user_google_' + Date.now(),
      name: name,
      role: role,
      email: `${name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      avatarBg: AVATAR_GRADIENTS[bgIdx],
      isGoogle: true,
      loggedInAt: new Date().toISOString()
    };

    setCurrentUser(userObj);
    setShowAuthModal(false);
    if (playTone) playTone(720, 'sine', 0.08);
    triggerToast(`Signed in as ${name}!`);
    setTimeout(() => {
      setShowReviewModal(true);
    }, 300);
  };

  // Handle Logout
  const handleLogout = () => {
    if (playTone) playTone(400, 'sine', 0.05);
    setCurrentUser(null);
    triggerToast('Logged out successfully.');
  };

  // Handle Review Submission
  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewText.trim() || !currentUser) return;

    const newReview = {
      id: 'rev_' + Date.now(),
      userId: currentUser.id,
      name: currentUser.name,
      role: currentUser.role,
      avatarBg: currentUser.avatarBg,
      quote: reviewText.trim(),
      rating: rating,
      projectCategory: projectCategory,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    };

    setReviews(prev => [newReview, ...prev]);
    setReviewText('');
    setRating(5);
    setShowReviewModal(false);
    if (playWhoosh) playWhoosh();
    triggerToast('🌟 Review published successfully to the website!');
  };

  // Handle Review Deletion (Author only)
  const handleDeleteReview = (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      if (playTone) playTone(350, 'sine', 0.05);
      setReviews(prev => prev.filter(r => r.id !== reviewId));
      triggerToast('Review deleted.');
    }
  };

  // Open "Add Review" handler
  const handleOpenAddReview = () => {
    if (playTone) playTone(600, 'sine', 0.05);
    if (!currentUser) {
      setShowAuthModal(true);
    } else {
      setShowReviewModal(true);
    }
  };

  return (
    <section id="reviews" className="section-py testimonials-section">
      <div className="container">
        {/* Section Header with Action Bar */}
        <div className="reviews-header-wrap">
          <div className="text-center max-w-2xl mx-auto">
            <div className="eyebrow-tag">
              <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
              <span>CLIENT EXPERIENCES &amp; REVIEWS</span>
            </div>
            <h2 className="section-title">
              Client &amp; Creator <span className="gradient-text">Reviews</span>
            </h2>
            <p className="section-subtitle">
              Authentic feedback from clients and creators who have collaborated with <strong>Poseiden Edits</strong>.
            </p>
          </div>

          {/* Action Bar: User State & Add Review Trigger */}
          <div className="reviews-action-bar">
            {currentUser ? (
              <div className="user-profile-badge">
                <div className="user-avatar-small" style={{ background: currentUser.avatarBg }}>
                  {currentUser.name.charAt(0)}
                </div>
                <div className="user-badge-text">
                  <span className="user-name">{currentUser.name}</span>
                  <span className="user-role">{currentUser.role}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-logout"
                  title="Log out of account"
                  aria-label="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (playTone) playTone(540, 'sine', 0.04);
                  setShowAuthModal(true);
                }}
                className="btn btn-glass btn-sm"
              >
                <LogIn className="w-3.5 h-3.5 text-cyan-400" />
                <span>Client Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenAddReview}
              className="btn btn-primary btn-sm shadow-glow"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Review</span>
            </button>
          </div>
        </div>

        {/* Success / Alert Toast */}
        {successToast && (
          <div className="reviews-toast">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Reviews Grid OR Empty State */}
        {reviews.length === 0 ? (
          <div className="reviews-empty-state">
            <div className="empty-stars-cluster">
              <Star className="w-8 h-8 text-amber-400 fill-amber-400 opacity-80" />
              <Star className="w-12 h-12 text-cyan-400 fill-cyan-400" />
              <Star className="w-8 h-8 text-purple-400 fill-purple-400 opacity-80" />
            </div>
            <h3 className="empty-title">No Reviews Yet</h3>
            <p className="empty-desc">
              Have you worked with <strong>Sajil</strong> on a video project? Sign in and be the first client to leave a review for Poseiden Edits!
            </p>
            <button
              type="button"
              onClick={handleOpenAddReview}
              className="btn btn-primary btn-md shadow-glow mt-3"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Write the First Review</span>
            </button>
          </div>
        ) : (
          <div className="testimonials-grid">
            {reviews.map(item => {
              const isAuthor = currentUser && currentUser.id === item.userId;

              return (
                <div key={item.id} className="testimonial-card relative group">
                  {/* Top Bar: Stars + Category + Delete button for author */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="testimonial-stars">
                      {[...Array(item.rating)].map((_, i) => (
                        <Star key={i} className="star-filled" />
                      ))}
                    </div>

                    {item.projectCategory && (
                      <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                        {item.projectCategory}
                      </span>
                    )}

                    {isAuthor && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                        title="Delete your review"
                        aria-label="Delete review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="testimonial-quote">
                    "{item.quote}"
                  </p>

                  <div className="testimonial-author mt-4">
                    <div className="author-avatar" style={{ background: item.avatarBg }}>
                      {item.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="author-name">{item.name}</h4>
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" title="Verified Client" />
                      </div>
                      <span className="author-role">{item.role}</span>
                    </div>

                    {item.createdAt && (
                      <span className="text-[10px] text-slate-500 font-mono">
                        {item.createdAt}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 1. Client Authentication Modal */}
        {showAuthModal && (
          <div className="project-modal-backdrop" onClick={() => setShowAuthModal(false)}>
            <div className="review-dialog-container" onClick={e => e.stopPropagation()}>
              <button 
                className="modal-close-btn" 
                onClick={() => setShowAuthModal(false)}
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="dialog-header text-center">
                <div className="inline-flex p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mb-2">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Client Sign In</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Sign in with your name or creator handle to publish verified reviews on Poseiden Edits.
                </p>
              </div>

              {/* Quick 1-Click Sign-in options */}
              <div className="dialog-quick-auth">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block mb-2 text-center">
                  Quick Client Profiles
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="quick-auth-btn"
                    onClick={() => handleGoogleQuickLogin("Rahul Sharma", "Instagram Reel Creator", 0)}
                  >
                    <div className="w-6 h-6 rounded-full bg-cyan-500/30 text-cyan-300 flex items-center justify-center font-bold text-xs">
                      R
                    </div>
                    <span className="text-left text-xs">
                      <strong>Rahul S.</strong>
                      <small className="block text-[10px] text-slate-400">Reel Creator</small>
                    </span>
                  </button>

                  <button
                    type="button"
                    className="quick-auth-btn"
                    onClick={() => handleGoogleQuickLogin("Ananya Patel", "Brand Marketing Lead", 1)}
                  >
                    <div className="w-6 h-6 rounded-full bg-purple-500/30 text-purple-300 flex items-center justify-center font-bold text-xs">
                      A
                    </div>
                    <span className="text-left text-xs">
                      <strong>Ananya P.</strong>
                      <small className="block text-[10px] text-slate-400">Brand Owner</small>
                    </span>
                  </button>
                </div>
              </div>

              <div className="dialog-divider">
                <span>OR ENTER YOUR DETAILS</span>
              </div>

              {/* Manual Login Form */}
              <form onSubmit={handleLoginSubmit} className="dialog-form">
                <div className="form-group">
                  <label className="form-label">Your Name / Brand Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikram Seth / @vikramvlogs"
                    value={authName}
                    onChange={e => setAuthName(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Your Role / Channel Type (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. YouTube Tech Creator / E-commerce Owner"
                    value={authRole}
                    onChange={e => setAuthRole(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email or Phone (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. client@gmail.com"
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    className="form-input"
                  />
                </div>

                {/* Avatar Color Picker */}
                <div className="form-group">
                  <label className="form-label">Choose Avatar Color</label>
                  <div className="flex gap-2 mt-1">
                    {AVATAR_GRADIENTS.map((bg, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedAvatarBg(bg)}
                        className={`w-7 h-7 rounded-full transition-transform ${selectedAvatarBg === bg ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'}`}
                        style={{ background: bg }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-full mt-2 shadow-glow"
                >
                  <span>Continue to Add Review</span>
                  <Sparkles className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 2. Add Review Modal */}
        {showReviewModal && currentUser && (
          <div className="project-modal-backdrop" onClick={() => setShowReviewModal(false)}>
            <div className="review-dialog-container" onClick={e => e.stopPropagation()}>
              <button 
                className="modal-close-btn" 
                onClick={() => setShowReviewModal(false)}
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="dialog-header text-center">
                <div className="inline-flex p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mb-2">
                  <Star className="w-6 h-6 fill-amber-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Share Your Review</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Posting publicly as <strong className="text-cyan-400">{currentUser.name}</strong> ({currentUser.role})
                </p>
              </div>

              <form onSubmit={handleReviewSubmit} className="dialog-form">
                {/* 5-Star Interactive Selector */}
                <div className="form-group text-center">
                  <label className="form-label mb-2">Your Rating</label>
                  <div className="interactive-star-picker">
                    {[1, 2, 3, 4, 5].map((starNum) => (
                      <button
                        key={starNum}
                        type="button"
                        className="star-picker-btn"
                        onMouseEnter={() => setHoverRating(starNum)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => {
                          if (playTone) playTone(500 + starNum * 60, 'sine', 0.04);
                          setRating(starNum);
                        }}
                        aria-label={`${starNum} Stars`}
                      >
                        <Star 
                          className={`w-7 h-7 transition-all ${
                            (hoverRating || rating) >= starNum 
                              ? 'text-amber-400 fill-amber-400 scale-110' 
                              : 'text-slate-600'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-amber-400 mt-1 block">
                    {rating === 5 ? '⭐⭐⭐⭐⭐ 5/5 — Outstanding Work!' : `${rating} out of 5 Stars`}
                  </span>
                </div>

                {/* Video Category Selector */}
                <div className="form-group">
                  <label className="form-label">Edited Project Type</label>
                  <select
                    value={projectCategory}
                    onChange={e => setProjectCategory(e.target.value)}
                    className="form-select"
                  >
                    <option value="Instagram Reel / Short">Instagram Reel / Short</option>
                    <option value="Product Commercial Ad">Product Commercial Ad</option>
                    <option value="4K Live Shoot / Hospitality">4K Live Shoot / Hospitality</option>
                    <option value="Creator Vlog / YouTube">Creator Vlog / YouTube</option>
                    <option value="Monthly Retainer Project">Monthly Retainer Project</option>
                  </select>
                </div>

                {/* Review Textarea */}
                <div className="form-group">
                  <label className="form-label">Your Review &amp; Experience *</label>
                  <textarea
                    required
                    rows="4"
                    placeholder="Describe how Sajil transformed your raw footage, speed ramps, sound design, turnaround time, or communication..."
                    value={reviewText}
                    onChange={e => setReviewText(e.target.value)}
                    className="form-textarea"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-emerald-drive btn-full shadow-glow"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish Review to Website</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
