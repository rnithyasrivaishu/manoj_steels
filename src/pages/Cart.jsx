import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronDown, ChevronUp, Plus, X, Phone,
  ShoppingCart, CheckCircle, Trash2, Package, ChevronRight,
  Users, Sparkles, Tag, IndianRupee, ShoppingBag, Star,
  RefreshCw, Loader2, WifiOff, Cloud, CloudOff, Layers
} from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../utils/mockData';
import { fetchProducts, fetchCategories } from '../utils/api';

/* ── API ── */
const CART_API_URL = 'https://api.codingboss.in/inventory/cart/';
const API_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'ngrok-skip-browser-warning': 'true',
};

/* ── Party avatar gradient palettes ─────────────────────────────────────── */
const PARTY_GRADIENTS = [
  { from: '#3b82f6', to: '#1d4ed8', light: '#eff6ff', text: '#1e40af' }, // Blue
  { from: '#60a5fa', to: '#2563eb', light: '#dbeafe', text: '#1e3a8a' }, // Light Blue
  { from: '#0ea5e9', to: '#0284c7', light: '#e0f2fe', text: '#0c4a6e' }, // Sky Blue
  { from: '#2563eb', to: '#1e40af', light: '#eff6ff', text: '#1e3a8a' }, // Deep Blue
];

const getGradient = (idx) => PARTY_GRADIENTS[idx % PARTY_GRADIENTS.length];

const getInitials = (name) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

/* ────────────────────────────────────────────────────────────────────────── */

const Cart = () => {
  const navigate = useNavigate();

  /* ── Party State ─────────────────────────────────────────────────────── */
  const [parties, setParties] = useState(() => {
    const saved = localStorage.getItem('manoj_parties');
    return saved ? JSON.parse(saved) : [];
  });

  const [partyItems, setPartyItems] = useState(() => {
    const saved = localStorage.getItem('manoj_party_items');
    return saved ? JSON.parse(saved) : {};
  });

  const [expandedParty, setExpandedParty] = useState(null);
  const [showAddPartyForm, setShowAddPartyForm] = useState(false);
  const [partyForm, setPartyForm] = useState({ name: '', phone: '' });
  const [partyError, setPartyError] = useState('');

  /* ── Product Modal State ─────────────────────────────────────────────── */
  const [showProductModal, setShowProductModal] = useState(false);
  const [activePartyForProduct, setActivePartyForProduct] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [pendingItems, setPendingItems] = useState({});
  const [activeTmtSizes, setActiveTmtSizes] = useState({});

  /* ── Order Success State ─────────────────────────────────────────────── */
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [placingOrderFor, setPlacingOrderFor] = useState(null);

  /* ── API Cart State ──────────────────────────────────────────────────── */
  const [apiCart, setApiCart]         = useState([]);
  const [apiLoading, setApiLoading]   = useState(false);
  const [apiError, setApiError]       = useState(null);
  const [apiPosting, setApiPosting]   = useState(false);

  /* ── Local Data ──────────────────────────────────────────────────────── */
  const [localProducts, setLocalProducts] = useState(() => {
    const saved = localStorage.getItem('manoj_products');
    return saved ? JSON.parse(saved) : PRODUCTS;
  });

  const [localCategories, setLocalCategories] = useState(() => {
    const saved = localStorage.getItem('manoj_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });

  useEffect(() => {
    const loadApiData = async () => {
      try {
        const [apiProducts, apiCats] = await Promise.all([
          fetchProducts(),
          fetchCategories()
        ]);
        
        if (apiProducts && apiProducts.length > 0) {
          const mappedProducts = apiProducts.map(p => ({
            id: p.id?.toString(),
            name: p.name || p.product_name || p.productName || 'Unknown Product',
            brand: p.brand || p.brand_name || p.brandName || 'N/A',
            stock: p.stock_quantity || 0,
            price: parseFloat(p.price) || 0,
            category: p.category_name || '',
            image: p.product_image || '',
            description: p.description || '',
            isFeatured: false,
            sold: 0
          }));
          setLocalProducts(mappedProducts);
          localStorage.setItem('manoj_products', JSON.stringify(mappedProducts));
        }

        if (apiCats) {
          const deletedIds = JSON.parse(localStorage.getItem('deleted_categories') || '[]');
          const mappedCats = apiCats
            .filter(cat => !deletedIds.includes(cat.id.toString()))
            .map(cat => {
              const localCat = CATEGORIES.find(lc => 
                lc.name.toLowerCase().includes(cat.name.toLowerCase()) || 
                cat.name.toLowerCase().includes(lc.name.toLowerCase())
              );
              return {
                id: cat.id.toString(),
                name: cat.name,
                image: localCat ? localCat.image : CATEGORIES[0].image,
                count: 0
              };
            });
          
          setLocalCategories(prev => {
            const apiIds = new Set(mappedCats.map(c => c.id));
            const existingFiltered = prev.filter(c => !apiIds.has(c.id));
            const newCats = [...mappedCats, ...existingFiltered];
            localStorage.setItem('manoj_categories', JSON.stringify(newCats));
            return newCats;
          });
        }
      } catch (e) {
        console.error('Failed to load live data in Cart:', e);
      }
    };
    loadApiData();
  }, []);

  /* ── Persist ─────────────────────────────────────────────────────────── */
  useEffect(() => {
    localStorage.setItem('manoj_parties', JSON.stringify(parties));
  }, [parties]);

  useEffect(() => {
    localStorage.setItem('manoj_party_items', JSON.stringify(partyItems));
  }, [partyItems]);

  /* ── Fetch API Cart ──────────────────────────────────────────────────── */
  const fetchApiCart = useCallback(async () => {
    setApiLoading(true);
    setApiError(null);
    try {
      const res = await fetch(CART_API_URL, { headers: API_HEADERS });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setApiCart(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Cart API fetch failed:', err);
      setApiError(err.message || 'Failed to load cart');
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => { fetchApiCart(); }, [fetchApiCart]);

  /* ── Delete from API Cart ────────────────────────────────────────────── */
  const handleApiCartDelete = async (cartItemId) => {
    try {
      const res = await fetch(`${CART_API_URL}${cartItemId}/`, {
        method: 'DELETE',
        headers: API_HEADERS,
      });
      if (res.ok || res.status === 404) {
        setApiCart(prev => prev.filter(item => item.id !== cartItemId));
      }
    } catch (err) {
      console.error('Cart delete failed:', err);
    }
  };

  /* ── POST cart items to API ──────────────────────────────────────────── */
  const postCartToApi = async (party, items) => {
    setApiPosting(true);
    try {
      const promises = items.map(item =>
        fetch(CART_API_URL, {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify({
            product_name: item.name,
            brand: item.brand || '',
            quantity: item.qty || 1,
            unit_price: (item.isTmt || item.category?.toLowerCase().includes('tmt')) ? 0 : (item.price || 0),
            total_price: ((item.isTmt || item.category?.toLowerCase().includes('tmt')) ? 0 : (item.price || 0)) * (item.qty || 1),
            customer_name: party.name,
            phone_number: party.phone || '',
          }),
        })
      );
      await Promise.allSettled(promises);
      await fetchApiCart();
    } catch (err) {
      console.error('Cart POST failed:', err);
    } finally {
      setApiPosting(false);
    }
  };

  /* ── Helpers ─────────────────────────────────────────────────────────── */
  const getPartyProductCount = (partyId) => (partyItems[partyId] || []).length;

  const handleAddParty = () => {
    if (!partyForm.name.trim()) { setPartyError('Please enter a party name.'); return; }
    if (!partyForm.phone.trim() || partyForm.phone.length < 10) {
      setPartyError('Please enter a valid 10-digit phone number.'); return;
    }
    const newParty = {
      id: Date.now().toString(),
      name: partyForm.name.trim(),
      phone: partyForm.phone.trim(),
      isWalkIn: false,
    };
    setParties((prev) => [...prev, newParty]);
    setPartyItems((prev) => ({ ...prev, [newParty.id]: [] }));
    setPartyForm({ name: '', phone: '' });
    setPartyError('');
    setShowAddPartyForm(false);
    setExpandedParty(newParty.id);
  };

  const handleDeleteParty = (id) => {
    setParties((prev) => prev.filter((p) => p.id !== id));
    setPartyItems((prev) => { const n = { ...prev }; delete n[id]; return n; });
    if (expandedParty === id) setExpandedParty(null);
  };

  const openProductModal = (partyId) => {
    setActivePartyForProduct(partyId);
    setPendingItems({});
    setExpandedCategory(null);
    setShowProductModal(true);
  };

  const getProductsForCategory = (catName) =>
    localProducts.filter((p) => {
      const pCat = p.category?.toLowerCase() || '';
      const cCat = catName?.toLowerCase() || '';
      return pCat === cCat || pCat === cCat + 's' || cCat === pCat + 's';
    });

  const handlePendingQty = (product, delta, size = null) => {
    const isTmt = product.isTmt || product.category?.toLowerCase().includes('tmt');
    const itemKey = isTmt && size ? `${product.id}_${size}` : product.id;
    setPendingItems((prev) => {
      const current = prev[itemKey]?.qty || 0;
      const newQty = Math.max(0, current + delta);
      if (newQty === 0) { const n = { ...prev }; delete n[itemKey]; return n; }
      return { ...prev, [itemKey]: { ...product, id: product.id, size, qty: newQty } };
    });
  };

  const handleDoneAddProducts = async () => {
    const itemsToAdd = Object.values(pendingItems).filter((i) => i.qty > 0);
    if (itemsToAdd.length === 0) { setShowProductModal(false); return; }
    
    // Find the current party
    const party = parties.find(p => p.id === activePartyForProduct);
    
    // POST to backend cart endpoint
    if (party) {
      await postCartToApi(party, itemsToAdd);
    }

    setPartyItems((prev) => {
      const existing = prev[activePartyForProduct] || [];
      const updated = [...existing];
      itemsToAdd.forEach((newItem) => {
        const idx = updated.findIndex((i) => i.id === newItem.id && i.size === newItem.size);
        if (idx >= 0) updated[idx] = { ...updated[idx], ...newItem, qty: updated[idx].qty + newItem.qty };
        else updated.push(newItem);
      });
      return { ...prev, [activePartyForProduct]: updated };
    });
    setShowProductModal(false);
  };

  const handleRemoveItem = async (partyId, itemId) => {
    // Attempt to delete from backend API if found in apiCart
    const party = parties.find(p => p.id === partyId);
    if (party) {
      // Find matching item in apiCart
      const itemToDelete = apiCart.find(
        (c) => (c.customer_name === party.name || c.phone_number === party.phone) 
               && (c.product_name === itemId || c.product_id === itemId)
      );
      if (itemToDelete && itemToDelete.id) {
        await handleApiCartDelete(itemToDelete.id);
      }
    }

    setPartyItems((prev) => ({
      ...prev,
      [partyId]: (prev[partyId] || []).filter((i) => i.id !== itemId),
    }));
  };

  const handlePlaceOrder = async (party) => {
    if (placingOrderFor === party.id) return;
    const items = partyItems[party.id] || [];
    if (items.length === 0) { alert('Please add at least one product before placing an order.'); return; }
    
    setPlacingOrderFor(party.id);
    
    try {
      // Generate sequential MS token number
      const safeParse = (key) => {
        try {
          const val = localStorage.getItem(key);
          const parsed = (val && val !== 'undefined') ? JSON.parse(val) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch(e) { return []; }
      };
      
      const existingTokens = safeParse('manoj_tokens');
      const existingOrders = safeParse('manoj_orders');
      
      const allIds = [...existingTokens, ...existingOrders]
        .map(t => {
          const idStr = t.id != null ? String(t.id) : '';
          const match = idStr.match(/^MS(\d+)$/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter(n => n > 0);
      const nextNum = allIds.length > 0 ? Math.max(...allIds) + 1 : 1;
      const orderId = 'MS' + String(nextNum).padStart(3, '0');
      
      let currentUser = {};
      try {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser && storedUser !== 'undefined') {
          currentUser = JSON.parse(storedUser);
        }
      } catch (e) {
        console.error('Failed to parse currentUser', e);
      }
      const userRole = localStorage.getItem('userRole') || 'User';
      const empName = currentUser.name || currentUser.username || 'Unknown';

      const order = {
        id: orderId,
        date: new Date().toISOString(),
        employeeName: empName,
        employeeRole: userRole,
        partyName: party.name,
        contactNumber: party.phone,
        deliveryAddress: '',
        items: items.map((i) => ({
          id: i.id,
          name: i.name || i.product_name || 'Product',
          brand: i.brand || i.brand_name || '',
          size: i.size || '',
          product_id: i.id,
          product_name: i.name || i.product_name || 'Product',
          brand_name: i.brand || i.brand_name || '',
          quantity: i.qty,
          unit_price: (i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0),
          price: (i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0),
          totalPrice: ((i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0)) * (i.qty || 1),
          total_price: ((i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0)) * (i.qty || 1),
        })),
        totalAmount: items.reduce((sum, i) => sum + ((i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0) * (i.qty || 1)), 0),
        status: 'Pending',
      };
      
      // Save to local storage to retain product names since API drops them
      const localOrders = safeParse('manoj_orders');
      localOrders.push(order);
      localStorage.setItem('manoj_orders', JSON.stringify(localOrders));

      // POST order to the orders API
      try {
        await fetch('https://api.codingboss.in/inventory/orders/', {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify({
            token: orderId,
            order_id: orderId,
            customer_name: party.name,
            customer_phone: party.phone,
            phone_number: party.phone,
            deliveryAddress: '',
            total_amount: order.totalAmount,
            status: 'Pending',
            items: order.items
          })
        });
      } catch (err) {
        console.error('Order POST failed:', err);
      }

      // After order is placed, optionally clear the cart on backend for this party
      try {
        const partyCartItems = apiCart.filter(c => c.customer_name === party.name || c.phone_number === party.phone);
        await Promise.all(partyCartItems.filter(c => c.id).map(c => handleApiCartDelete(c.id)));
      } catch (err) {
        console.error('Failed to clear cart after order:', err);
      }

      setPartyItems((prev) => ({ ...prev, [party.id]: [] }));
      setOrderSuccess({ token: orderId, party });
      
    } catch (error) {
      console.error('Error placing order:', error);
      alert('An error occurred while placing the order. Please try again.');
    } finally {
      setPlacingOrderFor(null);
    }
  };

  const getPartyTotal = (partyId) =>
    (partyItems[partyId] || []).reduce((sum, i) => sum + ((i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0) * (i.qty || 1)), 0);

  const totalItems = parties.reduce((s, p) => s + getPartyProductCount(p.id), 0);

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <div className="bg-white min-h-screen pt-20 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* Back Button */}
        <button 
          onClick={() => {
            navigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 text-industrial-accent hover:text-industrial-accentDark transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-industrial-accent/20 flex items-center justify-center group-hover:bg-industrial-accent group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 md:gap-8">
          <div>
            <div className="flex items-center gap-4 mb-2 md:mb-4">
              <ShoppingBag size={40} className="text-industrial-accent hidden md:block" />
              <h1 className="text-[28px] font-display font-extrabold text-industrial-accent leading-none">
                CART
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Review your selected items and manage shopping parties <br className="hidden md:block" />
              before placing your order.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setShowAddPartyForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 py-3 flex items-center gap-2 shadow-md transition-colors"
            >
              <Plus size={20} />
              Add Party
            </button>
            
            {totalItems > 0 && (
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="bg-industrial-accent text-white px-4 py-3 rounded-xl flex items-center gap-2 shadow-sm font-bold text-sm"
              >
                <ShoppingCart size={16} />
                <span>{totalItems} Items Total</span>
              </motion.div>
            )}
          </div>
        </div>

        {/* ── Horizontal Divider ── */}
        <div className="mt-5 mb-6 h-px bg-slate-200" />

      <div className="max-w-4xl w-full mx-auto">        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

        {/* Manage Parties Header Card Removed */}

        {/* ── Add Party Form ── */}
        <AnimatePresence>
          {showAddPartyForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              style={{
                background: '#fff',
                borderRadius: 24,
                padding: 24,
                marginBottom: 16,
                boxShadow: '0 8px 32px rgba(99,102,241,0.15)',
                border: '1px solid rgba(99,102,241,0.18)',
              }}
            >
              {/* Form Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 12,
                    background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Sparkles size={18} color="#fff" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: '#1e1b4b' }}>New Party</div>
                    <div style={{ fontSize: 11, color: '#9ca3af' }}>Fill in the details below</div>
                  </div>
                </div>
                <button
                  onClick={() => { setShowAddPartyForm(false); setPartyError(''); setPartyForm({ name: '', phone: '' }); }}
                  style={{ width: 32, height: 32, borderRadius: 10, background: '#f1f5f9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={16} color="#64748b" />
                </button>
              </div>

              {/* Error */}
              <AnimatePresence>
                {partyError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    style={{ background: 'linear-gradient(135deg,#fef2f2,#fff5f5)', border: '1px solid #fecaca', borderRadius: 12, padding: '10px 14px', marginBottom: 14, color: '#ef4444', fontSize: 13, fontWeight: 600 }}
                  >
                    ⚠ {partyError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Name Input */}
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                  <Users size={16} color="#a78bfa" />
                </div>
                <input
                  type="text"
                  placeholder="Party Name *"
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: '#f8f7ff', border: '1.5px solid #e0e7ff',
                    borderRadius: 14, padding: '13px 14px 13px 40px',
                    fontSize: 14, color: '#1e1b4b', fontWeight: 500,
                    outline: 'none', fontFamily: 'Inter, sans-serif',
                    transition: 'border-color 0.2s',
                  }}
                  value={partyForm.name}
                  onChange={(e) => setPartyForm({ ...partyForm, name: e.target.value })}
                  onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.background = '#fff'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#e0e7ff'; e.target.style.background = '#f8f7ff'; }}
                />
              </div>

              {/* Phone Input */}
              <div style={{ position: 'relative', marginBottom: 20 }}>
                <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                  <Phone size={16} color="#a78bfa" />
                </div>
                <input
                  type="tel"
                  placeholder="Phone Number (10 digits) *"
                  maxLength={10}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    background: '#f8f7ff', border: '1.5px solid #e0e7ff',
                    borderRadius: 14, padding: '13px 14px 13px 40px',
                    fontSize: 14, color: '#1e1b4b', fontWeight: 500,
                    outline: 'none', fontFamily: 'Inter, sans-serif',
                  }}
                  value={partyForm.phone}
                  onChange={(e) => setPartyForm({ ...partyForm, phone: e.target.value.replace(/\D/, '') })}
                  onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.background = '#fff'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#e0e7ff'; e.target.style.background = '#f8f7ff'; }}
                />
              </div>

              {/* Submit */}
              <button
                onClick={handleAddParty}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl h-[52px] flex items-center justify-center gap-2 shadow-md transition-colors"
                style={{
                  letterSpacing: '0.2px',
                  fontFamily: 'Outfit, sans-serif',
                }}
              >
                <Sparkles size={16} />
                Create Party
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Empty State ── */}
        {parties.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 60, paddingBottom: 60, textAlign: 'center' }}
          >
            <div style={{
              width: 96, height: 96, borderRadius: 32,
              background: 'linear-gradient(135deg,#eff6ff,#dbeafe)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 20, boxShadow: '0 8px 32px rgba(59,130,246,0.15)',
            }}>
              <ShoppingCart size={40} color="#3b82f6" />
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#1e1b4b', marginBottom: 8, fontFamily: 'Outfit, sans-serif' }}>
              No Parties Yet
            </div>
            <div style={{ fontSize: 14, color: '#9ca3af', maxWidth: 220, lineHeight: 1.5 }}>
              Tap <strong style={{ color: '#6366f1' }}>Add Party</strong> above to create your first shopping party.
            </div>
          </motion.div>
        )}

        {/* ── Party Cards ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <AnimatePresence>
            {parties.map((party, idx) => {
              const isExpanded = expandedParty === party.id;
              const items = partyItems[party.id] || [];
              const count = items.length;
              const total = getPartyTotal(party.id);
              const grad = getGradient(idx);

              return (
                <motion.div
                  key={party.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, scale: 0.95 }}
                  transition={{ delay: idx * 0.04 }}
                  style={{
                    background: '#fff',
                    borderRadius: 24,
                    boxShadow: isExpanded
                      ? `0 8px 32px ${grad.from}22, 0 2px 8px rgba(0,0,0,0.06)`
                      : '0 2px 16px rgba(0,0,0,0.06)',
                    border: `1.5px solid ${grad.from}`,
                    overflow: 'hidden',
                    transition: 'box-shadow 0.3s, border-color 0.3s',
                  }}
                >
                  {/* ── Card Header ── */}
                  <div
                    onClick={() => setExpandedParty(isExpanded ? null : party.id)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
                      padding: '16px 12px', cursor: 'pointer',
                      background: isExpanded
                        ? `linear-gradient(135deg,${grad.from}08,${grad.to}05)`
                        : 'transparent',
                      transition: 'background 0.3s',
                      userSelect: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
                      {/* Avatar */}
                      <div style={{
                        width: 50, height: 50, borderRadius: 18, flexShrink: 0,
                        background: `linear-gradient(135deg,${grad.from},${grad.to})`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: `0 4px 14px ${grad.from}50`,
                        fontWeight: 800, fontSize: 17, color: '#fff',
                        fontFamily: 'Outfit, sans-serif',
                        letterSpacing: 1,
                      }}>
                        {getInitials(party.name)}
                      </div>

                      {/* Info */}
                      <div className="bg-gray-50 border border-gray-200 rounded-2xl px-3 sm:px-6 py-2 sm:py-3 flex-1 min-w-0 flex flex-col justify-center transition-colors hover:border-gray-300">
                        <div style={{
                          fontWeight: 800, fontSize: 16, color: '#1e1b4b',
                          fontFamily: 'Outfit, sans-serif',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                          {party.name}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, overflow: 'hidden' }}>
                          <Phone size={13} color="#6b7280" style={{ flexShrink: 0 }} />
                          <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {party.phone || 'No number'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); openProductModal(party.id); }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-3 py-2 flex items-center gap-1 transition-colors text-xs"
                      >
                        <Plus size={14} />
                        <span className="hidden sm:inline">Add Product</span>
                      </button>

                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteParty(party.id); }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-2 py-2 flex items-center justify-center transition-colors text-xs"
                        title="Remove Party"
                      >
                        <Trash2 size={14} />
                      </button>

                      {/* Items badge */}
                      <div style={{
                        background: grad.light, borderRadius: 10, padding: '4px 8px',
                        fontSize: 11, fontWeight: 700, color: grad.text,
                        marginLeft: 2,
                        whiteSpace: 'nowrap',
                      }}>
                        <span>{count}</span>
                        <span className="hidden sm:inline"> {count === 1 ? 'item' : 'items'}</span>
                      </div>

                      {/* Chevron */}
                      <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.25 }} style={{ marginLeft: 2 }}>
                        <ChevronDown size={18} color="#9ca3af" />
                      </motion.div>
                    </div>
                  </div>

                  {/* ── Expanded Body ── */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        style={{ overflow: 'hidden' }}
                      >
                        {/* Divider */}
                        <div style={{ height: 1, background: `linear-gradient(90deg,transparent,${grad.from}30,transparent)` }} />

                        <div style={{ padding: '16px 18px 18px' }}>

                          {/* ── Total Strip ── */}
                          {count > 0 && (
                            <div style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                              background: `linear-gradient(135deg,${grad.from}12,${grad.to}08)`,
                              borderRadius: 14, padding: '10px 16px', marginBottom: 14,
                              border: `1px solid ${grad.from}22`,
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Tag size={14} color={grad.text} />
                                <span style={{ fontSize: 13, fontWeight: 700, color: grad.text }}>
                                  {count} Products
                                </span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <IndianRupee size={14} color={grad.text} />
                                <span style={{ fontSize: 15, fontWeight: 800, color: grad.text }}>
                                  {total.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Add Product Button moved to header */}

                          {/* ── Product List ── */}
                          {items.length === 0 ? (
                            <div style={{
                              textAlign: 'center', padding: '20px 0',
                              color: '#9ca3af', fontSize: 13,
                            }}>
                              <Package size={28} color="#e2e8f0" style={{ margin: '0 auto 8px' }} />
                              No products added yet
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                              {items.map((item, iIdx) => (
                                <motion.div
                                  key={item.id + (item.size || '')}
                                  initial={{ opacity: 0, x: -12 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: iIdx * 0.04 }}
                                  style={{
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'space-between',
                                    background: '#fafafa',
                                    borderRadius: 14, padding: '12px 14px',
                                    border: '1px solid #f1f5f9',
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                                    <div style={{
                                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                                      background: `linear-gradient(135deg,${grad.from}20,${grad.to}15)`,
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                      <Package size={16} color={grad.from} />
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ fontSize: 11, fontWeight: 700, color: grad.text, marginBottom: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                        {item.brand}
                                      </div>
                                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1e1b4b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>
                                        {item.name} {item.size ? `(${item.size}mm)` : ''}
                                      </div>
                                      <div style={{ fontSize: 11, color: '#9ca3af' }}>
                                        {item.qty} {item.isTmt || item.category?.toLowerCase().includes('tmt') ? 'Units' : 'Bags'} × ₹{(item.isTmt || item.category?.toLowerCase().includes('tmt')) ? 0 : item.price?.toLocaleString()}
                                      </div>
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                                    <div style={{ fontSize: 14, fontWeight: 800, color: grad.text }}>
                                      ₹{((item.isTmt || item.category?.toLowerCase().includes('tmt')) ? 0 : ((item.price || 0) * (item.qty || 1))).toLocaleString()}
                                    </div>
                                    <button
                                      onClick={() => handleRemoveItem(party.id, item.id)}
                                      style={{
                                        width: 28, height: 28, borderRadius: 8,
                                        background: '#fff0f0', border: 'none', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                      }}
                                    >
                                      <X size={13} color="#f43f5e" />
                                    </button>
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          )}

                          {/* ── Action Row ── */}
                          <div style={{ display: 'flex', gap: 10 }}>
                            <button
                              onClick={() => handlePlaceOrder(party)}
                              disabled={placingOrderFor === party.id}
                              className={`w-full text-white font-bold rounded-xl py-3 flex items-center justify-center gap-2 shadow-md transition-colors ${
                                placingOrderFor === party.id ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                              }`}
                              style={{
                                fontFamily: 'Outfit, sans-serif',
                                letterSpacing: '0.2px',
                              }}
                            >
                              {placingOrderFor === party.id ? (
                                <>
                                  <Loader2 size={16} className="animate-spin" />
                                  Placing...
                                </>
                              ) : (
                                <>
                                  <ShoppingCart size={16} />
                                  Place Order
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          Product Selection Modal
      ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showProductModal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowProductModal(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(15,10,40,0.6)', backdropFilter: 'blur(6px)' }}
            />

            {/* Modal Container */}
            <motion.div
              initial={{ y: 50, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 50, opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              style={{
                position: 'relative', width: '100%', maxWidth: 800,
                background: '#fff', borderRadius: '24px',
                maxHeight: '90vh', display: 'flex', flexDirection: 'column',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                overflow: 'hidden'
              }}
            >
              {/* Header */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: '1px solid #f1f5f9',
                background: '#fff'
              }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 20, color: '#1e1b4b', fontFamily: 'Outfit,sans-serif' }}>
                    Select Products
                  </div>
                  <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                    {Object.keys(pendingItems).length > 0
                      ? `${Object.keys(pendingItems).length} product(s) selected`
                      : 'Choose a category to browse products'}
                  </div>
                </div>
                <button
                  onClick={() => setShowProductModal(false)}
                  style={{ width: 40, height: 40, borderRadius: 12, background: '#f1f5f9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                  onMouseOver={e => e.currentTarget.style.background = '#e2e8f0'}
                  onMouseOut={e => e.currentTarget.style.background = '#f1f5f9'}
                >
                  <X size={20} color="#64748b" />
                </button>
              </div>

              {/* Categories Row */}
              <div style={{
                display: 'flex', overflowX: 'auto', gap: 12, padding: '16px 24px',
                borderBottom: '1px solid #f1f5f9', background: '#f8fafc',
                scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch'
              }}>
                {localCategories.map((cat, cIdx) => {
                  const isSelected = expandedCategory === cat.id;
                  const cGrad = getGradient(cIdx);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setExpandedCategory(cat.id)}
                      style={{
                        flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10,
                        padding: '6px 20px 6px 6px', borderRadius: '30px',
                        background: isSelected ? cGrad.from : '#fff',
                        border: `1.5px solid ${isSelected ? cGrad.from : '#e2e8f0'}`,
                        color: isSelected ? '#fff' : '#475569',
                        fontWeight: 700, fontSize: 14, cursor: 'pointer',
                        transition: 'all 0.2s',
                        boxShadow: isSelected ? `0 4px 12px ${cGrad.from}40` : '0 2px 4px rgba(0,0,0,0.02)'
                      }}
                    >
                      <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', border: `2px solid ${isSelected ? '#fff' : 'transparent'}` }}>
                        <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              {/* Products Area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#fff' }}>
                {!expandedCategory ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 200, color: '#94a3b8' }}>
                    <Layers size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#475569' }}>Select a Category</div>
                    <div style={{ fontSize: 14, marginTop: 4 }}>Tap a category above to view its products</div>
                  </div>
                ) : (
                  (() => {
                    const cat = localCategories.find(c => c.id === expandedCategory);
                    if (!cat) return null;
                    const cIdx = localCategories.findIndex(c => c.id === expandedCategory);
                    const cGrad = getGradient(cIdx);

                    const products = getProductsForCategory(cat.name);

                    return (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                          <h3 style={{ fontSize: 18, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>
                            {cat.name} <span style={{ color: '#94a3b8', fontSize: 14, fontWeight: 600 }}>({products.length} items)</span>
                          </h3>
                        </div>

                        {products.length === 0 ? (
                          <div style={{
                            textAlign: 'center', padding: '40px 0',
                            color: '#9ca3af', fontSize: 14, background: '#f8fafc', borderRadius: 16
                          }}>
                            <Package size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
                            No products available in this category
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                            {products.map((product, pIdx) => {
                              const isTmt = product.isTmt || product.category?.toLowerCase().includes('tmt');
                              const currentSize = activeTmtSizes[product.id] || '6';
                              const itemKey = isTmt ? `${product.id}_${currentSize}` : product.id;
                              const qty = pendingItems[itemKey]?.qty || 0;
                              return (
                                <motion.div
                                  key={product.id}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: pIdx * 0.03 }}
                                  style={{
                                    display: 'flex', flexDirection: 'column',
                                    padding: '16px', borderRadius: 16,
                                    border: `1.5px solid ${qty > 0 ? cGrad.from : '#e2e8f0'}`,
                                    background: qty > 0 ? `${cGrad.from}08` : '#fff',
                                    boxShadow: qty > 0 ? `0 4px 12px ${cGrad.from}15` : '0 2px 8px rgba(0,0,0,0.02)',
                                    transition: 'all 0.2s',
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                  {/* Product info */}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                                    <div style={{
                                      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                                      background: `linear-gradient(135deg,${cGrad.from}18,${cGrad.to}12)`,
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                      border: `1px solid ${cGrad.from}20`,
                                    }}>
                                      <Package size={20} color={cGrad.from} />
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ fontWeight: 700, color: '#1e1b4b', marginBottom: 2 }}>
                                        {product.name}
                                      </div>
                                      <div style={{ fontSize: 12, color: '#64748b' }}>
                                        ₹{product.price?.toLocaleString()}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Counter */}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    {qty > 0 ? (
                                      <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: 12 }}>
                                        <button
                                          onClick={() => handlePendingQty(product, -1, isTmt ? currentSize : null)}
                                          style={{
                                            padding: '8px 12px', border: 'none',
                                            background: 'transparent', cursor: 'pointer',
                                            fontSize: 18, fontWeight: 900, color: cGrad.from,
                                            lineHeight: 1, transition: 'background 0.2s'
                                          }}
                                          onMouseOver={e => e.currentTarget.style.background = `${cGrad.from}10`}
                                          onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                                        >-</button>
                                        <span style={{
                                          minWidth: 32, textAlign: 'center',
                                          fontWeight: 800, fontSize: 15, color: '#1e1b4b',
                                        }}>
                                          {qty}
                                        </span>
                                        <button
                                          onClick={() => handlePendingQty(product, 1, isTmt ? currentSize : null)}
                                          style={{
                                            padding: '8px 12px', border: 'none',
                                            background: 'transparent', cursor: 'pointer',
                                            fontSize: 18, fontWeight: 900, color: cGrad.from,
                                            lineHeight: 1, transition: 'background 0.2s'
                                          }}
                                          onMouseOver={e => e.currentTarget.style.background = `${cGrad.from}10`}
                                          onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                                        >+</button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => handlePendingQty(product, 1, isTmt ? currentSize : null)}
                                        style={{
                                          background: `linear-gradient(135deg,${cGrad.from},${cGrad.to})`,
                                          color: '#fff', fontWeight: 700, fontSize: 13,
                                          borderRadius: 12, padding: '10px 20px',
                                          border: 'none', cursor: 'pointer',
                                          boxShadow: `0 4px 12px ${cGrad.from}40`,
                                          letterSpacing: '0.2px', transition: 'transform 0.1s'
                                        }}
                                        onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
                                        onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
                                      >
                                        Add
                                      </button>
                                    )}
                                  </div>
                                  </div>
                                  
                                  {isTmt && (
                                    <div style={{ marginTop: 16, borderTop: '1px solid #f1f5f9', paddingTop: 16, width: '100%' }}>
                                      <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>Select Size:</div>
                                      <select
                                        value={currentSize}
                                        onChange={(e) => setActiveTmtSizes(prev => ({ ...prev, [product.id]: e.target.value }))}
                                        style={{
                                          width: '100%', padding: '10px 14px', borderRadius: '12px',
                                          border: '1.5px solid #e2e8f0', background: '#f8fafc',
                                          fontSize: '14px', fontWeight: '600', color: '#1e1b4b',
                                          outline: 'none', cursor: 'pointer'
                                        }}
                                      >
                                        {['6', '8', '10', '12', '16', '20', '25', '30'].map(sz => (
                                          <option key={sz} value={sz}>{sz}mm</option>
                                        ))}
                                      </select>
                                    </div>
                                  )}
                                </motion.div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )
                  })()
                )}
              </div>

              {/* Done Button */}
              <div style={{ padding: '20px 24px', borderTop: '1px solid #f1f5f9', background: '#fff' }}>
                <button
                  onClick={handleDoneAddProducts}
                  style={{
                    width: '100%',
                    background: Object.keys(pendingItems).length > 0
                      ? 'linear-gradient(135deg,#4f46e5,#7c3aed)'
                      : '#e2e8f0',
                    color: Object.keys(pendingItems).length > 0 ? '#fff' : '#9ca3af',
                    fontWeight: 800, fontSize: 16,
                    borderRadius: 16, padding: '16px 0',
                    border: 'none', cursor: 'pointer',
                    boxShadow: Object.keys(pendingItems).length > 0 ? '0 8px 24px rgba(79,70,229,0.3)' : 'none',
                    transition: 'all 0.25s',
                    fontFamily: 'Outfit, sans-serif',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  }}
                >
                  <ShoppingCart size={18} />
                  {Object.keys(pendingItems).length > 0
                    ? `Add ${Object.keys(pendingItems).length} Product${Object.keys(pendingItems).length !== 1 ? 's' : ''} to Cart`
                    : 'Select products above'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════════════
          Order Success Modal
      ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {orderSuccess && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(15,10,40,0.65)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0.75, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.75, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              style={{
                background: '#fff', borderRadius: 32,
                padding: '36px 28px',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                textAlign: 'center', maxWidth: 340, width: '100%',
                boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
              }}
            >
              {/* Success Icon */}
              <div style={{
                width: 88, height: 88, borderRadius: 28,
                background: 'linear-gradient(135deg,#d1fae5,#a7f3d0)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 22,
                boxShadow: '0 8px 24px rgba(16,185,129,0.25)',
              }}>
                <CheckCircle size={44} color="#10b981" />
              </div>

              <div style={{ fontSize: 24, fontWeight: 900, color: '#1e1b4b', marginBottom: 10, fontFamily: 'Outfit,sans-serif', letterSpacing: '-0.5px' }}>
                Order Placed! 🎉
              </div>
              <div style={{ fontSize: 14, color: '#64748b', marginBottom: 6, lineHeight: 1.6 }}>
                Order for <strong style={{ color: '#1e1b4b' }}>{orderSuccess.party.name}</strong> has been placed successfully.
              </div>
              <div style={{
                background: 'linear-gradient(135deg,#f0fdf4,#dcfce7)',
                border: '1px solid #bbf7d0',
                borderRadius: 12, padding: '8px 16px', marginBottom: 24,
                fontSize: 12, fontWeight: 700, color: '#166534',
              }}>
                Congratulations!
              </div>
              <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 24 }}>
                Your order has been received and will be processed by our team shortly.
              </div>

              <button
                onClick={() => setOrderSuccess(null)}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg,#10b981,#34d399)',
                  color: '#fff', fontWeight: 800, fontSize: 16,
                  borderRadius: 16, padding: '14px 0',
                  border: 'none', cursor: 'pointer',
                  boxShadow: '0 6px 20px rgba(16,185,129,0.4)',
                  fontFamily: 'Outfit, sans-serif',
                }}
              >
                Done ✓
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Cart;

