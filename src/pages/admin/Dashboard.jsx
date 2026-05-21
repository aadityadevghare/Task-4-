import React, { useState, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, Tooltip, PieChart, Pie, Cell 
} from 'recharts';
import { 
  ShieldAlert, ShieldCheck, Trash2, Edit2, Sliders, 
  CheckCircle, Percent, Settings, Shield, User, AlertTriangle
} from 'lucide-react';

export default function Dashboard() {
  const {
    users,
    restaurants,
    coupons,
    orders,
    toggleUserBan,
    toggleRestaurantApproval,
    addCoupon,
    deleteCoupon,
    toggleCouponStatus
  } = useQuickBite();

  // Admin View state
  const [adminTab, setAdminTab] = useState('kpis'); // kpis, users, restaurants, coupons
  
  // Coupon Form States
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [coupCode, setCoupCode] = useState('');
  const [coupDesc, setCoupDesc] = useState('');
  const [coupType, setCoupType] = useState('percentage'); // percentage, fixed_amount
  const [coupVal, setCoupVal] = useState('');
  const [coupMin, setCoupMin] = useState('0');
  const [coupMax, setCoupMax] = useState('500');

  // Calculated master states
  const deliveredOrders = useMemo(() => orders.filter(o => o.status === 'delivered'), [orders]);
  const totalGmv = useMemo(() => deliveredOrders.reduce((acc, curr) => acc + curr.totalAmount, 0), [deliveredOrders]);
  const totalCommissions = useMemo(() => deliveredOrders.reduce((acc, curr) => acc + curr.commissionAmount, 0), [deliveredOrders]);

  // 1. Prepare historical stacked revenue chart data
  const chartsData = useMemo(() => {
    const dataMap = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      dataMap[key] = { gmv: 0, commission: 0 };
    }

    deliveredOrders.forEach(o => {
      const key = new Date(o.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
      if (dataMap[key] !== undefined) {
        dataMap[key].gmv += o.totalAmount;
        dataMap[key].commission += o.commissionAmount;
      }
    });

    return Object.keys(dataMap).map(key => ({
      date: key,
      GMV: Number(dataMap[key].gmv.toFixed(2)),
      Commission: Number(dataMap[key].commission.toFixed(2))
    }));
  }, [deliveredOrders]);

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    if (!coupCode || !coupVal) return;

    addCoupon({
      code: coupCode.toUpperCase().trim(),
      description: coupDesc,
      discountType: coupType,
      discountValue: Number(coupVal),
      minOrderAmount: Number(coupMin),
      maxDiscount: coupMax ? Number(coupMax) : null,
      isActive: true,
      applicableTo: 'all'
    });

    setCoupCode('');
    setCoupDesc('');
    setCoupVal('');
    setCoupMin('0');
    setCoupMax('500');
    setShowCouponForm(false);
  };

  return (
    <div className="page-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px', paddingBottom: '80px', marginTop: '10px' }}>
      
      {/* Admin header */}
      <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontFamily: 'var(--font-display)', color: '#FFF' }}>SaaS Super Admin Command</h2>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Master audit configuration, financial charts, and operations.</span>
        </div>
        <span className="badge badge-warning" style={{ backgroundColor: 'rgba(255, 200, 90, 0.1)', color: 'var(--accent-secondary)', border: '1px solid var(--accent-secondary)' }}>
          Superuser Shield Enabled
        </span>
      </section>

      {/* Admin internal navigation bar */}
      <section style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
        {[
          { id: 'kpis', label: 'Platform KPIs' },
          { id: 'users', label: 'User Operations' },
          { id: 'restaurants', label: 'Kitchen Approvals' },
          { id: 'coupons', label: 'Promos Manager' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setAdminTab(tab.id)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '700',
              backgroundColor: adminTab === tab.id ? 'var(--accent-primary)' : 'transparent',
              color: adminTab === tab.id ? '#FFF' : 'var(--text-secondary)',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </section>

      {/* VIEW: PLATFORM KPIS */}
      {adminTab === 'kpis' && (
        <>
          {/* Main KPI figures grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Gross Platform GMV</span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                ₹{totalGmv.toFixed(2)}
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--success)' }}>Total processed cash</span>
            </div>

            <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Net Commissions (15%)</span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                ₹{totalCommissions.toFixed(2)}
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--success)' }}>Platform net yield</span>
            </div>

            <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Onboard Merchants</span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                {restaurants.length}
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Verified Cloud Kitchens</span>
            </div>

            <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Registered Network Roles</span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                {users.length}
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Customers, riders, kitchens</span>
            </div>
          </div>

          {/* Historical stacked GMV area chart */}
          <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px' }}>
            <div>
              <h3 style={{ fontSize: '18px', color: '#FFF' }}>Financial Growth (Last 30 Days)</h3>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Comparing overall GMV against platform commissions side-by-side</span>
            </div>

            <div style={{ width: '100%', height: '300px', marginTop: '20px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartsData}>
                  <defs>
                    <linearGradient id="colorGmv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorComm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--success)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--success)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--card-surface)', borderColor: 'var(--border-light)', borderRadius: '10px' }}
                    labelStyle={{ color: '#FFF', fontWeight: '700' }}
                  />
                  <Area type="monotone" dataKey="GMV" stroke="var(--accent-primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorGmv)" />
                  <Area type="monotone" dataKey="Commission" stroke="var(--success)" strokeWidth={2} fillOpacity={1} fill="url(#colorComm)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {/* VIEW: USER SUSPENSIONS */}
      {adminTab === 'users' && (
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Registered Platform Users</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Operate suspension toggles to ban or whitelist accounts instantly.</span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px' }}>Name</th>
                  <th style={{ padding: '12px' }}>Email</th>
                  <th style={{ padding: '12px' }}>Role</th>
                  <th style={{ padding: '12px' }}>Security Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '12px', color: '#FFF', fontWeight: '700' }}>{user.name}</td>
                    <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{user.email}</td>
                    <td style={{ padding: '12px', textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{user.role.replace('_', ' ')}</td>
                    <td style={{ padding: '12px' }}>
                      <span 
                        className="badge" 
                        style={{
                          backgroundColor: user.isBanned ? 'rgba(255,76,76,0.1)' : 'rgba(0,200,150,0.1)',
                          color: user.isBanned ? 'var(--error)' : 'var(--success)',
                          border: 'none',
                          fontSize: '10px'
                        }}
                      >
                        {user.isBanned ? 'BANNED SUSPENDED' : 'SECURE ACTIVE'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => toggleUserBan(user.id)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            backgroundColor: user.isBanned ? 'rgba(0,200,150,0.1)' : 'rgba(255,76,76,0.1)',
                            border: `1px solid ${user.isBanned ? 'var(--success)' : 'var(--error)'}`,
                            color: user.isBanned ? 'var(--success)' : 'var(--error)'
                          }}
                        >
                          {user.isBanned ? 'Whitelist User' : 'Suspend Ban'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: RESTAURANT APPROVALS */}
      {adminTab === 'restaurants' && (
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Kitchen Outlet Onboard Approvals</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Verify cloud kitchen operations and menu capacities.</span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px' }}>Kitchen Outlet</th>
                  <th style={{ padding: '12px' }}>Cuisines</th>
                  <th style={{ padding: '12px' }}>Verification Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map(rest => (
                  <tr key={rest.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '12px', color: '#FFF', fontWeight: '700' }}>{rest.name}</td>
                    <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{rest.cuisineTypes.join(', ')}</td>
                    <td style={{ padding: '12px' }}>
                      <span 
                        className="badge" 
                        style={{
                          backgroundColor: rest.isApproved ? 'rgba(0,200,150,0.1)' : 'rgba(255,200,90,0.1)',
                          color: rest.isApproved ? 'var(--success)' : 'var(--accent-secondary)',
                          border: 'none',
                          fontSize: '10px'
                        }}
                      >
                        {rest.isApproved ? 'VERIFIED APPROVED' : 'PENDING ACTION'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <button
                        onClick={() => toggleRestaurantApproval(rest.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          backgroundColor: rest.isApproved ? 'rgba(255,76,76,0.1)' : 'rgba(0,200,150,0.1)',
                          border: `1px solid ${rest.isApproved ? 'var(--error)' : 'var(--success)'}`,
                          color: rest.isApproved ? 'var(--error)' : 'var(--success)'
                        }}
                      >
                        {rest.isApproved ? 'De-Authorize' : 'Approve Outlet'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW: COUPONS CRUD */}
      {adminTab === 'coupons' && (
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '18px', color: '#FFF' }}>Promo Coupons Master</h3>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Generate discount coupon policies.</span>
            </div>
            <button 
              onClick={() => setShowCouponForm(!showCouponForm)}
              className="btn-primary"
              style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '12px' }}
            >
              {showCouponForm ? 'Cancel Form' : '+ Create Code'}
            </button>
          </div>

          {/* Add Coupon Form */}
          {showCouponForm && (
            <form onSubmit={handleCreateCoupon} className="glass-panel" style={{ padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: 'rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '12px' }}>
                <input 
                  type="text" 
                  placeholder="CODE (e.g. SAVE100)" 
                  value={coupCode}
                  onChange={e => setCoupCode(e.target.value)}
                  required
                  style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
                />
                <input 
                  type="text" 
                  placeholder="Coupon description description" 
                  value={coupDesc}
                  onChange={e => setCoupDesc(e.target.value)}
                  style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <select
                  value={coupType}
                  onChange={e => setCoupType(e.target.value)}
                  style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed_amount">Fixed Amount (₹)</option>
                </select>

                <input 
                  type="number" 
                  placeholder="Discount value" 
                  value={coupVal}
                  onChange={e => setCoupVal(e.target.value)}
                  required
                  style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
                />

                <input 
                  type="number" 
                  placeholder="Min spend limit" 
                  value={coupMin}
                  onChange={e => setCoupMin(e.target.value)}
                  style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '10px 18px', borderRadius: '8px', fontSize: '12px', alignSelf: 'flex-end' }}>
                Publish Promo Code
              </button>
            </form>
          )}

          {/* List Coupons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {coupons.map(coup => (
              <div 
                key={coup.id} 
                style={{
                  padding: '16px',
                  borderRadius: '16px',
                  backgroundColor: 'rgba(255,255,255,0.01)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '800', color: 'var(--accent-primary)', fontSize: '15px' }}>{coup.code}</span>
                    <span 
                      onClick={() => toggleCouponStatus(coup.id)}
                      className="badge" 
                      style={{
                        backgroundColor: coup.isActive ? 'rgba(0,200,150,0.1)' : 'rgba(255,76,76,0.1)',
                        color: coup.isActive ? 'var(--success)' : 'var(--error)',
                        border: 'none',
                        fontSize: '9px',
                        cursor: 'pointer'
                      }}
                    >
                      {coup.isActive ? 'ACTIVE' : 'PAUSED'}
                    </span>
                  </div>
                  <span style={{ fontSize: '12px', color: '#FFF' }}>{coup.description}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    Value: {coup.discountType === 'percentage' ? `${coup.discountValue}%` : `₹${coup.discountValue}`} | Min: ₹{coup.minOrderAmount}
                  </span>
                </div>

                <button 
                  onClick={() => deleteCoupon(coup.id)}
                  style={{ color: 'var(--error)', cursor: 'pointer', padding: '4px' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
}
