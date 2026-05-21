import React, { useState, useEffect } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { Mail, Lock, User, Phone, Briefcase, Key, Compass, Shield, Truck, Sparkles, ArrowLeft, RefreshCw } from 'lucide-react';

export default function AuthPortal({ initialView = 'login', onAuthSuccess, onGoBack }) {
  const { loginUser, registerUser, verifyOTP } = useQuickBite();

  const [view, setView] = useState(initialView); // login, register, forgot, otp
  
  // Login States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Register States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('customer'); // customer, restaurant_owner, delivery_partner
  
  // OTP States
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [otpUser, setOtpUser] = useState(null);
  const [otpTimer, setOtpTimer] = useState(60);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handle OTP timer countdown
  useEffect(() => {
    let interval = null;
    if (view === 'otp' && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [view, otpTimer]);

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const user = loginUser(loginEmail, loginPassword);
      setSuccessMsg(`Welcome back, ${user.name}!`);
      setTimeout(() => {
        onAuthSuccess(user);
      }, 800);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    if (!regName || !regEmail || !regPhone || !regPassword) {
      setErrorMsg('All fields are required.');
      return;
    }

    try {
      const newUser = registerUser(regName, regEmail, regPhone, regPassword, regRole);
      setOtpUser(newUser);
      setView('otp');
      setOtpTimer(60);
      setSuccessMsg('Account pre-registered! 6-digit OTP code sent.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtpCode([...otpCode.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.nextSibling && element.value !== '') {
      element.nextSibling.focus();
    }
  };

  const handleVerifyOtp = () => {
    const codeStr = otpCode.join('');
    setErrorMsg('');
    setSuccessMsg('');

    if (codeStr.length !== 6) {
      setErrorMsg('Please enter a valid 6-digit verification code.');
      return;
    }

    // Standard simulation: any code will work for verification ease!
    verifyOTP(otpUser.id);
    setSuccessMsg('Email verified successfully! You can now log in.');
    setView('login');
    setLoginEmail(otpUser.email);
    setLoginPassword(otpUser.password);
  };

  const triggerAutologin = (email, password) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const user = loginUser(email, password);
      setSuccessMsg(`Autologin successful: ${user.name}`);
      setTimeout(() => {
        onAuthSuccess(user);
      }, 500);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0D0D0D', padding: '40px 20px' }}>
      
      {/* Drifting Background blobs */}
      <div className="mesh-gradient-bg">
        <div className="mesh-blob mesh-blob-1" style={{ width: '30vw', height: '30vw', top: '10%' }}></div>
        <div className="mesh-blob mesh-blob-2" style={{ width: '25vw', height: '25vw', bottom: '10%' }}></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', zIndex: 10, width: '100%', maxWidth: '520px' }}>
        
        {/* Back Link */}
        <button 
          onClick={onGoBack}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px', alignSelf: 'flex-start', cursor: 'pointer' }}
        >
          <ArrowLeft size={16} /> Back to Marketing Site
        </button>

        {/* Main Auth Form Container */}
        <div className="glass-card" style={{ padding: '40px', borderRadius: '28px', border: 'var(--glass-border)', boxShadow: 'var(--glass-shadow)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Logo & Headline */}
          <div style={{ textAlign: 'center' }}>
            <div 
              style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: '12px',
                background: 'var(--accent-primary-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--accent-primary-glow)',
                margin: '0 auto 16px auto'
              }}
            >
              <span style={{ fontSize: '24px', fontWeight: '800', color: '#FFFFFF' }}>⚡</span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: '#FFF' }}>
              {view === 'login' && 'Welcome Back'}
              {view === 'register' && 'Create SaaS Account'}
              {view === 'forgot' && 'Reset Password'}
              {view === 'otp' && 'Verify Email'}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              {view === 'login' && 'Sign in to access your role-based control center.'}
              {view === 'register' && 'Register now to connect to the QuickBite marketplace.'}
              {view === 'forgot' && 'Enter your registered email to receive a recovery token.'}
              {view === 'otp' && `Enter the 6-digit OTP code sent to ${otpUser?.email}`}
            </p>
          </div>

          {/* Feedback Messages */}
          {errorMsg && (
            <div style={{ padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(255, 76, 76, 0.1)', border: '1px solid rgba(255, 76, 76, 0.25)', color: 'var(--error)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={16} style={{ flexShrink: 0 }} /> {errorMsg}
            </div>
          )}
          {successMsg && (
            <div style={{ padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(0, 200, 150, 0.1)', border: '1px solid rgba(0, 200, 150, 0.25)', color: 'var(--success)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} style={{ flexShrink: 0 }} /> {successMsg}
            </div>
          )}

          {/* VIEW: LOGIN FORM */}
          {view === 'login' && (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                <input 
                  type="email" 
                  placeholder="Enter email address" 
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', borderRadius: '12px', color: '#FFF', fontSize: '14px' }}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                <input 
                  type="password" 
                  placeholder="Enter password" 
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', borderRadius: '12px', color: '#FFF', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={rememberMe} 
                    onChange={() => setRememberMe(!rememberMe)}
                    style={{ accentColor: 'var(--accent-primary)' }}
                  /> Remember me
                </label>
                <button 
                  type="button" 
                  onClick={() => setView('forgot')} 
                  style={{ color: 'var(--accent-primary)', fontWeight: '600' }}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '14px', borderRadius: '12px', marginTop: '8px', fontSize: '15px' }}>
                Sign In to Platform
              </button>

              <div style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Don't have an account?{' '}
                <button type="button" onClick={() => setView('register')} style={{ color: 'var(--accent-primary)', fontWeight: '700' }}>
                  Sign Up
                </button>
              </div>
            </form>
          )}

          {/* VIEW: REGISTER FORM */}
          {view === 'register' && (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <User style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                <input 
                  type="text" 
                  placeholder="Enter full name" 
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', borderRadius: '12px', color: '#FFF', fontSize: '14px' }}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                <input 
                  type="email" 
                  placeholder="Enter email address" 
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                  style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', borderRadius: '12px', color: '#FFF', fontSize: '14px' }}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Phone style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                <input 
                  type="tel" 
                  placeholder="Enter mobile number" 
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  required
                  style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', borderRadius: '12px', color: '#FFF', fontSize: '14px' }}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                <input 
                  type="password" 
                  placeholder="Enter secure password" 
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                  style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', borderRadius: '12px', color: '#FFF', fontSize: '14px' }}
                />
              </div>

              {/* Visual Role Selector Grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Select Platform Role</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                  
                  {/* Customer Card */}
                  <button
                    type="button"
                    onClick={() => setRegRole('customer')}
                    style={{
                      padding: '12px 8px',
                      borderRadius: '12px',
                      backgroundColor: regRole === 'customer' ? 'rgba(255, 107, 53, 0.06)' : 'rgba(255,255,255,0.01)',
                      border: regRole === 'customer' ? '2px solid var(--accent-primary)' : '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    <Compass size={18} style={{ color: regRole === 'customer' ? 'var(--accent-primary)' : 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '11px', fontWeight: '700', color: regRole === 'customer' ? '#FFF' : 'var(--text-secondary)' }}>Customer</span>
                  </button>

                  {/* Owner Card */}
                  <button
                    type="button"
                    onClick={() => setRegRole('restaurant_owner')}
                    style={{
                      padding: '12px 8px',
                      borderRadius: '12px',
                      backgroundColor: regRole === 'restaurant_owner' ? 'rgba(255, 200, 90, 0.06)' : 'rgba(255,255,255,0.01)',
                      border: regRole === 'restaurant_owner' ? '2px solid var(--accent-secondary)' : '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    <Briefcase size={18} style={{ color: regRole === 'restaurant_owner' ? 'var(--accent-secondary)' : 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '11px', fontWeight: '700', color: regRole === 'restaurant_owner' ? '#FFF' : 'var(--text-secondary)' }}>Kitchen</span>
                  </button>

                  {/* Driver Card */}
                  <button
                    type="button"
                    onClick={() => setRegRole('delivery_partner')}
                    style={{
                      padding: '12px 8px',
                      borderRadius: '12px',
                      backgroundColor: regRole === 'delivery_partner' ? 'rgba(0, 200, 150, 0.06)' : 'rgba(255,255,255,0.01)',
                      border: regRole === 'delivery_partner' ? '2px solid var(--success)' : '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    <Truck size={18} style={{ color: regRole === 'delivery_partner' ? 'var(--success)' : 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '11px', fontWeight: '700', color: regRole === 'delivery_partner' ? '#FFF' : 'var(--text-secondary)' }}>Driver</span>
                  </button>

                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '14px', borderRadius: '12px', marginTop: '8px', fontSize: '15px' }}>
                Join Marketplace
              </button>

              <div style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Already registered?{' '}
                <button type="button" onClick={() => setView('login')} style={{ color: 'var(--accent-primary)', fontWeight: '700' }}>
                  Sign In
                </button>
              </div>
            </form>
          )}

          {/* VIEW: FORGOT PASSWORD */}
          {view === 'forgot' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                <input 
                  type="email" 
                  placeholder="Enter email address" 
                  required
                  style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', borderRadius: '12px', color: '#FFF', fontSize: '14px' }}
                />
              </div>

              <button 
                type="button" 
                onClick={() => {
                  setSuccessMsg('Reset token sent! Please check your spam inbox.');
                  setTimeout(() => setView('login'), 2000);
                }}
                className="btn-primary" 
                style={{ padding: '14px', borderRadius: '12px', fontSize: '15px' }}
              >
                Send Recovery Token
              </button>

              <button type="button" onClick={() => setView('login')} style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', alignSelf: 'center' }}>
                Return to Login
              </button>
            </div>
          )}

          {/* VIEW: OTP VERIFICATION */}
          {view === 'otp' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                {otpCode.map((data, index) => {
                  return (
                    <input
                      className="input-field"
                      type="text"
                      name="otp"
                      maxLength="1"
                      key={index}
                      value={data}
                      onChange={e => handleOtpChange(e.target, index)}
                      onFocus={e => e.target.select()}
                      style={{
                        width: '46px',
                        height: '52px',
                        fontSize: '20px',
                        fontWeight: '700',
                        textAlign: 'center',
                        borderRadius: '12px',
                        padding: 0
                      }}
                    />
                  );
                })}
              </div>

              <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
                Didn't receive email?{' '}
                {otpTimer > 0 ? (
                  <span style={{ color: 'var(--text-muted)' }}>Resend OTP in {otpTimer}s</span>
                ) : (
                  <button 
                    onClick={() => { setOtpTimer(60); setSuccessMsg('OTP code resent!'); }} 
                    style={{ color: 'var(--accent-primary)', fontWeight: '700' }}
                  >
                    Resend Code
                  </button>
                )}
              </div>

              {/* Dev notice showing default bypass */}
              <div style={{ padding: '10px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px dashed var(--border-light)', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
                💡 <span style={{ color: 'var(--accent-secondary)' }}>Developer note:</span> Any 6-digit code will verify and complete mock registration!
              </div>

              <button 
                type="button" 
                onClick={handleVerifyOtp} 
                className="btn-primary" 
                style={{ padding: '14px', borderRadius: '12px', fontSize: '15px' }}
              >
                Verify Code & Register
              </button>
            </div>
          )}

        </div>

        {/* 6. Premium Developer Quick Autologin Panel */}
        {view === 'login' && (
          <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--accent-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '6px' }}>
              ⚡ Quick Sandbox Autologin Profiles
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button 
                onClick={() => triggerAutologin('aaditya@example.com', 'Password@123')}
                style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'rgba(255,107,53,0.06)', border: '1px solid rgba(255,107,53,0.15)', color: '#FFF', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
              >
                <Compass size={14} style={{ color: 'var(--accent-primary)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '600' }}>Customer</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>aaditya@example.com</span>
                </div>
              </button>

              <button 
                onClick={() => triggerAutologin('elena@restaurant.com', 'Password@123')}
                style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'rgba(255,200,90,0.06)', border: '1px solid rgba(255,200,90,0.15)', color: '#FFF', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
              >
                <Briefcase size={14} style={{ color: 'var(--accent-secondary)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '600' }}>Kitchen Owner</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>elena@restaurant.com</span>
                </div>
              </button>

              <button 
                onClick={() => triggerAutologin('rohan@delivery.com', 'Password@123')}
                style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'rgba(0,200,150,0.06)', border: '1px solid rgba(0,200,150,0.15)', color: '#FFF', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
              >
                <Truck size={14} style={{ color: 'var(--success)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '600' }}>Gig Rider</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>rohan@delivery.com</span>
                </div>
              </button>

              <button 
                onClick={() => triggerAutologin('admin@quickbite.app', 'Admin@123')}
                style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
              >
                <Shield size={14} style={{ color: 'var(--text-secondary)' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '600' }}>SaaS Admin</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>admin@quickbite.app</span>
                </div>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
