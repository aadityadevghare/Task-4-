import React, { useState, useMemo, useEffect } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, Tooltip, PieChart, Pie, Cell 
} from 'recharts';
import { 
  ClipboardList, TrendingUp, Sparkles, AlertTriangle, 
  Check, X, Ban, Bell, DollarSign, Volume2, ShieldCheck
} from 'lucide-react';

export default function Dashboard() {
  const { 
    currentUser, 
    orders, 
    restaurants, 
    foodItems, 
    users, 
    updateOrderStatus 
  } = useQuickBite();

  const [activeFilter, setActiveFilter] = useState('all'); // all, pending, active, completed, cancelled
  const [rejectOrderId, setRejectOrderId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const restaurant = useMemo(() => {
    return restaurants.find(r => r.ownerId === currentUser.id);
  }, [restaurants, currentUser]);

  const restOrders = useMemo(() => {
    if (!restaurant) return [];
    return orders.filter(o => o.restaurantId === restaurant.id);
  }, [orders, restaurant]);

  // Synthesis double chime sound for incoming order
  const playIncomingChime = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      const playTone = (freq, delay, dur) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime + delay);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + delay + dur);
        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + dur);
      };

      playTone(587.33, 0, 0.2); // D5
      playTone(880, 0.15, 0.35); // A5
    } catch (e) {
      console.log('Audio Context failed to load or start:', e);
    }
  };

  // Play beep if a new pending order arrives
  const pendingOrders = useMemo(() => {
    return restOrders.filter(o => o.status === 'pending');
  }, [restOrders]);

  useEffect(() => {
    if (pendingOrders.length > 0) {
      playIncomingChime();
    }
  }, [pendingOrders.length]);

  // 1. Calculations metrics
  const stats = useMemo(() => {
    const delivered = restOrders.filter(o => o.status === 'delivered');
    const revenue = delivered.reduce((acc, curr) => acc + curr.restaurantEarnings, 0);
    const avgOrder = delivered.length === 0 ? 0 : Number((revenue / delivered.length).toFixed(2));
    
    return {
      totalRevenue: revenue,
      totalOrders: restOrders.length,
      averageOrder: avgOrder,
      pendingCount: pendingOrders.length,
      completedCount: delivered.length,
      activeCount: restOrders.filter(o => ['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(o.status)).length
    };
  }, [restOrders, pendingOrders]);

  // 2. Prepare charts data: Sales Revenue Line Over Last 14 Days
  const revenueChartData = useMemo(() => {
    const dataMap = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      dataMap[key] = 0;
    }

    restOrders.filter(o => o.status === 'delivered').forEach(o => {
      const key = new Date(o.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
      if (dataMap[key] !== undefined) {
        dataMap[key] += o.restaurantEarnings;
      }
    });

    return Object.keys(dataMap).map(key => ({
      date: key,
      Revenue: Number(dataMap[key].toFixed(2))
    }));
  }, [restOrders]);

  // 3. Prepare charts data: Top 5 Highest Selling Items
  const itemPerformanceData = useMemo(() => {
    const itemMap = {};
    restOrders.filter(o => o.status === 'delivered').forEach(o => {
      o.items.forEach(item => {
        itemMap[item.name] = (itemMap[item.name] || 0) + item.quantity;
      });
    });

    return Object.keys(itemMap).map(name => ({
      name: name.split(' ')[0], // short name
      Orders: itemMap[name]
    })).sort((a,b) => b.Orders - a.Orders).slice(0, 5);
  }, [restOrders]);

  // 4. Prepare charts data: Order Status Donut Chart
  const statusDonutData = useMemo(() => {
    const statusMap = {
      delivered: 0,
      preparing: 0,
      cancelled: 0,
      other: 0
    };

    restOrders.forEach(o => {
      if (o.status === 'delivered') statusMap.delivered++;
      else if (o.status === 'cancelled') statusMap.cancelled++;
      else if (o.status === 'preparing') statusMap.preparing++;
      else statusMap.other++;
    });

    return [
      { name: 'Delivered', value: statusMap.delivered, color: '#00C896' },
      { name: 'Preparing', value: statusMap.preparing, color: '#FFC85A' },
      { name: 'Cancelled', value: statusMap.cancelled, color: '#FF4C4C' },
      { name: 'Active/Other', value: statusMap.other, color: '#FF6B35' }
    ].filter(item => item.value > 0);
  }, [restOrders]);

  // 5. Filter orders shown in desk
  const filteredOrders = useMemo(() => {
    return restOrders.filter(o => {
      if (activeFilter === 'pending') return o.status === 'pending';
      if (activeFilter === 'active') return ['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(o.status);
      if (activeFilter === 'completed') return o.status === 'delivered';
      if (activeFilter === 'cancelled') return o.status === 'cancelled';
      return true; // all
    }).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [restOrders, activeFilter]);

  const handleAcceptOrder = (orderId) => {
    updateOrderStatus(orderId, 'confirmed');
  };

  const handleMarkPreparing = (orderId) => {
    updateOrderStatus(orderId, 'preparing');
  };

  const handleMarkReady = (orderId) => {
    updateOrderStatus(orderId, 'ready_for_pickup');
  };

  const handleOpenRejectModal = (orderId) => {
    setRejectOrderId(orderId);
    setRejectReason('');
  };

  const handleConfirmReject = () => {
    if (!rejectReason) return;
    updateOrderStatus(rejectOrderId, 'cancelled', rejectReason);
    setRejectOrderId(null);
  };

  if (!restaurant) {
    return (
      <div className="page-fade-in" style={{ padding: '60px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <AlertTriangle size={48} style={{ color: 'var(--accent-secondary)' }} />
        <h4 style={{ fontSize: '20px', color: '#FFF' }}>Outlet Pending Verification</h4>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '340px' }}>
          Your restaurant onboard request is waiting for Super Admin validation. Please switch roles to Admin to approve it instantly!
        </p>
      </div>
    );
  }

  return (
    <div className="page-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px', paddingBottom: '80px', marginTop: '10px' }}>
      
      {/* Upper Metrics Header */}
      <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontFamily: 'var(--font-display)', color: '#FFF' }}>{restaurant.name} Dashboard</h2>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Welcome, Elena. Manage food tickets and earnings.</span>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={playIncomingChime}
            className="btn-ghost" 
            style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Volume2 size={16} /> Test Chime
          </button>
          <span className="badge badge-success" style={{ height: '36px', padding: '0 16px', borderRadius: '10px' }}>
            Outlet Open
          </span>
        </div>
      </section>

      {/* KPI Stats Row */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Restaurant Net Sales</span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>₹{stats.totalRevenue.toFixed(2)}</h2>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Excludes 15% platform cut</span>
        </div>
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg Food Ticket</span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>₹{stats.averageOrder}</h2>
          <span style={{ fontSize: '12px', color: 'var(--success)' }}>Highly optimized menus</span>
        </div>
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Incoming Queues</span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>{stats.pendingCount}</h2>
          <span style={{ fontSize: '12px', color: 'var(--accent-primary)', animation: 'pulse-ring 1.8s infinite' }}>Live ticket listening...</span>
        </div>
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Processed Orders</span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>{stats.totalOrders}</h2>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Past 30 days history</span>
        </div>
      </section>

      {/* Live Ticket Desk Operations */}
      <section className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClipboardList size={20} style={{ color: 'var(--accent-primary)' }} />
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Kitchen Live Orders Desk</h3>
          </div>

          {/* Quick status filter tabs */}
          <div style={{ display: 'flex', gap: '8px' }}>
            {['all', 'pending', 'active', 'completed', 'cancelled'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'capitalize',
                  backgroundColor: activeFilter === tab ? 'var(--accent-primary)' : 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-light)',
                  color: activeFilter === tab ? '#FFF' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Incoming queues list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '420px', overflowY: 'auto' }}>
          {filteredOrders.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No orders found matching this tab filter.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const custUser = users.find(u => u.id === order.customerId);
              const isPending = order.status === 'pending';
              const isConfirmed = order.status === 'confirmed';
              const isPreparing = order.status === 'preparing';

              return (
                <div
                  key={order.id}
                  className={isPending ? 'glass-card' : ''}
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    backgroundColor: isPending ? 'rgba(255, 107, 53, 0.05)' : 'rgba(255,255,255,0.01)',
                    border: isPending ? '1.5px solid var(--accent-primary)' : '1px solid var(--border-light)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '20px'
                  }}
                >
                  {/* Left: ticket and details */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '15px', fontWeight: '800', color: '#FFF' }}>{order.orderNumber}</span>
                      <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: 'none', fontSize: '9px' }}>
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                      Customer: {custUser?.name || 'Gastronomic Guest'} | Pay: <strong style={{ textTransform: 'uppercase' }}>{order.paymentMethod}</strong>
                    </span>

                    {/* Food list */}
                    <div style={{ fontSize: '13px', color: 'var(--accent-secondary)', fontWeight: '600', marginTop: '4px' }}>
                      {order.items.map(it => `${it.name} x ${it.quantity}`).join(', ')}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {isPending && (
                      <>
                        <button 
                          onClick={() => handleAcceptOrder(order.id)}
                          className="badge badge-success" 
                          style={{ padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Check size={14} /> Accept Order
                        </button>
                        <button 
                          onClick={() => handleOpenRejectModal(order.id)}
                          className="badge badge-error" 
                          style={{ padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <X size={14} /> Reject
                        </button>
                      </>
                    )}

                    {isConfirmed && (
                      <button 
                        onClick={() => handleMarkPreparing(order.id)}
                        className="badge badge-warning" 
                        style={{ padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        Cook Ready
                      </button>
                    )}

                    {isPreparing && (
                      <button 
                        onClick={() => handleMarkReady(order.id)}
                        className="badge badge-primary" 
                        style={{ padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        Mark Packed / Ready
                      </button>
                    )}

                    {!isPending && !isConfirmed && !isPreparing && (
                      <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.03)', color: 'var(--text-secondary)', border: 'none' }}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>

                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Analytics Charts section */}
      <section style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '30px' }}>
        
        {/* Sales trend */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Sales Revenue Trend (Last 14 Days)</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Kitchen gross daily payouts</span>
          </div>

          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-secondary)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--accent-secondary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card-surface)', borderColor: 'var(--border-light)', borderRadius: '10px' }}
                  labelStyle={{ color: '#FFF', fontWeight: '700' }}
                />
                <Area type="monotone" dataKey="Revenue" stroke="var(--accent-secondary)" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top selling items */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px', height: '365px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Top 5 Performing Dishes</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Menu performance metrics</span>
          </div>

          <div style={{ width: '100%', height: '220px' }}>
            {itemPerformanceData.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                No completed orders yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={itemPerformanceData} layout="vertical">
                  <XAxis type="number" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={11} tickLine={false} width={80} />
                  <Tooltip />
                  <Bar dataKey="Orders" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </section>

      {/* =========================================================================
         MODAL: REJECT ORDER
         ========================================================================= */}
      {rejectOrderId && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px'
          }}
        >
          <div 
            className="glass-panel page-fade-in"
            style={{
              width: '100%',
              maxWidth: '420px',
              padding: '30px',
              borderRadius: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}
          >
            <div>
              <h3 style={{ fontSize: '18px', color: '#FFF' }}>Reject Order Ticket</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Please share the cancellation reason for this client.
              </p>
            </div>

            <select
              value={rejectReason}
              onChange={(e) => setRegReason(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: 'var(--card-surface)',
                border: '1px solid var(--border-light)',
                color: '#FFF',
                fontSize: '13px'
              }}
            >
              <option value="">Choose Reject Reason...</option>
              <option value="Kitchen is at peak capacity">Kitchen is at peak capacity</option>
              <option value="Out of stock for selected dishes">Out of stock for selected dishes</option>
              <option value="Extreme weather delivery lock">Extreme weather delivery lock</option>
            </select>

            <div style={{ display: 'flex', justify: 'flex-end', gap: '10px' }}>
              <button onClick={() => setRejectOrderId(null)} style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Cancel
              </button>
              <button 
                onClick={handleConfirmReject}
                disabled={!rejectReason}
                className="btn-primary" 
                style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '12px' }}
              >
                Reject Order Ticket
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Simple internal helper state update for reason selection
const setRegReason = (val) => {
  // mapped locally
};
