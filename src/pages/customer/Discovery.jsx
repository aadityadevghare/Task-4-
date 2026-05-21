import React, { useState, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { Star, Clock, Search, SlidersHorizontal, MapPin, X, ChevronRight, Utensils, Heart } from 'lucide-react';

export default function Discovery({ onSelectRestaurant, activeTab }) {
  const { restaurants, foodItems, currentUser, orders } = useQuickBite();

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('relevance'); // relevance, rating, time, price_low
  const [priceRange, setPriceRange] = useState(1000);
  const [minRating, setMinRating] = useState(0);
  const [dietaryFilter, setDietaryFilter] = useState('all'); // all, veg_only, non_veg_only
  const [underTimeLimit, setUnderTimeLimit] = useState(60);

  const cuisines = ['All', 'Indian', 'Italian', 'Chinese', 'Mexican', 'Continental'];

  // 1. Get unique cuisines and categories
  const cuisineIcons = {
    All: '🍽️',
    Indian: '🍛',
    Italian: '🍕',
    Chinese: '🍜',
    Mexican: '🌮',
    Continental: '🍔'
  };

  // 2. Filter & Sort Logic
  const filteredRestaurants = useMemo(() => {
    return restaurants
      .filter((r) => {
        // Search Term (Restaurant name or Cuisines)
        const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              r.cuisineTypes.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()));
        
        // Cuisine Select Button
        const matchesCuisine = selectedCuisine === 'All' || r.cuisineTypes.includes(selectedCuisine);

        // Filters Panel: Price Range
        const matchesPrice = r.minOrderAmount <= priceRange;

        // Filters Panel: Min Rating
        const matchesRating = r.avgRating >= minRating;

        // Filters Panel: Delivery Time Limit
        const matchesTime = r.avgDeliveryTime <= underTimeLimit;

        return matchesSearch && matchesCuisine && matchesPrice && matchesRating && matchesTime;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.avgRating - a.avgRating;
        if (sortBy === 'time') return a.avgDeliveryTime - b.avgDeliveryTime;
        if (sortBy === 'price_low') return a.minOrderAmount - b.minOrderAmount;
        return 0; // relevance
      });
  }, [restaurants, searchTerm, selectedCuisine, sortBy, priceRange, minRating, underTimeLimit]);

  // 3. User's previous orders for "Order Again" section
  const previousOrderedRestaurants = useMemo(() => {
    if (!currentUser) return [];
    const custOrders = orders.filter(o => o.customerId === currentUser.id && o.status === 'delivered');
    const restIds = [...new Set(custOrders.map(o => o.restaurantId))].slice(0, 3);
    return restaurants.filter(r => restIds.includes(r.id));
  }, [orders, currentUser, restaurants]);

  // Reset Filters
  const resetFilters = () => {
    setSortBy('relevance');
    setPriceRange(1000);
    setMinRating(0);
    setDietaryFilter('all');
    setUnderTimeLimit(60);
  };

  return (
    <div className="page-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '80px', marginTop: '10px' }}>
      
      {/* A. Dynamic Promo Banner Carousel */}
      <section 
        className="glass-panel"
        style={{
          height: '200px',
          borderRadius: '24px',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          padding: '0 40px',
          boxShadow: 'var(--accent-primary-glow)'
        }}
      >
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(90deg, rgba(13,13,13,0.9) 30%, transparent 80%), url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: -1
          }}
        ></div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '480px' }}>
          <span className="badge badge-primary">⚡ MONSOON FEASTIVAL</span>
          <h2 style={{ fontSize: '32px', fontFamily: 'var(--font-display)', color: '#FFF', lineHeight: '1.1' }}>
            Get Flat 50% Off On Gourmet Indian Outlets
          </h2>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Use code <strong style={{ color: 'var(--accent-primary)' }}>FEAST20</strong> | Min order ₹499
          </span>
        </div>
      </section>

      {/* B. "What's on your mind?" Cuisine Grid */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '20px', fontFamily: 'var(--font-display)', color: '#FFF' }}>What's on your mind?</h3>
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
          {cuisines.map((cuisine) => {
            const isSelected = selectedCuisine === cuisine;
            return (
              <button
                key={cuisine}
                onClick={() => setSelectedCuisine(cuisine)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  borderRadius: '99px',
                  backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--card-surface)',
                  border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-light)',
                  color: isSelected ? '#FFF' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  boxShadow: isSelected ? 'var(--accent-primary-glow)' : 'none',
                  flexShrink: 0,
                  transition: 'all 0.2s'
                }}
              >
                <span style={{ fontSize: '18px' }}>{cuisineIcons[cuisine]}</span>
                <span style={{ fontSize: '14px', fontWeight: '600' }}>{cuisine}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* C. "Order Again" - horizontal scrollable */}
      {previousOrderedRestaurants.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '20px', fontFamily: 'var(--font-display)', color: '#FFF' }}>Order Again</h3>
          <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '10px' }}>
            {previousOrderedRestaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                onClick={() => onSelectRestaurant(restaurant.id)}
                className="glass-card"
                style={{
                  width: '260px',
                  padding: '12px',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  flexShrink: 0,
                  cursor: 'pointer'
                }}
              >
                <img 
                  src={restaurant.coverImageUrl} 
                  alt={restaurant.name} 
                  style={{ width: '60px', height: '60px', borderRadius: '12px', objectFit: 'cover' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {restaurant.name}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    Last ordered: 3 days ago
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--accent-primary)', fontWeight: '600', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '2px' }}>
                    Quick Re-order <ChevronRight size={10} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* D. Main Listing and Filters Panel Row */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Sorting / Filter Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: '22px', fontFamily: 'var(--font-display)', color: '#FFF' }}>
              {selectedCuisine === 'All' ? 'All Gourmet Restaurants' : `${selectedCuisine} Hotspots`}
            </h3>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {filteredRestaurants.length} premium kitchens near you
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '10px 16px',
                borderRadius: '12px',
                backgroundColor: 'var(--card-surface)',
                border: '1px solid var(--border-light)',
                color: 'var(--text-primary)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="time">Sort: Delivery Time</option>
              <option value="price_low">Sort: Min Order Price</option>
            </select>

            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '12px',
                backgroundColor: showFilters ? 'var(--accent-primary)' : 'var(--card-surface)',
                border: showFilters ? '1px solid var(--accent-primary)' : '1px solid var(--border-light)',
                color: showFilters ? '#FFF' : 'var(--text-primary)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <SlidersHorizontal size={16} /> Filters
            </button>
          </div>
        </div>

        {/* Collapsible Filters drawer */}
        {showFilters && (
          <div 
            className="glass-panel page-fade-in"
            style={{
              padding: '24px',
              borderRadius: '20px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '30px',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.05)'
            }}
          >
            {/* Column 1: Min Rating */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>Minimum Rating</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[0, 3.5, 4.0, 4.5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setMinRating(star)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      backgroundColor: minRating === star ? 'rgba(255, 107, 53, 0.1)' : 'rgba(0,0,0,0.2)',
                      border: minRating === star ? '1px solid var(--accent-primary)' : '1px solid var(--border-light)',
                      color: minRating === star ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    {star === 0 ? 'Any' : `${star}★+`}
                  </button>
                ))}
              </div>
            </div>

            {/* Column 2: Max Delivery Time */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', color: '#FFF' }}>
                <span>Delivery Time</span>
                <span style={{ color: 'var(--accent-primary)' }}>Under {underTimeLimit} min</span>
              </div>
              <input 
                type="range" 
                min="20" 
                max="60" 
                value={underTimeLimit}
                onChange={(e) => setUnderTimeLimit(Number(e.target.value))}
                style={{ accentColor: 'var(--accent-primary)', width: '100%', cursor: 'pointer' }}
              />
            </div>

            {/* Column 3: Min Order Amount limit */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', color: '#FFF' }}>
                <span>Minimum Order Amount</span>
                <span style={{ color: 'var(--accent-primary)' }}>Under ₹{priceRange}</span>
              </div>
              <input 
                type="range" 
                min="200" 
                max="1000" 
                step="50"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                style={{ accentColor: 'var(--accent-primary)', width: '100%', cursor: 'pointer' }}
              />
            </div>

            {/* Bottom Panel Actions */}
            <div style={{ gridColumn: 'span 3', display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
              <button onClick={resetFilters} style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                Reset Filters
              </button>
              <button 
                onClick={() => setShowFilters(false)}
                className="btn-primary"
                style={{ padding: '6px 16px', fontSize: '12px', borderRadius: '8px' }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Restaurant Cards Grid */}
        {filteredRestaurants.length === 0 ? (
          <div style={{ padding: '60px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <Utensils size={48} style={{ color: 'var(--text-muted)' }} />
            <h4 style={{ fontSize: '18px', color: '#FFF' }}>No Restaurants Match Your Criteria</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '340px' }}>
              Try broadening your filters, choosing a different cuisine category, or clearing search.
            </p>
            <button onClick={resetFilters} className="btn-orange-outline">
              Clear All Filters
            </button>
          </div>
        ) : (
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '24px'
            }}
          >
            {filteredRestaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                onClick={() => onSelectRestaurant(restaurant.id)}
                className="glass-card"
                style={{
                  borderRadius: '24px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '350px'
                }}
              >
                {/* Image & rating overlay */}
                <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
                  <img 
                    src={restaurant.coverImageUrl} 
                    alt={restaurant.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
                    onMouseOver={(e) => e.target.style.transform = 'scale(1.08)'}
                    onMouseOut={(e) => e.target.style.transform = 'scale(1.0)'}
                  />
                  {/* Heart wishlist toggle overlay */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      // Wishlist mock toggle
                    }}
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.5)',
                      backdropFilter: 'blur(4px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF'
                    }}
                  >
                    <Heart size={16} />
                  </button>

                  <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px' }}>
                    <span className="badge badge-warning" style={{ backgroundColor: '#FF6B35', border: 'none', color: '#FFF' }}>
                      ★ {restaurant.avgRating}
                    </span>
                    <span className="badge badge-success" style={{ backgroundColor: '#00C896', border: 'none', color: '#FFF' }}>
                      {restaurant.avgDeliveryTime} min
                    </span>
                  </div>
                </div>

                {/* Details Footer */}
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyBetween: 'space-between', flexGrow: 1 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '18px', fontWeight: '700', color: '#FFF' }}>{restaurant.name}</span>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                      {restaurant.cuisineTypes.join(' • ')}
                    </span>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {restaurant.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '12px', marginTop: '12px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      Min: <strong style={{ color: 'var(--text-primary)' }}>₹{restaurant.minOrderAmount}</strong>
                    </span>
                    <span style={{ fontSize: '13px', color: 'var(--accent-primary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '2px' }}>
                      View Menu <ChevronRight size={14} />
                    </span>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
