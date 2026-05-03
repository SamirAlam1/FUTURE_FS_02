import { useState, useEffect } from 'react';
import { TrendingUp, Users, Target, Activity } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { toast } from 'sonner';
import { dashboardApi } from '../lib/api';
import type { AnalyticsData } from '../lib/api';
import { StatCard } from '../components/ui/StatCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#6366f1','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4'];

export function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.getAnalytics()
      .then(({ data: d }) => setData(d))
      .catch((err: unknown) => toast.error(err instanceof Error ? err.message : 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const kpis = [
    { title: 'Total Leads', value: data?.kpis.totalLeads ?? 0, icon: Users, color: 'bg-primary-600' },
    { title: 'Active Leads', value: data?.kpis.activeLeads ?? 0, icon: Activity, color: 'bg-emerald-500' },
    { title: 'Converted', value: data?.kpis.convertedLeads ?? 0, icon: Target, color: 'bg-violet-500' },
    { title: 'Conversion Rate', value: `${data?.conversionRate ?? 0}%`, icon: TrendingUp, color: 'bg-amber-500' },
  ];

  const monthlyData = (data?.leadsPerMonth ?? []).map((d) => ({
    month: MONTHS[d._id.month - 1],
    leads: d.count,
  }));

  const statusData = (data?.statusDistribution ?? []).map((s, i) => ({
    name: s.status,
    value: s.count,
    fill: COLORS[i % COLORS.length],
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-slate-900 dark:text-white">Analytics</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Performance insights and lead pipeline metrics
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => <StatCard key={k.title} {...k} />)}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly growth line chart */}
        <div className="card p-6">
          <h3 className="text-slate-700 dark:text-slate-200 mb-5">Monthly Lead Growth</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Line type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1', strokeWidth: 0 }} name="Leads" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Source distribution donut */}
        <div className="card p-6">
          <h3 className="text-slate-700 dark:text-slate-200 mb-5">Lead Sources</h3>
          {(data?.sourceDistribution?.length ?? 0) === 0 ? (
            <div className="flex items-center justify-center h-64 text-slate-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data!.sourceDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {data!.sourceDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Property distribution bar */}
        <div className="card p-6">
          <h3 className="text-slate-700 dark:text-slate-200 mb-5">Property Type Breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data?.propertyDistribution ?? []} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" vertical={false} />
              <XAxis dataKey="type" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="count" name="Leads" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status distribution donut */}
        <div className="card p-6">
          <h3 className="text-slate-700 dark:text-slate-200 mb-5">Status Distribution</h3>
          {statusData.length === 0 ? (
            <div className="flex items-center justify-center h-64 text-slate-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} paddingAngle={3} dataKey="value">
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
