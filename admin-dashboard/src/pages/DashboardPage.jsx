import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import api from '../api/client';
import StatsCard from '../components/StatsCard';
import RevenueChart from '../components/RevenueChart';
import { useAuth } from '../context/AuthContext';

const methodBadge = (m) => `badge badge-${m.toLowerCase()}`;

export default function DashboardPage() {
  const { admin } = useAuth();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      const { data: d } = await api.get('/dashboard-stats');
      setData(d);
    } catch (e) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  if (loading) return (
    <div className="page-wrapper loading-center">
      <div className="spinner" />
      <span>Loading dashboard…</span>
    </div>
  );

  if (error) return (
    <div className="page-wrapper">
      <div style={{ color: 'var(--danger)', padding: '40px 0' }}>{error}</div>
    </div>
  );

  const { stats, recentPayments, dailyRevenue, planDistribution } = data || {};

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {admin?.name?.split(' ')[0]} 👋
          </h1>
          <p className="page-subtitle">
            {format(new Date(), 'EEEE, dd MMMM yyyy')} · Here's your gym overview
          </p>
        </div>
        <button className="btn btn-ghost" onClick={fetchStats} style={{ flexShrink: 0 }}>
          🔄 Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatsCard label="Total Members"   value={stats?.totalMembers}   icon="👥" color="var(--accent)" />
        <StatsCard label="Active Members"  value={stats?.activeMembers}  icon="✅" color="var(--success)" />
        <StatsCard label="Expired Members" value={stats?.expiredMembers} icon="⏰" color="var(--danger)" />
        <StatsCard label="Today's Revenue" value={stats?.todayRevenue}   icon="💰" color="var(--accent)" prefix="₹" />
        <StatsCard label="Month Revenue"   value={stats?.monthRevenue}   icon="📅" color="#a855f7" prefix="₹" />
        <StatsCard label="All‑Time Revenue" value={stats?.allTimeRevenue} icon="🏆" color="var(--info)" prefix="₹" />
      </div>

      {/* Revenue Chart + Plan Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16, marginBottom: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>Revenue Trend</div>
              <div style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>Last 30 days</div>
            </div>
            <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.1rem' }}>
              ₹{stats?.monthRevenue?.toLocaleString('en-IN')}
            </span>
          </div>
          <RevenueChart data={dailyRevenue || []} />
        </div>

        {/* Plan Distribution */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>Plan Distribution</div>
          <div style={{ color: 'var(--text-3)', fontSize: '0.8rem', marginBottom: 20 }}>Members by plan</div>
          {planDistribution?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {planDistribution.map((p) => {
                const pct = Math.round((parseInt(p.count) / stats.totalMembers) * 100) || 0;
                const colors = { Monthly: 'var(--info)', Quarterly: '#a855f7', Yearly: 'var(--accent)' };
                return (
                  <div key={p.plan}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-2)', fontWeight: 500 }}>{p.plan}</span>
                      <span style={{ fontSize: '0.85rem', color: colors[p.plan], fontWeight: 700 }}>{p.count}</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--bg-hover)', borderRadius: 3 }}>
                      <div style={{
                        height: '100%', borderRadius: 3, width: `${pct}%`,
                        background: colors[p.plan],
                        transition: 'width 0.8s ease',
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 20 }}>
              <p>No members yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Payments */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>Recent Payments</div>
            <div style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>Latest 10 transactions</div>
          </div>
          <a href="/payments" style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none' }}>
            View all →
          </a>
        </div>

        {recentPayments?.length ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.member_name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{p.member_phone}</div>
                    </td>
                    <td><span className={`badge badge-${p.member_plan?.toLowerCase()}`}>{p.member_plan}</span></td>
                    <td><strong style={{ color: 'var(--accent)' }}>₹{parseFloat(p.amount).toLocaleString('en-IN')}</strong></td>
                    <td><span className={methodBadge(p.method)}>{p.method}</span></td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>
                      {format(new Date(p.payment_date), 'dd MMM yyyy, HH:mm')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">💳</div>
            <p>No payments recorded yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
