import React, { useState, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  ClipboardList, Award, Share2, MapPin, User, ShieldCheck, 
  Trash2, RefreshCw, Star, ShoppingBag, ArrowRight, Heart
} from 'lucide-react';

export default function HistoryProfile({ onReorderSuccess }) {
  const {
    currentUser,
    orders,
    restaurants,
    addresses,
    addAddress,
    removeAddress,
    addToCart,
    users
  } = useQuickBite();

  // Address Inputs
  const [addressLabel, setAddressLabel] = useState('Home');
  const [addressLine, setAddressLine] = useState('');
  const [addressPin, setAddressPin] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);

  const customerOrders = useMemo(() => {
    return orders.filter(o => o.customerId === currentUser.id).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [orders, currentUser]);

  const customerAddresses = useMemo(() => {
    return addresses.filter(a => a.userId === currentUser.id);
  }, [addresses, currentUser]);

  // 1. Calculate Loyalty Tiers
  // Silver: 0-499, Gold: 500-1999, Platinum: 2000+
  const points = currentUser.loyaltyPoints || 0;
  const tier = points >= 2000 ? 'Platinum' : (points >= 500 ? 'Gold' : 'Silver');
  const nextTierPoints = tier === 'Silver' ? 500 : (tier === 'Gold' ? 2000 : 2000);
  const progressPercent = Math.min(100, Math.floor((points / nextTierPoints) * 100));

  const tierColors = {
    Silver: '#9A9A9A',
    Gold: '#FFC85A',
    Platinum: '#00C896'
  };

  // 2. Handle Re-order: load all items back into cart
  const handleReorder = (order) => {
    try {
      // Find restaurant
      const restaurant = restaurants.find(r => r.id === order.restaurantId);
      if (!restaurant) return;

      order.items.forEach(item => {
        const itemObj = {
          id: item.foodItemId,
          name: item.name,
          price: item.unitPrice,
          imageUrls: ['https://images.unsplash.com/photo-1513104890138-7c749659a591'], // placeholder
          foodType: 'veg'
        };
        addToCart(order.restaurantId, itemObj, item.quantity);
      });

      onReorderSuccess();
    } catch (err) {
      alert(err.message === 'CLEAR_CART_REQUIRED' 
        ? 'Please empty your current cart before reordering from a different kitchen!' 
        : err.message
      );
    }
  };

  const handleAddAddressSubmit = (e) => {
    e.preventDefault();
    if (!addressLine || !addressPin) return;
    addAddress(addressLabel, addressLine, addressPin);
    setAddressLine('');
    setAddressPin('');
    setShowAddressForm(false);
  };

  return (
    <div className="page-fade-in" style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '30px', paddingBottom: '80px', marginTop: '10px' }}>
      
      {/* LEFT COLUMN: HISTORY & ADDRESSES */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Active/Past Orders */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ClipboardList size={20} style={{ color: 'var(--accent-primary)' }} />
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>My Orders ({customerOrders.length})</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {customerOrders.length === 0 ? (
              <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
                You have not placed any orders yet. Discover Mumbai's premium kitchens today!
              </div>
            ) : (
              customerOrders.map((order) => {
                const rest = restaurants.find(r => r.id === order.restaurantId);
                const isCompleted = order.status === 'delivered';
                const isCancelled = order.status === 'cancelled';

                return (
                  <div
                    key={order.id}
                    style={{
                      padding: '16px',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                  >
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <img 
                          src={rest?.coverImageUrl} 
                          alt={rest?.name} 
                          style={{ width: '48px', height: '48px', borderRadius: '10px', objectFit: 'cover' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFF' }}>{rest?.name}</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                            {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                        <span 
                          className="badge" 
                          style={{
                            backgroundColor: isCompleted ? 'rgba(0, 200, 150, 0.12)' : (isCancelled ? 'rgba(255, 76, 76, 0.12)' : 'rgba(255, 107, 53, 0.12)'),
                            color: isCompleted ? 'var(--success)' : (isCancelled ? 'var(--error)' : 'var(--accent-primary)'),
                            border: 'none',
                            fontSize: '10px'
                          }}
                        >
                          {order.status.replace(/_/g, ' ')}
                        </span>
                        <span style={{ fontSize: '14px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>
                          ₹{order.totalAmount}
                        </span>
                      </div>
                    </div>

                    {/* Items Snapshot */}
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {order.items.map(item => `${item.name} x ${item.quantity}`).join(', ')}
                    </div>

                    {/* Footer Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px', gap: '10px' }}>
                      {/* If Active/Preparing, allow jumping to tracking view */}
                      {!isCompleted && !isCancelled && (
                        <button
                          onClick={() => {
                            // Quick select tracking order context inside CartCheckout
                            alert('Jumping to live order tracking map!');
                          }}
                          className="badge badge-primary"
                          style={{ padding: '6px 12px', cursor: 'pointer' }}
                        >
                          Track Live GPS Map
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleReorder(order)}
                        className="btn-orange-outline"
                        style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
                      >
                        <RefreshCw size={12} /> Re-Order
                      </button>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Saved Addresses CRUD */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPin size={20} style={{ color: 'var(--accent-primary)' }} />
              <h3 style={{ fontSize: '18px', color: '#FFF' }}>My Addresses</h3>
            </div>
            <button 
              onClick={() => setShowAddressForm(!showAddressForm)}
              style={{ color: 'var(--accent-primary)', fontSize: '13px', fontWeight: '700' }}
            >
              {showAddressForm ? 'Cancel' : '+ Add Address'}
            </button>
          </div>

          {/* Add Address Form */}
          {showAddressForm && (
            <form onSubmit={handleAddAddressSubmit} className="glass-panel" style={{ padding: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: 'rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                {['Home', 'Work', 'Other'].map(lbl => (
                  <button
                    type="button"
                    key={lbl}
                    onClick={() => setAddressLabel(lbl)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      backgroundColor: addressLabel === lbl ? 'var(--accent-primary)' : 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-light)',
                      color: '#FFF',
                      cursor: 'pointer'
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <input 
                type="text" 
                placeholder="Enter complete house / flat / office address address" 
                value={addressLine}
                onChange={e => setAddressLine(e.target.value)}
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
              />

              <input 
                type="text" 
                placeholder="Enter 6-digit Pincode" 
                value={addressPin}
                onChange={e => setAddressPin(e.target.value)}
                maxLength="6"
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
              />

              <button type="submit" className="btn-primary" style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '13px', alignSelf: 'flex-end' }}>
                Save Location
              </button>
            </form>
          )}

          {/* List Addresses */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {customerAddresses.map((addr) => (
              <div 
                key={addr.id}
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
                <div style={{ display: 'flex', gap: '10px' }}>
                  <MapPin size={18} style={{ color: 'var(--accent-primary)', marginTop: '2px' }} />
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>{addr.label}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px', lineHeight: '1.4' }}>
                      {addr.addressLine}, {addr.pincode}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => removeAddress(addr.id)}
                  style={{ color: 'var(--error)', cursor: 'pointer', padding: '2px' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: LOYALTY & REFERRALS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Dynamic Loyalty Points Card */}
        <div 
          className="glass-panel"
          style={{
            padding: '28px',
            borderRadius: '24px',
            background: `linear-gradient(135deg, rgba(28,28,30,0.95) 0%, rgba(20,20,20,0.95) 100%)`,
            border: `1px solid ${tierColors[tier]}`,
            boxShadow: 'var(--glass-shadow)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Subtle background glow */}
          <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '120px', height: '120px', borderRadius: '50%', backgroundColor: tierColors[tier], opacity: 0.15, filter: 'blur(30px)' }}></div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', color: tierColors[tier], textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              QuickBite Club membership
            </span>
            <span className="badge" style={{ backgroundColor: `${tierColors[tier]}20`, color: tierColors[tier], border: 'none', fontWeight: '800' }}>
              <Award size={12} /> {tier} Member
            </span>
          </div>

          <div style={{ margin: '24px 0 16px 0' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Loyalty Points Balance</span>
            <h2 style={{ fontSize: '42px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
              {points} <span style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: '500' }}>PTS</span>
            </h2>
          </div>

          {/* Tier Progress Bar */}
          {tier !== 'Platinum' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
                <span>Progress to Gold/Platinum</span>
                <span>{points}/{nextTierPoints}</span>
              </div>
              <div style={{ width: '100%', height: '6px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: tierColors[tier], borderRadius: '4px', transition: 'width 0.5s ease' }}></div>
              </div>
            </div>
          )}

          {/* Perks list */}
          <div style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: '700', color: '#FFF' }}>Your Tier Perks:</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={12} style={{ color: 'var(--success)' }} /> Earn 1 point per ₹10 spent
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={12} style={{ color: 'var(--success)' }} /> Redeem points: 100 points = ₹10 off
            </div>
            {tier !== 'Silver' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={12} style={{ color: 'var(--success)' }} /> Free Delivery on all orders above ₹250
              </div>
            )}
          </div>
        </div>

        {/* Custom Referral Widget */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Share2 size={18} style={{ color: 'var(--accent-primary)' }} />
            <span style={{ fontSize: '15px', fontWeight: '700', color: '#FFF' }}>Invite & Earn Credits</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Invite friends to order. They get a flat <strong style={{ color: 'var(--success)' }}>₹100 discount</strong> on their first order, and you earn <strong style={{ color: 'var(--accent-primary)' }}>₹50 credits</strong>!
          </p>

          {/* Invite code */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#FFF', fontSize: '15px' }}>
              {currentUser.referralCode || 'QBPLAYERS101'}
            </span>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(`Join QuickBite using code: ${currentUser.referralCode}`);
                alert('Copied referral code to clipboard!');
              }}
              style={{ color: 'var(--accent-primary)', fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              Copy Code
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', textAlign: 'center', marginTop: '4px' }}>
            <div style={{ backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', padding: '10px', borderRadius: '10px' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Invites Sent</span>
              <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#FFF', marginTop: '2px' }}>4</h4>
            </div>
            <div style={{ backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', padding: '10px', borderRadius: '10px' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Credits Earned</span>
              <h4 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--success)', marginTop: '2px' }}>₹100</h4>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
