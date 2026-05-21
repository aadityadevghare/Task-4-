import React, { useState, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { 
  PlusCircle, Trash2, Edit2, Sliders, CheckCircle2, 
  Eye, Compass, Award, Tag, Sparkles, X, Plus, AlertCircle
} from 'lucide-react';

export default function MenuCRUD() {
  const { 
    currentUser, 
    restaurants, 
    categories, 
    foodItems, 
    addCategory, 
    deleteCategory, 
    addFoodItem, 
    updateFoodItem, 
    deleteFoodItem 
  } = useQuickBite();

  // Find owner restaurant
  const restaurant = useMemo(() => {
    return restaurants.find(r => r.ownerId === currentUser.id);
  }, [restaurants, currentUser]);

  const restCategories = useMemo(() => {
    if (!restaurant) return [];
    return categories.filter(c => c.restaurantId === restaurant.id);
  }, [categories, restaurant]);

  const restItems = useMemo(() => {
    if (!restaurant) return [];
    return foodItems.filter(f => f.restaurantId === restaurant.id);
  }, [foodItems, restaurant]);

  // UI Panel states
  const [showCatForm, setShowCatForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  
  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Item Form (for create and edit)
  const [editingItem, setEditingItem] = useState(null); // null if creating
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDiscountPrice, setItemDiscountPrice] = useState('');
  const [itemCategoryId, setItemCategoryId] = useState('');
  const [itemFoodType, setItemFoodType] = useState('veg'); // veg, nonveg
  const [itemIsBestseller, setItemIsBestseller] = useState(false);
  const [itemImage, setItemImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500');

  // Search Filter
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!catName) return;
    addCategory(restaurant.id, catName, catDesc);
    setCatName('');
    setCatDesc('');
    setShowCatForm(false);
  };

  const handleOpenCreateItem = () => {
    setEditingItem(null);
    setItemName('');
    setItemDesc('');
    setItemPrice('');
    setItemDiscountPrice('');
    setItemCategoryId(restCategories[0]?.id || '');
    setItemFoodType('veg');
    setItemIsBestseller(false);
    setItemImage('https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500');
    setShowItemForm(true);
  };

  const handleOpenEditItem = (item) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemDesc(item.description);
    setItemPrice(item.price);
    setItemDiscountPrice(item.discountPrice || '');
    setItemCategoryId(item.categoryId);
    setItemFoodType(item.foodType);
    setItemIsBestseller(item.isBestseller || false);
    setItemImage(item.imageUrls[0]);
    setShowItemForm(true);
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!itemName || !itemPrice || !itemCategoryId) {
      alert('All fields are required.');
      return;
    }

    const itemData = {
      categoryId: itemCategoryId,
      name: itemName,
      description: itemDesc,
      price: Number(itemPrice),
      discountPrice: itemDiscountPrice ? Number(itemDiscountPrice) : null,
      foodType: itemFoodType,
      isBestseller: itemIsBestseller,
      imageUrls: [itemImage]
    };

    if (editingItem) {
      updateFoodItem(editingItem.id, itemData);
    } else {
      addFoodItem(restaurant.id, itemData);
    }

    setShowItemForm(false);
  };

  const filteredItems = useMemo(() => {
    return restItems.filter(item => {
      return selectedCatFilter === 'all' || item.categoryId === selectedCatFilter;
    });
  }, [restItems, selectedCatFilter]);

  if (!restaurant) return null;

  return (
    <div className="page-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '30px', paddingBottom: '80px', marginTop: '10px' }}>
      
      {/* LEFT PANEL: CATEGORIES CRUD */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '15px', fontWeight: '700', color: '#FFF' }}>Categories Manager</span>
            <button 
              onClick={() => setShowCatForm(!showCatForm)}
              style={{ color: 'var(--accent-primary)', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
            >
              {showCatForm ? 'Cancel' : '+ Add New'}
            </button>
          </div>

          {/* Add Category Form */}
          {showCatForm && (
            <form onSubmit={handleCreateCategory} className="glass-panel" style={{ padding: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: 'rgba(0,0,0,0.2)' }}>
              <input 
                type="text" 
                placeholder="Category name (e.g. Mains, Starters)" 
                value={catName}
                onChange={e => setCatName(e.target.value)}
                required
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
              />
              <input 
                type="text" 
                placeholder="Brief category tagline" 
                value={catDesc}
                onChange={e => setCatDesc(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
              />
              <button type="submit" className="btn-primary" style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '12px', alignSelf: 'flex-end' }}>
                Save Category
              </button>
            </form>
          )}

          {/* Category List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {restCategories.length === 0 ? (
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>No categories added. Please add one first to group food items.</span>
            ) : (
              restCategories.map(cat => (
                <div 
                  key={cat.id} 
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>{cat.name}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{cat.description || 'Gourmet selections'}</span>
                  </div>
                  <button 
                    onClick={() => deleteCategory(cat.id)}
                    style={{ color: 'var(--error)', cursor: 'pointer' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

        </div>
      </div>

      {/* RIGHT PANEL: FOOD ITEMS CRUD */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '18px', color: '#FFF' }}>Dishes / Food Menu List</h3>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Manage outlet menu cards and prices.</span>
            </div>
            
            <button 
              onClick={handleOpenCreateItem}
              className="btn-primary"
              style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={16} /> Add Food Item
            </button>
          </div>

          {/* Quick Filter Categories row */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
            <button
              onClick={() => setSelectedCatFilter('all')}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: '600',
                backgroundColor: selectedCatFilter === 'all' ? 'var(--accent-secondary)' : 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-light)',
                color: '#FFF',
                cursor: 'pointer'
              }}
            >
              All Dishes ({restItems.length})
            </button>
            {restCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCatFilter(cat.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontWeight: '600',
                  backgroundColor: selectedCatFilter === cat.id ? 'var(--accent-secondary)' : 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-light)',
                  color: '#FFF',
                  cursor: 'pointer'
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Grid list of dishes */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {filteredItems.length === 0 ? (
              <div style={{ gridColumn: 'span 2', padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No dishes created inside this category.
              </div>
            ) : (
              filteredItems.map(item => {
                const itemCat = categories.find(c => c.id === item.categoryId);
                return (
                  <div
                    key={item.id}
                    style={{
                      padding: '16px',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center',
                      position: 'relative'
                    }}
                  >
                    <img src={item.imageUrls[0]} alt={item.name} style={{ width: '70px', height: '70px', borderRadius: '10px', objectFit: 'cover' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span 
                          style={{ 
                            width: '10px', 
                            height: '10px', 
                            border: `2px solid ${item.foodType === 'veg' ? '#00C896' : '#FF4C4C'}`, 
                            display: 'inline-block',
                            borderRadius: '3px'
                          }}
                        ></span>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                      </div>
                      
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{itemCat?.name}</span>
                      
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '6px' }}>
                        <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--accent-primary)' }}>₹{item.price}</span>
                        {item.discountPrice && <span style={{ fontSize: '11px', textDecoration: 'line-through', color: 'var(--text-muted)' }}>₹{item.discountPrice}</span>}
                      </div>
                    </div>

                    {/* Float controls */}
                    <div style={{ display: 'flex', gap: '8px', position: 'absolute', top: '10px', right: '10px' }}>
                      <button 
                        onClick={() => handleOpenEditItem(item)}
                        style={{ color: 'var(--text-secondary)', padding: '4px', cursor: 'pointer' }}
                      >
                        <Edit2 size={12} />
                      </button>
                      <button 
                        onClick={() => deleteFoodItem(item.id)}
                        style={{ color: 'var(--error)', padding: '4px', cursor: 'pointer' }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>
      </div>

      {/* =========================================================================
         MODAL: EDIT/CREATE FOOD ITEM
         ========================================================================= */}
      {showItemForm && (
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
          <form 
            onSubmit={handleSaveItem}
            className="glass-panel page-fade-in"
            style={{
              width: '100%',
              maxWidth: '460px',
              padding: '30px',
              borderRadius: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px', color: '#FFF' }}>{editingItem ? 'Edit Dish details' : 'Add Food Item'}</h3>
              <button type="button" onClick={() => setShowItemForm(false)} style={{ color: 'var(--text-secondary)' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Dish Name</label>
              <input 
                type="text" 
                value={itemName}
                onChange={e => setItemName(e.target.value)}
                required
                style={{ width: '100%', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Description</label>
              <textarea 
                value={itemDesc}
                onChange={e => setItemDesc(e.target.value)}
                style={{ width: '100%', height: '60px', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px', resize: 'none' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Base Price (₹)</label>
                <input 
                  type="number" 
                  value={itemPrice}
                  onChange={e => setItemPrice(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Category</label>
                <select
                  value={itemCategoryId}
                  onChange={e => setItemCategoryId(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--card-surface)', border: '1px solid var(--border-light)', color: '#FFF', fontSize: '13px' }}
                >
                  <option value="">Select Category...</option>
                  {restCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Diet Food Type</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['veg', 'nonveg'].map(type => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setItemFoodType(type)}
                      style={{
                        flexGrow: 1,
                        padding: '8px 0',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: '700',
                        backgroundColor: itemFoodType === type ? (type === 'veg' ? '#00C89620' : '#FF4C4C20') : 'rgba(255,255,255,0.01)',
                        border: itemFoodType === type ? `1px solid ${type === 'veg' ? '#00C896' : '#FF4C4C'}` : '1px solid var(--border-light)',
                        color: '#FFF',
                        cursor: 'pointer'
                      }}
                    >
                      {type === 'veg' ? 'Veg' : 'Non-Veg'}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Promotional highlight</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '36px', cursor: 'pointer', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  <input 
                    type="checkbox" 
                    checked={itemIsBestseller} 
                    onChange={e => setItemIsBestseller(e.target.checked)}
                    style={{ accentColor: 'var(--accent-primary)' }}
                  /> Bestseller badge
                </label>
              </div>
            </div>

            {/* Quick pre-seeded gourmet images list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Select Gourmet Cover Art</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {[
                  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500', // pizza
                  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500', // burger
                  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500', // salad
                  'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500'  // dessert
                ].map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt="seed"
                    onClick={() => setItemImage(img)}
                    style={{
                      width: '60px',
                      height: '50px',
                      borderRadius: '6px',
                      objectFit: 'cover',
                      cursor: 'pointer',
                      border: itemImage === img ? '2px solid var(--accent-primary)' : '2px solid transparent'
                    }}
                  />
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ padding: '12px', borderRadius: '8px', fontSize: '13px', marginTop: '10px' }}>
              Save Dish Item
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
