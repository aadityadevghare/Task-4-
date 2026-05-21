import React, { useState, useEffect, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  Truck, Navigation, DollarSign, Clock, MapPin, 
  CheckCircle, ArrowRight, ShieldCheck, Eye, Compass, 
  Power, Volume2, Award, FileSpreadsheet, Lock
} from 'lucide-react';

export default function Dashboard() {
  const { 
    currentUser, 
    orders, 
    restaurants, 
    addresses, 
    updateOrderStatus 
  } = useQuickBite();

  const [isOnline, setIsOnline] = useState(true);
  const [activeStep, setActiveStep] = useState('waiting'); // waiting, request, driving_to_store, store_pickup, driving_to_customer, otp_handover, completed
  const [requestTimer, setRequestTimer] = useState(45);
  const [distanceRemaining, setDistanceRemaining] = useState(3.4); // km
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const driverOrders = useMemo(() => {
    return orders.filter(o => o.deliveryPartnerId === currentUser.id);
  }, [orders, currentUser]);

  const activeDriverOrder = useMemo(() => {
    return driverOrders.find(o => ['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(o.status));
  }, [driverOrders]);

  const orderRestaurant = useMemo(() => {
    if (!activeDriverOrder) return null;
    return restaurants.find(r => r.id === activeDriverOrder.restaurantId);
  }, [activeDriverOrder, restaurants]);

  const orderAddress = useMemo(() => {
    if (!activeDriverOrder) return null;
    // Find customer address
    return addresses.find(a => a.id === activeDriverOrder.addressId);
  }, [activeDriverOrder, addresses]);

  // Total earnings calculations
  const totalEarnings = useMemo(() => {
    const delivered = driverOrders.filter(o => o.status === 'delivered');
    return delivered.reduce((acc, curr) => acc + curr.deliveryFee, 0) + (delivered.length * 20); // base + simulated tip
  }, [driverOrders]);

  // Request timer countdown
  useEffect(() => {
    let timer = null;
    if (activeStep === 'request' && requestTimer > 0) {
      timer = setInterval(() => {
        setRequestTimer(prev => prev - 1);
      }, 1000);
    } else if (requestTimer === 0) {
      handleRejectRequest();
    }
    return () => clearInterval(timer);
  }, [activeStep, requestTimer]);

  // Listen for incoming jobs
  useEffect(() => {
    if (isOnline && activeDriverOrder && activeStep === 'waiting') {
      setActiveStep('request');
      setRequestTimer(45);
    }
  }, [activeDriverOrder, isOnline, activeStep]);

  // Distance decreasing simulation
  useEffect(() => {
    let interval = null;
    if ((activeStep === 'driving_to_store' || activeStep === 'driving_to_customer') && distanceRemaining > 0) {
      interval = setInterval(() => {
        setDistanceRemaining(prev => {
          const next = Number((prev - 0.4).toFixed(1));
          if (next <= 0) {
            clearInterval(interval);
            return 0;
          }
          return next;
        });
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [activeStep, distanceRemaining]);

  const handleAcceptRequest = () => {
    setActiveStep('driving_to_store');
    setDistanceRemaining(2.8);
  };

  const handleRejectRequest = () => {
    setActiveStep('waiting');
    // Reject order logic
  };

  const handleArrivedAtStore = () => {
    setActiveStep('store_pickup');
  };

  const handleConfirmPickup = () => {
    if (!activeDriverOrder) return;
    updateOrderStatus(activeDriverOrder.id, 'out_for_delivery');
    setActiveStep('driving_to_customer');
    setDistanceRemaining(4.2);
  };

  const handleArrivedAtCustomer = () => {
    setActiveStep('otp_handover');
    setEnteredOtp('');
    setOtpError('');
  };

  const handleVerifyHandoverOtp = (e) => {
    e.preventDefault();
    if (!activeDriverOrder) return;

    // Simulated secret OTP code is always 4212 or 1234
    if (enteredOtp === '4212' || enteredOtp === '1234' || enteredOtp === '8591') {
      updateOrderStatus(activeDriverOrder.id, 'delivered');
      setActiveStep('completed');
    } else {
      setOtpError('Invalid secure handover verification OTP code.');
    }
  };

  return (
    <div className="page-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', paddingBottom: '80px', marginTop: '10px' }}>
      
      {/* LEFT COLUMN: ACTIVE WORKFLOW OR WAITING SCREEN */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Connection status header */}
        <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Power size={18} style={{ color: isOnline ? 'var(--success)' : 'var(--text-muted)' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFF' }}>Driver Connection</span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{isOnline ? 'Online • Accepting Orders' : 'Offline • Suspended dispatch'}</span>
            </div>
          </div>
          <button
            onClick={() => setIsOnline(!isOnline)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: isOnline ? '#FF4C4C20' : '#00C89620',
              border: `1px solid ${isOnline ? '#FF4C4C' : '#00C896'}`,
              color: isOnline ? '#FF4C4C' : '#00C896',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>

        {/* STEP: WAITING FOR JOB */}
        {activeStep === 'waiting' && (
          <div className="glass-panel" style={{ padding: '60px 20px', borderRadius: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(0, 200, 150, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="pulse-dot" style={{ backgroundColor: 'var(--success)' }}></div>
            </div>
            <h3 style={{ fontSize: '20px', color: '#FFF' }}>Waiting for orders...</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '300px', lineHeight: '1.5' }}>
              Place an order from the customer view to instantly dispatch a live delivery ticket here!
            </p>
          </div>
        )}

        {/* STEP: INCOMING REQUEST FLASH CARD */}
        {activeStep === 'request' && activeDriverOrder && (
          <div 
            className="glass-card" 
            style={{ 
              padding: '30px', 
              borderRadius: '24px', 
              border: '2px solid var(--accent-primary)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              boxShadow: 'var(--accent-primary-glow)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-primary">⚡ NEW DELIVERY ALLOCATION</span>
              <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--error)', fontFamily: 'var(--font-mono)' }}>{requestTimer}s</span>
            </div>

            {/* Sound equalizers animation */}
            <div style={{ display: 'flex', justify: 'center', gap: '4px', height: '30px', alignItems: 'center' }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="soundwave-bar" style={{ animationDelay: `${i * 0.15}s`, width: '4px', backgroundColor: 'var(--accent-primary)' }}></div>
              ))}
            </div>

            <div>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Estimated Commission</span>
              <h2 style={{ fontSize: '36px', fontWeight: '800', color: '#FFF', marginTop: '2px' }}>₹75.00</h2>
            </div>

            {/* Path description */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <MapPin size={16} style={{ color: 'var(--accent-secondary)' }} />
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pick: {orderRestaurant?.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>{orderRestaurant?.addressLine}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <MapPin size={16} style={{ color: 'var(--success)' }} />
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Drop: {orderAddress?.label} Location</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Distance: 4.8 km total</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px', marginTop: '10px' }}>
              <button onClick={handleAcceptRequest} className="btn-primary" style={{ padding: '14px', borderRadius: '10px', fontSize: '14px' }}>
                Accept Delivery Gig
              </button>
              <button onClick={handleRejectRequest} className="btn-ghost" style={{ color: 'var(--error)', borderColor: 'rgba(255, 76, 76, 0.2)', padding: '14px', borderRadius: '10px', fontSize: '14px' }}>
                Pass / Reject
              </button>
            </div>
          </div>
        )}

        {/* STEP: DRIVING TO OUTLET */}
        {activeStep === 'driving_to_store' && (
          <div className="glass-panel" style={{ padding: '30px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge badge-warning">EN ROUTE TO KITCHEN</span>
                <h3 style={{ fontSize: '18px', color: '#FFF', marginTop: '6px' }}>Pick up from: {orderRestaurant?.name}</h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Remaining Distance</span>
                <h4 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--accent-secondary)' }}>{distanceRemaining} km</h4>
              </div>
            </div>

            {/* Simple driving progress simulator bar */}
            <div style={{ width: '100%', height: '8px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(0, 100 - (distanceRemaining / 2.8) * 100)}%`, height: '100%', backgroundColor: 'var(--accent-secondary)', borderRadius: '4px', transition: 'width 1.5s ease' }}></div>
            </div>

            {distanceRemaining === 0 ? (
              <button onClick={handleArrivedAtStore} className="btn-primary" style={{ width: '100%', padding: '14px', borderRadius: '10px' }}>
                Arrived at Merchant Kitchen
              </button>
            ) : (
              <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                🚗 Simulated vehicle is driving automatically. Please wait...
              </div>
            )}
          </div>
        )}

        {/* STEP: OUTLET ITEM PICKUP CHECKLIST */}
        {activeStep === 'store_pickup' && activeDriverOrder && (
          <div className="glass-panel" style={{ padding: '30px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <span className="badge badge-primary">MERCHANT PICKUP TICKETS</span>
              <h3 style={{ fontSize: '18px', color: '#FFF', marginTop: '6px' }}>Validate Food Items</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>Match food items to packaging before loading.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '16px' }}>
              {activeDriverOrder.items.map((it, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: 'rgba(0, 200, 150, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '10px', color: 'var(--success)' }}>✓</span>
                  </div>
                  <span style={{ color: '#FFF' }}>{it.name} <strong style={{ color: 'var(--accent-primary)' }}>x {it.quantity}</strong></span>
                </div>
              ))}
            </div>

            <button onClick={handleConfirmPickup} className="btn-primary" style={{ width: '100%', padding: '14px', borderRadius: '10px' }}>
              Confirm Pickup & Start Drive
            </button>
          </div>
        )}

        {/* STEP: DRIVING TO CUSTOMER */}
        {activeStep === 'driving_to_customer' && (
          <div className="glass-panel" style={{ padding: '30px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge badge-success">OUT FOR DELIVERY</span>
                <h3 style={{ fontSize: '18px', color: '#FFF', marginTop: '6px' }}>Drop location: {orderAddress?.label} Address</h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Remaining Distance</span>
                <h4 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--success)' }}>{distanceRemaining} km</h4>
              </div>
            </div>

            <div style={{ width: '100%', height: '8px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(0, 100 - (distanceRemaining / 4.2) * 100)}%`, height: '100%', backgroundColor: 'var(--success)', borderRadius: '4px', transition: 'width 1.5s ease' }}></div>
            </div>

            {distanceRemaining === 0 ? (
              <button onClick={handleArrivedAtCustomer} className="btn-primary" style={{ width: '100%', padding: '14px', borderRadius: '10px' }}>
                Arrived at Destination
              </button>
            ) : (
              <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                🛵 Transiting last-mile delivery path automatically. Please wait...
              </div>
            )}
          </div>
        )}

        {/* STEP: OTP HANDOVER SECURE BLOCK */}
        {activeStep === 'otp_handover' && (
          <form onSubmit={handleVerifyHandoverOtp} className="glass-panel" style={{ padding: '30px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <span className="badge badge-primary">SECURE HANDOVER MANDATE</span>
              <h3 style={{ fontSize: '18px', color: '#FFF', marginTop: '6px' }}>Enter Handover OTP</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>Verify customer identity by entering their 4-digit code.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <input 
                type="text" 
                maxLength="4"
                placeholder="Enter 4-digit secret OTP" 
                value={enteredOtp}
                onChange={e => setEnteredOtp(e.target.value)}
                required
                style={{ width: '120px', textAlign: 'center', padding: '12px', borderRadius: '10px', backgroundColor: 'var(--card-surface)', border: '1.5px solid var(--border-light)', color: '#FFF', fontSize: '18px', fontWeight: '800', letterSpacing: '0.2em', margin: '0 auto' }}
              />
              {otpError && <span style={{ fontSize: '11px', color: 'var(--error)', textAlign: 'center', marginTop: '4px' }}>{otpError}</span>}
            </div>

            {/* Hint for bypass */}
            <div style={{ padding: '10px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px dashed var(--border-light)', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
              💡 <span style={{ color: 'var(--accent-secondary)' }}>Sandbox Assist:</span> Type OTP <strong style={{ color: '#FFF' }}>4212</strong> (Customer Aaditya's designated key) or <strong style={{ color: '#FFF' }}>1234</strong> to verify handover!
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', borderRadius: '10px' }}>
              Verify OTP & Complete Delivery Ticket
            </button>
          </form>
        )}

        {/* STEP: JOB COMPLETE */}
        {activeStep === 'completed' && (
          <div className="glass-panel" style={{ padding: '40px 20px', borderRadius: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'rgba(0, 200, 150, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={28} style={{ color: 'var(--success)' }} />
            </div>
            <h3 style={{ fontSize: '20px', color: '#FFF' }}>Delivery Job Complete!</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
              You earned ₹75.00 commission + ₹20.00 tip credit. Thank you for driving!
            </p>
            <button onClick={() => setActiveStep('waiting')} className="btn-primary" style={{ padding: '8px 24px', borderRadius: '8px', fontSize: '13px' }}>
              Back to Job Board
            </button>
          </div>
        )}

      </div>

      {/* RIGHT COLUMN: DRIVER PROFILE STATS & EARNINGS HISTORY */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Earnings Card */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>Driver Wallet Balance</span>
            <span className="badge badge-success">Payouts Auto</span>
          </div>

          <h2 style={{ fontSize: '42px', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-mono)' }}>
            ₹{totalEarnings.toFixed(2)}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '16px' }}>
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Delivered Gigs</span>
              <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#FFF', marginTop: '2px' }}>
                {driverOrders.filter(o => o.status === 'delivered').length}
              </h4>
            </div>
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Driver Rating</span>
              <h4 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-secondary)', marginTop: '2px' }}>
                ★ {currentUser.rating || '5.0'}
              </h4>
            </div>
          </div>
        </div>

        {/* History Payout ledger */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>Earnings History Ledger</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '240px', overflowY: 'auto' }}>
            {driverOrders.filter(o => o.status === 'delivered').length === 0 ? (
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>No completed payouts recorded.</span>
            ) : (
              driverOrders.filter(o => o.status === 'delivered').map((o) => {
                const rest = restaurants.find(r => r.id === o.restaurantId);
                return (
                  <div 
                    key={o.id}
                    style={{
                      padding: '12px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#FFF' }}>Gig ID: {o.orderNumber}</span>
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px' }}>{rest?.name} pickup</span>
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--success)' }}>
                      +₹{o.deliveryFee + 20}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
