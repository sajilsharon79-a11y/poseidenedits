import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Star,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  Loader2,
  Send,
} from 'lucide-react';
import LiveGlossBackdrop from '../components/LiveGlossBackdrop';

const SERVICE_OPTIONS = [
  'Instagram Reels & Shorts',
  'Brand Promos & Ads',
  'Event & 4K Live Shoots',
  'CapCut PC Studio Precision',
];

const TOTAL_STEPS = 3;

export default function ReviewFormPage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    service: SERVICE_OPTIONS[0],
    likedMost: '',
    couldBeBetter: '',
    wouldRecommend: null, // true | false
    rating: 0,
    comment: '',
    website: '', // Honeypot
  });

  const [hoverRating, setHoverRating] = useState(0);
  const [stepError, setStepError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const progressPercent = submitted
    ? 100
    : Math.round((step / TOTAL_STEPS) * 100);

  const validateStep = (targetStep) => {
    if (targetStep === 1) {
      const nameLen = form.name.trim().length;
      if (nameLen < 2 || nameLen > 80) {
        return 'Please enter your name (2 to 80 characters).';
      }
      const trimmedEmail = form.email.trim();
      if (
        !trimmedEmail ||
        trimmedEmail.length > 160 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
      ) {
        return 'Please enter a valid email address (kept private for verification).';
      }
      if (!SERVICE_OPTIONS.includes(form.service)) {
        return 'Please select the service you booked.';
      }
    }

    if (targetStep === 2) {
      const likedLen = form.likedMost.trim().length;
      if (likedLen < 3 || likedLen > 300) {
        return 'Please tell us what you liked most (3 to 300 characters).';
      }
      if (form.couldBeBetter.trim().length > 300) {
        return 'Suggestions must be 300 characters or fewer.';
      }
      if (form.wouldRecommend === null) {
        return 'Please choose Yes or No for whether you would recommend us.';
      }
    }

    if (targetStep === 3) {
      if (form.rating < 1 || form.rating > 5) {
        return 'Please select a star rating from 1 to 5.';
      }
      const commentLen = form.comment.trim().length;
      if (commentLen < 20 || commentLen > 1000) {
        return 'Please write a comment between 20 and 1000 characters.';
      }
    }

    return '';
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError('');
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const handleBack = () => {
    setStepError('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateStep(3);
    if (err) {
      setStepError(err);
      return;
    }

    setStepError('');
    setSubmitting(true);
    const apiBase = import.meta.env.VITE_API_URL || '';

    try {
      await axios.post(
        `${apiBase}/api/reviews`,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          service: form.service,
          likedMost: form.likedMost.trim(),
          couldBeBetter: form.couldBeBetter.trim(),
          wouldRecommend: form.wouldRecommend,
          rating: form.rating,
          comment: form.comment.trim(),
          website: form.website,
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 12000,
        }
      );

      setSubmitted(true);
    } catch (apiErr) {
      setStepError(
        apiErr.response?.data?.message ||
          'Unable to submit your review right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <LiveGlossBackdrop />

      <div className="relative z-10 mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <Link
          to="/#reviews"
          className="gloss-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:border-white/45"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Poseiden Edits</span>
        </Link>

        <div className="gloss-card mt-6 rounded-3xl p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F4B8C4]">
                Poseiden Edits • Client Feedback
              </span>
              <h1 className="mt-1 font-heading text-2xl font-bold text-white sm:text-3xl">
                Share Your Review
              </h1>
            </div>

            {!submitted && (
              <span className="font-mono text-xs font-semibold text-white/75">
                Step {step} of {TOTAL_STEPS}
              </span>
            )}
          </div>

          {/* Progress Bar */}
          <div
            className="mt-5 h-2.5 w-full overflow-hidden rounded-full border border-white/15 bg-black/55"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Review form progress: ${progressPercent}%`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6D001A] via-[#C81E4A] to-white transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {submitted ? (
            /* Thank-You Screen */
            <div className="mt-8 rounded-2xl border border-white/20 bg-[#6D001A]/30 p-8 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-[#F4B8C4]" />
              <h2 className="mt-4 font-heading text-2xl font-bold text-white">
                Thank You for Your Review!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/80">
                Your feedback has been recorded safely. Sajil has been notified by email to approve it before it appears publicly. Your email address stays private.
              </p>
              <Link
                to="/#reviews"
                className="btn-gloss-burgundy mt-7 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Return to Studio</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              {/* Honeypot spam trap */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="review-website">Website</label>
                <input
                  id="review-website"
                  type="text"
                  value={form.website}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, website: e.target.value }))
                  }
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="review-name"
                      className="mb-1.5 block text-xs font-semibold text-white/85"
                    >
                      Your name *
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={80}
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g. Karthik / @creatorhandle"
                      className="w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-email"
                      className="mb-1.5 block text-xs font-semibold text-white/85"
                    >
                      Your email (kept private) *
                    </label>
                    <input
                      id="review-email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={160}
                      value={form.email}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                    />
                    <p className="mt-1.5 text-[11px] text-white/60">
                      Only visible to Sajil for approval — never shown publicly on the website.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="review-service"
                      className="mb-1.5 block text-xs font-semibold text-white/85"
                    >
                      Which service did you book? *
                    </label>
                    <select
                      id="review-service"
                      value={form.service}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, service: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-sm text-white focus:border-[#C81E4A] focus:outline-none"
                    >
                      {SERVICE_OPTIONS.map((svc) => (
                        <option key={svc} value={svc}>
                          {svc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="review-liked"
                      className="mb-1.5 block text-xs font-semibold text-white/85"
                    >
                      What did you like most? *
                    </label>
                    <textarea
                      id="review-liked"
                      rows={3}
                      maxLength={300}
                      value={form.likedMost}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          likedMost: e.target.value,
                        }))
                      }
                      placeholder="e.g. Smooth speed ramps, clean kinetic captions, fast 24h turnaround..."
                      className="w-full resize-y rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-better"
                      className="mb-1.5 block text-xs font-semibold text-white/85"
                    >
                      What could be better? (Optional)
                    </label>
                    <textarea
                      id="review-better"
                      rows={2}
                      maxLength={300}
                      value={form.couldBeBetter}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          couldBeBetter: e.target.value,
                        }))
                      }
                      placeholder="Any constructive suggestions for future edits..."
                      className="w-full resize-y rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="mb-2 block text-xs font-semibold text-white/85">
                      Would you recommend us? *
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        aria-pressed={form.wouldRecommend === true}
                        onClick={() =>
                          setForm((prev) => ({ ...prev, wouldRecommend: true }))
                        }
                        className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                          form.wouldRecommend === true
                            ? 'btn-gloss-burgundy border-white/45'
                            : 'border-white/20 bg-black/45 text-white/80 hover:border-white/35'
                        }`}
                      >
                        <ThumbsUp className="h-4 w-4" />
                        <span>Yes</span>
                      </button>

                      <button
                        type="button"
                        aria-pressed={form.wouldRecommend === false}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            wouldRecommend: false,
                          }))
                        }
                        className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                          form.wouldRecommend === false
                            ? 'btn-gloss-burgundy border-white/45'
                            : 'border-white/20 bg-black/45 text-white/80 hover:border-white/35'
                        }`}
                      >
                        <ThumbsDown className="h-4 w-4" />
                        <span>No</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <span className="mb-2 block text-xs font-semibold text-white/85">
                      Star rating (1 to 5) *
                    </span>
                    <div
                      className="flex items-center gap-2"
                      role="group"
                      aria-label="Star rating"
                    >
                      {[1, 2, 3, 4, 5].map((starNum) => {
                        const active = (hoverRating || form.rating) >= starNum;
                        return (
                          <button
                            key={starNum}
                            type="button"
                            onMouseEnter={() => setHoverRating(starNum)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() =>
                              setForm((prev) => ({ ...prev, rating: starNum }))
                            }
                            aria-label={`Rate ${starNum} out of 5 stars`}
                            aria-pressed={form.rating === starNum}
                            className="rounded-xl border border-white/15 bg-black/45 p-2.5 transition hover:scale-110 hover:border-white/40"
                          >
                            <Star
                              className={`h-7 w-7 transition ${
                                active
                                  ? 'fill-[#F4B8C4] text-[#F4B8C4]'
                                  : 'text-white/25'
                              }`}
                            />
                          </button>
                        );
                      })}
                      {form.rating > 0 && (
                        <span className="ml-2 font-mono text-xs text-[#F4B8C4]">
                          {form.rating} / 5
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="review-comment"
                        className="text-xs font-semibold text-white/85"
                      >
                        Your Review Comment (20–1000 characters) *
                      </label>
                      <span
                        className={`font-mono text-[11px] ${
                          form.comment.trim().length < 20
                            ? 'text-[#F4B8C4]'
                            : 'text-white/60'
                        }`}
                      >
                        {form.comment.trim().length} / 1000
                      </span>
                    </div>
                    <textarea
                      id="review-comment"
                      rows={5}
                      minLength={20}
                      maxLength={1000}
                      required
                      value={form.comment}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          comment: e.target.value,
                        }))
                      }
                      placeholder="Share your overall experience working with Poseiden Edits (at least 20 characters)..."
                      className="w-full resize-y rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {stepError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-[#6D001A]/45 px-4 py-3 text-xs text-white"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F4B8C4]" />
                  <span>{stepError}</span>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <div />
                )}

                {step < TOTAL_STEPS ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit Review</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
