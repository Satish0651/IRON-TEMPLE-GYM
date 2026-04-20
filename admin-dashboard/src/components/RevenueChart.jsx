import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { format } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-accent)',
      borderRadius: 'var(--radius-md)',
      padding: '10px 14px',
      boxShadow: 'var(--shadow-md)',
    }}>
      <p style={{ color: 'var(--text-3)', fontSize: '0.75rem', marginBottom: 4 }}>{label}</p>
      <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1rem' }}>
        ₹{Number(payload[0].value).toLocaleString('en-IN')}
      </p>
      {payload[1] && (
        <p style={{ color: 'var(--text-2)', fontSize: '0.8rem' }}>
          {payload[1].value} txn(s)
        </p>
      )}
    </div>
  );
};

export default function RevenueChart({ data = [] }) {
  const chartData = data.map((d) => ({
    date:    format(new Date(d.date), 'dd MMM'),
    revenue: parseFloat(d.revenue),
    txns:    parseInt(d.transactions || 0),
  }));

  if (!chartData.length) {
    return (
      <div className="empty-state" style={{ padding: '40px' }}>
        <div className="empty-icon">📈</div>
        <p>No revenue data in the last 30 days</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#f5c518" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#f5c518" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.04)"
          vertical={false}
        />
        <XAxis
          dataKey="date"
          tick={{ fill: '#6e7681', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: '#6e7681', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#f5c518"
          strokeWidth={2.5}
          fill="url(#revenueGrad)"
          dot={false}
          activeDot={{ r: 5, fill: '#f5c518', stroke: '#000', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
