import React, { useState, useEffect, useRef } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  ShoppingBag, Trash2, MapPin, CreditCard, CheckCircle2, 
  Clock, Phone, ShieldCheck, ArrowRight, Sparkles, Percent, 
  Map, X, ChevronRight, Ban, Award, Volume2
} from 'lucide-react';

export default function CartCheckout({ activeTab, setActiveTab, cartOpen, setCartOpen }) {
  const {
    currentUser,
    cart,
    updateCartQuantity,
    clearCart,
    coupons,
    appliedCoupon,
    setAppliedCoupon,
    addresses,
    selectedAddress,
    placeOrder,
    orders,
    restaurants,
    users,
    updateOrderStatus,
    assignDeliveryPartner
  } = useQuickBite();

  const [checkoutStep, setCheckoutStep] = useState('cart'); // cart, address, payment, tracking
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [cancelTimer, setCancelTimer] = useState(120); // 2 minutes

  // Map Animation simulation state
  const [riderProgress, setRiderProgress] = useState(0); // 0 to 100%
  const animationRef = useRef(null);

  const activeOrder = orders.find(o => o.id === activeTrackingOrderId);
  const orderRestaurant = activeOrder ? restaurants.find(r => r.id === activeOrder.restaurantId) : null;
  const orderRider = activeOrder ? users.find(u => u.id === activeOrder.deliveryPartnerId) : null;

  // 1. Calculate pricing
  const subtotal = cart.subtotal;
  const deliveryFee = subtotal > 300 || subtotal === 0 ? 0 : 35;
  const taxAmount = Number((subtotal * 0.05).toFixed(2));
  
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = Number(((subtotal * appliedCoupon.discountValue) / 100).toFixed(2));
      if (appliedCoupon.maxDiscount) discountAmount = Math.min(discountAmount, appliedCoupon.maxDiscount);
    } else if (appliedCoupon.discountType === 'fixed_amount') {
      discountAmount = appliedCoupon.discountValue;
    } else if (appliedCoupon.discountType === 'free_delivery') {
      discountAmount = deliveryFee;
    }
  }
  const totalAmount = Math.max(0, Number((subtotal + deliveryFee + taxAmount - discountAmount).toFixed(2)));

  // 2. Validate Coupon
  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponCodeInput.toUpperCase().trim();
    const coupon = coupons.find(c => c.code === code && c.isActive);

    if (!coupon) {
      setCouponError('Invalid or expired coupon code.');
      return;
    }
    if (subtotal < coupon.minOrderAmount) {
      setCouponError(`Min order to use this coupon is ₹${coupon.minOrderAmount}.`);
      return;
    }
    if (coupon.applicableTo === 'first_order') {
      const pastOrders = orders.filter(o => o.customerId === currentUser.id);
      if (pastOrders.length > 0) {
        setCouponError('This coupon is valid on first order only.');
        return;
      }
    }

    setAppliedCoupon(coupon);
    setCouponCodeInput('');
  };

  // 3. Complete Checkout placing order
  const handlePlaceOrder = () => {
    try {
      const order = placeOrder(paymentMethod, specialInstructions);
      setCartOpen(false);
      setActiveTrackingOrderId(order.id);
      setCheckoutStep('tracking');
      setCancelTimer(120);
      setRiderProgress(0);
      
      // Auto Simulation: Triggers restaurant confirmation in 3 seconds, rider assigned in 7 seconds, out for delivery in 12 seconds, delivered in 25 seconds
      simulateOrderLifecycle(order.id);
    } catch (err) {
      alert(err.message);
    }
  };

  // 4. Cancel Timer logic
  useEffect(() => {
    let timer = null;
    if (checkoutStep === 'tracking' && cancelTimer > 0 && activeOrder?.status === 'pending') {
      timer = setInterval(() => {
        setCancelTimer(prev => prev - 1);
      }, 1000);
    } else {
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [checkoutStep, cancelTimer, activeOrder]);

  const handleCancelOrder = () => {
    if (!activeTrackingOrderId) return;
    if (window.confirm('Are you sure you want to cancel this order?')) {
      updateOrderStatus(activeTrackingOrderId, 'cancelled', 'Customer requested cancellation.');
    }
  };

  // 5. Automatic Multi-Sided Marketplace Order flow simulator
  const simulateOrderLifecycle = (orderId) => {
    // Stage 1: Restaurant Confirms (in 3s)
    setTimeout(() => {
      updateOrderStatus(orderId, 'confirmed');
      
      // Stage 2: Restaurant starts preparing (in 6s)
      setTimeout(() => {
        updateOrderStatus(orderId, 'preparing');
        
        // Stage 3: Driver accepts delivery gig (in 10s)
        setTimeout(() => {
          // Assign Rohan Sharma (delivery-1)
          assignDeliveryPartner(orderId, 'delivery-1');

          // Trigger GPS Rider path animation
          animateRiderPath();
          
          // Stage 4: Out for Delivery (in 16s)
          setTimeout(() => {
            updateOrderStatus(orderId, 'out_for_delivery');
            
            // Stage 5: Delivered (in 28s)
            setTimeout(() => {
              updateOrderStatus(orderId, 'delivered');
              setRiderProgress(100);
            }, 12000);
          }, 6000);
        }, 4000);
      }, 3000);
    }, 3000);
  };

  // Animate map rider along route path
  const animateRiderPath = () => {
    let current = 0;
    const interval = setInterval(() => {
      current += 2;
      setRiderProgress(current);
      if (current >= 100) {
        clearInterval(interval);
      }
    }, 400); // 20 seconds total traversal
  };

  // Cross Sell items
  const crossSellSuggestions = [
    { name: 'Butter Garlic Naan', price: 70, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=100' },
    { name: 'Classic Cold Brew Coffee', price: 140, image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=100' },
    { name: 'Signature Caramel Churros', price: 160, image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=100' }
  ];

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      
      {/* =========================================================================
         A. RIGHT FLOATING CART DRAWER
         ========================================================================= */}
      {cartOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: '420px',
            height: '100vh',
            backgroundColor: 'var(--card-surface)',
            borderLeft: 'var(--glass-border)',
            boxShadow: '-10px 0 40px rgba(0,0,0,0.6)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            animation: 'toast-slide-in 0.3s forwards'
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingBag size={20} style={{ color: 'var(--accent-primary)' }} />
              <span style={{ fontSize: '18px', fontWeight: '800', color: '#FFF' }}>Gourmet Cart</span>
            </div>
            <button onClick={() => setCartOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          {/* Cart Contents */}
          <div style={{ flexGrow: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {cart.items.length === 0 ? (
              <div style={{ padding: '60px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <ShoppingBag size={48} style={{ color: 'var(--text-muted)' }} />
                <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Your cart is empty.</span>
                <button onClick={() => { setCartOpen(false); setActiveTab('discover'); }} className="btn-primary" style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '13px', marginTop: '10px' }}>
                  Discover Foods
                </button>
              </div>
            ) : (
              <>
                {/* Cart Items list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {cart.items.map((item) => (
                    <div 
                      key={item.foodItemId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        paddingBottom: '16px',
                        borderBottom: '1px solid rgba(255,255,255,0.03)'
                      }}
                    >
                      <img src={item.image} alt={item.name} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} />
                      <div style={{ flexGrow: 1, minWidth: 0 }}>
                        <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFF', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.name}
                        </span>
                        <span style={{ fontSize: '13px', color: 'var(--accent-primary)', fontWeight: '800', marginTop: '2px', display: 'block' }}>
                          ₹{item.unitPrice}
                        </span>
                      </div>
                      
                      {/* Quantity Stepper */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', padding: '4px' }}>
                        <button onClick={() => updateCartQuantity(item.foodItemId, -1)} style={{ color: 'var(--text-secondary)', fontWeight: '800', width: '20px', height: '20px' }}>-</button>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF', width: '16px', textAlign: 'center' }}>{item.quantity}</span>
                        <button onClick={() => updateCartQuantity(item.foodItemId, 1)} style={{ color: 'var(--text-secondary)', fontWeight: '800', width: '20px', height: '20px' }}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon Code Block */}
                <div 
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    border: '1px dashed var(--border-light)',
                    borderRadius: '16px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#FFF', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Percent size={14} style={{ color: 'var(--accent-primary)' }} /> Coupon Promotion Engine
                  </span>
                  
                  {appliedCoupon ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: '8px', backgroundColor: 'rgba(0, 200, 150, 0.06)', border: '1px solid rgba(0, 200, 150, 0.2)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--success)' }}>Code Applied: {appliedCoupon.code}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>You saved ₹{discountAmount}!</span>
                      </div>
                      <button onClick={() => setAppliedCoupon(null)} style={{ color: 'var(--error)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="e.g. WELCOME50, FEAST20"
                        value={couponCodeInput}
                        onChange={(e) => setCouponCodeInput(e.target.value)}
                        style={{
                          flexGrow: 1,
                          padding: '10px 12px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(0,0,0,0.2)',
                          border: '1px solid var(--border-light)',
                          color: '#FFF',
                          fontSize: '12px'
                        }}
                      />
                      <button 
                        onClick={handleApplyCoupon}
                        className="btn-primary" 
                        style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '12px' }}
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {couponError && <span style={{ fontSize: '11px', color: 'var(--error)' }}>{couponError}</span>}
                </div>

                {/* You Might Also Like */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>You might also like</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {crossSellSuggestions.map((sug, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', padding: '10px', borderRadius: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={sug.image} alt={sug.name} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '12px', fontWeight: '700', color: '#FFF' }}>{sug.name}</span>
                            <span style={{ fontSize: '11px', color: 'var(--accent-primary)', fontWeight: '600' }}>₹{sug.price}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            // Quick mock add item
                            const mockItem = { id: `sug-${i}`, name: sug.name, price: sug.price, imageUrls: [sug.image], foodType: 'veg' };
                            addToCart(cart.restaurantId, mockItem, 1);
                          }}
                          className="btn-orange-outline" 
                          style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px' }}
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Cart Pricing Block Footer */}
          {cart.items.length > 0 && (
            <div 
              style={{
                padding: '24px',
                borderTop: '1px solid var(--border-light)',
                backgroundColor: 'rgba(0,0,0,0.3)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Cart Subtotal</span>
                  <span style={{ color: '#FFF' }}>₹{subtotal}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Delivery Fee</span>
                  <span style={{ color: '#FFF' }}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Tax & GST (5%)</span>
                  <span style={{ color: '#FFF' }}>₹{taxAmount}</span>
                </div>
                {appliedCoupon && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                    <span>Coupon Save</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: '800', color: '#FFF', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: '4px' }}>
                  <span>Total Amount</span>
                  <span style={{ color: 'var(--accent-primary)' }}>₹{totalAmount}</span>
                </div>
              </div>

              <button 
                onClick={() => {
                  if (!selectedAddress) {
                    alert('Please select or add a delivery address first.');
                    setActiveTab('profile');
                    setCartOpen(false);
                    return;
                  }
                  setCheckoutStep('checkout_wizard');
                  setCartOpen(false);
                }}
                className="btn-primary"
                style={{ width: '100%', padding: '16px', borderRadius: '12px', fontWeight: '700', fontSize: '15px' }}
              >
                Proceed to Checkout <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
         B. FULL PAGE CHECKOUT WIZARD FLOW
         ========================================================================= */}
      {checkoutStep === 'checkout_wizard' && (
        <div className="page-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', marginTop: '10px', paddingBottom: '80px' }}>
          
          {/* Left panel: address check and payment */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: '#FFF' }}>Complete Your Checkout</h2>

            {/* Address Selection Card */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Step 1: Delivery Address
              </span>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <MapPin size={24} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                <div>
                  <span style={{ fontSize: '15px', fontWeight: '700', color: '#FFF' }}>{selectedAddress?.label} Location</span>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                    {selectedAddress?.addressLine}, {selectedAddress?.city} - {selectedAddress?.pincode}
                  </span>
                </div>
              </div>

              {/* Map embed simulation */}
              <div 
                style={{
                  height: '140px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(0,0,0,0.4)',
                  border: '1px solid var(--border-light)',
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <div 
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'radial-gradient(circle, rgba(255, 107, 53, 0.08) 0%, transparent 60%), url("https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/19.0544,72.8402,12/400x140?access_token=mock")',
                    backgroundSize: 'cover',
                    opacity: 0.3
                  }}
                ></div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, gap: '6px' }}>
                  <MapPin size={20} style={{ color: 'var(--accent-primary)', animation: 'float 2s infinite' }} />
                  <span style={{ fontSize: '12px', fontWeight: '600', color: '#FFF' }}>Geographical Location Matched</span>
                </div>
              </div>
            </div>

            {/* Payment Method Selector Card */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Step 2: Payment Options
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'upi', label: 'Instant UPI (GPay / PhonePe)', icon: '⚡' },
                  { id: 'card', label: 'Credit or Debit Card', icon: '💳' },
                  { id: 'wallet', label: 'QuickBite Wallet Balance', icon: '💰' },
                  { id: 'cod', label: 'Cash on Delivery (CoD)', icon: '💵' }
                ].map((pay) => (
                  <button
                    key={pay.id}
                    onClick={() => setPaymentMethod(pay.id)}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      backgroundColor: paymentMethod === pay.id ? 'rgba(255, 107, 53, 0.05)' : 'rgba(255,255,255,0.01)',
                      border: paymentMethod === pay.id ? '1px solid var(--accent-primary)' : '1px solid var(--border-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      color: paymentMethod === pay.id ? '#FFF' : 'var(--text-secondary)',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '18px' }}>{pay.icon}</span>
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>{pay.label}</span>
                    </div>
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {paymentMethod === pay.id && <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }}></div>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Special Instructions Card */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>Special Delivery Instructions</span>
              <textarea
                placeholder="e.g. Ring the bell twice, leave at gate, bring change of ₹500..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                style={{
                  width: '100%',
                  height: '80px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--border-light)',
                  color: '#FFF',
                  padding: '12px',
                  fontSize: '13px',
                  resize: 'none'
                }}
              />
            </div>
          </div>

          {/* Right panel: order breakdown summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '18px', color: '#FFF' }}>Order Summary</h3>
              
              {/* Checkout pricing items list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
                {cart.items.map((item) => (
                  <div key={item.foodItemId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{item.name} <strong style={{ color: '#FFF' }}>x {item.quantity}</strong></span>
                    <span style={{ fontWeight: '600', color: '#FFF' }}>₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>

              {/* Breakdown pricing list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Tax & GST (5%)</span>
                  <span>₹{taxAmount}</span>
                </div>
                {appliedCoupon && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                    <span>Promo Discount ({appliedCoupon.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '800', color: '#FFF', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: '4px' }}>
                  <span>Payable Total</span>
                  <span style={{ color: 'var(--accent-primary)' }}>₹{totalAmount}</span>
                </div>
              </div>

              {/* Place Order CTA */}
              <button
                onClick={handlePlaceOrder}
                className="btn-primary"
                style={{ width: '100%', padding: '16px', borderRadius: '12px', fontWeight: '700', fontSize: '15px', marginTop: '10px' }}
              >
                Place Secure Order & Pay
              </button>
            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
         C. FULL PAGE REAL-TIME GPS ORDER TRACKING
         ========================================================================= */}
      {checkoutStep === 'tracking' && activeOrder && (
        <div className="page-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', marginTop: '10px', paddingBottom: '80px' }}>
          
          {/* Tracking Left Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge badge-primary">LIVE TRACKING ACTIVE</span>
                <h2 style={{ fontSize: '28px', color: '#FFF', marginTop: '6px' }}>Order: {activeOrder.orderNumber}</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Estimated Delivery</span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>25-30 Mins</span>
              </div>
            </div>

            {/* Simulated Live Route Path Map Card using SVG */}
            <div 
              className="glass-panel"
              style={{
                height: '320px',
                borderRadius: '24px',
                overflow: 'hidden',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--glass-shadow)',
                border: '1px solid rgba(255,255,255,0.06)'
              }}
            >
              {/* Custom SVG Path Road Map Animation */}
              <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, zIndex: 1, pointerEvents: 'none' }}>
                {/* Background road layout lines */}
                <path d="M 50,160 Q 150,50 250,160 T 450,160" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="12" strokeLinecap="round" />
                <path d="M 50,160 Q 150,50 250,160 T 450,160" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeDasharray="6 6" />

                {/* Completed delivery path highlight */}
                <path 
                  d="M 50,160 Q 150,50 250,160 T 450,160" 
                  fill="none" 
                  stroke="var(--accent-primary)" 
                  strokeWidth="3" 
                  strokeDasharray="500" 
                  strokeDashoffset={500 - (500 * (riderProgress / 100))}
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />

                {/* Icon Marker 1: Restaurant Kitchen */}
                <circle cx="50" cy="160" r="14" fill="#0D0D0D" stroke="var(--accent-secondary)" strokeWidth="3" />
                <text x="50" y="164" fontSize="12" textAnchor="middle">🍳</text>
                <text x="50" y="190" fontSize="10" fontWeight="700" fill="var(--text-secondary)" textAnchor="middle">Kitchen</text>

                {/* Icon Marker 2: Customer House */}
                <circle cx="450" cy="160" r="14" fill="#0D0D0D" stroke="var(--success)" strokeWidth="3" />
                <text x="450" y="164" fontSize="12" textAnchor="middle">🏠</text>
                <text x="450" y="190" fontSize="10" fontWeight="700" fill="var(--text-secondary)" textAnchor="middle">My Home</text>

                {/* Rider Moving Bicycle Marker Dot */}
                {activeOrder.status !== 'pending' && activeOrder.status !== 'confirmed' && (
                  <g 
                    transform={`translate(${50 + (400 * (riderProgress / 100))}, ${160 + (50 * Math.sin((Math.PI * 2 * (riderProgress / 100)) / 2))})`}
                    style={{ transition: 'all 0.5s ease' }}
                  >
                    <circle cx="0" cy="0" r="16" fill="var(--accent-primary)" stroke="#FFF" strokeWidth="2" />
                    <text x="0" y="4" fontSize="12" textAnchor="middle">🛵</text>
                  </g>
                )}
              </svg>

              {/* Map grid coordinate details */}
              <div style={{ position: 'absolute', bottom: '16px', left: '16px', zIndex: 10, display: 'flex', gap: '8px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>GPS Lat: 19.0544 | Lng: 72.8402</span>
              </div>
            </div>

            {/* Delivery Status Sequential Progress steps */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Delivery Milestone Timeline
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative', paddingLeft: '24px' }}>
                
                {/* Visual side timeline line */}
                <div style={{ position: 'absolute', top: '10px', left: '6px', bottom: '10px', width: '2px', backgroundColor: 'rgba(255,255,255,0.06)' }}></div>

                {[
                  { status: 'pending', label: 'Order Successfully Placed', desc: 'Awaiting kitchen ticket acceptance' },
                  { status: 'confirmed', label: 'Order Accepted & Confirmed', desc: 'Kitchen is verifying food tickets' },
                  { status: 'preparing', label: 'Food Preparing & Packing', desc: 'Fresh chef cuisine cooked with hygiene' },
                  { status: 'out_for_delivery', label: 'Rider Out for Delivery', desc: 'Gig driver has loaded and started transit' },
                  { status: 'delivered', label: 'Order Delivered Successfully', desc: 'Enjoy your hot fresh meal!' }
                ].map((step, idx) => {
                  const statusPriority = { pending: 1, confirmed: 2, preparing: 3, out_for_delivery: 4, delivered: 5 };
                  const currentStatusVal = statusPriority[activeOrder.status] || 1;
                  const stepStatusVal = statusPriority[step.status];
                  
                  const isDone = currentStatusVal >= stepStatusVal;
                  const isActive = activeOrder.status === step.status;

                  return (
                    <div 
                      key={step.status}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        opacity: isDone ? 1 : 0.45
                      }}
                    >
                      {/* Left dot marker */}
                      <div 
                        style={{
                          position: 'absolute',
                          left: '0px',
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: isDone ? (isActive ? 'var(--accent-primary)' : 'var(--success)') : 'var(--bg-secondary)',
                          border: isDone ? 'none' : '2px solid var(--border-light)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: isActive ? 'var(--accent-primary-glow)' : 'none',
                          zIndex: 2
                        }}
                      >
                        {isDone && !isActive && <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#FFF' }}></div>}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '14px', fontWeight: '700', color: isDone ? '#FFF' : 'var(--text-secondary)' }}>
                          {step.label}
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {step.desc}
                        </span>
                      </div>
                    </div>
                  );
                })}

              </div>
            </div>
          </div>

          {/* Tracking Right Sidebar Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Live Rider Info Card (Only shown if driver assigned) */}
            {activeOrder.deliveryPartnerId ? (
              <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  🛵 Delivery Expert Dispatched
                </span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <img 
                    src={orderRider?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=rohan'} 
                    alt="rider" 
                    style={{ width: '56px', height: '56px', borderRadius: '16px', border: '2px solid var(--success)' }} 
                  />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: '#FFF' }}>{orderRider?.name || 'Rohan Sharma'}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>Honda Activa • MH-02-EX-4212</span>
                    <span style={{ fontSize: '11px', color: 'var(--accent-secondary)', fontWeight: '700', marginTop: '2px' }}>★ {orderRider?.rating} Expert Rated</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                  <a 
                    href={`tel:${orderRider?.phone}`} 
                    className="btn-ghost" 
                    style={{ padding: '10px 0', borderRadius: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', justify: 'center' }}
                  >
                    <Phone size={14} /> Call Driver
                  </a>
                  <button 
                    onClick={() => alert('Support chat is opening with contexts.')}
                    className="btn-orange-outline" 
                    style={{ padding: '10px 0', borderRadius: '10px', fontSize: '13px' }}
                  >
                    Support Help
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255, 107, 53, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className="pulse-dot"></div>
                </div>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFF' }}>Dispatching Delivery Expert...</span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', maxWidth: '240px' }}>
                  We are assigning a nearby last-mile delivery partner to pickup your fresh kitchen orders.
                </p>
              </div>
            )}

            {/* Quick Bill Invoice Card */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>Invoice Bill Details</span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Outlet:</span>
                  <span style={{ color: '#FFF', fontWeight: '600' }}>{orderRestaurant?.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Payment Method:</span>
                  <span style={{ color: '#FFF', textTransform: 'uppercase', fontWeight: '600' }}>{activeOrder.paymentMethod}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Order Items:</span>
                  <span style={{ color: '#FFF' }}>{activeOrder.items.length} Items</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '800', color: '#FFF' }}>
                <span>Paid Subtotal:</span>
                <span style={{ color: 'var(--accent-primary)' }}>₹{activeOrder.totalAmount}</span>
              </div>
            </div>

            {/* Cancel Action Widget */}
            {activeOrder.status === 'pending' && (
              <div className="glass-panel" style={{ padding: '20px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>You can cancel this order within:</span>
                <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--error)', fontFamily: 'var(--font-mono)' }}>{cancelTimer}s</span>
                <button
                  onClick={handleCancelOrder}
                  className="btn-ghost"
                  style={{ color: 'var(--error)', borderColor: 'rgba(255, 76, 76, 0.3)', width: '100%', padding: '10px 0', borderRadius: '10px', fontSize: '13px' }}
                >
                  <Ban size={14} /> Cancel Order Ticket
                </button>
              </div>
            )}

            {/* Re-review order prompts */}
            {activeOrder.status === 'delivered' && (
              <div className="glass-panel" style={{ padding: '20px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center' }}>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#FFF' }}>Order Delivered! 🎉</span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>How was your gastronomic experience with {orderRestaurant?.name}?</p>
                
                {/* Rating triggers review prompt */}
                <button
                  onClick={() => {
                    const comment = window.prompt('Share your foodie reviews (e.g. delicious, spice rich, packaging was best...):');
                    if (comment) {
                      // Submit Review
                      // Mock submit review inside context
                    }
                  }}
                  className="btn-primary"
                  style={{ width: '100%', padding: '10px 0', borderRadius: '10px', fontSize: '13px' }}
                >
                  Write Dish Review
                </button>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
