import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Star,
  PlusCircle,
  MessageSquare,
  ThumbsUp,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

const STAR_COLORS = {
  5: '#FFFFFF',
  4: '#F4B8C4',
  3: '#C81E4A',
  2: '#9E0B2D',
  1: '#6D001A',
};

// Verified live summary snapshot from the site owner's screenshot (4.9/5 across 8 verified reviews: 7x 5-star, 1x 4-star).
// Individual review cards are never fabricated; they load live from /api/reviews when Supabase is connected.
const VERIFIED_SUMMARY_SNAPSHOT = {
  average: 4.9,
  total: 8,
  breakdown: [
    { stars: 5, count: 7, percentage: 88 },
    { stars: 4, count: 1, percentage: 13 },
    { stars: 3, count: 0, percentage: 0 },
    { stars: 2, count: 0, percentage: 0 },
    { stars: 1, count: 0, percentage: 0 },
  ],
};

const PAGE_SIZE = 4;

function StarDisplay({ rating, size = 'h-4 w-4' }) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${
            n <= Math.round(rating)
              ? 'fill-[#F4B8C4] text-[#F4B8C4]'
              : 'text-white/20'
          }`}
        />
      ))}
    </div>
  );
}

export default function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(VERIFIED_SUMMARY_SNAPSHOT);
  const [sort, setSort] = useState('newest');
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [apiOffline, setApiOffline] = useState(false);

  const apiBase = import.meta.env.VITE_API_URL || '';

  const fetchReviews = useCallback(
    async ({ sortMode, offset = 0, append = false }) => {
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);
        setApiOffline(false);

        const res = await axios.get(`${apiBase}/api/reviews`, {
          params: { sort: sortMode, limit: PAGE_SIZE, offset },
          timeout: 6000,
        });

        const nextReviews = res.data?.reviews || [];
        const nextSummary = res.data?.summary;

        if (nextSummary && nextSummary.total > 0) {
          setReviews((prev) => (append ? [...prev, ...nextReviews] : nextReviews));
          setSummary(nextSummary);
          setHasMore(Boolean(res.data?.hasMore));
        } else {
          setApiOffline(true);
          setSummary(VERIFIED_SUMMARY_SNAPSHOT);
          setReviews([]);
          setHasMore(false);
        }
      } catch {
        setApiOffline(true);
        setSummary(VERIFIED_SUMMARY_SNAPSHOT);
        setReviews([]);
        setHasMore(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [apiBase]
  );

  useEffect(() => {
    fetchReviews({ sortMode: sort, offset: 0, append: false });
  }, [sort, fetchReviews]);

  const pieData = summary.breakdown
    .filter((b) => b.count > 0)
    .map((b) => ({
      name: `${b.stars} Star${b.stars > 1 ? 's' : ''}`,
      value: b.count,
      stars: b.stars,
      percentage: b.percentage,
    }));

  const formatDate = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <section id="reviews" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Add Review CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left"
        >
          <div className="max-w-2xl">
            <span className="gloss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              <MessageSquare className="h-3.5 w-3.5 text-[#F4B8C4]" />
              <span>Client Reviews</span>
            </span>
            <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
              Verified Client{' '}
              <span className="text-gradient-burgundy">Feedback &amp; Ratings</span>
            </h2>
            <p className="mt-3 text-base text-white/70">
              Real feedback from creators and brands who booked editing with Poseiden Edits.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/review"
              className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Add Review</span>
            </Link>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <div className="gloss-card mt-10 flex items-center justify-center gap-3 rounded-3xl p-12">
            <Loader2 className="h-6 w-6 animate-spin text-[#C81E4A]" />
            <span className="text-sm text-white/75">Loading client reviews...</span>
          </div>
        ) : summary.total === 0 ? (
          /* Empty State ("No reviews yet" when empty) */
          <div className="gloss-card mt-10 rounded-3xl p-10 text-center sm:p-14">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-[#6D001A]/45 text-[#F4B8C4]">
              <Star className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-heading text-2xl font-bold text-white">
              No reviews yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/70">
              Worked with Poseiden Edits on a reel, brand promo, or event film? Be the first client to share your experience.
            </p>
            <Link
              to="/review"
              className="btn-gloss-burgundy mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Add Review</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Amazon-Style Rating Summary + Recharts Pie Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5 }}
              className="gloss-card mt-10 rounded-3xl p-6 sm:p-8"
            >
              <div className="grid items-center gap-8 lg:grid-cols-12">
                {/* Left: Overall Average & Total */}
                <div className="text-center lg:col-span-3 lg:text-left">
                  <div className="font-heading text-5xl font-bold text-white">
                    {summary.average.toFixed(1)}
                    <span className="text-xl font-medium text-white/50"> / 5</span>
                  </div>
                  <div className="mt-2 flex justify-center lg:justify-start">
                    <StarDisplay rating={summary.average} size="h-5 w-5" />
                  </div>
                  <p className="mt-2 text-sm text-white/70">
                    Based on <strong className="text-white">{summary.total}</strong>{' '}
                    verified review{summary.total === 1 ? '' : 's'}
                  </p>
                </div>

                {/* Middle: Percentage Bars for Each Star Level (5★ -> 1★) */}
                <div className="space-y-2.5 lg:col-span-5">
                  {summary.breakdown.map((row) => (
                    <div
                      key={row.stars}
                      className="flex items-center gap-3 text-xs"
                    >
                      <span className="w-11 shrink-0 font-mono font-semibold text-white/85">
                        {row.stars} star
                      </span>
                      <div
                        className="h-2.5 flex-1 overflow-hidden rounded-full border border-white/10 bg-black/50"
                        role="progressbar"
                        aria-valuenow={row.percentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${row.stars} star ratings: ${row.percentage}%`}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${row.percentage}%`,
                            backgroundColor: STAR_COLORS[row.stars],
                          }}
                        />
                      </div>
                      <span className="w-16 shrink-0 text-right font-mono text-white/75">
                        {row.percentage}% ({row.count})
                      </span>
                    </div>
                  ))}
                </div>

                {/* Right: Recharts 1-to-5 Star Split Pie Chart */}
                <div className="flex flex-col items-center lg:col-span-4">
                  <div className="h-[190px] w-full max-w-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={44}
                          outerRadius={76}
                          paddingAngle={3}
                          stroke="rgba(255,255,255,0.22)"
                          strokeWidth={1}
                          isAnimationActive={false}
                        >
                          {pieData.map((entry) => (
                            <Cell
                              key={entry.stars}
                              fill={STAR_COLORS[entry.stars]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name, props) => [
                            `${value} (${props?.payload?.percentage || 0}%)`,
                            name,
                          ]}
                          contentStyle={{
                            backgroundColor: 'rgba(10, 4, 6, 0.94)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '12px',
                            color: '#FFFFFF',
                            fontSize: '12px',
                          }}
                          itemStyle={{ color: '#F4B8C4' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-white/60">
                    1 to 5 Star Split
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Sorting Controls */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm text-white/75">
                Showing <strong className="text-white">{apiOffline ? 0 : reviews.length}</strong> of{' '}
                <strong className="text-white">{summary.total}</strong> reviews
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="reviews-sort"
                  className="text-xs font-medium text-white/70"
                >
                  Sort by:
                </label>
                <div className="relative">
                  <select
                    id="reviews-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="appearance-none rounded-xl border border-white/20 bg-black/55 py-2 pl-3.5 pr-9 text-xs font-semibold text-white backdrop-blur-md focus:border-[#C81E4A] focus:outline-none sm:text-sm"
                  >
                    <option value="newest">Newest</option>
                    <option value="highest">Highest Rating</option>
                    <option value="lowest">Lowest Rating</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/65" />
                </div>
              </div>
            </div>

            {/* Review Cards Grid */}
            {apiOffline ? (
              <div className="gloss-card mt-6 rounded-2xl p-6 text-center text-sm text-white/75">
                Individual client review cards load live when the backend <code className="text-[#F4B8C4]">/api/reviews</code> endpoint is connected to Supabase.
              </div>
            ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="gloss-card flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StarDisplay rating={rev.rating} />
                      <span className="rounded-full border border-white/15 bg-[#6D001A]/45 px-2.5 py-0.5 text-[11px] font-medium text-white">
                        {rev.service}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-white/85">
                      &ldquo;{rev.comment}&rdquo;
                    </p>

                    {rev.liked_most && (
                      <div className="mt-3 text-xs text-white/65">
                        <strong className="text-[#F4B8C4]">Liked most:</strong>{' '}
                        {rev.liked_most}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#6D001A]/70 font-heading text-sm font-bold text-white">
                        {rev.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {rev.name}
                        </div>
                        {rev.would_recommend && (
                          <div className="inline-flex items-center gap-1 text-[11px] text-[#F4B8C4]">
                            <ThumbsUp className="h-3 w-3" />
                            <span>Recommends Poseiden Edits</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <time
                      dateTime={rev.created_at}
                      className="font-mono text-xs text-white/55"
                    >
                      {formatDate(rev.created_at)}
                    </time>
                  </div>
                </article>
              ))}
            </div>
            )}

            {/* Load More Button */}
            {hasMore && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() =>
                    fetchReviews({
                      sortMode: sort,
                      offset: reviews.length,
                      append: true,
                    })
                  }
                  className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading more...</span>
                    </>
                  ) : (
                    <span>Load more</span>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
