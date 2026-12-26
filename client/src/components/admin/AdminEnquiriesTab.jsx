import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  Mail,
  Check,
  Archive,
  Trash2,
  Loader2,
  AlertCircle,
  Inbox,
} from 'lucide-react';

export default function AdminEnquiriesTab({ apiBase, token, onDataChanged }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [enquiries, setEnquiries] = useState([]);
  const [counts, setCounts] = useState({ all: 0, new: 0, replied: 0, archived: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${apiBase}/api/admin/enquiries`, {
        params: { status: statusFilter },
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      setEnquiries(res.data?.enquiries || []);
      setCounts(res.data?.counts || { all: 0, new: 0, replied: 0, archived: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [apiBase, statusFilter, token]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const handleStatusChange = async (id, status) => {
    try {
      await axios.patch(
        `${apiBase}/api/admin/enquiries/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 }
      );
      await loadEnquiries();
      onDataChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update enquiry.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this client enquiry permanently?')) return;
    try {
      await axios.delete(`${apiBase}/api/admin/enquiries/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      await loadEnquiries();
      onDataChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete enquiry.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="gloss-pill inline-flex flex-wrap gap-1 rounded-2xl p-1">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'new', label: `New (${counts.new})` },
            { id: 'replied', label: `Replied (${counts.replied})` },
            { id: 'archived', label: `Archived (${counts.archived})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? 'btn-gloss-burgundy'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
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
          <span>Loading client inbox...</span>
        </div>
      ) : enquiries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/35 py-12 text-center text-sm text-white/60">
          <Inbox className="mb-2 h-8 w-8 text-white/30" />
          No enquiries in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-white/15 bg-black/45 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-heading text-base font-bold text-white">
                      {enq.name}
                    </span>
                    <span className="text-xs text-[#F4B8C4]">{enq.email}</span>
                    <span className="rounded-full border border-white/15 bg-[#6D001A]/45 px-2.5 py-0.5 text-[10px] font-medium text-white">
                      {enq.projectType}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] uppercase text-white/80">
                      {enq.status}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-white/50">
                    {new Date(enq.created_at).toLocaleString('en-IN')} •{' '}
                    {enq.emailSent ? 'Sent via SMTP' : 'Saved locally (SMTP off)'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${encodeURIComponent(enq.email)}?subject=${encodeURIComponent(
                      `Re: ${enq.projectType} — Poseiden Edits`
                    )}`}
                    className="btn-gloss-burgundy inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Reply</span>
                  </a>
                  {enq.status !== 'replied' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(enq.id, 'replied')}
                      className="btn-gloss-dark inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Check className="h-3.5 w-3.5 text-[#F4B8C4]" />
                      <span>Mark Replied</span>
                    </button>
                  )}
                  {enq.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(enq.id, 'archived')}
                      className="btn-gloss-dark inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Archive className="h-3.5 w-3.5 text-white/75" />
                      <span>Archive</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(enq.id)}
                    aria-label="Delete enquiry"
                    className="btn-gloss-dark inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/85">
                {enq.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
