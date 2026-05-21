import React, { useState, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { Settings, MapPin, Phone, Mail, Award, Check } from 'lucide-react';

export default function ProfileSettings() {
  const { currentUser, restaurants, updateRestaurantProfile } = useQuickBite();

  const restaurant = useMemo(() => {
    return restaurants.find(r => r.ownerId === currentUser.id);
  }, [restaurants, currentUser]);

  const [name, setName] = useState(restaurant?.name || '');
  const [desc, setDesc] = useState(restaurant?.description || '');
  const [phone, setPhone] = useState(restaurant?.phone || '');
  const [email, setEmail] = useState(restaurant?.email || '');
  const [coverImg, setCoverImg] = useState(restaurant?.coverImageUrl || '');
  const [isOpen, setIsOpen] = useState(restaurant?.isOpen || false);

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    if (!restaurant) return;

    updateRestaurantProfile(restaurant.id, {
      name,
      description: desc,
      phone,
      email,
      coverImageUrl: coverImg,
      isOpen
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  if (!restaurant) return null;

  return (
    <div className="page-fade-in" style={{ maxWidth: '680px', margin: '10px auto 80px auto' }}>
      <div className="glass-panel" style={{ padding: '40px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '24px', color: '#FFF' }}>Outlet Profile Settings</h2>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Configure public menus, alerts, and hours.</span>
          </div>
          <span className="badge badge-primary">Outlet verified</span>
        </div>

        {saveSuccess && (
          <div style={{ padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(0, 200, 150, 0.1)', border: '1px solid rgba(0, 200, 150, 0.25)', color: 'var(--success)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={16} /> Changes saved successfully!
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Active Operating Status Toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '14px', fontWeight: '700', color: '#FFF' }}>Kitchen Storefront Status</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Toggle Closed to block new customer checkout orders.</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: isOpen ? '#00C89620' : 'rgba(255,255,255,0.02)',
                border: `1.5px solid ${isOpen ? '#00C896' : 'var(--border-light)'}`,
                color: isOpen ? '#00C896' : 'var(--text-secondary)',
                fontWeight: '800',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              {isOpen ? '🟢 ACTIVE OPEN' : '🔴 CLOSED'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Restaurant Outlet Name</label>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              required
              style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Headline Description</label>
            <textarea 
              value={desc}
              onChange={e => setDesc(e.target.value)}
              style={{ width: '100%', height: '80px', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px', resize: 'none' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Contact Phone Number</label>
              <input 
                type="tel" 
                value={phone}
                onChange={e => setPhone(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Kitchen Support Email</label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
              />
            </div>
          </div>

          {/* Unsplash preset cover images chooser */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Select Theme Background Cover</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {[
                'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600', // meat
                'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600', // interior
                'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600', // chef
                'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600'  // dining
              ].map((img, i) => (
                <div 
                  key={i}
                  onClick={() => setCoverImg(img)}
                  style={{
                    height: '60px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: coverImg === img ? '2px solid var(--accent-primary)' : '2px solid transparent'
                  }}
                >
                  <img src={img} alt="seed" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '14px', fontWeight: '700', marginTop: '10px' }}
          >
            Save Outlet Changes
          </button>

        </form>

      </div>
    </div>
  );
}
