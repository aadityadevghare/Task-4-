import React, { useState } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  LayoutDashboard, ShoppingBag, User, Percent, Settings, 
  MapPin, LogOut, Compass, Heart, ClipboardList, ShieldAlert,
  Moon, Sun, ChevronLeft, ChevronRight, Menu, PlusCircle, 
  TrendingUp, Award, Bell
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isCollapsed, setIsCollapsed, isLightMode, setIsLightMode }) {
  const { currentUser, logoutUser } = useQuickBite();

  // If no user is logged in, do not render a sidebar
  if (!currentUser) return null;

  const role = currentUser.role;

  // Get navigation links based on user role
  const getNavLinks = () => {
    switch (role) {
      case 'customer':
        return [
          { id: 'discover', label: 'Discovery', icon: Compass },
          { id: 'cart', label: 'My Cart', icon: ShoppingBag },
          { id: 'history', label: 'Order History', icon: ClipboardList },
          { id: 'wishlist', label: 'Wishlist', icon: Heart },
          { id: 'analytics', label: 'My Analytics', icon: TrendingUp },
          { id: 'profile', label: 'Account Profile', icon: User }
        ];
      case 'restaurant_owner':
        return [
          { id: 'owner_dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'owner_orders', label: 'Incoming Orders', icon: ClipboardList },
          { id: 'owner_menu', label: 'Menu Builder', icon: PlusCircle },
          { id: 'owner_analytics', label: 'Sales Analytics', icon: TrendingUp },
          { id: 'owner_profile', label: 'Outlet Profile', icon: Settings }
        ];
      case 'delivery_partner':
        return [
          { id: 'delivery_dashboard', label: 'Driver Dashboard', icon: LayoutDashboard },
          { id: 'delivery_history', label: 'Earnings History', icon: TrendingUp },
          { id: 'delivery_profile', label: 'Driver Profile', icon: User }
        ];
      case 'admin':
        return [
          { id: 'admin_dashboard', label: 'Master KPIs', icon: LayoutDashboard },
          { id: 'admin_users', label: 'User Operations', icon: User },
          { id: 'admin_restaurants', label: 'Restaurants', icon: Settings },
          { id: 'admin_coupons', label: 'Promo Coupons', icon: Percent },
          { id: 'admin_logs', label: 'Audit Logs', icon: ShieldAlert }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  const handleLogout = () => {
    logoutUser();
    setActiveTab('landing');
  };

  return (
    <div 
      style={{
        width: isCollapsed ? '76px' : '260px',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        backgroundColor: 'var(--bg-secondary)',
        borderRight: 'var(--glass-border)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 12px',
        zIndex: 100,
        transition: 'width var(--transition-normal)',
        boxShadow: '4px 0 24px rgba(0,0,0,0.5)'
      }}
    >
      {/* Top Section - Brand Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px',
            padding: '0 12px',
            overflow: 'hidden'
          }}
        >
          <div 
            style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '12px',
              background: 'var(--accent-primary-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--accent-primary-glow)',
              flexShrink: 0
            }}
          >
            <span style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF' }}>Q</span>
          </div>
          {!isCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '20px', color: 'var(--text-primary)', tracking: '-0.03em' }}>
                Quick<span style={{ color: 'var(--accent-primary)' }}>Bite</span>
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '-3px' }}>
                SaaS PLATFORM
              </span>
            </div>
          )}
        </div>

        {/* Collapsible toggle button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{
            position: 'absolute',
            right: '-12px',
            top: '32px',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent-primary)',
            border: '2px solid var(--bg-primary)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
            zIndex: 101
          }}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Middle Section - Navigation Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isSelected = activeTab === link.id;

            return (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  color: isSelected ? '#FFFFFF' : 'var(--text-secondary)',
                  background: isSelected ? 'var(--accent-primary-gradient)' : 'transparent',
                  boxShadow: isSelected ? 'var(--accent-primary-glow)' : 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'all var(--transition-fast)',
                  overflow: 'hidden'
                }}
              >
                <Icon size={20} style={{ flexShrink: 0, color: isSelected ? '#FFFFFF' : (activeTab === link.id ? '#FFFFFF' : 'var(--text-secondary)') }} />
                {!isCollapsed && (
                  <span style={{ fontSize: '15px', fontWeight: isSelected ? '600' : '500', whiteSpace: 'nowrap' }}>
                    {link.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Section - User Profile + Light/Dark Toggle + Logout */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Toggle Theme */}
        <button
          onClick={() => setIsLightMode(!isLightMode)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '12px 16px',
            borderRadius: '12px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            textAlign: 'left',
            width: '100%',
            transition: 'all var(--transition-fast)',
            border: '1px solid var(--border-light)',
            backgroundColor: 'var(--glass-bg)',
            overflow: 'hidden'
          }}
        >
          {isLightMode ? <Moon size={20} style={{ flexShrink: 0 }} /> : <Sun size={20} style={{ flexShrink: 0 }} />}
          {!isCollapsed && (
            <span style={{ fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap' }}>
              {isLightMode ? 'Obsidian Dark' : 'Bright Light'}
            </span>
          )}
        </button>

        {/* User Mini Card */}
        <div 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '8px',
            borderRadius: '16px',
            backgroundColor: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-light)',
            overflow: 'hidden'
          }}
        >
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name} 
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              border: '2px solid var(--accent-primary)',
              flexShrink: 0
            }}
          />
          {!isCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.name}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--accent-primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {role.replace('_', ' ')}
              </span>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '12px 16px',
            borderRadius: '12px',
            color: 'var(--error)',
            cursor: 'pointer',
            textAlign: 'left',
            width: '100%',
            transition: 'all var(--transition-fast)',
            overflow: 'hidden'
          }}
        >
          <LogOut size={20} style={{ flexShrink: 0 }} />
          {!isCollapsed && (
            <span style={{ fontSize: '15px', fontWeight: '600', whiteSpace: 'nowrap' }}>
              Sign Out
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
