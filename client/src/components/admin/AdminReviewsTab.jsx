import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Check,
  X,
  Trash2,
  Star,
  Search,
  AlertCircle,
  Loader2,
  RotateCcw,
} from 'lucide-react';

export default function AdminReviewsTab({ apiBase, token, onDataChanged }) {
  const [statusFilter, setStatusFilter] = useState('pending');
  const [starFilter, setStarFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${apiBase}/api/admin/reviews`, {
        params: { status: statusFilter },
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      setReviews(res.data?.reviews || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  }, [apiBase, statusFilter, token]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleUpdateStatus = async (id, nextStatus) => {
    try {
      await axios.patch(
        `${apiBase}/api/admin/reviews/${id}`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 }
      );
      await loadReviews();
      onDataChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update review status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this review?')) return;
    try {
      await axios.delete(`${apiBase}/api/admin/reviews/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      await loadReviews();
      onDataChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete review.');
    }
  };

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((rev) => {
      if (starFilter !== 'all' && Number(rev.rating) !== Number(starFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        rev.name?.toLowerCase().includes(q) ||
        rev.reviewer_email?.toLowerCase().includes(q) ||
        rev.service?.toLowerCase().includes(q) ||
        rev.comment?.toLowerCase().includes(q) ||
        rev.liked_most?.toLowerCase().includes(q)
      );
    });
  }, [reviews, searchQuery, starFilter]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="gloss-pill inline-flex flex-wrap gap-1 rounded-2xl p-1">
          {['pending', 'approved', 'rejected', 'all'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? 'btn-gloss-burgundy'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-60 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client or comment..."
              aria-label="Search reviews"
              className="w-full rounded-xl border border-white/20 bg-black/50 py-2 pl-9 pr-3 text-xs text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
            />
          </div>

          <select
            value={starFilter}
            onChange={(e) => setStarFilter(e.target.value)}
            aria-label="Filter by star rating"
            className="rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
          >
            <option value="all" className="bg-[#110308]">All Stars</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s} className="bg-[#110308]">
                {s} Star{s > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-[#6D001A]/45 px-4 py-3 text-xs text-white"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#F4B8C4]" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-white/75">
          <Loader2 className="h-5 w-5 animate-spin text-[#C81E4A]" />
          <span>Loading review queue...</span>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-black/35 py-12 text-center text-sm text-white/60">
          No {statusFilter === 'all' ? '' : statusFilter} reviews match your filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl border border-white/15 bg-black/45 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-heading text-base font-bold text-white">
                      {rev.name}
                    </span>
                    {rev.reviewer_email && (
                      <span className="text-xs text-white/65">
                        ({rev.reviewer_email})
                      </span>
                    )}
                    <span className="rounded-full border border-white/15 bg-[#6D001A]/45 px-2.5 py-0.5 text-[11px] font-medium text-white">
                      {rev.service}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#F4B8C4]">
                      {rev.status}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          n <= rev.rating
                            ? 'fill-[#F4B8C4] text-[#F4B8C4]'
                            : 'text-white/20'
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-mono text-[11px] text-white/55">
                      {new Date(rev.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {rev.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(rev.id, 'approved')}
                      className="btn-gloss-burgundy inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  {rev.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(rev.id, 'rejected')}
                      className="btn-gloss-dark inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <X className="h-3.5 w-3.5 text-[#F4B8C4]" />
                      <span>Reject</span>
                    </button>
                  )}
                  {rev.status !== 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(rev.id, 'pending')}
                      className="btn-gloss-dark inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-white/75" />
                      <span>Set Pending</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(rev.id)}
                    aria-label="Delete review"
                    className="btn-gloss-dark inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-white/85">
                {rev.comment}
              </p>

              <div className="mt-3 grid gap-2 text-xs text-white/70 sm:grid-cols-3">
                <div>
                  <strong className="text-[#F4B8C4]">Liked most:</strong>{' '}
                  {rev.liked_most}
                </div>
                <div>
                  <strong className="text-[#F4B8C4]">Could improve:</strong>{' '}
                  {rev.could_be_better || '—'}
                </div>
                <div>
                  <strong className="text-[#F4B8C4]">Recommends:</strong>{' '}
                  {rev.would_recommend ? 'Yes' : 'No'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
