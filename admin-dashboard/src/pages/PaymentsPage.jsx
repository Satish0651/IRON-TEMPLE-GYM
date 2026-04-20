import { useEffect, useState, useCallback } from 'react';
import { format } from 'date-fns';
import api from '../api/client';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [filters, setFilters]   = useState({
    start_date: format(new Date(new Date().setDate(1)), 'yyyy-MM-dd'), // first of month
    end_date:   format(new Date(), 'yyyy-MM-dd'),
  });

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/payments', { params: filters });
      setPayments(data.payments);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const totalRevenue = payments.reduce((s, p) => s + parseFloat(p.amount), 0);
  const cashTotal    = payments.filter(p=>p.method==='Cash').reduce((s,p)=>s+parseFloat(p.amount),0);
  const upiTotal     = payments.filter(p=>p.method==='UPI').reduce((s,p)=>s+parseFloat(p.amount),0);
  const cardTotal    = payments.filter(p=>p.method==='Card').reduce((s,p)=>s+parseFloat(p.amount),0);

  const exportCSV = () => {
    const url = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/payments/export/csv';
    window.open(url, '_blank');
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">{total} record(s) · ₹{totalRevenue.toLocaleString('en-IN')} total</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={exportCSV}>⬇ Export CSV</button>
      </div>

      {/* Summary Mini Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
        {[
          { label:'Total Revenue', val: totalRevenue, color:'var(--accent)', icon:'💰' },
          { label:'Cash',          val: cashTotal,    color:'var(--success)', icon:'💵' },
          { label:'UPI',           val: upiTotal,     color:'var(--info)', icon:'📱' },
          { label:'Card',          val: cardTotal,    color:'#a855f7', icon:'💳' },
        ].map(c => (
          <div key={c.label} className="card" style={{ padding:'16px 18px' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:6 }}>
              {c.icon} {c.label}
            </div>
            <div style={{ fontSize:'1.4rem', fontWeight:800, color: c.color, letterSpacing:'-0.02em' }}>
              ₹{c.val.toLocaleString('en-IN')}
            </div>
          </div>
        ))}
      </div>

      {/* Date Filter */}
      <div className="card" style={{ marginBottom:20, padding:'16px 20px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' }}>
          <span style={{ fontSize:'0.85rem', color:'var(--text-2)', fontWeight:600 }}>📅 Filter by date:</span>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <input
              id="start-date"
              type="date"
              className="form-control"
              style={{ width:160, padding:'8px 12px' }}
              value={filters.start_date}
              onChange={e => setFilters(f => ({ ...f, start_date: e.target.value }))}
            />
            <span style={{ color:'var(--text-3)' }}>→</span>
            <input
              id="end-date"
              type="date"
              className="form-control"
              style={{ width:160, padding:'8px 12px' }}
              value={filters.end_date}
              onChange={e => setFilters(f => ({ ...f, end_date: e.target.value }))}
            />
          </div>
          <button className="btn btn-primary btn-sm" onClick={fetchPayments}>Apply</button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setFilters({
              start_date: format(new Date(new Date().setDate(1)), 'yyyy-MM-dd'),
              end_date: format(new Date(), 'yyyy-MM-dd'),
            })}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Payments Table */}
      {loading ? (
        <div className="loading-center"><div className="spinner" /><span>Loading payments…</span></div>
      ) : payments.length ? (
        <div className="card" style={{ padding:0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Member</th><th>Plan</th>
                  <th>Amount</th><th>Method</th><th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={p.id}>
                    <td style={{ color:'var(--text-3)', fontSize:'0.8rem' }}>{i+1}</td>
                    <td>
                      <strong>{p.member_name}</strong>
                      <div style={{ fontSize:'0.75rem', color:'var(--text-3)', fontFamily:'monospace' }}>{p.member_phone}</div>
                    </td>
                    <td><span className={`badge badge-${p.member_plan?.toLowerCase()}`}>{p.member_plan}</span></td>
                    <td><strong style={{ color:'var(--accent)', fontSize:'1rem' }}>₹{parseFloat(p.amount).toLocaleString('en-IN')}</strong></td>
                    <td><span className={`badge badge-${p.method.toLowerCase()}`}>{p.method}</span></td>
                    <td style={{ fontSize:'0.82rem', color:'var(--text-2)' }}>
                      {format(new Date(p.payment_date), 'dd MMM yyyy')}{' '}
                      <span style={{ color:'var(--text-3)' }}>
                        {format(new Date(p.payment_date), 'HH:mm')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card empty-state">
          <div className="empty-icon">💳</div>
          <p>No payments found for the selected date range</p>
        </div>
      )}
    </div>
  );
}
