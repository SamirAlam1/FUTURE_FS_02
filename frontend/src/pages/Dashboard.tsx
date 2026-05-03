import { useState, useEffect } from 'react';
import { TrendingUp, Users, Calendar, CheckCircle, Loader2 } from 'lucide-react';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';
import { dashboardApi, leadsApi } from '../lib/api';
import type { DashboardStats, AnalyticsData, Lead } from '../lib/api';
import { StatCard } from '../components/ui/StatCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { STATUS_COLORS, formatDate } from '../lib/utils';
import { cn } from '../lib/utils';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const CHART_COLORS = ['#6366f1','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4'];

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, a, l] = await Promise.all([
          dashboardApi.getStats(),
          dashboardApi.getAnalytics(),
          leadsApi.getAll({ limit: '5', sort: '-createdAt' }),
        ]);
        setStats(s.data);
        setAnalytics(a.data);
        setRecentLeads(l.data);
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingSpinner />;

  const statCards = [
    { title: 'Total Leads', value: stats?.totalLeads ?? 0, icon: Users, color: 'bg-primary-600' },
    { title: 'New Leads', value: stats?.newLeads ?? 0, icon: TrendingUp, color: 'bg-emerald-500' },
    { title: 'Site Visits', value: stats?.siteVisits ?? 0, icon: Calendar, color: 'bg-amber-500' },
    { title: 'Converted', value: stats?.convertedLeads ?? 0, icon: CheckCircle, color: 'bg-violet-500' },
  ];

  const monthlyData = (analytics?.leadsPerMonth ?? []).map((d) => ({
    month: MONTHS[d._id.month - 1],
    count: d.count,
  }));

  const pieData = [
    { name: 'Converted', value: analytics?.conversionRate ?? 0, fill: '#10b981' },
    { name: 'Other', value: 100 - (analytics?.conversionRate ?? 0), fill: '#e2e8f0' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Real-time overview of your lead pipeline
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <StatCard key={s.title} {...s} />
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Monthly bar chart (wider) */}
        <div className="card p-6 lg:col-span-3">
          <h3 className="text-slate-700 dark:text-slate-200 mb-5">Leads – last 6 months</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                cursor={{ fill: 'rgba(99,102,241,0.05)' }}
              />
              <Bar dataKey="count" name="Leads" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Conversion donut */}
        <div className="card p-6 lg:col-span-2 flex flex-col">
          <h3 className="text-slate-700 dark:text-slate-200 mb-5">Conversion rate</h3>
          <div className="flex-1 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value" startAngle={90} endAngle={-270}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [`${v.toFixed(1)}%`]} />
              </PieChart>
            </ResponsiveContainer>
            <p className="text-3xl font-bold text-slate-900 dark:text-white -mt-2">
              {analytics?.conversionRate ?? 0}%
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Conversion rate</p>
          </div>
        </div>
      </div>

      {/* Source distribution */}
      {(analytics?.sourceDistribution?.length ?? 0) > 0 && (
        <div className="card p-6">
          <h3 className="text-slate-700 dark:text-slate-200 mb-5">Lead sources</h3>
          <div className="flex flex-wrap gap-3">
            {analytics!.sourceDistribution.map((s, i) => (
              <div key={s.name} className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm">
                <span className="w-3 h-3 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                <span className="text-slate-700 dark:text-slate-300">{s.name}</span>
                <span className="font-semibold text-slate-900 dark:text-white">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent leads */}
      <div className="card p-6">
        <h3 className="text-slate-700 dark:text-slate-200 mb-5">Recent leads</h3>
        {recentLeads.length === 0 ? (
          <p className="text-center py-10 text-slate-400 dark:text-slate-500 text-sm">
            No leads yet. <a href="/add-lead" className="text-primary-600 hover:underline">Add your first lead →</a>
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentLeads.map((lead) => (
              <div key={lead._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <div className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-semibold text-sm flex-shrink-0">
                  {lead.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{lead.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {lead.source} · {lead.location}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className={cn('badge', STATUS_COLORS[lead.status])}>{lead.status}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">{formatDate(lead.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
