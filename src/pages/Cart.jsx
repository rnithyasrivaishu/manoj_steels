import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronDown, ChevronUp, Plus, X, Phone,
  ShoppingCart, CheckCircle, Trash2, Package, ChevronRight,
  Users, Sparkles, Tag, IndianRupee, ShoppingBag, Star,
  RefreshCw, Loader2, WifiOff, Cloud, CloudOff, Layers, UserPlus
} from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../utils/mockData';
import { fetchProducts, fetchCategories } from '../utils/api';
import toast from 'react-hot-toast';

/* ── API ── */
const CART_API_URL = 'https://refined-alone-causing.ngrok-free.dev/inventory/cart/';
const API_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'ngrok-skip-browser-warning': 'true',
};

/* ── Party avatar gradient palettes ─────────────────────────────────────── */
const PARTY_GRADIENTS = [
  { from: '#2563eb', to: '#1d4ed8', light: '#eff6ff', text: '#1e40af' }, // Professional Blue Theme
];

const getGradient = () => PARTY_GRADIENTS[0];

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return '?';
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
};



const Cart = () => {
  const navigate = useNavigate();

  /* ── Party State ─────────────────────────────────────────────────────── */
  const [parties, setParties] = useState(() => {
    const saved = localStorage.getItem('manoj_parties');
    let parsedParties = [];
    if (saved && saved !== 'undefined') {
      try {
        parsedParties = JSON.parse(saved);
      } catch {
        parsedParties = [];
      }
    }
    if (!Array.isArray(parsedParties)) parsedParties = [];
    if (!parsedParties.find(p => p.id === 'cash-sales')) {
      parsedParties = [{ id: 'cash-sales', name: 'Cash Sales', phone: '-' }, ...parsedParties];
      localStorage.setItem('manoj_parties', JSON.stringify(parsedParties));
    }
    return parsedParties;
  });

  const [partyItems, setPartyItems] = useState(() => {
    const saved = localStorage.getItem('manoj_party_items');
    if (saved && saved !== 'undefined') {
      try {
        const parsed = JSON.parse(saved);
        return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
      } catch { return {}; }
    }
    return {};
  });

  const [expandedParty, setExpandedParty] = useState(null);
  const [expandedNestedParty, setExpandedNestedParty] = useState(null);
  const [showAddPartyForm, setShowAddPartyForm] = useState(false); // false | 'normal' | 'cash'
  const [partyForm, setPartyForm] = useState({ name: '', phone: '' });
  const [partyError, setPartyError] = useState('');

  /* ── Product Modal State ─────────────────────────────────────────────── */
  const [showProductModal, setShowProductModal] = useState(false);
  const [activePartyForProduct, setActivePartyForProduct] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [pendingItems, setPendingItems] = useState({});
  const [activeTmtSizes, setActiveTmtSizes] = useState({});
  const [tmtInputValues, setTmtInputValues] = useState({});
  const [tmtWeightValues, setTmtWeightValues] = useState({});
  const [cartProductVariants, setCartProductVariants] = useState({});
  const [cementInputValues, setCementInputValues] = useState({});
  const [recentlyAdded, setRecentlyAdded] = useState({});

  /* ── Order Success State ─────────────────────────────────────────────── */
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [placingOrderFor, setPlacingOrderFor] = useState(null);
  const [showCementTokenModal, setShowCementTokenModal] = useState(false);
  const [cementTokenData, setCementTokenData] = useState(null);

  /* ── API Cart State ──────────────────────────────────────────────────── */
  const [apiCart, setApiCart] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [apiPosting, setApiPosting] = useState(false);

  /* ── Local Data ──────────────────────────────────────────────────────── */
  const [localProducts, setLocalProducts] = useState(() => {
    const saved = localStorage.getItem('manoj_products');
    if (saved && saved !== 'undefined') {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return [];
  });

  const [localCategories, setLocalCategories] = useState(() => {
    const saved = localStorage.getItem('manoj_categories');
    if (saved && saved !== 'undefined') {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return [];
  });

  useEffect(() => {
    const loadApiData = async () => {
      try {
        const [apiProducts, apiCats] = await Promise.all([
          fetchProducts(),
          fetchCategories()
        ]);

        let validProducts = [];
        if (Array.isArray(apiProducts)) validProducts = apiProducts;
        else if (apiProducts?.results) validProducts = apiProducts.results;
        else if (apiProducts?.data) validProducts = apiProducts.data;
        else if (apiProducts?.value) validProducts = apiProducts.value;

        if (validProducts && validProducts.length > 0) {
          const mappedProducts = validProducts.map(p => ({
            id: p.id?.toString(),
            name: p.name || p.product_name || p.productName || 'Unknown Product',
            brand: p.brand || p.brand_name || p.brandName || 'N/A',
            stock: p.stock_quantity || 0,
            price: parseFloat(p.price) || 0,
            category: p.category_name || p.category?.name || p.category || '',
            categoryId: p.category || p.category_id || p.categoryId || '',
            image: p.product_image || p.image || '',
            description: p.description || '',
            isFeatured: false,
            sold: 0
          }));
          setLocalProducts(mappedProducts);
          localStorage.setItem('manoj_products', JSON.stringify(mappedProducts));
        }

        let validCats = [];
        if (Array.isArray(apiCats)) validCats = apiCats;
        else if (apiCats?.results) validCats = apiCats.results;
        else if (apiCats?.data) validCats = apiCats.data;
        else if (apiCats?.categories) validCats = apiCats.categories;

        if (validCats && validCats.length > 0) {
          const mappedCats = validCats.map(cat => {
            let finalImage = 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop';
            if (cat.image) {
              finalImage = cat.image.startsWith('/')
                ? `${cat.image}`
                : cat.image.replace(/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/, '');
            }

            return {
              id: cat.id.toString(),
              name: cat.name,
              image: finalImage,
              count: 0
            };
          });

          setLocalCategories(mappedCats);
          localStorage.setItem('manoj_categories', JSON.stringify(mappedCats));
        }
      } catch (e) {
        console.error('Failed to load live data in Cart:', e);
      }
    };
    loadApiData();
  }, []);

  // Re-fetch fresh categories & products whenever the product modal is opened
  useEffect(() => {
    if (!showProductModal) return;
    const refreshModalData = async () => {
      try {
        const [apiProducts, apiCats] = await Promise.all([fetchProducts(), fetchCategories()]);

        let validProducts = [];
        if (Array.isArray(apiProducts)) validProducts = apiProducts;
        else if (apiProducts?.value) validProducts = apiProducts.value;
        else if (apiProducts?.results) validProducts = apiProducts.results;

        if (validProducts.length > 0) {
          const mappedProducts = validProducts.map(p => ({
            id: p.id?.toString(),
            name: p.name || p.product_name || 'Unknown Product',
            brand: p.brand || p.brand_name || 'N/A',
            stock: p.stock_quantity || 0,
            price: parseFloat(p.price) || 0,
            category: p.category_name || p.category?.name || p.category || '',
            categoryId: p.category || p.category_id || '',
            image: p.product_image || p.image || '',
            description: p.description || '',
            isFeatured: false,
            sold: 0
          }));
          setLocalProducts(mappedProducts);
          localStorage.setItem('manoj_products', JSON.stringify(mappedProducts));
        }

        let validCats = [];
        if (Array.isArray(apiCats)) validCats = apiCats;
        else if (apiCats?.value) validCats = apiCats.value;
        else if (apiCats?.results) validCats = apiCats.results;

        if (validCats.length > 0) {
          const mappedCats = validCats.map(cat => ({
            id: cat.id.toString(),
            name: cat.name,
            image: cat.image
              ? (cat.image.startsWith('/') ? `${cat.image}` : cat.image.replace(/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/, ''))
              : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
            count: 0
          }));
          setLocalCategories(mappedCats);
          localStorage.setItem('manoj_categories', JSON.stringify(mappedCats));
        }
      } catch (e) {
        console.error('Failed to refresh modal data:', e);
      }
    };
    refreshModalData();
  }, [showProductModal]);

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

  const fetchWalkInCustomers = useCallback(async () => {
    try {
      const res = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/walkin-customers/', { headers: API_HEADERS });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      // API wraps response in { value: [...] } or returns bare array
      const rawList = Array.isArray(data) ? data : (data.value || data.results || []);
      if (rawList.length > 0) {
        // Load the cash-party IDs we saved locally so we can restore isCash correctly
        // (the backend always returns customer_type='walkin', never 'cash')
        const cashIds = JSON.parse(localStorage.getItem('manoj_cash_party_ids') || '[]');
        const fetchedParties = rawList.map(item => ({
          id: item.id.toString(),
          name: item.name,
          phone: item.phone || '',
          isWalkIn: false,
          isCash:
            cashIds.includes(item.id.toString()) ||
            item.customer_type?.toLowerCase() === 'cash' ||
            item.is_cash ||
            false,
        }));

        setParties(prev => {
          const deleted = JSON.parse(localStorage.getItem('manoj_deleted_parties') || '[]');
          const creatorMap = JSON.parse(localStorage.getItem('manoj_party_creators') || '{}');

          // Start with the mandatory cash-sales party
          const cashSalesParty = prev.find(p => p.id === 'cash-sales') || { id: 'cash-sales', name: 'Cash Sales', phone: '-' };
          const newParties = [cashSalesParty];

          fetchedParties.forEach(fp => {
            if (!deleted.includes(fp.id)) {
              // Check if we already had this party locally to preserve local state
              const existingParty = prev.find(p => String(p.id) === String(fp.id) || (p.name === fp.name && p.phone === fp.phone));
              const creator = creatorMap[fp.id] || (existingParty ? existingParty.createdBy : null);

              if (existingParty) {
                // Update fake ID -> real ID mapping in items if necessary
                if (String(existingParty.id) !== String(fp.id)) {
                  setPartyItems(pi => {
                    const updatedItems = { ...pi };
                    if (updatedItems[existingParty.id]) {
                      updatedItems[fp.id] = updatedItems[existingParty.id];
                      delete updatedItems[existingParty.id];
                    }
                    return updatedItems;
                  });
                  // Update creator map with real ID
                  if (creatorMap[existingParty.id]) {
                    creatorMap[fp.id] = creatorMap[existingParty.id];
                    delete creatorMap[existingParty.id];
                    localStorage.setItem('manoj_party_creators', JSON.stringify(creatorMap));
                  }
                }

                newParties.push({
                  ...fp,
                  id: fp.id,
                  isCash: existingParty.isCash || fp.isCash,
                  createdBy: creator,
                });
              } else {
                newParties.push({
                  ...fp,
                  createdBy: creatorMap[fp.id] || null,
                });
              }
            }
          });

          const userRole = localStorage.getItem('userRole')?.toLowerCase() || 'customer';
          const adminViewMode = sessionStorage.getItem('adminViewMode') || 'admin';
          const effectiveRole = (userRole === 'admin' && adminViewMode === 'employee') ? 'employee' : userRole;

          let currentPhone = 'anonymous';
          try {
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser && storedUser !== 'undefined') {
              const cu = JSON.parse(storedUser);
              currentPhone = cu.phone || cu.mobile || cu.id || 'anonymous';
            }
          } catch (e) { }

          let filteredParties = newParties;
          if (effectiveRole !== 'admin') {
            filteredParties = newParties.filter(p =>
              p.id === 'cash-sales' || String(p.createdBy) === String(currentPhone)
            );
          }

          return filteredParties;
        });
      }
    } catch (err) {
      console.error('Walkin-customers API fetch failed:', err);
    }
  }, []);

  useEffect(() => {
    fetchApiCart();
    fetchWalkInCustomers();
  }, [fetchApiCart, fetchWalkInCustomers]);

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
      // Get current logged-in employee ID — only if user is an employee/staff
      let employeeId = null;
      try {
        const storedUser = localStorage.getItem('currentUser');
        const userRole = (localStorage.getItem('userRole') || '').toLowerCase();
        const validRoles = ['employee', 'staff'];
        if (storedUser && storedUser !== 'undefined' && validRoles.includes(userRole)) {
          const cu = JSON.parse(storedUser);
          employeeId = cu.id || cu.employee_id || cu.pk || null;
        }
      } catch (e) { }

      // Helper: POST one item, retry without employee if backend rejects the employee FK
      const postOneItem = async (item) => {
        const isTmt = item.isTmt || item.category?.toLowerCase().includes('tmt');
        const productId = parseInt(item.id) || null;
        const body = {
          product: productId,
          quantity: item.qty || 1,
          product_name: isTmt && item.size ? `${item.name} - ${item.size}` : item.name,
          brand: item.brand || '',
          unit_price: isTmt ? 0 : (item.price || 0),
          total_price: (isTmt ? 0 : (item.price || 0)) * (item.qty || 1),
          customer_name: party.name,
          phone_number: party.phone || '',
        };

        if (employeeId) {
          body.employee = employeeId;
        }

        let res = await fetch(CART_API_URL, {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify(body),
        });

        // If rejected due to invalid employee FK, retry without employee entirely
        if (!res.ok) {
          const errText = await res.text();
          if (errText.includes('employee') && (errText.includes('does not exist') || errText.includes('Invalid pk'))) {
            delete body.employee;
            res = await fetch(CART_API_URL, {
              method: 'POST',
              headers: API_HEADERS,
              body: JSON.stringify(body),
            });
          }
        }
        return res;
      };

      const promises = items.map(item => postOneItem(item));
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

  const handleAddParty = async () => {
    if (!partyForm.name.trim()) { setPartyError('Please enter a party name.'); return; }
    const isCashForm = showAddPartyForm === 'cash';
    // For cash-sales parties, phone is optional
    if (!isCashForm && (!partyForm.phone.trim() || partyForm.phone.length < 10)) {
      setPartyError('Please enter a valid 10-digit phone number.'); return;
    }

    if (partyForm.phone.trim() && parties.some(p => p.phone === partyForm.phone.trim() && p.id !== 'cash-sales')) {
      setPartyError('This phone number already exists.');
      return;
    }
    const hasCashInName = /cash/i.test(partyForm.name);
    const isCash = isCashForm || hasCashInName;
    const finalName = partyForm.name.trim();

    let userRole = 'customer';
    try {
      const explicitRole = localStorage.getItem('userRole');
      if (explicitRole) {
        userRole = explicitRole.toLowerCase();
      } else {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser && storedUser !== 'undefined') {
          userRole = JSON.parse(storedUser).role?.toLowerCase() || 'customer';
        }
      }
    } catch (e) { }

    try {
      const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/walkin-customers/', {
        method: 'POST',
        headers: API_HEADERS,
        body: JSON.stringify({
          name: finalName,
          phone: partyForm.phone.trim() || '',
          is_cash: isCash,
          customer_type: isCash ? 'cash' : 'credit',
          role: userRole
        })
      });

      let data = {};
      if (response.ok) {
        data = await response.json();
      } else {
        const errText = await response.text();
        console.error('Failed to create customer in backend:', errText);
        throw new Error(errText);
      }

      const actualData = data.data || data;
      const newPartyId = actualData.id ? actualData.id.toString() : Date.now().toString();

      // ── Persist cash party ID locally so isCash survives page reloads ──
      // (the backend always returns customer_type='walkin', never 'cash')
      if (isCash) {
        const cashIds = JSON.parse(localStorage.getItem('manoj_cash_party_ids') || '[]');
        if (!cashIds.includes(newPartyId)) {
          cashIds.push(newPartyId);
          localStorage.setItem('manoj_cash_party_ids', JSON.stringify(cashIds));
        }
      }

      let empPhone = 'anonymous';
      try {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser && storedUser !== 'undefined') {
          const cu = JSON.parse(storedUser);
          empPhone = cu.phone || cu.mobile || cu.id || 'anonymous';
        }
      } catch (e) { }

      const newParty = {
        id: newPartyId,
        name: actualData.name || finalName,
        phone: actualData.phone || partyForm.phone.trim(),
        isWalkIn: false,
        isCash: isCash,
        createdBy: empPhone,
      };

      // ── Save creator mapping immediately so it survives page reloads ──
      const creatorMap = JSON.parse(localStorage.getItem('manoj_party_creators') || '{}');
      creatorMap[newPartyId] = empPhone;
      localStorage.setItem('manoj_party_creators', JSON.stringify(creatorMap));

      setParties((prev) => [...prev, newParty]);
      setPartyItems((prev) => ({ ...prev, [newParty.id]: [] }));
      setPartyForm({ name: '', phone: '' });
      setPartyError('');
      setShowAddPartyForm(false);

      if (isCash) {
        setExpandedParty('cash-sales');
        setExpandedNestedParty(newParty.id);
      } else {
        setExpandedParty(newParty.id);
      }
    } catch (err) {
      console.error('API Error walkin-customers:', err);
      // Optional: show a toast to help debug the 400 error
      if (err.message && (err.message.includes('{') || err.message.includes('error'))) {
        toast.error("Backend Error: " + err.message.substring(0, 100));
      } else {
        toast.error("Failed to save to backend. Working offline.");
      }
      // Fallback: local save in case of network error
      const newPartyId = Date.now().toString();
      if (isCash) {
        const cashIds = JSON.parse(localStorage.getItem('manoj_cash_party_ids') || '[]');
        if (!cashIds.includes(newPartyId)) {
          cashIds.push(newPartyId);
          localStorage.setItem('manoj_cash_party_ids', JSON.stringify(cashIds));
        }
      }
      let empPhone = 'anonymous';
      try {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser && storedUser !== 'undefined') {
          const cu = JSON.parse(storedUser);
          empPhone = cu.phone || cu.mobile || cu.id || 'anonymous';
        }
      } catch (e) { }

      const newParty = {
        id: newPartyId,
        name: finalName,
        phone: partyForm.phone.trim(),
        isWalkIn: false,
        isCash: isCash,
        createdBy: empPhone,
      };

      // ── Save creator mapping for offline fallback too ──
      const creatorMap2 = JSON.parse(localStorage.getItem('manoj_party_creators') || '{}');
      creatorMap2[newPartyId] = empPhone;
      localStorage.setItem('manoj_party_creators', JSON.stringify(creatorMap2));
      setParties((prev) => [...prev, newParty]);
      setPartyItems((prev) => ({ ...prev, [newParty.id]: [] }));
      setPartyForm({ name: '', phone: '' });
      setPartyError('');
      setShowAddPartyForm(false);

      if (isCash) {
        setExpandedParty('cash-sales');
        setExpandedNestedParty(newParty.id);
      } else {
        setExpandedParty(newParty.id);
      }
    }
  };

  const handleDeleteParty = async (id) => {
    try {
      if (id !== 'cash-sales') {
        const res = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/delete-customer/', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true'
          },
          body: JSON.stringify({ id: id })
        });
        if (!res.ok) console.error('Backend returned error when deleting customer');
      }
    } catch (err) {
      console.error('Failed to delete customer on backend:', err);
    }

    const deleted = JSON.parse(localStorage.getItem('manoj_deleted_parties') || '[]');
    if (!deleted.includes(id) && id !== 'cash-sales') {
      deleted.push(id);
      localStorage.setItem('manoj_deleted_parties', JSON.stringify(deleted));
    }
    // Also remove from cash party IDs list if present
    const cashIds = JSON.parse(localStorage.getItem('manoj_cash_party_ids') || '[]');
    const updatedCashIds = cashIds.filter(cid => cid !== id);
    localStorage.setItem('manoj_cash_party_ids', JSON.stringify(updatedCashIds));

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

  const getProductsForCategory = (catObj) => {
    return localProducts.filter((p) => {
      // 1. Exact ID Match (most reliable)
      if (p.categoryId && String(p.categoryId) === String(catObj.id)) return true;
      if (p.category && String(p.category) === String(catObj.id)) return true;

      // 2. Name Match Fallback
      let pCat = p.category;
      if (typeof pCat === 'object' && pCat !== null) {
        pCat = pCat.name || '';
      }
      pCat = String(pCat).toLowerCase().trim();

      const cCat = String(catObj.name).toLowerCase().trim();

      return pCat === cCat || pCat === cCat + 's' || cCat === pCat + 's';
    });
  };

  const handlePendingQty = (product, delta, size = null) => {
    const isTmt = product.isTmt || product.category?.toLowerCase().includes('tmt');
    const itemKey = isTmt && size ? `${product.id}_${size}` : product.id;
    setPendingItems((prev) => {
      const current = prev[itemKey]?.qty || 0;
      const newQty = Math.max(0, current + delta);
      if (newQty === 0) { const n = { ...prev }; delete n[itemKey]; return n; }
      const isCement = ['cement', 'ready mix concrete', 'blue metal', 'bule metal', 'kadapa stone'].some(k => String(product?.category || '').toLowerCase().includes(k) || String(product?.name || '').toLowerCase().includes(k));
      const finalName = (product.name && product.name.includes(",") ? (cartProductVariants[product.id] || product.name.split(",")[0].trim()) : product.name);
      return { ...prev, [itemKey]: { ...product, id: product.id, name: finalName, originalName: product.name, size: isCement ? finalName : size, qty: newQty } };
    });
  };

  const handleDoneAddProducts = async () => {
    const itemsToAdd = Object.values(pendingItems).filter((i) => i.qty > 0);
    if (itemsToAdd.length === 0) { setShowProductModal(false); return; }

    // ── Update local state IMMEDIATELY so items are visible right away ──
    setPartyItems((prev) => {
      const existing = prev[activePartyForProduct] || [];
      const updated = [...existing];
      itemsToAdd.forEach((newItem) => {
        const idx = updated.findIndex((i) => i.id === newItem.id && i.size === newItem.size);
        if (idx >= 0) {
          updated[idx] = {
            ...updated[idx],
            ...newItem,
            qty: updated[idx].qty + newItem.qty,
            weight: (updated[idx].weight || 0) + (newItem.weight || 0)
          };
        }
        else updated.push(newItem);
      });
      return { ...prev, [activePartyForProduct]: updated };
    });

    // ── Auto-expand the party so the added items are visible ──
    const party = parties.find(p => p.id === activePartyForProduct);
    if (party) {
      if (party.isCash || party.isWalkIn) {
        setExpandedParty('cash-sales');
        setExpandedNestedParty(activePartyForProduct);
      } else {
        setExpandedParty(activePartyForProduct);
      }
    }

    setShowProductModal(false);

    // ── POST to backend in background (non-blocking) ──
    if (party) {
      postCartToApi(party, itemsToAdd).catch(err => console.error('Cart API post failed:', err));
    }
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

  const proceedWithOrderPlacement = async (party, itemsToOrder) => {
    setPlacingOrderFor(party.id);

    try {
      // Cement items → tokens only; non-cement items → main order
      let cementItems = itemsToOrder.filter(i => String(i.category || '').toLowerCase().includes('cement'));
      let otherItems = itemsToOrder.filter(i => !String(i.category || '').toLowerCase().includes('cement'));

      // Generate sequential MS token number
      const safeParse = (key) => {
        try {
          const val = localStorage.getItem(key);
          const parsed = (val && val !== 'undefined') ? JSON.parse(val) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch (e) { return []; }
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
      let currentNum = nextNum;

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

      // Note: We no longer post to /inventory/bulk-orders/ manually.
      // The backend automatically creates a bulk-order token for cement items 
      // when the main order is placed via /inventory/orders/.

      // 2. Post ALL Items as a Normal Order (including cement)
      if (itemsToOrder.length > 0) {
        const orderId = 'MS' + String(currentNum).padStart(3, '0');
        const order = {
          id: orderId,
          date: new Date().toISOString(),
          employeeName: empName,
          employeeRole: userRole,
          partyName: party.name,
          contactNumber: party.phone,
          deliveryAddress: '',
          items: itemsToOrder.map((i) => {
            const isTmt = i.isTmt || i.category?.toLowerCase().includes('tmt');
            const displayName = (isTmt)
              ? `${i.name || i.product_name || 'Product'} ${i.size ? `- ${i.size}` : ''} ${i.weight ? `(${i.weight} kg)` : ''}`.trim()
              : (i.name || i.product_name || 'Product');
            return {
              id: i.id,
              name: displayName,
              brand: i.brand || i.brand_name || '',
              size: i.size || '',
              product: parseInt(i.id) || null,
              product_id: i.id,
              product_name: displayName,
              brand_name: i.brand || i.brand_name || '',
              quantity: i.qty,
              weight: i.weight || 0,
              unit_price: isTmt ? 0 : (i.price || 0),
              price: isTmt ? 0 : (i.price || 0),
              totalPrice: (isTmt ? 0 : (i.price || 0)) * (i.qty || 1),
              total_price: (isTmt ? 0 : (i.price || 0)) * (i.qty || 1),
            };
          }),
          totalAmount: itemsToOrder.reduce((sum, i) => sum + ((i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0) * (i.qty || 1)), 0),
          status: 'Pending',
        };

        // Save to localStorage as a fallback for the Orders page
        existingOrders.push(order);
        localStorage.setItem('manoj_orders', JSON.stringify(existingOrders));

        try {
          await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/orders/', {
            method: 'POST',
            headers: API_HEADERS,
            body: JSON.stringify({
              customer_name: `${party.name}||all_items||${party.phone || ''}||${userRole || 'Employee'}||${empName || 'Employee'}`,
              customer_phone: party.phone,
              delivery_address: '',
              payment_type: 'cash',
              items: order.items.map(item => ({
                product: item.product,
                quantity: item.quantity,
                size: item.size || '',
                weight: item.weight || 0,
                tmt_brand: item.brand_name || item.brand || ''
              }))
            })
          });
        } catch (err) {
          console.error('Order POST failed:', err);
        }
      }

      // ── Auto-create bulk-order token for cement items (AdminTokens + Token pages) ──
      if (cementItems.length > 0) {
        try {
          const combinedBrand = cementItems.map(item => {
            const productName = item.size || item.name || 'Cement';
            return `${productName} * ${item.qty || 0} bag`;
          }).join(', ');
          const totalBags = cementItems.reduce((sum, i) => sum + (parseInt(i.qty) || 1), 0);

          const bulkPayload = {
            category_name: 'Cement',
            customer_name: `${party.name}||${combinedBrand}||${party.phone || ''}||${userRole || 'Employee'}||${empName || 'Employee'}`,
            number_of_bags: totalBags,
            delivery_address: '',
            truck_number: '',
            delivery_date: new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0],
            payment_type: 'cash',
            phone: party.phone || '1234567890',
          };

          await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/bulk-orders/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true', 'Accept': 'application/json' },
            body: JSON.stringify(bulkPayload),
          });
        } catch (bulkErr) {
          console.error('Failed to create cement bulk-order token:', bulkErr);
        }
      }

      // After order is placed, optionally clear the cart on backend for this party
      try {
        const partyCartItems = apiCart.filter(c => c.customer_name === party.name || c.phone_number === party.phone);
        await Promise.all(partyCartItems.filter(c => c.id).map(c => handleApiCartDelete(c.id)));
      } catch (err) {
        console.error('Failed to clear cart after order:', err);
      }

      setPartyItems((prev) => ({ ...prev, [party.id]: [] }));
      const displayId = 'MS' + String(currentNum).padStart(3, '0');
      setOrderSuccess({ token: displayId, party });

    } catch (error) {
      console.error('Error placing order:', error);
      alert('An error occurred while placing the order. Please try again.');
    } finally {
      setPlacingOrderFor(null);
    }
  };
  const handlePlaceOrder = async (party) => {
    if (placingOrderFor === party.id) return;
    const items = partyItems[party.id] || [];
    if (items.length === 0) { alert('Please add at least one product before placing an order.'); return; }

    // Bypass the modal and just place the order immediately
    proceedWithOrderPlacement(party, items);
  };

  const getPartyTotal = (partyId) =>
    (partyItems[partyId] || []).reduce((sum, i) => sum + ((i.isTmt || i.category?.toLowerCase().includes('tmt')) ? 0 : (i.price || 0) * (i.qty || 1)), 0);

  let currentUserId = 'anonymous';
  let isAdmin = false;
  try {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser && storedUser !== 'undefined') {
      const cu = JSON.parse(storedUser);
      currentUserId = cu.phone || cu.mobile || cu.id || 'anonymous';
    }
    isAdmin = localStorage.getItem('userRole') === 'Admin';
  } catch (e) { }

  // Since the backend does not return who created a walk-in customer, 
  // we restore it via local storage. 
  const userRole = localStorage.getItem('userRole')?.toLowerCase() || 'customer';
  const currentUserObj = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const userId = currentUserObj.phone || currentUserObj.mobile || currentUserObj.id || 'anonymous';

  const myParties = userRole === 'admin'
    ? parties
    : parties.filter(p => p.id === 'cash-sales' || p.createdBy === userId);

  const totalItems = myParties.reduce((s, p) => s + getPartyProductCount(p.id), 0);

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <div className="bg-white min-h-screen pt-20 pb-20">
      <div className="container mx-auto px-4 md:px-6">

        {/* Back Button */}
        <button
          onClick={() => {
            navigate('/categories');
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
              onClick={() => setShowAddPartyForm('normal')}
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
                className="bg-white/80 backdrop-blur-2xl rounded-[28px] p-5 md:p-8 mb-6 shadow-[0_12px_40px_-12px_rgba(99,102,241,0.25)] border-2 border-blue-400/50"
              >
                {/* Form Header */}
                <div className="flex items-center justify-between mb-6 md:mb-8">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-[18px] flex items-center justify-center shadow-inner ${showAddPartyForm === 'cash' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' : 'bg-gradient-to-br from-blue-500 to-indigo-600'}`}>
                      <UserPlus size={24} className="text-white drop-shadow-sm" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-lg md:text-xl text-slate-800 tracking-tight">
                        {showAddPartyForm === 'cash' ? 'New Cash Party' : 'Create New Party'}
                      </h3>
                      <p className={`text-xs md:text-sm font-medium mt-0.5 ${showAddPartyForm === 'cash' ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {showAddPartyForm === 'cash' ? 'Will be added under Cash Sales' : 'Fill in party details below'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setShowAddPartyForm(false); setPartyError(''); setPartyForm({ name: '', phone: '' }); }}
                    className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 hover:rotate-90 transition-all flex items-center justify-center text-slate-500"
                  >
                    <X size={20} strokeWidth={2.5} />
                  </button>
                </div>

                {/* Error */}
                <AnimatePresence>
                  {partyError && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="bg-red-50/80 border border-red-100 rounded-2xl p-4 text-red-600 text-sm font-bold flex items-center gap-3 overflow-hidden mb-6"
                    >
                      <div className="bg-red-100 text-red-600 p-1 rounded-full"><X size={14} strokeWidth={3} /></div>
                      {partyError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col gap-4 md:gap-5 mb-8">
                  {/* Name Input */}
                  <div className="relative group">
                    <div className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <Users size={20} />
                    </div>
                    <input
                      type="text"
                      placeholder="Party Name *"
                      className="w-full bg-slate-50/50 hover:bg-slate-50 border-2 border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 rounded-2xl py-4 pl-12 md:pl-14 pr-4 text-base font-semibold text-slate-800 outline-none transition-all placeholder:text-slate-400 placeholder:font-medium"
                      value={partyForm.name}
                      onChange={(e) => setPartyForm({ ...partyForm, name: e.target.value })}
                    />
                  </div>

                  {/* Phone Input */}
                  <div className="relative group">
                    <div className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <Phone size={20} />
                    </div>
                    <input
                      type="tel"
                      placeholder={showAddPartyForm === 'cash' ? 'Phone (optional)' : 'Phone Number (10 digits) *'}
                      maxLength={10}
                      className="w-full bg-slate-50/50 hover:bg-slate-50 border-2 border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 rounded-2xl py-4 pl-12 md:pl-14 pr-4 text-base font-semibold text-slate-800 outline-none transition-all placeholder:text-slate-400 placeholder:font-medium"
                      value={partyForm.phone}
                      onChange={(e) => setPartyForm({ ...partyForm, phone: e.target.value.replace(/\D/, '') })}
                    />
                  </div>
                </div>

                {/* Submit */}
                <button
                  onClick={handleAddParty}
                  className={`w-full text-white font-bold rounded-2xl h-[56px] flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] ${showAddPartyForm === 'cash'
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/25 hover:shadow-emerald-500/40'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-500/25 hover:shadow-blue-500/40'
                    }`}
                >
                  <UserPlus size={20} />
                  <span className="tracking-wide text-[15px] uppercase">
                    {showAddPartyForm === 'cash' ? 'Add to Cash Sales' : 'Create Party'}
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Empty State ── */}
          {myParties.length === 0 && (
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
              {(() => {
                const rootParties = myParties.filter(p => p.id === 'cash-sales' || !(p.isCash || p.isWalkIn));
                const cashParties = myParties.filter(p => p.isCash || p.isWalkIn);
                const userRole = localStorage.getItem('userRole') || 'User';
                const activeLabel = userRole === 'Employee' ? 'Employees' : 'Customers';
                const cashPartiesCount = cashParties.length;

                const renderNestedPartyCard = (party, idx) => {
                  const isExpanded = expandedNestedParty === party.id;
                  const items = partyItems[party.id] || [];
                  const count = items.length;
                  const total = getPartyTotal(party.id);

                  return (
                    <div key={party.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedNestedParty(isExpanded ? null : party.id);
                        }}
                        className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${isExpanded ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                            {getInitials(party.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <div className="font-bold text-gray-800 text-sm truncate">{party.name.replace(/ \(Cash\)/i, '')}</div>
                              <div className="text-[9px] font-bold text-green-700 bg-green-100 px-1.5 py-0.5 rounded uppercase tracking-wider">Cash</div>
                            </div>
                            <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                              <Phone size={10} className="shrink-0" /> {party.phone}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                          <button
                            onClick={(e) => { e.stopPropagation(); openProductModal(party.id); }}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-3 py-2 flex items-center gap-1 transition-colors text-xs"
                            title="Add Product"
                          >
                            <Plus size={14} />
                            <span className="hidden sm:inline">Add Product</span>
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteParty(party.id); }}
                            className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                            title="Remove Party"
                          >
                            <Trash2 size={16} />
                          </button>
                          <div className="text-xs font-semibold text-blue-600 bg-blue-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                            {count} {count === 1 ? 'item' : 'items'}
                          </div>
                          <ChevronDown size={16} className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </div>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-t border-gray-100 bg-gray-50"
                          >
                            <div className="p-4">
                              {items.length === 0 ? (
                                <div className="text-center text-gray-400 text-xs py-4">No products added yet.</div>
                              ) : (
                                <div className="flex flex-col gap-2 mb-4">
                                  {items.map((item, iIdx) => (
                                    <div key={item.id + (item.size || '')} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100">
                                      <div className="min-w-0">
                                        <div className="text-[10px] font-bold text-gray-400 uppercase">{item.brand}</div>
                                        <div className="text-sm font-semibold text-gray-800 truncate">{item.name} {item.size ? `(${item.size}mm)` : ''}</div>
                                        <div className="text-xs text-gray-500">
                                          {item.qty} {item.isTmt || item.category?.toLowerCase().includes('tmt') ? 'Units' : 'Bags'} {item.weight ? ` | ${item.weight} kg` : ''} × ₹{(item.isTmt || item.category?.toLowerCase().includes('tmt')) ? 0 : item.price?.toLocaleString()}
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-4 shrink-0">
                                        <div className="font-bold text-gray-800">
                                          ₹{((item.isTmt || item.category?.toLowerCase().includes('tmt')) ? 0 : ((item.price || 0) * (item.qty || 1))).toLocaleString()}
                                        </div>
                                        <button onClick={() => handleRemoveItem(party.id, item.id)} className="text-red-400 hover:text-red-600 bg-red-50 p-1.5 rounded-md">
                                          <X size={14} />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* ── Total & Action Row ── */}
                              {items.length > 0 && (
                                <div className="pt-3 border-t border-gray-200 mt-2 flex flex-col gap-3">
                                  <div className="flex justify-between items-center bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                                    <div className="font-bold text-gray-600 text-sm">{items.length} Products</div>
                                    <div className="font-black text-blue-700 text-lg">₹{total.toLocaleString()}</div>
                                  </div>
                                  <button
                                    onClick={() => handlePlaceOrder(party)}
                                    disabled={placingOrderFor === party.id}
                                    className={`w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-sm transition-colors ${placingOrderFor === party.id ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                                      }`}
                                  >
                                    {placingOrderFor === party.id ? <Loader2 size={16} className="animate-spin" /> : <ShoppingCart size={16} />}
                                    Place Order
                                  </button>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                };

                const renderPartyCard = (party, idx) => {
                  const isExpanded = expandedParty === party.id;
                  const items = partyItems[party.id] || [];
                  const count = items.length;
                  const total = getPartyTotal(party.id);
                  const grad = getGradient(idx);
                  const isCashSalesParent = party.id === 'cash-sales';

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
                            {!isCashSalesParent && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, overflow: 'hidden' }}>
                                <Phone size={13} color="#6b7280" style={{ flexShrink: 0 }} />
                                <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {party.phone || 'No number'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          {isCashSalesParent ? (
                            <>
                              <button
                                onClick={(e) => { e.stopPropagation(); setShowAddPartyForm('cash'); }}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-2 flex items-center gap-1 transition-colors text-xs"
                              >
                                <Plus size={14} />
                                <span className="hidden sm:inline">New</span>
                              </button>
                              <div style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                padding: '5px 12px', borderRadius: '100px',
                                border: `1px solid ${grad.from}30`,
                                background: `${grad.from}10`,
                              }}>
                                <div style={{
                                  width: '6px', height: '6px', borderRadius: '50%',
                                  background: grad.from, boxShadow: `0 0 0 2px ${grad.from}30`
                                }} className="animate-pulse" />
                                <span style={{ fontSize: '10px', fontWeight: 800, color: grad.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                  {cashPartiesCount} {activeLabel}
                                </span>
                              </div>
                              <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.25 }} style={{ marginLeft: 2 }}>
                                <ChevronDown size={18} color="#9ca3af" />
                              </motion.div>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={(e) => { e.stopPropagation(); openProductModal(party.id); }}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-3 py-2 flex items-center gap-1 transition-colors text-xs"
                              >
                                <Plus size={14} />
                                <span className="hidden sm:inline">Add Product</span>
                              </button>

                              <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteParty(party.id); }}
                                style={{
                                  background: '#fee2e2', color: '#ef4444',
                                  border: 'none', cursor: 'pointer',
                                  transition: 'all 0.2s ease',
                                }}
                                className="rounded-lg p-2 flex items-center justify-center hover:bg-red-200 hover:text-red-600"
                                title="Remove Party"
                              >
                                <Trash2 size={15} />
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
                            </>
                          )}
                        </div>
                      </div>

                      {/* ── Expanded Body ── */}
                      <AnimatePresence>
                        {isExpanded && isCashSalesParent && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: 'easeInOut' }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div style={{ padding: '16px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                              {cashPartiesCount === 0 ? (
                                <div className="text-center text-gray-400 text-sm py-4">No active parties in Cash Sales. Click New to add one.</div>
                              ) : (
                                <div className="flex flex-col gap-4">
                                  {cashParties.map((cp, cIdx) => renderNestedPartyCard(cp, cIdx))}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                        {isExpanded && !isCashSalesParent && (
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
                                            {item.qty} {item.isTmt || item.category?.toLowerCase().includes('tmt') ? 'Units' : 'Bags'} {item.weight ? ` | ${item.weight} kg` : ''} × ₹{(item.isTmt || item.category?.toLowerCase().includes('tmt')) ? 0 : item.price?.toLocaleString()}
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
                                  className={`w-full text-white font-bold rounded-xl py-3 flex items-center justify-center gap-2 shadow-md transition-colors ${placingOrderFor === party.id ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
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
                };

                return rootParties.sort((a, b) => {
                  if (a.id === 'cash-sales') return -1;
                  if (b.id === 'cash-sales') return 1;
                  return 0;
                }).map((party, idx) => renderPartyCard(party, idx));
              })()}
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

                    const products = getProductsForCategory(cat);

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
                              const isCement = ['cement', 'ready mix concrete', 'blue metal', 'bule metal', 'kadapa stone'].some(k => String(product?.category || '').toLowerCase().includes(k) || String(product?.name || '').toLowerCase().includes(k));
                              const currentSize = activeTmtSizes[product.id] || '6';
                              const currentVariant = (product.name && product.name.includes(','))
                                ? (cartProductVariants[product.id] || product.name.split(',')[0].trim())
                                : null;
                              const itemKey = isTmt
                                ? `${product.id}_${currentSize}`
                                : (currentVariant ? `${product.id}_${currentVariant}` : product.id);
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
                                  {/* Product info row: image + brand/name + add button */}
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                                      {/* Product image */}
                                      <div style={{
                                        width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                                        background: `linear-gradient(135deg,${cGrad.from}18,${cGrad.to}12)`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        border: `1px solid ${cGrad.from}20`,
                                        overflow: 'hidden'
                                      }}>
                                        {product.image ? (
                                          <img src={product.image} alt={product.brand || product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                          <Package size={20} color={cGrad.from} />
                                        )}
                                      </div>
                                      {/* Brand + Product name */}
                                      <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 800, color: '#2563eb', marginBottom: 2, textTransform: 'uppercase', fontSize: 13 }}>
                                          {product.brand || 'PR'}
                                        </div>
                                        {(!product.name || !product.name.includes(',')) && (
                                          <div style={{ fontWeight: 600, color: '#1e1b4b', fontSize: 12 }}>{product.name}</div>
                                        )}
                                        <div style={{ fontSize: 11, color: '#64748b' }}>
                                          ₹{product.price?.toLocaleString()}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Counter / Add Button */}
                                    {!isTmt && (
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        {isCement ? (
                                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <input
                                              type="number"
                                              min="0"
                                              placeholder="Bag"
                                              value={cementInputValues[itemKey] || ''}
                                              onChange={(e) => {
                                                const val = e.target.value;
                                                setCementInputValues(prev => ({ ...prev, [itemKey]: val }));
                                              }}
                                              onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                  const enteredVal = cementInputValues[itemKey];
                                                  const val = parseInt(enteredVal);
                                                  if (isNaN(val) || val <= 0) return;
                                                  const key = itemKey;
                                                  setPendingItems(prev => {
                                                    const finalName = (product.name && product.name.includes(",")) ? (cartProductVariants[product.id] || product.name.split(",")[0].trim()) : product.name;
                                                    const currentQty = prev[key]?.qty || 0;
                                                    return {
                                                      ...prev,
                                                      [key]: {
                                                        ...product,
                                                        id: product.id,
                                                        name: finalName,
                                                        originalName: product.name,
                                                        size: finalName,
                                                        qty: currentQty + val
                                                      }
                                                    };
                                                  });
                                                  setCementInputValues(prev => ({ ...prev, [itemKey]: '' }));
                                                  toast.success(`Added ${val} items to cart`);
                                                  setRecentlyAdded(prev => ({ ...prev, [itemKey]: true }));
                                                  setTimeout(() => setRecentlyAdded(prev => ({ ...prev, [itemKey]: false })), 1500);
                                                }
                                              }}
                                              style={{
                                                width: 70,
                                                padding: '8px 12px',
                                                borderRadius: 12,
                                                border: `1.5px solid ${qty > 0 ? cGrad.from : '#cbd5e1'}`,
                                                background: '#fff',
                                                fontWeight: 800,
                                                fontSize: 14,
                                                color: '#1e1b4b',
                                                outline: 'none',
                                                textAlign: 'center',
                                                boxShadow: qty > 0 ? `0 4px 12px ${cGrad.from}20` : 'none',
                                                transition: 'all 0.2s',
                                                fontFamily: 'Outfit, sans-serif'
                                              }}
                                            />
                                            <button
                                              onClick={() => {
                                                const enteredVal = cementInputValues[itemKey];
                                                const val = parseInt(enteredVal);
                                                if (isNaN(val) || val <= 0) return;
                                                const key = itemKey;
                                                setPendingItems(prev => {
                                                  const finalName = (product.name && product.name.includes(",")) ? (cartProductVariants[product.id] || product.name.split(",")[0].trim()) : product.name;
                                                  const currentQty = prev[key]?.qty || 0;
                                                  return {
                                                    ...prev,
                                                    [key]: {
                                                      ...product,
                                                      id: product.id,
                                                      name: finalName,
                                                      originalName: product.name,
                                                      size: finalName,
                                                      qty: currentQty + val
                                                    }
                                                  };
                                                });
                                                setCementInputValues(prev => ({ ...prev, [itemKey]: '' }));
                                                toast.success(`Added ${val} items to cart`);
                                                setRecentlyAdded(prev => ({ ...prev, [itemKey]: true }));
                                                setTimeout(() => setRecentlyAdded(prev => ({ ...prev, [itemKey]: false })), 1500);
                                              }}
                                              style={{
                                                background: recentlyAdded[itemKey] ? '#10b981' : `linear-gradient(135deg,${cGrad.from},${cGrad.to})`,
                                                color: '#fff',
                                                fontWeight: 700,
                                                fontSize: 12,
                                                borderRadius: 12,
                                                padding: '8px 14px',
                                                border: 'none',
                                                cursor: 'pointer',
                                                boxShadow: recentlyAdded[itemKey] ? '0 4px 12px rgba(16, 185, 129, 0.4)' : `0 4px 12px ${cGrad.from}40`,
                                                transition: 'all 0.2s'
                                              }}
                                            >
                                              {recentlyAdded[itemKey] ? 'Added! ✓' : (qty > 0 ? 'Add More' : 'Add')}
                                            </button>
                                          </div>
                                        ) : qty > 0 ? (
                                          <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: 12, border: `1.5px solid ${cGrad.from}30` }}>
                                            <button
                                              onClick={() => handlePendingQty(product, -1, null)}
                                              style={{
                                                padding: '6px 10px', border: 'none',
                                                background: 'transparent', cursor: 'pointer',
                                                fontSize: 18, fontWeight: 900, color: cGrad.from,
                                                lineHeight: 1, borderRadius: '12px 0 0 12px',
                                                transition: 'background 0.2s'
                                              }}
                                              onMouseOver={e => e.currentTarget.style.background = `${cGrad.from}15`}
                                              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                                            >−</button>
                                            <input
                                              type="number"
                                              min="0"
                                              value={qty}
                                              onChange={(e) => {
                                                const val = parseInt(e.target.value);
                                                if (!isNaN(val) && val >= 0) {
                                                  const isTmtP = product.isTmt || product.category?.toLowerCase().includes('tmt');
                                                  const key = isTmtP ? `${product.id}_null` : product.id;
                                                  setPendingItems(prev => {
                                                    if (val === 0) {
                                                      const n = { ...prev };
                                                      delete n[key];
                                                      return n;
                                                    }
                                                    return { ...prev, [key]: { ...product, qty: val, size: null } };
                                                  });
                                                }
                                              }}
                                              style={{
                                                width: 44, textAlign: 'center', border: 'none',
                                                background: 'transparent', fontWeight: 800,
                                                fontSize: 14, color: '#1e1b4b', outline: 'none',
                                                padding: '6px 0',
                                                MozAppearance: 'textfield',
                                              }}
                                            />
                                            <button
                                              onClick={() => handlePendingQty(product, 1, null)}
                                              style={{
                                                padding: '6px 10px', border: 'none',
                                                background: 'transparent', cursor: 'pointer',
                                                fontSize: 18, fontWeight: 900, color: cGrad.from,
                                                lineHeight: 1, borderRadius: '0 12px 12px 0',
                                                transition: 'background 0.2s'
                                              }}
                                              onMouseOver={e => e.currentTarget.style.background = `${cGrad.from}15`}
                                              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                                            >+</button>
                                          </div>
                                        ) : (
                                          <button
                                            onClick={() => handlePendingQty(product, 1, null)}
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
                                    )}
                                  </div>

                                  {/* Variant Dropdown — at the bottom */}
                                  {product.name && product.name.includes(',') && (
                                    <div style={{ marginTop: 12 }}>
                                      <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 4 }}>
                                        Choose the product name
                                      </label>
                                      <select
                                        value={cartProductVariants[product.id] || product.name.split(',')[0].trim()}
                                        onChange={(e) => setCartProductVariants(prev => ({ ...prev, [product.id]: e.target.value }))}
                                        style={{
                                          width: '100%', padding: '8px 12px', borderRadius: 10,
                                          border: `1.5px solid ${cGrad.from}40`, background: `${cGrad.from}08`,
                                          fontSize: 13, fontWeight: 600, color: '#1e1b4b',
                                          outline: 'none', cursor: 'pointer',
                                          fontFamily: 'Outfit, sans-serif',
                                        }}
                                      >
                                        {product.name.split(',').map(v => v.trim()).filter(Boolean).map((variant) => (
                                          <option key={variant} value={variant}>{variant}</option>
                                        ))}
                                      </select>
                                    </div>
                                  )}

                                  {isCement && (
                                    (() => {
                                      const variantsList = product.name && product.name.includes(',') ? product.name.split(',').map(v => v.trim()).filter(Boolean) : [];
                                      const addedVariants = variantsList.filter(v => pendingItems[`${product.id}_${v}`]?.qty > 0);
                                      if (addedVariants.length > 0) {
                                        return (
                                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                                            {addedVariants.map(v => (
                                              <div key={v} style={{ background: `${cGrad.from}20`, color: '#1e1b4b', padding: '6px 10px', borderRadius: '8px', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {v} : {pendingItems[`${product.id}_${v}`].qty} Bags
                                                <button
                                                  onClick={() => {
                                                    setPendingItems((prev) => {
                                                      const n = { ...prev };
                                                      delete n[`${product.id}_${v}`];
                                                      return n;
                                                    });
                                                  }}
                                                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', padding: 0 }}
                                                >
                                                  <X size={14} />
                                                </button>
                                              </div>
                                            ))}
                                          </div>
                                        );
                                      }
                                      return null;
                                    })()
                                  )}

                                  {isTmt && (
                                    <div style={{ marginTop: 16, borderTop: '1px solid #f1f5f9', paddingTop: 16, width: '100%' }}>
                                      {/* Show Added Sizes */}
                                      {(() => {
                                        const addedSizes = ['6', '8', '10', '12', '16', '20', '25', '30'].filter(sz => pendingItems[`${product.id}_${sz}`]?.qty > 0);
                                        if (addedSizes.length > 0) {
                                          return (
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                                              {addedSizes.map(sz => (
                                                <div key={sz} style={{ background: `${cGrad.from}20`, color: cGrad.text, padding: '6px 10px', borderRadius: '8px', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                  {sz}mm : {pendingItems[`${product.id}_${sz}`].qty} units {pendingItems[`${product.id}_${sz}`].weight ? `, ${pendingItems[`${product.id}_${sz}`].weight} kg` : ''}
                                                  <button
                                                    onClick={() => {
                                                      setPendingItems((prev) => {
                                                        const n = { ...prev };
                                                        delete n[`${product.id}_${sz}`];
                                                        return n;
                                                      });
                                                    }}
                                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', padding: 0 }}
                                                  >
                                                    <X size={14} />
                                                  </button>
                                                </div>
                                              ))}
                                            </div>
                                          );
                                        }
                                        return null;
                                      })()}

                                      <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>Select Size & Quantity:</div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <select
                                          value={currentSize}
                                          onChange={(e) => setActiveTmtSizes(prev => ({ ...prev, [product.id]: e.target.value }))}
                                          style={{
                                            flex: 1, padding: '10px', borderRadius: '12px',
                                            border: '1.5px solid #e2e8f0', background: '#f8fafc',
                                            fontSize: '14px', fontWeight: '600', color: '#1e1b4b',
                                            outline: 'none', cursor: 'pointer'
                                          }}
                                        >
                                          {['6', '8', '10', '12', '16', '20', '25', '30'].map(sz => (
                                            <option key={sz} value={sz}>{sz}mm</option>
                                          ))}
                                        </select>

                                        <input
                                          type="number"
                                          min="1"
                                          placeholder="Qty"
                                          value={tmtInputValues[product.id] || ''}
                                          onChange={(e) => setTmtInputValues(prev => ({ ...prev, [product.id]: e.target.value }))}
                                          style={{
                                            width: '70px', padding: '10px', borderRadius: '12px',
                                            border: `1.5px solid ${cGrad.from}80`, background: '#fff',
                                            fontSize: '14px', fontWeight: '600', color: '#1e1b4b',
                                            outline: 'none', textAlign: 'center'
                                          }}
                                        />

                                        <input
                                          type="number"
                                          min="1"
                                          placeholder="Weight"
                                          value={tmtWeightValues[product.id] || ''}
                                          onChange={(e) => setTmtWeightValues(prev => ({ ...prev, [product.id]: e.target.value }))}
                                          style={{
                                            width: '80px', padding: '10px', borderRadius: '12px',
                                            border: `1.5px solid ${cGrad.from}80`, background: '#fff',
                                            fontSize: '14px', fontWeight: '600', color: '#1e1b4b',
                                            outline: 'none', textAlign: 'center'
                                          }}
                                        />

                                        <button
                                          onClick={() => {
                                            const qtyVal = parseInt(tmtInputValues[product.id]);
                                            const weightVal = parseFloat(tmtWeightValues[product.id]) || 0;
                                            if (qtyVal > 0) {
                                              const itemKey = `${product.id}_${currentSize}`;
                                              setPendingItems((prev) => {
                                                const existingQty = prev[itemKey]?.qty || 0;
                                                const existingWeight = prev[itemKey]?.weight || 0;
                                                return { ...prev, [itemKey]: { ...product, id: product.id, size: currentSize, qty: existingQty + qtyVal, weight: existingWeight + weightVal } };
                                              });
                                              setTmtInputValues(prev => ({ ...prev, [product.id]: '' }));
                                              setTmtWeightValues(prev => ({ ...prev, [product.id]: '' }));
                                            }
                                          }}
                                          style={{
                                            background: `linear-gradient(135deg,${cGrad.from},${cGrad.to})`,
                                            color: '#fff', fontWeight: 700, fontSize: 13,
                                            borderRadius: 12, padding: '10px 16px',
                                            border: 'none', cursor: 'pointer',
                                            boxShadow: `0 4px 12px ${cGrad.from}40`,
                                            display: 'flex', alignItems: 'center', gap: '4px'
                                          }}
                                        >
                                          <Plus size={16} /> Add
                                        </button>
                                      </div>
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
                      ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)'
                      : '#e2e8f0',
                    color: Object.keys(pendingItems).length > 0 ? '#fff' : '#9ca3af',
                    fontWeight: 800, fontSize: 16,
                    borderRadius: 16, padding: '16px 0',
                    border: 'none', cursor: 'pointer',
                    boxShadow: Object.keys(pendingItems).length > 0 ? '0 8px 24px rgba(59,130,246,0.3)' : 'none',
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
          Cement Token Confirmation Modal
      ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showCementTokenModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(15,10,40,0.65)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              style={{
                background: '#fff', borderRadius: 32,
                padding: '36px 28px',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                textAlign: 'center', maxWidth: 360, width: '100%',
                boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 900, color: '#1e1b4b', marginBottom: 16, fontFamily: 'Outfit,sans-serif' }}>
                Create Cement Token?
              </div>
              <div style={{ fontSize: 15, color: '#475569', marginBottom: 24, lineHeight: 1.5 }}>
                This order contains Cement items. Do you want to add only the Cement items to a <strong style={{ color: '#1e1b4b' }}>Token</strong>?
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
                <button
                  onClick={() => {
                    setShowCementTokenModal(false);
                    proceedWithOrderPlacement(cementTokenData.party, cementTokenData.items, true);
                  }}
                  style={{
                    width: '100%', background: 'linear-gradient(135deg,#3b82f6,#2563eb)',
                    color: '#fff', fontWeight: 800, fontSize: 16, borderRadius: 16, padding: '14px 0',
                    border: 'none', cursor: 'pointer', boxShadow: '0 6px 20px rgba(59,130,246,0.3)',
                  }}
                >
                  Yes, Create Token
                </button>
                <button
                  onClick={() => {
                    setShowCementTokenModal(false);
                    proceedWithOrderPlacement(cementTokenData.party, cementTokenData.items, false);
                  }}
                  style={{
                    width: '100%', background: '#f1f5f9', color: '#475569',
                    fontWeight: 800, fontSize: 16, borderRadius: 16, padding: '14px 0',
                    border: 'none', cursor: 'pointer',
                  }}
                >
                  No, Order as usual
                </button>
                <button
                  onClick={() => {
                    setShowCementTokenModal(false);
                    setPlacingOrderFor(null);
                  }}
                  style={{
                    width: '100%', background: 'none', color: '#94a3b8',
                    fontWeight: 700, fontSize: 14, borderRadius: 16, padding: '10px 0',
                    border: 'none', cursor: 'pointer', marginTop: 4
                  }}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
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

