import React, { useState } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { Bell, ShoppingBag, MapPin, Search, Check, Trash2, X, ShieldAlert } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, toggleCartDrawer, isSidebarCollapsed }) {
  const { 
    currentUser, 
    notifications, 
    markNotificationsAsRead, 
    cart, 
    selectedAddress,
    addresses,
    setSelectedAddress
  } = useQuickBite();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showLocationSelector, setShowLocationSelector] = useState(false);

  // If no user, do not show standard navbar (or we can show a minimal landing navbar)
  if (!currentUser) return null;

  const unreadCount = notifications.filter(n => n.userId === currentUser.id && !n.isRead).length;
  const cartItemCount = cart.items.reduce((acc, curr) => acc + curr.quantity, 0);
  const userAddresses = addresses.filter(a => a.userId === currentUser.id);

  const handleMarkAllRead = () => {
    markNotificationsAsRead(currentUser.id);
  };

  const selectAddress = (addr) => {
    setSelectedAddress(addr);
    setShowLocationSelector(false);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: '16px',
        left: isSidebarCollapsed ? '92px' : '276px',
        right: '16px',
        height: '70px',
        zIndex: 90,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        transition: 'left var(--transition-normal)',
      }}
      className="glass-panel"
    >
      {/* Left: Location Pin Indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
        {currentUser.role === 'customer' ? (
          <>
            <button
              onClick={() => setShowLocationSelector(!showLocationSelector)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--text-primary)',
                padding: '8px 12px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-light)',
                cursor: 'pointer'
              }}
            >
              <MapPin size={18} style={{ color: 'var(--accent-primary)' }} />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Deliver to
                </span>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>
                  {selectedAddress ? `${selectedAddress.label} (${selectedAddress.pincode})` : 'Select Location...'}
                </span>
              </div>
            </button>

            {/* Location Selector Dropdown */}
            {showLocationSelector && (
              <div
                style={{
                  position: 'absolute',
                  top: '55px',
                  left: 0,
                  width: '280px',
                  backgroundColor: 'var(--card-surface)',
                  border: 'var(--glass-border)',
                  borderRadius: '16px',
                  boxShadow: 'var(--glass-shadow)',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  zIndex: 200
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>Saved Locations</span>
                  <button onClick={() => setShowLocationSelector(false)} style={{ color: 'var(--text-secondary)' }}>
                    <X size={14} />
                  </button>
                </div>
                {userAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    onClick={() => selectAddress(addr)}
                    style={{
                      padding: '10px',
                      borderRadius: '10px',
                      backgroundColor: selectedAddress?.id === addr.id ? 'rgba(255, 107, 53, 0.08)' : 'transparent',
                      border: selectedAddress?.id === addr.id ? '1px solid var(--accent-primary)' : '1px solid transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      transition: 'all 0.2s'
                    }}
                  >
                    <MapPin size={16} style={{ color: selectedAddress?.id === addr.id ? 'var(--accent-primary)' : 'var(--text-secondary)' }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>{addr.label}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '210px' }}>
                        {addr.addressLine}
                      </span>
                    </div>
                  </button>
                ))}
                <button
                  onClick={() => {
                    setActiveTab('profile');
                    setShowLocationSelector(false);
                  }}
                  style={{
                    padding: '10px',
                    textAlign: 'center',
                    color: 'var(--accent-primary)',
                    fontSize: '12px',
                    fontWeight: '600',
                    borderTop: '1px solid var(--border-light)',
                    marginTop: '4px'
                  }}
                >
                  + Add New Address in Profile
                </button>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)', animation: 'pulse-ring 1.8s infinite' }}></div>
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              System Connection: Online
            </span>
          </div>
        )}
      </div>

      {/* Right: Autocomplete Search Bar + Notifications + Cart */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Search Input (Customer only) */}
        {currentUser.role === 'customer' && (
          <div style={{ position: 'relative', width: '280px', display: 'flex', alignItems: 'center' }}>
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: '14px', 
                color: 'var(--text-muted)' 
              }} 
            />
            <input
              type="text"
              placeholder="Search dishes or cuisines..."
              onClick={() => setActiveTab('discover')}
              style={{
                width: '100%',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--border-light)',
                borderRadius: '99px',
                padding: '10px 16px 10px 42px',
                color: 'var(--text-primary)',
                fontSize: '13px',
                transition: 'all 0.2s'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--accent-primary)';
                e.target.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--border-light)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        )}

        {/* Notification Bell Icon */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: showNotifications ? 'var(--accent-primary)' : 'var(--text-primary)',
              transition: 'all 0.2s'
            }}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  background: 'var(--accent-primary-gradient)',
                  color: '#FFFFFF',
                  fontSize: '9px',
                  fontWeight: '800',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--accent-primary-glow)',
                  animation: 'pulse-ring 1.8s infinite'
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div
              style={{
                position: 'absolute',
                top: '55px',
                right: 0,
                width: '360px',
                backgroundColor: 'var(--card-surface)',
                border: 'var(--glass-border)',
                borderRadius: '20px',
                boxShadow: 'var(--glass-shadow)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                zIndex: 200
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px' }}>
                <span style={{ fontWeight: '700', fontSize: '15px' }}>Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    style={{ fontSize: '12px', color: 'var(--accent-primary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Check size={14} /> Mark all read
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
                {notifications.filter(n => n.userId === currentUser.id).length === 0 ? (
                  <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <ShieldAlert size={24} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ fontSize: '13px' }}>All caught up! No notifications.</span>
                  </div>
                ) : (
                  notifications
                    .filter(n => n.userId === currentUser.id)
                    .map((notif) => (
                      <div
                        key={notif.id}
                        style={{
                          padding: '12px',
                          borderRadius: '12px',
                          backgroundColor: notif.isRead ? 'rgba(255,255,255,0.01)' : 'rgba(255, 107, 53, 0.04)',
                          border: notif.isRead ? '1px solid transparent' : '1px solid rgba(255, 107, 53, 0.15)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '13px', fontWeight: '700', color: notif.isRead ? 'var(--text-primary)' : 'var(--accent-primary)' }}>
                            {notif.title}
                          </span>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                          {notif.body}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Customer Cart Quick Button */}
        {currentUser.role === 'customer' && (
          <button
            onClick={toggleCartDrawer}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: cartItemCount > 0 ? 'var(--accent-primary)' : 'rgba(255,255,255,0.03)',
              border: cartItemCount > 0 ? 'none' : '1px solid var(--border-light)',
              borderRadius: '99px',
              padding: '10px 16px',
              cursor: 'pointer',
              color: cartItemCount > 0 ? '#FFFFFF' : 'var(--text-primary)',
              transition: 'all 0.2s',
              boxShadow: cartItemCount > 0 ? 'var(--accent-primary-glow)' : 'none'
            }}
          >
            <ShoppingBag size={18} />
            <span style={{ fontSize: '13px', fontWeight: '700' }}>
              {cartItemCount > 0 ? `${cartItemCount} Items` : 'Cart'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
