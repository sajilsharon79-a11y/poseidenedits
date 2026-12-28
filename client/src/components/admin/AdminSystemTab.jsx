import React, { useState } from 'react';
import axios from 'axios';
import {
  Database,
  Mail,
  ShieldCheck,
  Server,
  CheckCircle2,
  AlertCircle,
  Loader2,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';

const REVIEWS_SQL = `create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  reviewer_email text default '' check (char_length(coalesce(reviewer_email, '')) <= 160),
  service text not null check (char_length(trim(service)) between 2 and 100),
  liked_most text not null check (char_length(trim(liked_most)) between 3 and 300),
  could_be_better text default '' check (char_length(coalesce(could_be_better, '')) <= 300),
  would_recommend boolean not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null check (char_length(trim(comment)) between 20 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_status_created_at
  on public.reviews (status, created_at desc);

alter table public.reviews
  add column if not exists reviewer_email text default '';

create index if not exists idx_reviews_status_rating
  on public.reviews (status, rating desc, created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (status = 'approved');`;

export default function AdminSystemTab({
  overview,
  apiBase,
  token,
  onDataChanged,
}) {
  const system = overview?.system || {};

  const [openPanel, setOpenPanel] = useState(null); // 'supabase' | 'smtp' | null

  // Supabase config form
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [serviceRoleKey, setServiceRoleKey] = useState('');
  const [showSupaKey, setShowSupaKey] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySql = () => {
    navigator.clipboard?.writeText(REVIEWS_SQL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  // SMTP config form
  const [smtpUser, setSmtpUser] = useState(system.contactTo || 'sajilsharon79@gmail.com');
  const [smtpPass, setSmtpPass] = useState('');
  const [showSmtpPass, setShowSmtpPass] = useState(false);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleSaveSupabase = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      const res = await axios.post(
        `${apiBase}/api/admin/config/supabase`,
        { supabaseUrl, serviceRoleKey },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 12000 }
      );
      setFeedback({ type: 'success', message: res.data?.message || 'Supabase connected!' });
      setServiceRoleKey('');
      setOpenPanel(null);
      await onDataChanged?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Unable to verify Supabase connection.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSmtp = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      const res = await axios.post(
        `${apiBase}/api/admin/config/smtp`,
        { smtpUser, smtpPass, contactTo: smtpUser },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 12000 }
      );
      setFeedback({ type: 'success', message: res.data?.message || 'Gmail SMTP verified!' });
      setSmtpPass('');
      setOpenPanel(null);
      await onDataChanged?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Unable to verify Gmail SMTP credentials.',
      });
    } finally {
      setSaving(false);
    }
  };

  const checks = [
    {
      id: 'auth',
      title: 'Admin Authentication',
      icon: ShieldCheck,
      ok: Boolean(system.adminConfigured),
      status: system.adminConfigured ? 'Active (HMAC 12h tokens)' : 'Not configured',
      detail: 'Controlled via ADMIN_PASSWORD & ADMIN_TOKEN_SECRET inside server/.env',
    },
    {
      id: 'supabase',
      title: 'Reviews Database',
      icon: Database,
      ok: Boolean(system.supabaseConfigured),
      status: system.supabaseConfigured
        ? 'Connected to Supabase PostgreSQL (RLS enabled)'
        : 'Local JSON fallback (server/data/reviews.json)',
      detail: system.supabaseConfigured
        ? 'All visitor reviews are safely persisted in Supabase with Row-Level Security.'
        : 'Run server/supabase/reviews_schema.sql in Supabase SQL Editor, then paste your Project URL & service_role key below.',
      configurable: true,
    },
    {
      id: 'smtp',
      title: 'Gmail SMTP Delivery',
      icon: Mail,
      ok: Boolean(system.smtpConfigured),
      status: system.smtpConfigured
        ? `Enabled (forwarding to ${system.contactTo})`
        : 'Not configured (enquiries still saved to Admin Inbox)',
      detail: system.smtpConfigured
        ? 'Automated project enquiry emails are verified and active.'
        : 'Enter your Gmail address & 16-character Google App Password below to activate automated email forwarding.',
      configurable: true,
    },
    {
      id: 'api',
      title: 'Express API Health',
      icon: Server,
      ok: true,
      status: `Running • Uptime ${system.uptimeSeconds || 0}s`,
      detail: `Allowed CORS origins: ${(system.allowedOrigins || []).join(', ')}`,
    },
  ];

  return (
    <div className="space-y-5">
      {feedback.message && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs ${
            feedback.type === 'success'
              ? 'border-emerald-400/35 bg-emerald-950/40 text-emerald-200'
              : 'border-rose-400/40 bg-[#6D001A]/45 text-white'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F4B8C4]" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {checks.map((item) => {
          const Icon = item.icon;
          const isOpen = openPanel === item.id;

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-white/15 bg-black/45 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#6D001A]/45 text-[#F4B8C4]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-heading text-sm font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-white/80">{item.status}</p>
                    </div>
                  </div>
                  {item.ok ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="h-5 w-5 shrink-0 text-amber-300" />
                  )}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-white/60">
                  {item.detail}
                </p>
              </div>

              {item.configurable && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback({ type: '', message: '' });
                      setOpenPanel(isOpen ? null : item.id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      item.ok ? 'btn-gloss-dark' : 'btn-gloss-burgundy'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>
                      {isOpen
                        ? 'Close Setup'
                        : item.ok
                        ? 'Update Credentials'
                        : 'Configure & Verify'}
                    </span>
                  </button>

                  {isOpen && item.id === 'supabase' && (
                    <form
                      onSubmit={handleSaveSupabase}
                      className="mt-4 space-y-3 rounded-xl border border-white/15 bg-black/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-[11px] text-white/75">
                        <span>1. Run table SQL in Supabase SQL Editor</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCopySql}
                            className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/10"
                          >
                            {copiedSql ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span>Copied SQL</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 text-[#F4B8C4]" />
                                <span>Copy SQL</span>
                              </>
                            )}
                          </button>
                          <a
                            href="https://supabase.com/dashboard"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#F4B8C4] hover:underline"
                          >
                            <span>Dashboard</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-white/85">
                          Supabase Project URL *
                        </label>
                        <input
                          type="url"
                          required
                          value={supabaseUrl}
                          onChange={(e) => setSupabaseUrl(e.target.value)}
                          placeholder="https://xyzcompany.supabase.co"
                          className="w-full rounded-lg border border-white/20 bg-black/60 px-3 py-2 text-xs text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-white/85">
                          service_role Secret Key *
                        </label>
                        <div className="relative">
                          <input
                            type={showSupaKey ? 'text' : 'password'}
                            required
                            value={serviceRoleKey}
                            onChange={(e) => setServiceRoleKey(e.target.value)}
                            placeholder="eyJhbGciOi..."
                            className="w-full rounded-lg border border-white/20 bg-black/60 py-2 pl-3 pr-10 text-xs text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSupaKey((p) => !p)}
                            aria-label={showSupaKey ? 'Hide key' : 'Show key'}
                            className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 text-white/65 hover:text-white"
                          >
                            {showSupaKey ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-gloss-burgundy inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Verifying Supabase...</span>
                          </>
                        ) : (
                          <span>Test & Connect Supabase</span>
                        )}
                      </button>
                    </form>
                  )}

                  {isOpen && item.id === 'smtp' && (
                    <form
                      onSubmit={handleSaveSmtp}
                      className="mt-4 space-y-3 rounded-xl border border-white/15 bg-black/60 p-4"
                    >
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-white/85">
                          Gmail Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={smtpUser}
                          onChange={(e) => setSmtpUser(e.target.value)}
                          placeholder="sajilsharon79@gmail.com"
                          className="w-full rounded-lg border border-white/20 bg-black/60 px-3 py-2 text-xs text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-white/85">
                          Google App Password (16 characters) *
                        </label>
                        <div className="relative">
                          <input
                            type={showSmtpPass ? 'text' : 'password'}
                            required
                            value={smtpPass}
                            onChange={(e) => setSmtpPass(e.target.value)}
                            placeholder="abcd efgh ijkl mnop"
                            className="w-full rounded-lg border border-white/20 bg-black/60 py-2 pl-3 pr-10 text-xs text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSmtpPass((p) => !p)}
                            aria-label={showSmtpPass ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/65 hover:text-white"
                          >
                            {showSmtpPass ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-gloss-burgundy inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Testing Gmail SMTP...</span>
                          </>
                        ) : (
                          <span>Verify & Save Gmail SMTP</span>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
