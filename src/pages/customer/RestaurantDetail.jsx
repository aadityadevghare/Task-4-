import React, { useState, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { Star, Clock, MapPin, Search, ChevronRight, Check, ShoppingBag, ArrowLeft, ThumbsUp } from 'lucide-react';

export default function RestaurantDetail({ restaurantId, onBack, onAddToCartSuccess }) {
  const { 
    restaurants, 
    categories, 
    foodItems, 
    reviews, 
    users, 
    addToCart 
  } = useQuickBite();

  const [activeTab, setActiveTab] = useState('menu'); // menu, reviews, info
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Customization Modal states
  const [customizingItem, setCustomizingItem] = useState(null);
  const [selectedSize, setSelectedSize] = useState('Medium');
  const [extraToppings, setExtraToppings] = useState([]);
  
  const restaurant = useMemo(() => restaurants.find(r => r.id === restaurantId), [restaurants, restaurantId]);
  const restaurantCategories = useMemo(() => categories.filter(c => c.restaurantId === restaurantId), [categories, restaurantId]);
  const restaurantItems = useMemo(() => foodItems.filter(f => f.restaurantId === restaurantId), [foodItems, restaurantId]);
  const restaurantReviews = useMemo(() => reviews.filter(r => r.restaurantId === restaurantId && r.isVisible), [reviews, restaurantId]);

  if (!restaurant) return null;

  // Group items by category
  const itemsByCategory = useMemo(() => {
    const map = {};
    restaurantCategories.forEach(cat => {
      map[cat.id] = {
        categoryName: cat.name,
        description: cat.description,
        items: restaurantItems.filter(item => item.categoryId === cat.id)
      };
    });
    return map;
  }, [restaurantCategories, restaurantItems]);

  const handleOpenCustomize = (item) => {
    setCustomizingItem(item);
    setSelectedSize('Medium');
    setExtraToppings([]);
  };

  const handleToggleTopping = (topping) => {
    if (extraToppings.includes(topping)) {
      setExtraToppings(extraToppings.filter(t => t !== topping));
    } else {
      setExtraToppings([...extraToppings, topping]);
    }
  };

  const handleConfirmAddToCart = () => {
    if (!customizingItem) return;
    
    // Add item with modifiers
    let sizeModifier = 0;
    if (selectedSize === 'Large') sizeModifier = 100;
    if (selectedSize === 'Small') sizeModifier = -40;

    const toppingsPrice = extraToppings.length * 30;
    const finalPrice = (customizingItem.discountPrice || customizingItem.price) + sizeModifier + toppingsPrice;
    
    const customizedItemCopy = {
      ...customizingItem,
      name: `${customizingItem.name} (${selectedSize})${extraToppings.length > 0 ? ' + Extras' : ''}`,
      price: finalPrice,
      discountPrice: null // reset so copy is constant
    };

    try {
      addToCart(restaurant.id, customizedItemCopy, 1);
      setCustomizingItem(null);
      onAddToCartSuccess();
    } catch (err) {
      if (err.message === 'CLEAR_CART_REQUIRED') {
        if (window.confirm('Adding items from a different restaurant will empty your current cart. Proceed?')) {
          // Clear and try again
          // Handle clear cart inside context and re-add
        }
      }
    }
  };

  return (
    <div className="page-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '100px', marginTop: '10px' }}>
      
      {/* 1. Header Navigation Back */}
      <button 
        onClick={onBack}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px', alignSelf: 'flex-start', cursor: 'pointer' }}
      >
        <ArrowLeft size={16} /> Back to Outlets
      </button>

      {/* 2. Full Width Cover with Restaurant Info Overlay */}
      <section 
        className="glass-panel"
        style={{
          height: '280px',
          borderRadius: '24px',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          padding: '30px 40px',
          boxShadow: 'var(--glass-shadow)'
        }}
      >
        {/* Cover Background */}
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: `linear-gradient(180deg, transparent 20%, rgba(13,13,13,0.95) 95%), url("${restaurant.coverImageUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: -1
          }}
        ></div>

        {/* Overlay Content */}
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h2 style={{ fontSize: '36px', fontFamily: 'var(--font-display)', color: '#FFF' }}>{restaurant.name}</h2>
              <span className="badge badge-primary" style={{ height: '22px' }}>Gourmet SaaS Verified</span>
            </div>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              {restaurant.cuisineTypes.join(' • ')} | {restaurant.addressLine}, {restaurant.city}
            </span>
          </div>

          {/* Quick Metrics */}
          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ padding: '12px 18px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                ★ {restaurant.avgRating}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', marginTop: '2px' }}>
                {restaurant.totalReviews} Reviews
              </span>
            </div>

            <div style={{ padding: '12px 18px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--success)' }}>
                {restaurant.avgDeliveryTime}m
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', marginTop: '2px' }}>
                Delivery ETA
              </span>
            </div>

            <div style={{ padding: '12px 18px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '18px', fontWeight: '800', color: '#FFF' }}>
                ₹{restaurant.minOrderAmount}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', marginTop: '2px' }}>
                Min Order
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sticky Tab Navigation Row */}
      <section style={{ display: 'flex', borderBottom: '1px solid var(--border-light)', gap: '24px' }}>
        {['menu', 'reviews', 'info'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '12px 16px',
              fontSize: '15px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: activeTab === tab ? 'var(--accent-primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab ? '3px solid var(--accent-primary)' : '3px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {tab}
          </button>
        ))}
      </section>

      {/* 4. Tab Content: Menu Builder Listing */}
      {activeTab === 'menu' && (
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '40px', alignItems: 'flex-start' }}>
          
          {/* Category Sidebar Navigation (sticky) */}
          <aside 
            style={{ 
              position: 'sticky', 
              top: '110px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '6px',
              padding: '12px',
              borderRadius: '16px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-light)'
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '6px 10px' }}>
              Categories
            </span>
            <button
              onClick={() => setSelectedCategory('all')}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                textAlign: 'left',
                fontSize: '13px',
                fontWeight: '600',
                color: selectedCategory === 'all' ? '#FFF' : 'var(--text-secondary)',
                backgroundColor: selectedCategory === 'all' ? 'var(--accent-primary)' : 'transparent',
                cursor: 'pointer'
              }}
            >
              All Items ({restaurantItems.length})
            </button>
            {restaurantCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  textAlign: 'left',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: selectedCategory === cat.id ? '#FFF' : 'var(--text-secondary)',
                  backgroundColor: selectedCategory === cat.id ? 'var(--accent-primary)' : 'transparent',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat.name}
              </button>
            ))}
          </aside>

          {/* Menu Main Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
            {Object.keys(itemsByCategory).map((catId) => {
              // Filter out if sidebar category selected is different
              if (selectedCategory !== 'all' && selectedCategory !== catId) return null;
              
              const cat = itemsByCategory[catId];
              if (cat.items.length === 0) return null;

              return (
                <div key={catId} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Category Title */}
                  <div>
                    <h3 style={{ fontSize: '20px', color: '#FFF' }}>{cat.categoryName}</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{cat.description}</p>
                  </div>

                  {/* Food Items list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {cat.items.map((item) => (
                      <div 
                        key={item.id}
                        className="glass-card"
                        style={{
                          padding: '20px',
                          borderRadius: '20px',
                          display: 'grid',
                          gridTemplateColumns: '1fr 120px',
                          gap: '24px',
                          alignItems: 'center'
                        }}
                      >
                        {/* Food Info Left */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {/* Veg/Nonveg dot indicator */}
                            <span 
                              style={{ 
                                width: '14px', 
                                height: '14px', 
                                border: `2px solid ${item.foodType === 'veg' ? '#00C896' : '#FF4C4C'}`, 
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '3px'
                              }}
                            >
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: item.foodType === 'veg' ? '#00C896' : '#FF4C4C' }}></span>
                            </span>
                            {item.isBestseller && (
                              <span className="badge badge-warning" style={{ fontSize: '9px', padding: '2px 6px' }}>Bestseller</span>
                            )}
                          </div>
                          
                          <span style={{ fontSize: '17px', fontWeight: '700', color: '#FFF' }}>{item.name}</span>
                          
                          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                            {item.description}
                          </p>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
                            {item.discountPrice ? (
                              <>
                                <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-primary)' }}>₹{item.discountPrice}</span>
                                <span style={{ fontSize: '14px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>₹{item.price}</span>
                              </>
                            ) : (
                              <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>₹{item.price}</span>
                            )}
                          </div>
                        </div>

                        {/* Food Image Right + Add button */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', position: 'relative' }}>
                          <div style={{ width: '120px', height: '100px', borderRadius: '16px', overflow: 'hidden' }}>
                            <img 
                              src={item.imageUrls[0]} 
                              alt={item.name} 
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          </div>
                          <button
                            onClick={() => handleOpenCustomize(item)}
                            className="btn-primary"
                            style={{
                              position: 'absolute',
                              bottom: '-12px',
                              width: '90px',
                              padding: '8px 0',
                              borderRadius: '8px',
                              fontSize: '12px',
                              boxShadow: '0 4px 12px rgba(255,107,53,0.3)',
                              cursor: 'pointer'
                            }}
                          >
                            + ADD
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Tab Content: Reviews Tab Feed */}
      {activeTab === 'reviews' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '20px', color: '#FFF' }}>Customer Reviews ({restaurantReviews.length})</h3>
            <span className="badge badge-warning" style={{ fontSize: '13px', padding: '6px 12px' }}>★ {restaurant.avgRating} Overall</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {restaurantReviews.length === 0 ? (
              <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No reviews yet. Be the first to review after ordering!
              </div>
            ) : (
              restaurantReviews.map((review) => {
                // Find reviewer name
                const customer = users.find(u => u.id === review.customerId);
                return (
                  <div 
                    key={review.id}
                    className="glass-panel"
                    style={{
                      padding: '24px',
                      borderRadius: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                  >
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img 
                          src={customer?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'} 
                          alt="avatar" 
                          style={{ width: '40px', height: '40px', borderRadius: '50%' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFF' }}>{customer?.name || 'Gourmet Foodie'}</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '2px', color: 'var(--accent-secondary)' }}>
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />
                        ))}
                      </div>
                    </div>

                    {/* Comment */}
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      "{review.comment}"
                    </p>

                    {/* Review Images */}
                    {review.images && review.images.length > 0 && (
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {review.images.map((img, i) => (
                          <img key={i} src={img} alt="review" style={{ width: '100px', height: '80px', borderRadius: '10px', objectFit: 'cover' }} />
                        ))}
                      </div>
                    )}

                    {/* Owner Reply Box (if present) */}
                    {review.ownerReply ? (
                      <div 
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.01)',
                          borderLeft: '3px solid var(--accent-primary)',
                          borderRadius: '0 12px 12px 0',
                          padding: '12px 16px',
                          marginTop: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px'
                        }}
                      >
                        <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Response from Kitchen Owner
                        </span>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: '1.4' }}>
                          "{review.ownerReply}"
                        </p>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '12px', color: 'var(--text-muted)', gap: '4px', cursor: 'pointer' }}>
                        <ThumbsUp size={12} /> Helpful (2)
                      </div>
                    )}

                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 4. Tab Content: Info Tab */}
      {activeTab === 'info' && (
        <div className="glass-panel" style={{ padding: '30px', borderRadius: '24px', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Kitchen Location & Details</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: '1.6' }}>
              {restaurant.name} operates as a cloud kitchen delivering fresh meals. You can contact them directly or view their details below.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Address:</span>
              <span style={{ fontWeight: '600', color: '#FFF', textAlign: 'right' }}>{restaurant.addressLine}, {restaurant.city}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Contact Phone:</span>
              <span style={{ fontWeight: '600', color: '#FFF' }}>{restaurant.phone}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Kitchen Email:</span>
              <span style={{ fontWeight: '600', color: '#FFF' }}>{restaurant.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Operating Hours:</span>
              <span style={{ fontWeight: '600', color: 'var(--success)' }}>10:00 AM - 11:00 PM Daily</span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
         5. MODAL: FOOD ITEM CUSTOMIZATION
         ========================================================================= */}
      {customizingItem && (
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
              maxWidth: '480px',
              padding: '30px',
              borderRadius: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.9)'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Customize Item
                </span>
                <h3 style={{ fontSize: '22px', color: '#FFF' }}>{customizingItem.name}</h3>
              </div>
              <button 
                onClick={() => setCustomizingItem(null)} 
                style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Customization Option 1: Size Selection */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>Choose Portion Size</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {['Small', 'Medium', 'Large'].map((size) => {
                  let diffLabel = 'Standard price';
                  if (size === 'Large') diffLabel = '+₹100';
                  if (size === 'Small') diffLabel = '-₹40';

                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '10px',
                        backgroundColor: selectedSize === size ? 'rgba(255, 107, 53, 0.05)' : 'rgba(255,255,255,0.01)',
                        border: selectedSize === size ? '1px solid var(--accent-primary)' : '1px solid var(--border-light)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        color: selectedSize === size ? '#FFF' : 'var(--text-secondary)'
                      }}
                    >
                      <span style={{ fontSize: '14px', fontWeight: '600' }}>{size} Portion</span>
                      <span style={{ fontSize: '12px', color: selectedSize === size ? 'var(--accent-primary)' : 'var(--text-muted)' }}>{diffLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Customization Option 2: Add-ons / Toppings */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>Choose Gourmet Extra Add-ons (₹30 each)</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {['Extra Cheese', 'Jalapeños', 'Spiced Paneer', 'Fresh Avocado'].map((topping) => {
                  const isChecked = extraToppings.includes(topping);
                  return (
                    <button
                      key={topping}
                      onClick={() => handleToggleTopping(topping)}
                      style={{
                        padding: '10px',
                        borderRadius: '10px',
                        backgroundColor: isChecked ? 'rgba(255, 107, 53, 0.05)' : 'rgba(255,255,255,0.01)',
                        border: isChecked ? '1px solid var(--accent-primary)' : '1px solid var(--border-light)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        color: isChecked ? '#FFF' : 'var(--text-secondary)'
                      }}
                    >
                      <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: isChecked ? 'var(--accent-primary)' : 'transparent' }}>
                        {isChecked && <Check size={10} style={{ color: '#FFF' }} />}
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: '600' }}>{topping}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Add to Cart */}
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Calculated Subtotal</span>
                <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--accent-primary)' }}>
                  ₹{((customizingItem.discountPrice || customizingItem.price) + 
                     (selectedSize === 'Large' ? 100 : selectedSize === 'Small' ? -40 : 0) + 
                     (extraToppings.length * 30))}
                </span>
              </div>
              <button 
                onClick={handleConfirmAddToCart}
                className="btn-primary"
                style={{ padding: '12px 24px', borderRadius: '10px', fontSize: '14px' }}
              >
                Confirm Add To Cart
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// A simple utility to render SVG close button or close dialog
const X = ({ size, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);
