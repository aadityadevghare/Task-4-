import React, { useState, useEffect } from 'react';
import { QuickBiteProvider, useQuickBite } from './store/QuickBiteContext';

// Layout & Core Pages
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import LandingPage from './pages/LandingPage';
import AuthPortal from './pages/auth/AuthPortal';

// Customer Page Modules
import Discovery from './pages/customer/Discovery';
import RestaurantDetail from './pages/customer/RestaurantDetail';
import CartCheckout from './pages/customer/CartCheckout';
import HistoryProfile from './pages/customer/HistoryProfile';
import CustomerAnalytics from './pages/customer/Analytics';

// Restaurant Owner Page Modules
import OwnerDashboard from './pages/restaurant/Dashboard';
import MenuCRUD from './pages/restaurant/MenuCRUD';
import ProfileSettings from './pages/restaurant/ProfileSettings';

// Delivery Partner Page Modules
import DriverDashboard from './pages/delivery/Dashboard';

// Super Admin Page Modules
import AdminDashboard from './pages/admin/Dashboard';
import AuditLogs from './pages/admin/AuditLogs';

// Icons for float switcher
import { Compass, Briefcase, Truck, Shield, LogOut, CheckCircle, Flame } from 'lucide-react';

function AppInner() {
  const { currentUser, loginUser, logoutUser, cart } = useQuickBite();

  // Tab & Navigation State
  const [activeTab, setActiveTab] = useState('landing'); // landing, login, register, discover, etc.
  const [activeRestaurantId, setActiveRestaurantId] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  
  // Custom sandbox switcher expand state
  const [showSandboxBar, setShowSandboxBar] = useState(false);

  // Sync Light/Dark theme variables with html document element
  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
  }, [isLightMode]);

  // Adjust default landing/auth view triggers
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'customer') {
        setActiveTab('discover');
      } else if (currentUser.role === 'restaurant_owner') {
        setActiveTab('owner_dashboard');
      } else if (currentUser.role === 'delivery_partner') {
        setActiveTab('delivery_dashboard');
      } else if (currentUser.role === 'admin') {
        setActiveTab('admin_dashboard');
      }
    } else {
      // If logged out, landing is default
      if (['discover', 'history', 'analytics', 'profile', 'owner_dashboard', 'delivery_dashboard', 'admin_dashboard'].includes(activeTab)) {
        setActiveTab('landing');
      }
    }
  }, [currentUser]);

  // Handle autologin from sandbox switcher widget
  const triggerSandboxAutologin = (email, password) => {
    try {
      logoutUser();
      const user = loginUser(email, password);
      setActiveRestaurantId(null);
      setCartOpen(false);
      setShowSandboxBar(false);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSandboxLogout = () => {
    logoutUser();
    setActiveTab('landing');
    setActiveRestaurantId(null);
    setCartOpen(false);
    setShowSandboxBar(false);
  };

  const renderContent = () => {
    // 1. Landing and Auth portal views (Guest mode)
    if (!currentUser) {
      if (activeTab === 'login') {
        return (
          <AuthPortal 
            initialView="login" 
            onAuthSuccess={() => {}} 
            onGoBack={() => setActiveTab('landing')} 
          />
        );
      }
      if (activeTab === 'register') {
        return (
          <AuthPortal 
            initialView="register" 
            onAuthSuccess={() => {}} 
            onGoBack={() => setActiveTab('landing')} 
          />
        );
      }
      return <LandingPage onGetStarted={(view) => setActiveTab(view)} />;
    }

    // 2. Logged in customer views
    if (currentUser.role === 'customer') {
      if (activeRestaurantId) {
        return (
          <RestaurantDetail 
            restaurantId={activeRestaurantId} 
            onBack={() => setActiveRestaurantId(null)}
            onAddToCartSuccess={() => setCartOpen(true)}
          />
        );
      }

      switch (activeTab) {
        case 'discover':
          return (
            <Discovery 
              onSelectRestaurant={(id) => setActiveRestaurantId(id)} 
              activeTab={activeTab}
            />
          );
        case 'cart':
        case 'checkout_wizard':
          return (
            <CartCheckout 
              activeTab={activeTab} 
              setActiveTab={setActiveTab} 
              cartOpen={cartOpen} 
              setCartOpen={setCartOpen} 
            />
          );
        case 'history':
          return (
            <HistoryProfile 
              onReorderSuccess={() => {
                setActiveTab('discover');
                setCartOpen(true);
              }} 
            />
          );
        case 'analytics':
          return <CustomerAnalytics />;
        case 'profile':
          return <HistoryProfile onReorderSuccess={() => {}} />;
        default:
          return <Discovery onSelectRestaurant={(id) => setActiveRestaurantId(id)} activeTab={activeTab} />;
      }
    }

    // 3. Logged in Restaurant Owner views
    if (currentUser.role === 'restaurant_owner') {
      switch (activeTab) {
        case 'owner_dashboard':
          return <OwnerDashboard />;
        case 'owner_menu':
          return <MenuCRUD />;
        case 'owner_analytics':
          return <OwnerDashboard />; // charts aggregated in dashboard
        case 'owner_profile':
          return <ProfileSettings />;
        default:
          return <OwnerDashboard />;
      }
    }

    // 4. Logged in Delivery Partner views
    if (currentUser.role === 'delivery_partner') {
      switch (activeTab) {
        case 'delivery_dashboard':
          return <DriverDashboard />;
        case 'delivery_history':
          return <DriverDashboard />; // aggregated in driver dashboard
        case 'delivery_profile':
          return <DriverDashboard />;
        default:
          return <DriverDashboard />;
      }
    }

    // 5. Logged in Super Admin views
    if (currentUser.role === 'admin') {
      switch (activeTab) {
        case 'admin_dashboard':
        case 'admin_users':
        case 'admin_restaurants':
        case 'admin_coupons':
          return <AdminDashboard />;
        case 'admin_logs':
          return <AuditLogs />;
        default:
          return <AdminDashboard />;
      }
    }

    return <div>Role Not Found.</div>;
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      
      {/* Collapsible Sidebar Navigation Panel */}
      {currentUser && (
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setActiveRestaurantId(null); // Reset detail page
          }} 
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          isLightMode={isLightMode}
          setIsLightMode={setIsLightMode}
        />
      )}

      {/* Main content viewport block */}
      <div 
        style={{
          flexGrow: 1,
          paddingLeft: currentUser ? (isSidebarCollapsed ? '108px' : '292px') : '0px',
          paddingRight: currentUser ? '32px' : '0px',
          paddingTop: currentUser ? '106px' : '0px',
          paddingBottom: '40px',
          transition: 'padding-left var(--transition-normal)'
        }}
      >
        {/* Floating Top Header (Navbar) */}
        {currentUser && (
          <Navbar 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            toggleCartDrawer={() => setCartOpen(!cartOpen)} 
            isSidebarCollapsed={isSidebarCollapsed}
          />
        )}

        {/* Dynamic page component output */}
        {renderContent()}

        {/* Slide-out cart checkout page loader inside customer portal */}
        {currentUser && currentUser.role === 'customer' && (
          <CartCheckout 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            cartOpen={cartOpen} 
            setCartOpen={setCartOpen} 
          />
        )}
      </div>

      {/* =========================================================================
         ⚡ FLOATING SANDBOX ROLE SIMULATION SWITCHER WIDGET
         ========================================================================= */}
      <div 
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 99999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '12px'
        }}
      >
        {/* Expandable glass selector panel */}
        {showSandboxBar && (
          <div
            className="glass-panel page-fade-in"
            style={{
              padding: '16px',
              borderRadius: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              width: '260px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.8)',
              border: '2px solid var(--accent-primary)'
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Flame size={12} /> Sandbox Role Simulator
            </span>

            {/* Selector list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              
              <button 
                onClick={() => triggerSandboxAutologin('aaditya@example.com', 'Password@123')}
                style={{ padding: '8px 12px', borderRadius: '10px', backgroundColor: currentUser?.email === 'aaditya@example.com' ? 'rgba(255,107,53,0.1)' : 'rgba(255,255,255,0.01)', border: currentUser?.email === 'aaditya@example.com' ? '1px solid var(--accent-primary)' : '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '8px', width: '100%', textAlign: 'left', color: '#FFF' }}
              >
                <Compass size={14} style={{ color: 'var(--accent-primary)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700' }}>Customer View</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>Aaditya Devghare</span>
                </div>
              </button>

              <button 
                onClick={() => triggerSandboxAutologin('elena@restaurant.com', 'Password@123')}
                style={{ padding: '8px 12px', borderRadius: '10px', backgroundColor: currentUser?.email === 'elena@restaurant.com' ? 'rgba(255,200,90,0.1)' : 'rgba(255,255,255,0.01)', border: currentUser?.email === 'elena@restaurant.com' ? '1px solid var(--accent-secondary)' : '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '8px', width: '100%', textAlign: 'left', color: '#FFF' }}
              >
                <Briefcase size={14} style={{ color: 'var(--accent-secondary)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700' }}>Kitchen Owner View</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>Elena's Gourmet Hub</span>
                </div>
              </button>

              <button 
                onClick={() => triggerSandboxAutologin('rohan@delivery.com', 'Password@123')}
                style={{ padding: '8px 12px', borderRadius: '10px', backgroundColor: currentUser?.email === 'rohan@delivery.com' ? 'rgba(0,200,150,0.1)' : 'rgba(255,255,255,0.01)', border: currentUser?.email === 'rohan@delivery.com' ? '1px solid var(--success)' : '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '8px', width: '100%', textAlign: 'left', color: '#FFF' }}
              >
                <Truck size={14} style={{ color: 'var(--success)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700' }}>Gig Rider View</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>Rohan Sharma</span>
                </div>
              </button>

              <button 
                onClick={() => triggerSandboxAutologin('admin@quickbite.app', 'Admin@123')}
                style={{ padding: '8px 12px', borderRadius: '10px', backgroundColor: currentUser?.email === 'admin@quickbite.app' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.01)', border: currentUser?.email === 'admin@quickbite.app' ? '1px solid #FFF' : '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '8px', width: '100%', textAlign: 'left', color: '#FFF' }}
              >
                <Shield size={14} style={{ color: 'var(--text-secondary)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700' }}>SaaS Admin View</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>Master Platform KPIs</span>
                </div>
              </button>

            </div>

            {currentUser ? (
              <button 
                onClick={handleSandboxLogout}
                style={{ 
                  padding: '8px', 
                  borderRadius: '10px', 
                  backgroundColor: 'rgba(255, 76, 76, 0.08)', 
                  color: 'var(--error)', 
                  fontSize: '11px', 
                  fontWeight: '700', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '6px' 
                }}
              >
                <LogOut size={12} /> Exit To Guest Landing
              </button>
            ) : (
              <button 
                onClick={() => { setActiveTab('login'); setShowSandboxBar(false); }}
                style={{ 
                  padding: '8px', 
                  borderRadius: '10px', 
                  backgroundColor: 'rgba(255,255,255,0.03)', 
                  color: '#FFF', 
                  fontSize: '11px', 
                  fontWeight: '700', 
                  textAlign: 'center' 
                }}
              >
                Enter Auth Portal
              </button>
            )}
          </div>
        )}

        {/* Primary floating circle trigger */}
        <button
          onClick={() => setShowSandboxBar(!showSandboxBar)}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'var(--accent-primary-gradient)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--accent-primary-glow)',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.08) rotate(15deg)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1.0) rotate(0deg)'}
        >
          <Flame size={24} style={{ animation: 'pulse-ring 1.8s infinite' }} />
        </button>
      </div>

    </div>
  );
}

export default function App() {
  return (
    <QuickBiteProvider>
      <AppInner />
    </QuickBiteProvider>
  );
}
