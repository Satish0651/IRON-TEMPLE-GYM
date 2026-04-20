import { useEffect, useState, useCallback } from 'react';
import { format } from 'date-fns';
import api from '../api/client';

const PLANS = ['Monthly', 'Quarterly', 'Yearly'];

function AddMemberModal({ onClose, onSuccess }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [form, setForm] = useState({
    name: '', phone: '', age: '', plan: 'Monthly', start_date: today,
  });
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  // Auto-calculate end date
  useEffect(() => {
    if (!form.start_date || !form.plan) return;
    const days = { Monthly: 30, Quarterly: 90, Yearly: 365 }[form.plan];
    const d = new Date(form.start_date);
    d.setDate(d.getDate() + days);
    setEndDate(format(d, 'dd MMMM yyyy'));
  }, [form.start_date, form.plan]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/members', form);
      onSuccess('Member added successfully! 🎉');
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">➕ Add New Member</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {error && (
          <div style={{ padding:'10px 14px', borderRadius:'var(--radius-md)', background:'var(--danger-dim)', color:'var(--danger)', fontSize:'0.85rem', marginBottom:18 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Full Name *</label>
              <input className="form-control" placeholder="John Doe" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input className="form-control" placeholder="9876543210" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Age *</label>
              <input className="form-control" type="number" placeholder="25" min="5" max="100" value={form.age} onChange={e=>setForm({...form,age:e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Membership Plan *</label>
              <select className="form-control" value={form.plan} onChange={e=>setForm({...form,plan:e.target.value})}>
                {PLANS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input className="form-control" type="date" value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})} required />
            </div>
          </div>

          {endDate && (
            <div style={{
              padding:'12px 16px', background:'var(--accent-dim)', border:'1px solid var(--border-accent)',
              borderRadius:'var(--radius-md)', marginBottom:20,
              display: 'flex', alignItems:'center', gap:10,
            }}>
              <span style={{ fontSize:'1.2rem' }}>📅</span>
              <div>
                <div style={{ fontSize:'0.75rem', color:'var(--text-3)', fontWeight:600 }}>AUTO-CALCULATED END DATE</div>
                <div style={{ fontWeight:700, color:'var(--accent)', fontSize:'1rem' }}>{endDate}</div>
              </div>
            </div>
          )}

          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Adding…' : '✅ Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PaymentModal({ member, onClose, onSuccess }) {
  const [form, setForm] = useState({ amount: '', method: 'Cash' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/payments', { member_id: member.id, ...form });
      onSuccess('Payment recorded! Membership extended + SMS sent 📱');
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">💳 Record Payment</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div style={{
          padding:'12px 16px', background:'var(--accent-dim)', border:'1px solid var(--border-accent)',
          borderRadius:'var(--radius-md)', marginBottom:20,
        }}>
          <p style={{ fontWeight:700, color:'var(--text-1)' }}>{member.name}</p>
          <p style={{ fontSize:'0.8rem', color:'var(--text-3)' }}>{member.phone} · {member.plan} plan</p>
        </div>

        {error && (
          <div style={{ padding:'10px 14px', borderRadius:'var(--radius-md)', background:'var(--danger-dim)', color:'var(--danger)', fontSize:'0.85rem', marginBottom:18 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Amount (₹) *</label>
            <input className="form-control" type="number" placeholder="1500" min="1" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Payment Method *</label>
            <div style={{ display:'flex', gap:8 }}>
              {['Cash','UPI','Card'].map(m => (
                <button
                  key={m} type="button"
                  onClick={() => setForm({...form, method: m})}
                  style={{
                    flex:1, padding:'10px', borderRadius:'var(--radius-md)', border:'1px solid',
                    borderColor: form.method===m ? 'var(--accent)' : 'var(--border)',
                    background: form.method===m ? 'var(--accent-dim)' : 'transparent',
                    color: form.method===m ? 'var(--accent)' : 'var(--text-2)',
                    fontWeight: 600, cursor:'pointer', fontSize:'0.875rem',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {m === 'Cash' ? '💵' : m === 'UPI' ? '📱' : '💳'} {m}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Processing…' : '✅ Confirm Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MembersPage() {
  const [members, setMembers]   = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusFilter, setFilter] = useState('All');
  const [showAdd, setShowAdd]   = useState(false);
  const [payMember, setPayMember] = useState(null);
  const [toast, setToast]       = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/members', { params: { search, status: statusFilter } });
      setMembers(data.members);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchMembers, 300);
    return () => clearTimeout(t);
  }, [fetchMembers]);

  const exportCSV = () => {
    const url = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/members/export/csv';
    const a = document.createElement('a');
    a.href = url;
    a.click();
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Members</h1>
          <p className="page-subtitle">{total} total member{total !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-ghost btn-sm" onClick={exportCSV}>⬇ Export CSV</button>
          <button id="add-member-btn" className="btn btn-primary" onClick={() => setShowAdd(true)}>
            + Add Member
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            id="member-search"
            className="form-control"
            placeholder="Search name or phone…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {['All','Active','Expired'].map(f => (
            <button key={f} className={`filter-tab ${statusFilter===f?'active':''}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /><span>Loading members…</span></div>
      ) : members.length ? (
        <div className="card" style={{ padding:0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Phone</th><th>Age</th>
                  <th>Plan</th><th>End Date</th><th>Status</th>
                  <th>Paid</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m, i) => {
                  const status = new Date(m.end_date) >= new Date() ? 'Active' : 'Expired';
                  return (
                    <tr key={m.id}>
                      <td style={{ color:'var(--text-3)', fontSize:'0.8rem' }}>{i+1}</td>
                      <td><strong>{m.name}</strong></td>
                      <td style={{ fontFamily:'monospace', fontSize:'0.85rem' }}>{m.phone}</td>
                      <td>{m.age}</td>
                      <td><span className={`badge badge-${m.plan?.toLowerCase()}`}>{m.plan}</span></td>
                      <td style={{ fontSize:'0.85rem' }}>{format(new Date(m.end_date), 'dd MMM yyyy')}</td>
                      <td>
                        <span className={`badge badge-${status.toLowerCase()}`}>
                          {status === 'Active' ? '●' : '○'} {status}
                        </span>
                      </td>
                      <td><strong style={{ color:'var(--accent)' }}>₹{parseFloat(m.total_paid||0).toLocaleString('en-IN')}</strong></td>
                      <td>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => setPayMember(m)}
                          title="Record Payment"
                        >
                          💳 Pay
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card empty-state">
          <div className="empty-icon">👥</div>
          <p>{search ? `No members found for "${search}"` : 'No members yet. Add your first member!'}</p>
        </div>
      )}

      {showAdd && <AddMemberModal onClose={() => setShowAdd(false)} onSuccess={(msg) => { showToast(msg); fetchMembers(); }} />}
      {payMember && <PaymentModal member={payMember} onClose={() => setPayMember(null)} onSuccess={(msg) => { showToast(msg); fetchMembers(); }} />}

      {toast && (
        <div className="toast toast-success">{toast}</div>
      )}
    </div>
  );
}
