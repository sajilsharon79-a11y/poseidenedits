import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  LayoutDashboard,
  MessageSquare,
  Film,
  Inbox,
  Settings,
  ShieldCheck,
  LogOut,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import LiveGlossBackdrop from '../components/LiveGlossBackdrop';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminReviewsTab from '../components/admin/AdminReviewsTab';
import AdminPortfolioTab from '../components/admin/AdminPortfolioTab';
import AdminEnquiriesTab from '../components/admin/AdminEnquiriesTab';
import AdminSystemTab from '../components/admin/AdminSystemTab';

const SESSION_KEY = 'poseiden_admin_token';

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'portfolio', label: 'Portfolio', icon: Film },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'system', label: 'System', icon: Settings },
];

export default function AdminPlatformPage({ defaultTab = 'overview' }) {
  const navigate = useNavigate();
  // Keep admin token strictly in React memory (never persisted in browser storage)
  // so leaving, refreshing, or typing /admin always requires re-entering the password.
  const [token, setToken] = useState('');
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [serverStatus, setServerStatus] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  const apiBase = import.meta.env.VITE_API_URL || '';

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Clear any legacy stored token on mount and on route leave
  useEffect(() => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage access restrictions
    }
    return () => {
      setToken('');
      setOverview(null);
    };
  }, []);

  useEffect(() => {
    axios
      .get(`${apiBase}/api/admin/status`, { timeout: 6000 })
      .then((res) => setServerStatus(res.data))
      .catch(() => {});
  }, [apiBase]);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoadingOverview(true);
    try {
      const res = await axios.get(`${apiBase}/api/admin/overview`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      setOverview(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        sessionStorage.removeItem(SESSION_KEY);
        setToken('');
        setAuthError('Session expired. Please sign in again.');
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [apiBase, token]);

  useEffect(() => {
    if (token) {
      loadOverview();
    }
  }, [token, loadOverview]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError('');

    try {
      const res = await axios.post(
        `${apiBase}/api/admin/login`,
        { password },
        { timeout: 8000 }
      );
      const nextToken = res.data?.token;
      if (nextToken) {
        setToken(nextToken);
        setPassword('');
      }
    } catch (err) {
      setAuthError(
        err.response?.data?.message || 'Unable to sign in right now.'
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setToken('');
    setOverview(null);
    setPassword('');
  };

  const handleBackToWebsite = () => {
    handleLogout();
    navigate('/');
  };

  const pendingBadge = overview?.kpis?.pendingReviews || 0;
  const newEnquiriesBadge = overview?.kpis?.newEnquiries || 0;

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <LiveGlossBackdrop />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackToWebsite}
              className="gloss-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:border-white/45"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Poseiden Edits</span>
            </button>

            {token && (
              <button
                type="button"
                onClick={loadOverview}
                aria-label="Refresh admin data"
                className="gloss-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/80 hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingOverview ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
          </div>

          {token && (
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-white/15 bg-black/50 px-3 py-1.5 font-mono text-[11px] text-[#F4B8C4] sm:inline-block">
                Storage: {overview?.storageMode || serverStatus?.storageMode || 'connected'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <LogOut className="h-3.5 w-3.5 text-[#F4B8C4]" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {!token ? (
          <div className="gloss-card mx-auto mt-12 max-w-md rounded-3xl p-8">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-[#6D001A]/55 text-white">
                <Lock className="h-5 w-5" />
              </div>
              {serverStatus && (
                <span
                  className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase ${
                    serverStatus.adminConfigured
                      ? 'border-emerald-400/35 bg-emerald-950/40 text-emerald-200'
                      : 'border-amber-400/35 bg-amber-950/40 text-amber-200'
                  }`}
                >
                  {serverStatus.adminConfigured ? 'Server Ready' : 'Password Needed'}
                </span>
              )}
            </div>

            <h1 className="mt-5 font-heading text-2xl font-bold text-white">
              Poseiden Edits Admin Platform
            </h1>
            <p className="mt-1.5 text-sm text-white/70">
              Sign in to moderate client reviews, manage portfolio videos, and respond to project enquiries.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-white/85"
                >
                  Admin Password *
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your admin password"
                    className="relative z-0 w-full rounded-xl border border-white/20 bg-black/60 py-3 pl-4 pr-12 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-[#6D001A]/45 px-3.5 py-2.5 text-xs text-white"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F4B8C4]" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="btn-gloss-burgundy inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {loggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Unlock Admin Platform</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Sidebar Navigation */}
            <aside className="gloss-card h-fit rounded-3xl p-4 lg:col-span-3">
              <div className="mb-4 flex items-center gap-3 border-b border-white/10 px-2 pb-4">
                <img
                  src="/assets/images/poseiden_logo_transparent.png"
                  alt="Poseiden Edits logo"
                  className="h-9 w-9 object-contain"
                />
                <div>
                  <div className="font-heading text-sm font-bold text-white">
                    Studio Control
                  </div>
                  <div className="text-[11px] text-[#F4B8C4]">
                    Poseiden Edits Admin
                  </div>
                </div>
              </div>

              <nav className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col" aria-label="Admin sections">
                {NAV_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const badge =
                    tab.id === 'reviews'
                      ? pendingBadge
                      : tab.id === 'enquiries'
                      ? newEnquiriesBadge
                      : 0;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                        activeTab === tab.id
                          ? 'btn-gloss-burgundy text-white'
                          : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        <span>{tab.label}</span>
                      </span>
                      {badge > 0 && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#6D001A]">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Main Workspace */}
            <section className="gloss-card rounded-3xl p-5 sm:p-7 lg:col-span-9">
              <div className="mb-6 border-b border-white/10 pb-4">
                <h1 className="font-heading text-2xl font-bold capitalize text-white">
                  {activeTab === 'overview'
                    ? 'Studio Overview'
                    : activeTab === 'reviews'
                    ? 'Client Review Moderation'
                    : activeTab === 'portfolio'
                    ? 'Portfolio Showcase Manager'
                    : activeTab === 'enquiries'
                    ? 'Client Enquiries Inbox'
                    : 'System & Security Status'}
                </h1>
              </div>

              {activeTab === 'overview' && (
                <AdminOverviewTab
                  overview={overview}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === 'reviews' && (
                <AdminReviewsTab
                  apiBase={apiBase}
                  token={token}
                  onDataChanged={loadOverview}
                />
              )}

              {activeTab === 'portfolio' && (
                <AdminPortfolioTab
                  apiBase={apiBase}
                  token={token}
                  onDataChanged={loadOverview}
                />
              )}

              {activeTab === 'enquiries' && (
                <AdminEnquiriesTab
                  apiBase={apiBase}
                  token={token}
                  onDataChanged={loadOverview}
                />
              )}

              {activeTab === 'system' && (
                <AdminSystemTab
                  overview={overview}
                  apiBase={apiBase}
                  token={token}
                  onDataChanged={loadOverview}
                />
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
