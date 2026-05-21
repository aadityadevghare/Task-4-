import React, { createContext, useContext, useState, useEffect } from 'react';

// Create Contexts
const QuickBiteContext = createContext(null);

// =========================================================================
// 1. SEED DATA GENERATORS & CONSTANTS
// =========================================================================

const CUISINES = ['Indian', 'Italian', 'Chinese', 'Mexican', 'Continental'];

const ADJECTIVES = ['Sizzling', 'Golden', 'Creamy', 'Spicy', 'Crispy', 'Classic', 'Royal', 'Gourmet', 'Rustic', 'Fresh'];
const DISH_NOUNS = ['Tikka', 'Platter', 'Curry', 'Noodles', 'Pizza', 'Burger', 'Taco', 'Salad', 'Rolls', 'Dessert'];

// Image maps (high-quality Unsplash food search query keywords to ensure perfect placeholders)
const FOOD_IMAGES = {
  pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  indian: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  chinese: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  mexican: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  dessert: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  beverage: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  healthy: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
};

const RESTAURANT_IMAGES = [
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1428515613728-6b4607e44363?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
];

// 1.1 Helper to generate random UUIDs
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

// 1.2 Generate Users Seed
const generateUsersSeed = () => {
  const users = [
    {
      id: 'admin-1',
      name: 'Super Admin',
      email: 'admin@quickbite.app',
      phone: '+919999999999',
      password: 'Admin@123', // stored plain for mock auth comparison
      role: 'admin',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=admin',
      isVerified: true,
      isActive: true,
      loyaltyPoints: 0,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'owner-1',
      name: 'Elena Rostova',
      email: 'elena@restaurant.com',
      phone: '+919876543210',
      password: 'Password@123',
      role: 'restaurant_owner',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=elena',
      isVerified: true,
      isActive: true,
      createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'owner-2',
      name: 'Marcus Sterling',
      email: 'marcus@restaurant.com',
      phone: '+919876543211',
      password: 'Password@123',
      role: 'restaurant_owner',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=marcus',
      isVerified: true,
      isActive: true,
      createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'delivery-1',
      name: 'Rohan Sharma',
      email: 'rohan@delivery.com',
      phone: '+918888888881',
      password: 'Password@123',
      role: 'delivery_partner',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rohan',
      isVerified: true,
      isActive: true,
      deliveryStatus: 'available', // available, busy, offline
      rating: 4.85,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'delivery-2',
      name: 'Sam Wilson',
      email: 'sam@delivery.com',
      phone: '+918888888882',
      password: 'Password@123',
      role: 'delivery_partner',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sam',
      isVerified: true,
      isActive: true,
      deliveryStatus: 'available',
      rating: 4.62,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'delivery-3',
      name: 'Aarif Khan',
      email: 'aarif@delivery.com',
      phone: '+918888888883',
      password: 'Password@123',
      role: 'delivery_partner',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aarif',
      isVerified: true,
      isActive: true,
      deliveryStatus: 'offline',
      rating: 4.91,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  // Generate 20 Customers
  const customerNames = [
    'Aaditya Devghare', 'Priya Patel', 'Rahul Nair', 'Sneha Reddy', 'Amit Sharma', 
    'Anjali Gupta', 'Vikram Singh', 'Neha Verma', 'Kabir Malhotra', 'Riya Sen', 
    'Arjun Mehta', 'Kavita Joshi', 'Devendra Patil', 'Meera Iyer', 'Rohan Das', 
    'Pooja Rao', 'Karan Khanna', 'Tanvi Shah', 'Yash Deshmukh', 'Aditi Kulkarni'
  ];

  customerNames.forEach((name, idx) => {
    const firstName = name.split(' ')[0].toLowerCase();
    users.push({
      id: `customer-${idx + 1}`,
      name,
      email: `${firstName}@example.com`,
      phone: `+9198100200${idx < 10 ? '0' + idx : idx}`,
      password: 'Password@123',
      role: 'customer',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}`,
      isVerified: true,
      isActive: true,
      loyaltyPoints: Math.floor(Math.random() * 800) + 150,
      referralCode: `QB${firstName.substring(0, 4).toUpperCase()}${100 + idx}`,
      referredBy: idx > 5 ? `customer-${(idx % 5) + 1}` : null,
      createdAt: new Date(Date.now() - (45 - idx) * 24 * 60 * 60 * 1000).toISOString()
    });
  });

  return users;
};

// 1.3 Generate Addresses Seed
const generateAddressesSeed = () => {
  const addresses = [];
  for (let i = 1; i <= 20; i++) {
    addresses.push({
      id: `address-${i}-home`,
      userId: `customer-${i}`,
      label: 'Home',
      addressLine: `${101 + i}, Skyline Apartments, Linking Road, Bandra West`,
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
      latitude: 19.0544 + (Math.random() - 0.5) * 0.02,
      longitude: 72.8402 + (Math.random() - 0.5) * 0.02,
      isDefault: true
    });
    addresses.push({
      id: `address-${i}-work`,
      userId: `customer-${i}`,
      label: 'Work',
      addressLine: `Floor 12, Naman Centre, G-Block, Bandra Kurla Complex`,
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400051',
      latitude: 19.0607 + (Math.random() - 0.5) * 0.02,
      longitude: 72.8631 + (Math.random() - 0.5) * 0.02,
      isDefault: false
    });
  }
  return addresses;
};

// 1.4 Generate Restaurants Seed (10 restaurants across 5 cuisines)
const generateRestaurantsSeed = () => {
  const names = [
    { name: 'Pizzaria Bella', cuisine: 'Italian', owner: 'owner-1' },
    { name: 'The Saffron Table', cuisine: 'Indian', owner: 'owner-1' },
    { name: 'Golden Dragon', cuisine: 'Chinese', owner: 'owner-1' },
    { name: 'Cantina El Sol', cuisine: 'Mexican', owner: 'owner-1' },
    { name: 'Le Bistro Cafe', cuisine: 'Continental', owner: 'owner-1' },
    
    { name: 'Curry Palace', cuisine: 'Indian', owner: 'owner-2' },
    { name: 'Burger Craft', cuisine: 'Continental', owner: 'owner-2' },
    { name: 'Sushi Zen Japanese', cuisine: 'Chinese', owner: 'owner-2' }, // Clumped under Chinese/Asian discovery tag
    { name: 'Taco Loco Bar', cuisine: 'Mexican', owner: 'owner-2' },
    { name: 'Trattoria Romano', cuisine: 'Italian', owner: 'owner-2' }
  ];

  return names.map((r, idx) => {
    return {
      id: `restaurant-${idx + 1}`,
      ownerId: r.owner,
      name: r.name,
      description: `Premium gourmet ${r.cuisine} cuisine serving fresh handcrafted culinary delicacies prepared by Master Chefs. Free delivery for first order.`,
      logoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(r.name)}&backgroundColor=FF6B35`,
      coverImageUrl: RESTAURANT_IMAGES[idx],
      addressLine: `${24 + idx}, Hill Road, Bandra West`,
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
      latitude: 19.0580 + (Math.random() - 0.5) * 0.03,
      longitude: 72.8350 + (Math.random() - 0.5) * 0.03,
      phone: `+91983004000${idx}`,
      email: `contact@${r.name.toLowerCase().replace(/\s+/g, '')}.com`,
      cuisineTypes: [r.cuisine, 'Gourmet', 'Fast Food'],
      avgDeliveryTime: 20 + Math.floor(Math.random() * 25), // 20 - 45 mins
      minOrderAmount: 200 + (idx % 3) * 50, // 200, 250, 300
      deliveryRadiusKm: 5.5 + idx * 0.5,
      commissionRate: 15.00, // 15% platform commission
      avgRating: Number((4.1 + Math.random() * 0.8).toFixed(2)),
      totalReviews: 24 + idx * 8,
      isOpen: true,
      isApproved: true,
      isActive: true,
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
    };
  });
};

// 1.5 Generate Menu Categories & Food Items Seed (5 items per restaurant = 50 dishes total)
const generateMenuDataSeed = (restaurants) => {
  const categories = [];
  const foodItems = [];

  const dishTemplates = {
    Indian: [
      { name: 'Butter Chicken Masala', desc: 'Tender chicken simmered in rich creamy tomato butter sauce with cashew paste.', price: 340, veg: false, img: FOOD_IMAGES.indian },
      { name: 'Paneer Makhani Lababdar', desc: 'Soft cottage cheese chunks cooked in spiced rich tomato-onion-cashew gravy.', price: 290, veg: true, img: FOOD_IMAGES.indian },
      { name: 'Dal Makhani Heritage', desc: 'Slow cooked black lentils with cream and spices overnight, finished with butter.', price: 220, veg: true, img: FOOD_IMAGES.indian },
      { name: 'Awadhi Mutton Biryani', desc: 'Fragrant basmati rice layered with juicy marinated mutton and saffron aroma.', price: 420, veg: false, img: FOOD_IMAGES.indian },
      { name: 'Garlic Garlic Butter Naan', desc: 'Traditional leavened clay-oven flatbread brushed generously with butter and garlic.', price: 70, veg: true, img: FOOD_IMAGES.indian }
    ],
    Italian: [
      { name: 'Margherita Classica Pizza', desc: 'Woodfired sourdough topped with San Marzano tomatoes, fresh buffalo mozzarella, and basil leaf.', price: 280, veg: true, img: FOOD_IMAGES.pizza },
      { name: 'Truffle Mushroom Fettuccine', desc: 'Fresh homemade fettuccine tossed with wild porcini mushrooms, black truffle paste, and parmesan cream.', price: 380, veg: true, img: FOOD_IMAGES.pizza },
      { name: 'Woodfired Pepperoni Feast Pizza', desc: 'Spicy Italian pork pepperoni, dry mozzarella, oregano, and marinara sauce base.', price: 420, veg: false, img: FOOD_IMAGES.pizza },
      { name: 'Tuscan Creamy Chicken Lasagna', desc: 'Layered sheet pasta stuffed with minced chicken, spinach, béchamel, and fresh herbs.', price: 360, veg: false, img: FOOD_IMAGES.pizza },
      { name: 'Premium Classic Tiramisu', desc: 'Ladyfinger cookies soaked in espresso, layered with whipped mascarpone cocoa dust.', price: 190, veg: true, img: FOOD_IMAGES.dessert }
    ],
    Chinese: [
      { name: 'Kung Pao Chicken Crunch', desc: 'Diced chicken stir-fried with peanuts, crunchy bell peppers, and dried red chilies in sweet-savory sauce.', price: 310, veg: false, img: FOOD_IMAGES.chinese },
      { name: 'Wild Mushroom Schezwan Noodles', desc: 'Spicy hand-pulled noodles tossed with shredded vegetables and rich fiery Schezwan chili paste.', price: 240, veg: true, img: FOOD_IMAGES.chinese },
      { name: 'Steamed Crystal Veg Dimsums', desc: 'Translucent steamed parcels stuffed with water chestnuts, baby corn, broccoli, and light soy dip.', price: 210, veg: true, img: FOOD_IMAGES.chinese },
      { name: 'Crispy Honey Chili Potatoes', desc: 'Crispy fried potato fingers coated in sticky honey chili syrup and roasted sesame seeds.', price: 180, veg: true, img: FOOD_IMAGES.chinese },
      { name: 'Classic Chili Garlic Fried Rice', desc: 'Wok-tossed aromatic jasmine rice with burnt garlic, red chilies, and scallions.', price: 220, veg: true, img: FOOD_IMAGES.chinese }
    ],
    Mexican: [
      { name: 'Smoked Chicken Quesadilla', desc: 'Grilled flour tortilla loaded with shredded fajita chicken, sweet corn, jalapeños, and blended cheese.', price: 280, veg: false, img: FOOD_IMAGES.mexican },
      { name: 'Loaded Guacamole & Nachos', desc: 'Crispy corn tortilla chips served with fresh chunky Haas avocado guacamole and spicy pico de gallo.', price: 190, veg: true, img: FOOD_IMAGES.mexican },
      { name: 'Sizzling Chipotle Veg Tacos', desc: 'Soft corn tortillas filled with charred black beans, corn salsa, chipotle aioli, and feta crumbles.', price: 210, veg: true, img: FOOD_IMAGES.mexican },
      { name: 'Baja Fish Tacos Delicacy', desc: 'Crispy beer-battered fish fillets in flour tortillas with shredded cabbage slaw and cilantro lime cream.', price: 320, veg: false, img: FOOD_IMAGES.mexican },
      { name: 'Churros with Caramel Glaze', desc: 'Crispy fried Mexican pastry dough rolled in cinnamon sugar, served with warm dulce de leche.', price: 160, veg: true, img: FOOD_IMAGES.dessert }
    ],
    Continental: [
      { name: 'QuickBite Smashed Beef Burger', desc: 'Double smashed grass-fed beef patties, cheddar slices, house pickles, and secret burger sauce in brioche.', price: 340, veg: false, img: FOOD_IMAGES.burger },
      { name: 'Crispy Peri-Peri Chicken Wings', desc: 'Golden-fried chicken wings tossed in fiery African peri-peri glaze, served with garlic dip.', price: 260, veg: false, img: FOOD_IMAGES.burger },
      { name: 'Healthy Greek Avocado Salad', desc: 'Mixed baby greens, Hass avocados, kalamata olives, heirloom cherry tomatoes, cucumber, feta crumbles, and red wine vinaigrette.', price: 240, veg: true, img: FOOD_IMAGES.healthy },
      { name: 'Grilled Norwegian Salmon Fillet', desc: 'Char-grilled salmon served over buttered asparagus, baby potatoes, and lemon butter emulsion.', price: 540, veg: false, img: FOOD_IMAGES.healthy },
      { name: 'Signature Cold Brew Coffee', desc: '18-hour slow steeped specialty Arabica cold brew, poured over block ice with vanilla syrup.', price: 140, veg: true, img: FOOD_IMAGES.beverage }
    ]
  };

  restaurants.forEach((restaurant) => {
    // 2 Categories per restaurant
    const cat1Id = `cat-${restaurant.id}-mains`;
    const cat2Id = `cat-${restaurant.id}-sides`;

    categories.push({
      id: cat1Id,
      restaurantId: restaurant.id,
      name: 'Signature Mains',
      description: 'Masterfully prepared main course delicacies.',
      displayOrder: 0,
      isActive: true
    });
    categories.push({
      id: cat2Id,
      restaurantId: restaurant.id,
      name: 'Accompaniments & Desserts',
      description: 'Complete your feast with our tasty add-ons.',
      displayOrder: 1,
      isActive: true
    });

    // Pick templates based on main cuisine type
    const templateCuisine = restaurant.cuisineTypes[0]; // Indian, Italian, Chinese, etc.
    const items = dishTemplates[templateCuisine] || dishTemplates['Indian'];

    items.forEach((item, index) => {
      const isMain = index < 3; // first 3 are mains
      foodItems.push({
        id: `food-${restaurant.id}-${index + 1}`,
        restaurantId: restaurant.id,
        categoryId: isMain ? cat1Id : cat2Id,
        name: item.name,
        description: item.desc,
        price: item.price,
        discountPrice: index === 0 ? Math.floor(item.price * 0.85) : null, // 15% discount on the first item
        imageUrls: [item.img],
        foodType: item.veg ? 'veg' : 'non_veg',
        prepTime: 15 + (index * 4), // 15 - 30 mins
        isAvailable: true,
        isBestseller: index === 0 || index === 2,
        avgRating: Number((4.2 + Math.random() * 0.7).toFixed(2)),
        totalOrders: 32 + (index * 12),
        tags: [templateCuisine.toLowerCase(), isMain ? 'main' : 'side'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });
  });

  return { categories, foodItems };
};

// 1.6 Seed Coupons
const COUPONS_SEED = [
  { id: 'c-1', code: 'WELCOME50', description: 'Get 50% off on your first order! Max discount ₹150', discountType: 'percentage', discountValue: 50, minOrderAmount: 199, maxDiscount: 150, usageLimit: 1000, usageCount: 42, perUserLimit: 1, applicableTo: 'first_order', isActive: true, validUntil: '2026-12-31' },
  { id: 'c-2', code: 'FEAST20', description: 'Enjoy 20% off on premium dining. Max discount ₹200', discountType: 'percentage', discountValue: 20, minOrderAmount: 499, maxDiscount: 200, usageLimit: 5000, usageCount: 213, perUserLimit: 5, applicableTo: 'all', isActive: true, validUntil: '2026-08-31' },
  { id: 'c-3', code: 'FREEDEL', description: 'Free delivery on orders above ₹299', discountType: 'free_delivery', discountValue: 0, minOrderAmount: 299, maxDiscount: 40, usageLimit: 2000, usageCount: 88, perUserLimit: 3, applicableTo: 'all', isActive: true, validUntil: '2026-09-30' },
  { id: 'c-4', code: 'SAVE100', description: 'Flat ₹100 discount on orders above ₹599', discountType: 'fixed_amount', discountValue: 100, minOrderAmount: 599, maxDiscount: 100, usageLimit: 3000, usageCount: 145, perUserLimit: 2, applicableTo: 'all', isActive: true, validUntil: '2026-07-31' },
  { id: 'c-5', code: 'LOYAL10', description: 'Loyalty special: Flat 10% off. No max limit!', discountType: 'percentage', discountValue: 10, minOrderAmount: 250, maxDiscount: 500, usageLimit: 10000, usageCount: 650, perUserLimit: 10, applicableTo: 'all', isActive: true, validUntil: '2027-01-01' }
];

// 1.7 Programmatic 30 Days of Historical Orders Generator
const generateOrdersHistorySeed = (users, restaurants, foodItems) => {
  const orders = [];
  const customers = users.filter(u => u.role === 'customer');
  const drivers = users.filter(u => u.role === 'delivery_partner');

  const startMs = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const nowMs = Date.now();

  const statuses = ['delivered', 'delivered', 'delivered', 'delivered', 'cancelled']; // 80% delivered, 20% cancelled
  const cancelReasons = ['Customer changed mind', 'Restaurant too busy', 'Delivery partner unavailable', 'Wrong address input'];

  let orderCount = 100; // start numbering

  // Generate 2 to 4 orders per day for the last 30 days
  for (let day = 0; day < 30; day++) {
    const dayMs = startMs + day * 24 * 60 * 60 * 1000;
    const numOrdersToday = 3 + Math.floor(Math.random() * 3); // 3 to 5 orders per day

    for (let o = 0; o < numOrdersToday; o++) {
      const orderDate = new Date(dayMs + Math.random() * 24 * 60 * 60 * 1000);
      if (orderDate.getTime() > nowMs) continue;

      const customer = customers[Math.floor(Math.random() * customers.length)];
      const restaurant = restaurants[Math.floor(Math.random() * restaurants.length)];
      const driver = drivers[Math.floor(Math.random() * drivers.length)];

      // Pick 1 to 3 items from restaurant menu
      const menu = foodItems.filter(f => f.restaurantId === restaurant.id);
      const itemsSelected = [];
      const numItems = 1 + Math.floor(Math.random() * 2);
      
      let subtotal = 0;
      for (let i = 0; i < numItems; i++) {
        const item = menu[i % menu.length];
        const qty = 1 + Math.floor(Math.random() * 2);
        const price = item.discountPrice || item.price;
        const total = price * qty;
        subtotal += total;

        itemsSelected.push({
          foodItemId: item.id,
          name: item.name,
          quantity: qty,
          unitPrice: price,
          totalPrice: total
        });
      }

      // Order numbers look like: QB-YYYYMMDD-XXXX
      const dateStr = orderDate.toISOString().slice(0,10).replace(/-/g,'');
      const orderNumber = `QB-${dateStr}-${1000 + orderCount}`;
      orderCount++;

      const deliveryFee = subtotal > 300 ? 0 : 35;
      const taxAmount = Number((subtotal * 0.05).toFixed(2)); // 5% tax
      
      // Calculate random discount
      let discountAmount = 0;
      let couponUsed = null;
      if (Math.random() > 0.6) {
        const coupon = COUPONS_SEED[Math.floor(Math.random() * COUPONS_SEED.length)];
        couponUsed = coupon.code;
        if (coupon.discountType === 'percentage') {
          discountAmount = Number(((subtotal * coupon.discountValue) / 100).toFixed(2));
          if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        } else if (coupon.discountType === 'fixed_amount') {
          discountAmount = coupon.discountValue;
        } else if (coupon.discountType === 'free_delivery') {
          discountAmount = deliveryFee;
        }
      }

      const totalAmount = Math.max(50, Number((subtotal + deliveryFee + taxAmount - discountAmount).toFixed(2)));
      const orderStatus = statuses[Math.floor(Math.random() * statuses.length)];

      // Finance distributions
      const commission = Number((totalAmount * (restaurant.commissionRate / 100)).toFixed(2));
      const deliveryEarnings = orderStatus === 'delivered' ? Number((25 + (deliveryFee || 15) + (Math.random() * 20)).toFixed(2)) : 0;
      const restaurantEarnings = orderStatus === 'delivered' ? Number((totalAmount - commission).toFixed(2)) : 0;

      orders.push({
        id: `order-${orderCount}`,
        orderNumber,
        customerId: customer.id,
        restaurantId: restaurant.id,
        deliveryPartnerId: orderStatus === 'delivered' ? driver.id : null,
        deliveryAddressSnapshot: {
          label: 'Home',
          addressLine: '12, Diamond Towers, Carter Road, Bandra West',
          city: 'Mumbai',
          pincode: '400050'
        },
        status: orderStatus,
        paymentStatus: orderStatus === 'delivered' ? 'paid' : (Math.random() > 0.5 ? 'failed' : 'refunded'),
        paymentMethod: ['upi', 'card', 'cod', 'wallet'][Math.floor(Math.random() * 4)],
        subtotal,
        deliveryFee,
        taxAmount,
        discountAmount,
        totalAmount,
        couponCode: couponUsed,
        specialInstructions: Math.random() > 0.8 ? 'Please deliver at gate, do not ring bell.' : '',
        estimatedDelivery: new Date(orderDate.getTime() + 30 * 60 * 1000).toISOString(),
        deliveredAt: orderStatus === 'delivered' ? new Date(orderDate.getTime() + 25 * 60 * 1000 + Math.random() * 15 * 60 * 1000).toISOString() : null,
        cancelledAt: orderStatus === 'cancelled' ? new Date(orderDate.getTime() + 3 * 60 * 1000).toISOString() : null,
        cancelReason: orderStatus === 'cancelled' ? cancelReasons[Math.floor(Math.random() * cancelReasons.length)] : null,
        platformCommission: commission,
        restaurantEarnings,
        deliveryEarnings,
        items: itemsSelected,
        createdAt: orderDate.toISOString(),
        updatedAt: orderDate.toISOString()
      });
    }
  }

  return orders;
};

// 1.8 Seed Reviews
const generateReviewsSeed = (orders) => {
  const reviews = [];
  const completedOrders = orders.filter(o => o.status === 'delivered').slice(0, 15);
  
  const comments = [
    'Sensational quality and lightning fast delivery! Highly recommended.',
    'Amazing flavor and spice levels were absolutely perfect. Will order again.',
    'Decent taste but the delivery took a bit longer than estimated.',
    'Super authentic taste! Butter chicken was incredibly cream rich.',
    'Best woodfired pizza in Mumbai! Crumb structure was perfect.',
    'The food packaging was exceptionally premium. Fully spill proof.',
    'Everything was great, but they forgot to add the extra onions in my order.'
  ];

  completedOrders.forEach((o, idx) => {
    const rating = Math.random() > 0.4 ? (Math.random() > 0.5 ? 5 : 4) : 3;
    const isOwnerReplied = idx % 2 === 0;

    reviews.push({
      id: `review-${idx + 1}`,
      orderId: o.id,
      customerId: o.customerId,
      restaurantId: o.restaurantId,
      rating,
      comment: comments[idx % comments.length],
      images: idx % 3 === 0 ? ['https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&auto=format'] : [],
      isVisible: true,
      isFlagged: false,
      ownerReply: isOwnerReplied ? 'Thank you so much for the glowing review! We strive to deliver culinary perfection every time.' : null,
      ownerRepliedAt: isOwnerReplied ? new Date(new Date(o.createdAt).getTime() + 12 * 60 * 60 * 1000).toISOString() : null,
      createdAt: new Date(new Date(o.createdAt).getTime() + 1 * 60 * 60 * 1000).toISOString()
    });
  });

  return reviews;
};

// =========================================================================
// 2. STATE MANAGER PROVIDER IMPLEMENTATION
// =========================================================================

export const QuickBiteProvider = ({ children }) => {
  // Load or Initialize State
  const [users, setUsers] = useState(() => {
    const local = localStorage.getItem('qb_users');
    return local ? JSON.parse(local) : generateUsersSeed();
  });

  const [addresses, setAddresses] = useState(() => {
    const local = localStorage.getItem('qb_addresses');
    return local ? JSON.parse(local) : generateAddressesSeed();
  });

  const [restaurants, setRestaurants] = useState(() => {
    const local = localStorage.getItem('qb_restaurants');
    return local ? JSON.parse(local) : generateRestaurantsSeed();
  });

  const [categories, setCategories] = useState(() => {
    const local = localStorage.getItem('qb_categories');
    if (local) return JSON.parse(local);
    const menuSeed = generateMenuDataSeed(generateRestaurantsSeed());
    return menuSeed.categories;
  });

  const [foodItems, setFoodItems] = useState(() => {
    const local = localStorage.getItem('qb_food_items');
    if (local) return JSON.parse(local);
    const menuSeed = generateMenuDataSeed(generateRestaurantsSeed());
    return menuSeed.foodItems;
  });

  const [coupons, setCoupons] = useState(() => {
    const local = localStorage.getItem('qb_coupons');
    return local ? JSON.parse(local) : COUPONS_SEED;
  });

  const [orders, setOrders] = useState(() => {
    const local = localStorage.getItem('qb_orders');
    return local ? JSON.parse(local) : generateOrdersHistorySeed(generateUsersSeed(), generateRestaurantsSeed(), generateMenuDataSeed(generateRestaurantsSeed()).foodItems);
  });

  const [reviews, setReviews] = useState(() => {
    const local = localStorage.getItem('qb_reviews');
    if (local) return JSON.parse(local);
    const seedUsers = generateUsersSeed();
    const seedRestaurants = generateRestaurantsSeed();
    const seedMenu = generateMenuDataSeed(seedRestaurants);
    const seedOrders = generateOrdersHistorySeed(seedUsers, seedRestaurants, seedMenu.foodItems);
    return generateReviewsSeed(seedOrders);
  });

  const [notifications, setNotifications] = useState(() => {
    const local = localStorage.getItem('qb_notifications');
    return local ? JSON.parse(local) : [
      { id: 'notif-1', userId: 'customer-1', type: 'system', title: 'Welcome to QuickBite!', body: 'Discover Mumbai\'s finest food outlets with lightning-fast delivery.', isRead: false, createdAt: new Date().toISOString() }
    ];
  });

  // Current session state
  const [currentUser, setCurrentUser] = useState(() => {
    const local = localStorage.getItem('qb_current_user');
    return local ? JSON.parse(local) : null;
  });

  const [selectedAddress, setSelectedAddress] = useState(() => {
    const local = localStorage.getItem('qb_selected_address');
    return local ? JSON.parse(local) : null;
  });

  // Active Cart State (Local state but synced)
  const [cart, setCart] = useState(() => {
    const local = localStorage.getItem('qb_cart');
    return local ? JSON.parse(local) : { restaurantId: null, items: [], subtotal: 0 };
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('qb_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('qb_addresses', JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    localStorage.setItem('qb_restaurants', JSON.stringify(restaurants));
  }, [restaurants]);

  useEffect(() => {
    localStorage.setItem('qb_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('qb_food_items', JSON.stringify(foodItems));
  }, [foodItems]);

  useEffect(() => {
    localStorage.setItem('qb_coupons', JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem('qb_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('qb_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('qb_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('qb_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('qb_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('qb_cart', JSON.stringify(cart));
  }, [cart]);

  // =========================================================================
  // 3. CORE PLATFORM FUNCTIONS (BUSINESS LOGIC APIs)
  // =========================================================================

  // 3.1 Authentication Actions
  const loginUser = (email, password) => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password credentials.');
    }
    if (user.isBanned) {
      throw new Error('This account has been suspended by the platform administrator.');
    }
    
    // Set active address for customers
    if (user.role === 'customer') {
      const userAddrs = addresses.filter(a => a.userId === user.id);
      const def = userAddrs.find(a => a.isDefault) || userAddrs[0] || null;
      setSelectedAddress(def);
    }

    setCurrentUser(user);
    // Add login notification
    pushNotification(user.id, 'system', 'Login Successful', `Welcome back, ${user.name}! Enjoy ordering fresh meals.`);
    return user;
  };

  const registerUser = (name, email, phone, password, role) => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('This email is already registered on the platform.');
    }

    const newUser = {
      id: generateId(),
      name,
      email,
      phone,
      password,
      role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.split(' ')[0]}`,
      isVerified: false, // will require 6 digit OTP flow
      isActive: true,
      isBanned: false,
      loyaltyPoints: role === 'customer' ? 100 : 0, // bonus joining loyalty
      referralCode: role === 'customer' ? `QB${name.substring(0, 4).toUpperCase()}${Math.floor(100 + Math.random() * 900)}` : null,
      createdAt: new Date().toISOString()
    };

    setUsers(prev => [...prev, newUser]);
    return newUser;
  };

  const verifyOTP = (userId) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, isVerified: true };
      }
      return u;
    }));
    
    // Update currentUser if applicable
    if (currentUser && currentUser.id === userId) {
      const updated = { ...currentUser, isVerified: true };
      setCurrentUser(updated);
    }
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setSelectedAddress(null);
    setCart({ restaurantId: null, items: [], subtotal: 0 });
    setAppliedCoupon(null);
  };

  // 3.2 Notification Management
  const pushNotification = (userId, type, title, body) => {
    const newNotif = {
      id: `notif-${generateId()}`,
      userId,
      type,
      title,
      body,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationsAsRead = (userId) => {
    setNotifications(prev => prev.map(n => {
      if (n.userId === userId) {
        return { ...n, isRead: true };
      }
      return n;
    }));
  };

  // 3.3 Cart Actions
  const addToCart = (restaurantId, foodItem, quantity = 1) => {
    setCart(prev => {
      // Check if we are ordering from a different restaurant
      if (prev.restaurantId && prev.restaurantId !== restaurantId) {
        throw new Error('CLEAR_CART_REQUIRED');
      }

      const existingIndex = prev.items.findIndex(item => item.foodItemId === foodItem.id);
      let newItems = [...prev.items];
      const itemPrice = foodItem.discountPrice || foodItem.price;

      if (existingIndex > -1) {
        newItems[existingIndex].quantity += quantity;
        newItems[existingIndex].totalPrice = newItems[existingIndex].quantity * itemPrice;
      } else {
        newItems.push({
          foodItemId: foodItem.id,
          name: foodItem.name,
          quantity,
          unitPrice: itemPrice,
          totalPrice: quantity * itemPrice,
          image: foodItem.imageUrls[0],
          foodType: foodItem.foodType
        });
      }

      const newSubtotal = newItems.reduce((acc, curr) => acc + curr.totalPrice, 0);

      return {
        restaurantId,
        items: newItems,
        subtotal: newSubtotal
      };
    });
  };

  const updateCartQuantity = (foodItemId, delta) => {
    setCart(prev => {
      const idx = prev.items.findIndex(item => item.foodItemId === foodItemId);
      if (idx === -1) return prev;

      let newItems = [...prev.items];
      newItems[idx].quantity += delta;

      if (newItems[idx].quantity <= 0) {
        newItems.splice(idx, 1);
      } else {
        newItems[idx].totalPrice = newItems[idx].quantity * newItems[idx].unitPrice;
      }

      const newSubtotal = newItems.reduce((acc, curr) => acc + curr.totalPrice, 0);
      const newRestId = newItems.length === 0 ? null : prev.restaurantId;

      return {
        restaurantId: newRestId,
        items: newItems,
        subtotal: newSubtotal
      };
    });
  };

  const clearCart = () => {
    setCart({ restaurantId: null, items: [], subtotal: 0 });
    setAppliedCoupon(null);
  };

  // 3.4 Address Actions
  const addAddress = (label, addressLine, pincode) => {
    if (!currentUser) return;
    const newAddr = {
      id: `address-${generateId()}`,
      userId: currentUser.id,
      label,
      addressLine,
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode,
      latitude: 19.05 + (Math.random() - 0.5) * 0.04,
      longitude: 72.84 + (Math.random() - 0.5) * 0.04,
      isDefault: addresses.filter(a => a.userId === currentUser.id).length === 0
    };
    setAddresses(prev => [...prev, newAddr]);
    if (newAddr.isDefault) {
      setSelectedAddress(newAddr);
    }
  };

  const removeAddress = (id) => {
    setAddresses(prev => prev.filter(a => a.id !== id));
    if (selectedAddress && selectedAddress.id === id) {
      setSelectedAddress(null);
    }
  };

  // 3.5 Place Order API Flow
  const placeOrder = (paymentMethod, instructions = '') => {
    if (!currentUser) throw new Error('You must be logged in to place an order.');
    if (cart.items.length === 0) throw new Error('Your shopping cart is currently empty.');
    if (!selectedAddress) throw new Error('Please select a valid delivery address.');

    const restaurant = restaurants.find(r => r.id === cart.restaurantId);
    if (!restaurant) throw new Error('Restaurant details are invalid.');

    const subtotal = cart.subtotal;
    const deliveryFee = subtotal > 300 ? 0 : 35;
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

    const totalAmount = Math.max(50, Number((subtotal + deliveryFee + taxAmount - discountAmount).toFixed(2)));
    
    // Platform financials
    const platformCommission = Number((totalAmount * 0.15).toFixed(2));
    const restaurantEarnings = Number((totalAmount - platformCommission).toFixed(2));

    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `QB-${dateStr}-${randNum}`;

    const newOrder = {
      id: `order-${generateId()}`,
      orderNumber,
      customerId: currentUser.id,
      restaurantId: restaurant.id,
      deliveryPartnerId: null, // assigned later by delivery dispatch
      deliveryAddressSnapshot: {
        label: selectedAddress.label,
        addressLine: selectedAddress.addressLine,
        city: selectedAddress.city,
        pincode: selectedAddress.pincode
      },
      status: 'pending',
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      paymentMethod,
      subtotal,
      deliveryFee,
      taxAmount,
      discountAmount,
      totalAmount,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      specialInstructions: instructions,
      estimatedDelivery: new Date(date.getTime() + restaurant.avgDeliveryTime * 60 * 1000).toISOString(),
      platformCommission,
      restaurantEarnings,
      deliveryEarnings: Number((25 + deliveryFee + Math.random() * 10).toFixed(2)),
      items: cart.items.map(item => ({
        foodItemId: item.foodItemId,
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice
      })),
      createdAt: date.toISOString(),
      updatedAt: date.toISOString()
    };

    // Update order database
    setOrders(prev => [newOrder, ...prev]);

    // Reward Loyalty points: 1 pt per ₹10 spent
    const pointsEarned = Math.floor(totalAmount / 10);
    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        const currentPoints = u.loyaltyPoints || 0;
        return { ...u, loyaltyPoints: currentPoints + pointsEarned };
      }
      return u;
    }));

    // Update current user points locally in state
    setCurrentUser(prev => ({
      ...prev,
      loyaltyPoints: (prev.loyaltyPoints || 0) + pointsEarned
    }));

    // Increment coupon usage
    if (appliedCoupon) {
      setCoupons(prev => prev.map(c => {
        if (c.code === appliedCoupon.code) {
          return { ...c, usageCount: c.usageCount + 1 };
        }
        return c;
      }));
    }

    // Push real-time notification to Customer, Restaurant Owner, and Admin
    pushNotification(currentUser.id, 'order', 'Order Placed!', `Your order ${orderNumber} has been received and is waiting for restaurant acceptance.`);
    pushNotification(restaurant.ownerId, 'restaurant', 'New Order Received', `Order ${orderNumber} has been placed for ₹${totalAmount}. Please accept the order.`);
    pushNotification('admin-1', 'admin', 'Live Order Alert', `Order ${orderNumber} was placed by ${currentUser.name} at ${restaurant.name} for ₹${totalAmount}.`);

    // Reset shopping cart state
    clearCart();

    return newOrder;
  };

  // 3.6 Restaurant Owner Order Actions
  const updateOrderStatus = (orderId, nextStatus, rejectReason = '') => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const isCancelled = nextStatus === 'cancelled';
        
        // Push notification alerts
        const custId = o.customerId;
        const statusMessages = {
          confirmed: `Your order ${o.orderNumber} is confirmed and being processed!`,
          preparing: `Chef is cooking your fresh meal! Handcrafted with hygiene.`,
          ready_for_pickup: `Order is packed and ready! Waiting for delivery partner.`,
          out_for_delivery: `Your order is out for delivery! Track your rider.`,
          delivered: `Order delivered! Bon Appétit! Share your rating.`,
          cancelled: `Your order has been cancelled. Reason: ${rejectReason || 'Unavailable'}`
        };

        if (statusMessages[nextStatus]) {
          pushNotification(custId, 'order', `Order Update: ${nextStatus.toUpperCase().replace(/_/g, ' ')}`, statusMessages[nextStatus]);
        }

        // Log admin actions
        pushNotification('admin-1', 'admin', 'Order Progress Log', `Order ${o.orderNumber} status changed to ${nextStatus}.`);

        return {
          ...o,
          status: nextStatus,
          cancelReason: isCancelled ? rejectReason : o.cancelReason,
          cancelledAt: isCancelled ? new Date().toISOString() : o.cancelledAt,
          deliveredAt: nextStatus === 'delivered' ? new Date().toISOString() : o.deliveredAt,
          updatedAt: new Date().toISOString()
        };
      }
      return o;
    }));
  };

  // 3.7 Delivery Dispatch Flow APIs
  const assignDeliveryPartner = (orderId, driverId) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        pushNotification(o.customerId, 'order', 'Rider Dispatched', `A delivery expert is heading to pick up your food!`);
        pushNotification(driverId, 'delivery', 'Delivery Assigned', `You accepted order ${o.orderNumber}. Head to the restaurant.`);
        return {
          ...o,
          deliveryPartnerId: driverId,
          status: 'ready_for_pickup',
          updatedAt: new Date().toISOString()
        };
      }
      return o;
    }));
  };

  // 3.8 Add Review API
  const addReview = (orderId, rating, comment) => {
    if (!currentUser) return;
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const newReview = {
      id: `review-${generateId()}`,
      orderId,
      customerId: currentUser.id,
      restaurantId: order.restaurantId,
      rating,
      comment,
      images: [],
      isVisible: true,
      isFlagged: false,
      ownerReply: null,
      createdAt: new Date().toISOString()
    };

    setReviews(prev => [newReview, ...prev]);

    // Re-calculate average restaurant rating
    setRestaurants(prev => prev.map(r => {
      if (r.id === order.restaurantId) {
        const currTotal = r.totalReviews || 0;
        const currAvg = r.avgRating || 0.0;
        const newTotal = currTotal + 1;
        const newAvg = Number(((currAvg * currTotal + rating) / newTotal).toFixed(2));
        return {
          ...r,
          totalReviews: newTotal,
          avgRating: newAvg
        };
      }
      return r;
    }));

    pushNotification(order.customerId, 'system', 'Review Published', 'Your feedback was submitted successfully. Thank you!');
    const rest = restaurants.find(r => r.id === order.restaurantId);
    if (rest) {
      pushNotification(rest.ownerId, 'restaurant', 'New Review Posted', `A customer rated your food ${rating}⭐ stars. Review comments: "${comment}"`);
    }
  };

  // 3.9 Restaurant Owner Reply to Review
  const replyToReview = (reviewId, replyText) => {
    setReviews(prev => prev.map(r => {
      if (r.id === reviewId) {
        pushNotification(r.customerId, 'order', 'Owner Replied!', `The restaurant owner replied to your rating review.`);
        return {
          ...r,
          ownerReply: replyText,
          ownerRepliedAt: new Date().toISOString()
        };
      }
      return r;
    }));
  };

  // 3.10 Admin Moderate Reviews
  const toggleReviewVisibility = (reviewId) => {
    setReviews(prev => prev.map(r => {
      if (r.id === reviewId) {
        return { ...r, isVisible: !r.isVisible };
      }
      return r;
    }));
  };

  // 3.11 Admin Moderation Users / Restaurants
  const toggleUserBanStatus = (userId) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const updatedStatus = !u.isBanned;
        pushNotification(userId, 'system', 'Account Status Update', updatedStatus ? 'Your account has been suspended due to system policy violations.' : 'Your account suspension has been revoked.');
        return { ...u, isBanned: updatedStatus };
      }
      return u;
    }));
  };

  const approveRestaurant = (restaurantId) => {
    setRestaurants(prev => prev.map(r => {
      if (r.id === restaurantId) {
        pushNotification(r.ownerId, 'system', 'Restaurant Verified!', `Congratulations! ${r.name} is now approved on the platform. Start taking live orders.`);
        return { ...r, isApproved: true };
      }
      return r;
    }));
  };

  // 3.12 Menu Management CRUD (Owner)
  const addFoodItem = (restaurantId, name, description, price, foodType, categoryName) => {
    // Find or create category
    let cat = categories.find(c => c.restaurantId === restaurantId && c.name.toLowerCase() === categoryName.toLowerCase());
    let catId;

    if (!cat) {
      catId = `cat-${generateId()}`;
      setCategories(prev => [...prev, {
        id: catId,
        restaurantId,
        name: categoryName,
        description: 'Custom added menu category.',
        displayOrder: 2,
        isActive: true
      }]);
    } else {
      catId = cat.id;
    }

    const newItem = {
      id: `food-${generateId()}`,
      restaurantId,
      categoryId: catId,
      name,
      description,
      price: Number(price),
      discountPrice: null,
      imageUrls: [FOOD_IMAGES[foodType === 'veg' ? 'healthy' : 'indian']],
      foodType,
      prepTime: 20,
      isAvailable: true,
      isBestseller: false,
      avgRating: 5.0,
      totalOrders: 0,
      tags: [foodType],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setFoodItems(prev => [...prev, newItem]);
    pushNotification('admin-1', 'admin', 'Menu item added', `New item ${name} added at restaurant.`);
  };

  const toggleFoodItemAvailability = (itemId) => {
    setFoodItems(prev => prev.map(f => {
      if (f.id === itemId) {
        return { ...f, isAvailable: !f.isAvailable };
      }
      return f;
    }));
  };

  const deleteFoodItem = (itemId) => {
    setFoodItems(prev => prev.filter(f => f.id !== itemId));
  };

  // 3.13 Admin Coupon CRUD
  const createCoupon = (code, type, value, minOrder, maxDiscount) => {
    if (coupons.some(c => c.code.toUpperCase() === code.toUpperCase())) {
      throw new Error('A coupon with this code already exists.');
    }

    const newCoupon = {
      id: `c-${generateId()}`,
      code: code.toUpperCase(),
      description: `Discount coupon: Flat ${value}${type === 'percentage' ? '%' : ' INR'} off.`,
      discountType: type,
      discountValue: Number(value),
      minOrderAmount: Number(minOrder),
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      usageLimit: 1000,
      usageCount: 0,
      perUserLimit: 1,
      applicableTo: 'all',
      validUntil: '2026-12-31',
      isActive: true,
      createdAt: new Date().toISOString()
    };

    setCoupons(prev => [...prev, newCoupon]);
  };

  const deleteCoupon = (couponId) => {
    setCoupons(prev => prev.filter(c => c.id !== couponId));
  };

  return (
    <QuickBiteContext.Provider value={{
      users,
      addresses,
      restaurants,
      categories,
      foodItems,
      coupons,
      orders,
      reviews,
      notifications,
      currentUser,
      selectedAddress,
      cart,
      appliedCoupon,
      
      // Hooks
      loginUser,
      registerUser,
      verifyOTP,
      logoutUser,
      pushNotification,
      markNotificationsAsRead,
      addToCart,
      updateCartQuantity,
      clearCart,
      addAddress,
      removeAddress,
      setSelectedAddress,
      setAppliedCoupon,
      placeOrder,
      updateOrderStatus,
      assignDeliveryPartner,
      addReview,
      replyToReview,
      toggleReviewVisibility,
      toggleUserBanStatus,
      approveRestaurant,
      addFoodItem,
      toggleFoodItemAvailability,
      deleteFoodItem,
      createCoupon,
      deleteCoupon
    }}>
      {children}
    </QuickBiteContext.Provider>
  );
};

export const useQuickBite = () => {
  const context = useContext(QuickBiteContext);
  if (!context) throw new Error('useQuickBite must be used within a QuickBiteProvider');
  return context;
};
