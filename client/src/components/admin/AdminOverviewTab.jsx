import React from 'react';
import {
  Star,
  Clock,
  CheckCircle2,
  Film,
  Inbox,
  ThumbsUp,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const PIE_COLORS = ['#FFFFFF', '#F4B8C4', '#C81E4A', '#9E0B2D', '#6D001A'];

export default function AdminOverviewTab({ overview, onNavigateTab }) {
  if (!overview) return null;

  const { kpis, ratingBreakdown = [], serviceStats = [], recentEnquiries = [] } =
    overview;

  const pieData = ratingBreakdown
    .filter((b) => b.count > 0)
    .map((b) => ({
      name: `${b.stars} Star${b.stars > 1 ? 's' : ''}`,
      value: b.count,
      stars: b.stars,
    }));

  const cards = [
    {
      label: 'Pending Reviews',
      value: kpis.pendingReviews,
      sub: `${kpis.totalReviews} total submitted`,
      icon: Clock,
      tab: 'reviews',
      highlight: kpis.pendingReviews > 0,
    },
    {
      label: 'Average Rating',
      value: kpis.approvedReviews > 0 ? `${kpis.averageRating} / 5` : '—',
      sub: `${kpis.approvedReviews} approved • ${kpis.recommendRate}% recommend`,
      icon: Star,
      tab: 'reviews',
    },
    {
      label: 'Portfolio Edits',
      value: kpis.portfolioItems,
      sub: 'Live showcase videos',
      icon: Film,
      tab: 'portfolio',
    },
    {
      label: 'Project Enquiries',
      value: kpis.totalEnquiries,
      sub: `${kpis.newEnquiries} new awaiting reply`,
      icon: Inbox,
      tab: 'enquiries',
      highlight: kpis.newEnquiries > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className={`group rounded-2xl border p-5 text-left transition ${
                card.highlight
                  ? 'border-[#C81E4A]/65 bg-gradient-to-br from-[#6D001A]/45 to-black/60 hover:border-[#F4B8C4]/70'
                  : 'border-white/15 bg-black/45 hover:border-white/35'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#6D001A]/45 text-[#F4B8C4]">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </div>
              <div className="mt-4 font-heading text-2xl font-bold text-white">
                {card.value}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-white/85">
                {card.label}
              </div>
              <div className="mt-1 text-[11px] text-white/55">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Rating Split Pie Chart */}
        <div className="rounded-2xl border border-white/15 bg-black/45 p-5 lg:col-span-5">
          <h2 className="font-heading text-base font-bold text-white">
            Approved Star Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-white/60">
            Live distribution across published client reviews
          </p>

          {pieData.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center text-center text-xs text-white/55">
              <CheckCircle2 className="mb-2 h-7 w-7 text-white/30" />
              No approved reviews yet. Approve a pending review to populate analytics.
            </div>
          ) : (
            <div className="mt-3 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[(5 - entry.stars) % PIE_COLORS.length] || PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#110308',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Reviews by Service Bar Chart */}
        <div className="rounded-2xl border border-white/15 bg-black/45 p-5 lg:col-span-7">
          <h2 className="font-heading text-base font-bold text-white">
            Reviews by Service
          </h2>
          <p className="mt-0.5 text-xs text-white/60">
            Total submitted vs approved per editing service
          </p>

          {serviceStats.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-xs text-white/55">
              No service review activity yet.
            </div>
          ) : (
            <div className="mt-3 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceStats} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <XAxis
                    dataKey="service"
                    tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: 'rgba(255,255,255,0.55)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#110308',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="total" name="Total" fill="#6D001A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="approved" name="Approved" fill="#F4B8C4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Enquiries Preview */}
      <div className="rounded-2xl border border-white/15 bg-black/45 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-bold text-white">
              Recent Project Enquiries
            </h2>
            <p className="text-xs text-white/60">
              Latest client briefs captured through the backend API
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('enquiries')}
            className="btn-gloss-dark rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            Open Inbox
          </button>
        </div>

        {recentEnquiries.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/35 px-4 py-4 text-xs text-white/60">
            <ThumbsUp className="h-4 w-4 text-[#F4B8C4]" />
            <span>No server-submitted enquiries stored yet.</span>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/10">
            {recentEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      {enq.name}
                    </span>
                    <span className="rounded-full border border-white/15 bg-[#6D001A]/40 px-2.5 py-0.5 text-[10px] font-medium text-white">
                      {enq.projectType}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] uppercase text-[#F4B8C4]">
                      {enq.status}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-white/65">
                    {enq.message}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-white/50">
                  {new Date(enq.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
