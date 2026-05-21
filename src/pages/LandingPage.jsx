import React from 'react';
import { ShoppingBag, ShieldCheck, MapPin, Zap, ArrowRight, Star } from 'lucide-react';

export default function LandingPage({ onGetStarted }) {
  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100vh', overflowX: 'hidden', backgroundColor: '#0D0D0D' }}>
      
      {/* 1. Animated Mesh Gradient Background */}
      <div className="mesh-gradient-bg">
        <div className="mesh-blob mesh-blob-1"></div>
        <div className="mesh-blob mesh-blob-2"></div>
        <div className="mesh-blob mesh-blob-3"></div>
      </div>

      {/* 2. Floating Header Navbar */}
      <header
        style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 40px)',
          maxWidth: '1200px',
          height: '70px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px'
        }}
        className="glass-panel"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div 
            style={{ 
              width: '36px', 
              height: '36px', 
              borderRadius: '10px',
              background: 'var(--accent-primary-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--accent-primary-glow)'
            }}
          >
            <span style={{ fontSize: '18px', fontWeight: '800', color: '#FFFFFF' }}>⚡</span>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '22px', color: '#F5F5F5', letterSpacing: '-0.03em' }}>
            Quick<span style={{ color: 'var(--accent-primary)' }}>Bite</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button 
            onClick={() => onGetStarted('login')}
            style={{ color: '#9A9A9A', fontSize: '15px', fontWeight: '600' }}
          >
            Sign In
          </button>
          <button 
            onClick={() => onGetStarted('register')}
            className="btn-primary"
            style={{ padding: '8px 20px', fontSize: '14px', borderRadius: '10px' }}
          >
            Join SaaS Platform
          </button>
        </div>
      </header>

      {/* 3. Hero Section */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '160px 24px 80px 24px', zIndex: 10, position: 'relative' }}>
        <div 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: '1.2fr 1fr', 
            gap: '60px', 
            alignItems: 'center',
            minHeight: '65vh'
          }}
        >
          {/* Hero Left Content */}
          <div className="page-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            {/* Tagline */}
            <div 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '99px',
                backgroundColor: 'rgba(255, 107, 53, 0.08)',
                border: '1px solid rgba(255, 107, 53, 0.2)',
                marginBottom: '24px'
              }}
            >
              <Zap size={14} style={{ color: 'var(--accent-primary)' }} />
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                SERIES-A STARTUP SaaS
              </span>
            </div>

            {/* Title */}
            <h1 
              style={{ 
                fontFamily: 'var(--font-display)', 
                fontSize: '68px', 
                fontWeight: '800', 
                lineHeight: '1.05', 
                letterSpacing: '-0.03em',
                marginBottom: '24px',
                color: '#FFFFFF'
              }}
            >
              Your Favorite Food,<br />
              <span className="gradient-text">Delivered Fast</span>
            </h1>

            {/* Subtitle */}
            <p 
              style={{ 
                fontSize: '18px', 
                color: 'var(--text-secondary)', 
                lineHeight: '1.6', 
                marginBottom: '36px',
                maxWidth: '520px'
              }}
            >
              Order from local premium restaurants and track last-mile gig-deliveries in real-time. Powering delivery drivers, cloud kitchens, and customers on one multi-dashboard SaaS network.
            </p>

            {/* CTA Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
              <button 
                onClick={() => onGetStarted('register')}
                className="btn-primary"
                style={{ padding: '16px 36px', fontSize: '16px', borderRadius: '14px' }}
              >
                Order Now <ArrowRight size={18} />
              </button>
              <button 
                onClick={() => onGetStarted('login')}
                className="btn-ghost"
                style={{ padding: '16px 32px', fontSize: '16px', borderRadius: '14px' }}
              >
                Merchant Portal
              </button>
            </div>

            {/* Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" 
                alt="Google Play" 
                style={{ height: '40px', opacity: 0.8, cursor: 'pointer', transition: 'opacity 0.2s' }}
                onMouseOver={(e) => e.target.style.opacity = 1}
                onMouseOut={(e) => e.target.style.opacity = 0.8}
              />
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" 
                alt="App Store" 
                style={{ height: '40px', opacity: 0.8, cursor: 'pointer', transition: 'opacity 0.2s' }}
                onMouseOver={(e) => e.target.style.opacity = 1}
                onMouseOut={(e) => e.target.style.opacity = 0.8}
              />
            </div>
          </div>

          {/* Hero Right: 3D Floating Food montage */}
          <div className="page-fade-in floating-element" style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div 
              style={{
                width: '420px',
                height: '420px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
                position: 'absolute',
                zIndex: -1
              }}
            ></div>
            
            {/* Primary Large Food Card */}
            <div
              className="glass-card"
              style={{
                width: '320px',
                padding: '16px',
                borderRadius: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                transform: 'rotate(-4deg) translateY(-20px)',
                boxShadow: '0 30px 60px rgba(0,0,0,0.8)'
              }}
            >
              <div style={{ overflow: 'hidden', borderRadius: '16px', height: '220px', position: 'relative' }}>
                <img 
                  src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500" 
                  alt="Tacos" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px' }}>
                  <span className="badge badge-success">★ 4.9</span>
                  <span className="badge badge-warning">20 min</span>
                </div>
              </div>
              <div>
                <span style={{ fontSize: '18px', fontWeight: '700', color: '#FFF' }}>Chipotle Fish Tacos</span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>Charred black beans, chipotle lime aioli, avocado</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                  <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-primary)' }}>₹240</span>
                  <button onClick={() => onGetStarted('register')} className="badge badge-primary" style={{ padding: '6px 12px', cursor: 'pointer' }}>Order Now</button>
                </div>
              </div>
            </div>

            {/* Overlap Small Float Widget 1 */}
            <div
              className="glass-card"
              style={{
                position: 'absolute',
                bottom: '10px',
                left: '-20px',
                padding: '12px 18px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transform: 'rotate(6deg)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
              }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(0, 200, 150, 0.1)', display: 'flex', alignItems: 'center', justify: 'center' }}>
                <Star style={{ color: 'var(--success)' }} size={20} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>10k+ Deliveries</span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Delivered Fresh & Hot</span>
              </div>
            </div>

            {/* Overlap Small Float Widget 2 */}
            <div
              className="glass-card"
              style={{
                position: 'absolute',
                top: '20px',
                right: '-20px',
                padding: '12px 18px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transform: 'rotate(10deg)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
              }}
            >
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--success)', animation: 'pulse-ring 1.8s infinite' }}></div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#FFF' }}>Rider Out for Delivery</span>
                <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>ETA: 4 Mins • Live</span>
              </div>
            </div>

          </div>
        </div>

        {/* 4. Trusted Social Proof Bar */}
        <section style={{ marginTop: '80px', paddingTop: '40px', borderTop: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
            Trusted by over 10,000+ urban professionals and food brands
          </span>
          <div style={{ display: 'flex', justifyContent: 'space-around', width: '100%', opacity: 0.5, flexWrap: 'wrap', gap: '20px' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '24px' }}>MARRIOTT</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '24px' }}>HYATT GOURMET</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '24px' }}>CLOUD KITCHENS CO</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '24px' }}>BURGER CRAFT</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '24px' }}>TASTELAND</span>
          </div>
        </section>

        {/* 5. Features Grid Section */}
        <section style={{ marginTop: '120px', display: 'flex', flexDirection: 'column', gap: '60px' }}>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '42px', fontFamily: 'var(--font-display)', color: '#FFF' }}>Our Multi-Sided SaaS Ecosystem</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', maxWidth: '600px', margin: '12px auto 0 auto' }}>
              One integrated cloud system powering three custom dashboards for seamless operations.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '30px' }}>
            {/* Feature 1 */}
            <div className="glass-card" style={{ padding: '32px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255, 107, 53, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShoppingBag style={{ color: 'var(--accent-primary)' }} size={24} />
              </div>
              <span style={{ fontSize: '20px', fontWeight: '700', color: '#FFF' }}>Premium Customer App</span>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Full-menu discovery, custom topping selectors, smart recommendations, coupon validate engine, and real-time mapping tracker.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card" style={{ padding: '32px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255, 200, 90, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap style={{ color: 'var(--accent-secondary)' }} size={24} />
              </div>
              <span style={{ fontSize: '20px', fontWeight: '700', color: '#FFF' }}>Restaurant Live Control</span>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Live orders ticket routing, instant accept, sound beeps, drag-and-drop menu CRUD, operating hours toggle, and analytics charts.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card" style={{ padding: '32px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(0, 200, 150, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck style={{ color: 'var(--success)' }} size={24} />
              </div>
              <span style={{ fontSize: '20px', fontWeight: '700', color: '#FFF' }}>Admin Operations Center</span>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
                Total system GMV, commissions, user suspensions, merchant verifications, coupon generator, and secure audit database logs.
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer style={{ backgroundColor: 'rgba(0,0,0,0.6)', borderTop: '1px solid var(--border-light)', padding: '40px 24px', zIndex: 10, position: 'relative' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--accent-primary-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '14px', fontWeight: '800', color: '#FFF' }}>⚡</span>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '18px', color: '#FFF' }}>QuickBite</span>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>© 2026 QuickBite FoodTech SaaS Inc. All rights reserved.</span>
        </div>
      </footer>

    </div>
  );
}
