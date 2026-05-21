import React, { useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, Tooltip, PieChart, Pie, Cell 
} from 'recharts';
import { TrendingUp, ShoppingBag, Award, Heart, ShieldCheck } from 'lucide-react';

export default function Analytics() {
  const { currentUser, orders, restaurants } = useQuickBite();

  const customerOrders = useMemo(() => {
    return orders.filter(o => o.customerId === currentUser.id && o.status === 'delivered')
                 .sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
  }, [orders, currentUser]);

  // 1. Calculate general stats
  const totalSpend = useMemo(() => {
    return customerOrders.reduce((acc, curr) => acc + curr.totalAmount, 0);
  }, [customerOrders]);

  const avgOrderValue = useMemo(() => {
    if (customerOrders.length === 0) return 0;
    return Number((totalSpend / customerOrders.length).toFixed(2));
  }, [customerOrders, totalSpend]);

  // 2. Prepare charts data: Spend Over Last 30 Days (Daily/Weekly aggregated)
  const spendChartData = useMemo(() => {
    const dataMap = {};
    
    // Seed last 14 days
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      dataMap[key] = 0;
    }

    customerOrders.forEach(o => {
      const key = new Date(o.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
      if (dataMap[key] !== undefined) {
        dataMap[key] += o.totalAmount;
      }
    });

    return Object.keys(dataMap).map(key => ({
      date: key,
      Amount: dataMap[key]
    }));
  }, [customerOrders]);

  // 3. Prepare charts data: Favorite Cuisines
  const cuisineChartData = useMemo(() => {
    const cuisineCount = {};
    customerOrders.forEach(o => {
      const rest = restaurants.find(r => r.id === o.restaurantId);
      if (rest) {
        const cuis = rest.cuisineTypes[0] || 'Indian';
        cuisineCount[cuis] = (cuisineCount[cuis] || 0) + 1;
      }
    });

    const colors = ['#FF6B35', '#FFC85A', '#00C896', '#05DF9D', '#FF8C42'];
    return Object.keys(cuisineCount).map((cuis, index) => ({
      name: cuis,
      value: cuisineCount[cuis],
      color: colors[index % colors.length]
    }));
  }, [customerOrders, restaurants]);

  return (
    <div className="page-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px', paddingBottom: '80px', marginTop: '10px' }}>
      
      {/* Metrics Row */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        
        {/* Total Spend Card */}
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Total Food Spending
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>
            ₹{totalSpend}
          </h2>
          <span style={{ fontSize: '12px', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
            <TrendingUp size={14} /> +12.4% vs Last Month
          </span>
        </div>

        {/* Total Orders Card */}
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Total Orders Placed
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>
            {customerOrders.length}
          </h2>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
            <ShoppingBag size={14} /> Mumbai Food Delivery Grid
          </span>
        </div>

        {/* Avg Order Value Card */}
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Average Order Ticket
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>
            ₹{avgOrderValue}
          </h2>
          <span style={{ fontSize: '12px', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
            <TrendingUp size={14} /> Higher Basket Value
          </span>
        </div>

        {/* Loyalty Tier Card */}
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Membership Points
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--accent-secondary)', fontFamily: 'var(--font-mono)' }}>
            {currentUser.loyaltyPoints || 0}
          </h2>
          <span style={{ fontSize: '12px', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
            <Award size={14} /> Premium Club Status
          </span>
        </div>

      </section>

      {/* Chart Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px', alignItems: 'flex-start' }}>
        
        {/* Spend Trajectory Card */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Spending Trajectory (Last 14 Days)</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Daily cash flow trends of food purchases</span>
          </div>

          <div style={{ width: '100%', height: '260px' }}>
            {customerOrders.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                Insufficient data to plot chart.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendChartData}>
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--card-surface)', borderColor: 'var(--border-light)', borderRadius: '10px' }}
                    labelStyle={{ color: '#FFF', fontWeight: '700' }}
                  />
                  <Area type="monotone" dataKey="Amount" stroke="var(--accent-primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorSpend)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Favorite Cuisine Share Donut */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px', height: '365px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Cuisine Distribution</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Breakdown of favorite menu food groups</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: '180px' }}>
            {cuisineChartData.length === 0 ? (
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>No orders yet.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cuisineChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {cuisineChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}

            {/* Total counter in donut center */}
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '24px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>
                {customerOrders.length}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
                Orders
              </span>
            </div>
          </div>

          {/* Legend Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', fontSize: '12px' }}>
            {cuisineChartData.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }}></div>
                <span style={{ color: 'var(--text-secondary)' }}>{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

      </section>

    </div>
  );
}
