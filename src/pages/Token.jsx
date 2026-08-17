import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, CheckCircle, Package, MapPin, Truck,
  Calendar, CreditCard, User, Phone, Tag, Banknote,
  Hash, Sparkles, ArrowRight, ClipboardList, X, Trash2,
  RefreshCw, AlertCircle, Loader2, Clock, WifiOff, ChevronDown,
  Plus, FileText, IndianRupee, XCircle, Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/logo.jpeg';
/* ─── API BASE ─── */
const API_BASE = 'https://refined-alone-causing.ngrok-free.dev/';
const BULK_ORDERS_URL = `${API_BASE}/inventory/bulk-orders/`;

/* ─── helpers ─── */
const formatDate = (dateString) => {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '—';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

/* ─── Status Badge ─── */
const StatusBadge = ({ status }) => {
  const styles = {
    pending: { bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
    processing: { bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
    delivered: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
    cancelled: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  };
  const key = (status || 'pending').toLowerCase();
  const s = styles[key] || styles.pending;
  return (
    <span style={{
      background: s.bg, color: s.color, border: `1.5px solid ${s.border}`,
      borderRadius: 8, padding: '2px 10px', fontSize: 11, fontWeight: 700,
      textTransform: 'capitalize', letterSpacing: 0.3,
    }}>
      {status || 'Pending'}
    </span>
  );
};

/* ─── Field Component ─── */
const Field = ({ icon: Icon, iconColor = '#2563eb', label, children, optional = false }) => (
  <div style={{ marginBottom: 0 }}>
    <label style={{ fontSize: 11.5, fontWeight: 800, color: '#1e293b', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 6 }}>
      {label}{optional && <span style={{ color: '#9ca3af', fontWeight: 600, textTransform: 'none', letterSpacing: 0 }}> (optional)</span>}
    </label>
    <div style={{ display: 'flex', alignItems: 'center', background: '#f8faff', border: '2px solid #bfdbfe', borderRadius: 13, padding: '0 14px', height: 48, transition: 'all .2s ease' }}
      onFocus={e => { e.currentTarget.style.borderColor = '#2563eb'; e.currentTarget.style.background = '#fff'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(37,99,235,0.12)'; }}
      onBlur={e => { e.currentTarget.style.borderColor = '#bfdbfe'; e.currentTarget.style.background = '#f8faff'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      <span style={{ display: 'flex', alignItems: 'center', marginRight: 10, flexShrink: 0, color: iconColor }}><Icon size={18} /></span>
      {children}
    </div>
  </div>
);

const inputStyle = {
  flex: 1, background: 'transparent', border: 'none', outline: 'none',
  fontSize: 15, fontWeight: 600, color: '#111827', fontFamily: 'Inter, sans-serif',
};

/* ═══════════════════════════════════════════════ */
const Token = () => {
  const navigate = useNavigate();

  /* ── Current user ── */
  const currentUser = (() => {
    try { return JSON.parse(localStorage.getItem('currentUser') || '{}'); } catch { return {}; }
  })();
  const userRole = localStorage.getItem('userRole') || 'User';
  const userName = currentUser.name || currentUser.username || 'User';
  const isCustomer = userRole.toLowerCase() === 'customer' || userRole.toLowerCase() === 'user';

  /* ── Form state ── */
  const [brands, setBrands] = useState(() => {
    try {
      const stored = localStorage.getItem('manoj_token_brands');
      return stored ? JSON.parse(stored) : ['Cement'];
    } catch {
      return ['Cement'];
    }
  });

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/brands/', {
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        if (response.ok) {
          const data = await response.json();
          const apiBrandsList = Array.isArray(data) ? data : (data.value || data.data || []);
          const apiBrands = apiBrandsList.map(b => b.name);
          setBrands(apiBrands);
          localStorage.setItem('manoj_token_brands', JSON.stringify(apiBrands));
        }
      } catch (err) {
        console.error('Failed to fetch brands from API:', err);
      }
    };
    fetchBrands();
  }, []);

  const emptyForm = {
    paymentOption: 'cash',
    partyName: '',
    items: [{ brand: brands.length > 0 ? brands[0] : 'Cement', numberOfBags: '' }],
    deliveryLocation: '',
    truckNumber: '',
    dateTime: new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0],
    phoneNumber: '',
  };
  const [formData, setFormData] = useState(emptyForm);
  const [isOtherVehicle, setIsOtherVehicle] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTokenId, setEditTokenId] = useState(null);

  /* ── API state ── */
  const [bulkOrders, setBulkOrders] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [usersList, setUsersList] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/get-users/', {
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        const data = await res.json();
        setUsersList(data.value || data || []);
      } catch (err) { }
    };
    fetchUsers();
  }, []);

  /* ── UI state ── */
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedToken, setGeneratedToken] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]);
  const [activeFilter, setActiveFilter] = useState('today');
  const [showBill, setShowBill] = useState(null);

  /* ── Toast ── */
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  /* ── Confirm Dialog ── */
  const [confirmDialog, setConfirmDialog] = useState(null);
  // Usage: showConfirm({ title, message, onConfirm })
  const showConfirm = (opts) => setConfirmDialog(opts);
  const [billConfig, setBillConfig] = useState({
    businessName: 'MANOJ STEELS',
    contactNumber: '9994488447, 9364476444',
    businessAddress: '201, Sathy Aathani main road, TN palayam',
    dueDate: '',
    paymentMethod: 'CASH / CREDIT',
    whatsappNumber: '',
    customerName: '',
    balanceAmount: ''
  });
  const [cancelledIds, setCancelledIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('emp_cancelled_tokens') || '[]'); } catch { return []; }
  });

  const [isPrinting, setIsPrinting] = useState(false);

  const handleDirectPrint = async (bill) => {
    const printContent = document.getElementById('receipt-capture-area');
    if (!printContent) {
      window.print();
      return;
    }
    const printFrame = document.createElement('iframe');
    printFrame.style.position = 'absolute';
    printFrame.style.top = '-10000px';
    document.body.appendChild(printFrame);

    const doc = printFrame.contentWindow.document;
    doc.open();
    doc.write(`
      <html>
        <head>
          <title>Receipt</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @media print {
              body { width: 100%; margin: 0; padding: 0; font-family: sans-serif; color: black; background: white; }
              * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
              .print\\:hidden { display: none !important; }
            }
          </style>
        </head>
        <body>
          <div style="width: 100%; max-width: 80mm; margin: 0 auto;">
            ${printContent.innerHTML}
          </div>
          <script>
            setTimeout(() => {
              window.print();
              setTimeout(() => {
                window.parent.document.body.removeChild(window.frameElement);
              }, 500);
            }, 500);
          </script>
        </body>
      </html>
    `);
    doc.close();
  };


  const handleBillOpen = (token) => {
    setShowBill(token);
    setBillConfig(prev => ({
      ...prev,
      whatsappNumber: token.phoneNumber || prev.whatsappNumber,
      paymentMethod: (token.paymentOption || 'CASH').toUpperCase(),
      customerName: token.partyName || '',
      balanceAmount: token.totalAmount || ''
    }));
  };

  const set = (key) => (e) => setFormData((p) => ({ ...p, [key]: e.target.value }));

  /* ── Fetch bulk orders from API ── */
  const fetchBulkOrders = useCallback(async () => {
    setApiLoading(true);
    setApiError(null);
    try {
      const res = await fetch(BULK_ORDERS_URL, {
        method: 'GET',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        headers: { 'ngrok-skip-browser-warning': 'true', 'Accept': 'application/json' },
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      const apiTokens = Array.isArray(data) ? data : (data.value || []);
      const formattedTokens = apiTokens.map(t => {
        const rawTruck = (t.truck_number || '').replace(/^\[(CREDIT|CASH|ONLINE|credit|cash|online)\]/i, '').trim();
        const payType = t.payment_type === 'online' ? 'credit' : (t.payment_type || 'cash');

        let finalPartyName = t.customer_name || 'Customer';
        let finalBrand = t.category_name || 'Cement';
        let finalEmployeeName = '';
        let finalEmployeeRole = '';
        let parsedPhone = '';
        if (finalPartyName.includes('||')) {
          const parts = finalPartyName.split('||');
          finalPartyName = parts[0];
          finalBrand = parts[1] || finalBrand || 'Cement';
          if (parts.length >= 5) {
            parsedPhone = parts[2] || '';
            finalEmployeeRole = parts[3] || '';
            finalEmployeeName = parts[4] || '';
          } else {
            finalEmployeeName = parts[2] || '';
            finalEmployeeRole = parts[3] || '';
          }
        }

        return {
          id: t.id,
          token: t.id ? `MS${String(t.id).padStart(3, '0')}` : t.id,
          partyName: finalPartyName,
          employeeName: finalEmployeeName,
          employeeRole: finalEmployeeRole,
          phoneNumber: t.phone && t.phone !== finalEmployeeName ? t.phone : (parsedPhone || ''),
          numberOfBags: t.number_of_bags || 0,
          brand: finalBrand,
          deliveryLocation: t.delivery_address || '',
          truckNumber: rawTruck,
          paymentOption: payType,
          createdAt: t.created_at || new Date().toISOString(),
          dateTime: t.delivery_date || '',
          status: t.status || 'Pending'
        };
      }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBulkOrders(formattedTokens);
    } catch (err) {
      setApiError(err.message || 'Failed to load orders');
    } finally {
      setApiLoading(false);
    }
  }, []);

  const isSubmittingRef = useRef(false);

  useEffect(() => {
    fetchBulkOrders();
    const interval = setInterval(fetchBulkOrders, 10000);
    return () => clearInterval(interval);
  }, [fetchBulkOrders]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSubmittingRef.current || submitting) return;
    const hasEmptyBags = formData.items.some(i => !i.numberOfBags);
    if (!formData.partyName || hasEmptyBags) {
      alert('Please fill in all required fields.');
      return;
    }
    isSubmittingRef.current = true;
    setSubmitting(true);

    const combinedBrand = formData.items.map(i => {
      const bName = (i.brand && i.brand.toLowerCase() !== 'cement') ? `${i.brand} Cement` : (i.brand || 'Cement');
      return `${bName} * ${i.numberOfBags} bag`;
    }).join(', ');
    const totalBags = formData.items.reduce((sum, i) => sum + parseInt(i.numberOfBags || 0, 10), 0);

    const apiPayload = {
      category_name: 'Cement',
      customer_name: formData.partyName + '||' + combinedBrand + '||' + (formData.phoneNumber || '') + '||' + (userRole || 'Employee') + '||' + (userName || 'Employee'),
      number_of_bags: totalBags,
      delivery_address: formData.deliveryLocation || null,
      truck_number: formData.truckNumber || '',
      delivery_date: formData.dateTime ? formData.dateTime.split('T')[0] : new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0],
      payment_type: formData.paymentOption === 'credit' ? 'online' : formData.paymentOption,
      phone: formData.phoneNumber || '',
    };

    try {
      let url = BULK_ORDERS_URL;
      let method = 'POST';

      if (isEditing) {
        url = 'https://refined-alone-causing.ngrok-free.dev/inventory/edit-bulk-order/';
        method = 'PUT';
        apiPayload.id = editTokenId;
      }

      const res = await fetch(url, {
        method: method,
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true', 'Accept': 'application/json' },
        body: JSON.stringify(apiPayload),
      });
      if (res.ok) {
        const result = await res.json();
        const newApiOrder = result.data || result;

        const tokenStr = newApiOrder.id ? `MS${String(newApiOrder.id).padStart(3, '0')}` : (isEditing ? `MS${String(editTokenId).padStart(3, '0')}` : 'MS' + Date.now().toString().slice(-3));
        setGeneratedToken(tokenStr);

        if (isEditing) {
          setBulkOrders(prev => prev.map(t => String(t.id) === String(editTokenId) ? {
            ...t,
            partyName: formData.partyName,
            brand: combinedBrand,
            numberOfBags: totalBags,
            deliveryLocation: formData.deliveryLocation,
            truckNumber: formData.truckNumber,
            dateTime: formData.dateTime,
            paymentOption: formData.paymentOption,
            phoneNumber: formData.phoneNumber || '',
          } : t));
        } else {
          const newToken = {
            id: newApiOrder.id || Date.now().toString(),
            token: tokenStr,
            partyName: formData.partyName,
            brand: combinedBrand,
            numberOfBags: totalBags,
            deliveryLocation: formData.deliveryLocation,
            truckNumber: formData.truckNumber,
            dateTime: formData.dateTime,
            paymentOption: formData.paymentOption,
            phoneNumber: formData.phoneNumber || '',
            createdAt: new Date().toISOString(),
            createdBy: userName,
            status: 'Pending',
          };
          setBulkOrders(prev => [newToken, ...prev]);
        }

        setSubmitting(false);
        isSubmittingRef.current = false;
        setShowModal(false);
        if (!isEditing) setShowSuccess(true);
        setFormData(emptyForm);
        setIsOtherVehicle(false);
        setIsEditing(false);
        setEditTokenId(null);
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(`Failed to ${isEditing ? 'update' : 'create'} token. Server returned ${res.status}`);
        setSubmitting(false);
        isSubmittingRef.current = false;
      }
    } catch (err) {
      alert('Network error while creating/updating token. Please try again.');
      setSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  const openEditModal = (token) => {
    setIsEditing(true);
    setEditTokenId(token.id);
    let parsedItems = [];
    if (token.brand && token.brand.includes('*')) {
      token.brand.split(', ').forEach(str => {
        const match = str.match(/(.*?) \* (\d+) bag/);
        if (match) {
          let bName = match[1];
          if (bName.endsWith(' Cement') && bName !== 'Cement') {
            bName = bName.replace(' Cement', '');
          }
          parsedItems.push({ brand: bName, numberOfBags: match[2] });
        }
      });
    }
    if (parsedItems.length === 0) {
      parsedItems.push({ brand: token.brand || 'Cement', numberOfBags: token.numberOfBags || '' });
    }

    setFormData({
      paymentOption: token.paymentOption || 'cash',
      partyName: token.partyName || '',
      items: parsedItems,
      numberOfBags: token.numberOfBags || '',
      deliveryLocation: token.deliveryLocation || '',
      truckNumber: token.truckNumber || '',
      dateTime: token.dateTime ? token.dateTime.split('T')[0] : '',
      phoneNumber: token.phoneNumber || '',
    });
    setIsOtherVehicle(!['TN 36 P 0132', 'TN 36 V 1270', 'TN 22 BJ 2799', 'TN 42 E 1408', 'OWN', ''].includes(token.truckNumber));
    setShowModal(true);
  };

  const handleCompleteToken = async (tokenId) => {
    showConfirm({
      title: 'Complete Token',
      message: 'Are you sure you want to mark this token as completed?',
      icon: 'complete',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/complete-bulk-order/', {
            method: 'POST',
            headers: { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: tokenId })
          });
          if (response.ok) {
            setBulkOrders(prev => prev.map(t => String(t.id) === String(tokenId) ? { ...t, status: 'Delivered' } : t));
            showToast('Token marked as completed successfully!', 'success');
          } else {
            showToast('Failed to complete token. Please try again.', 'error');
          }
        } catch (err) {
          showToast('Network error while completing token.', 'error');
        }
      }
    });
  };

  const handleCancelToken = async (tokenId) => {
    showConfirm({
      title: 'Cancel Token',
      message: 'Are you sure you want to cancel this token? This action cannot be undone.',
      icon: 'cancel',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const payload = { id: tokenId };
          const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/cancel-bulk-order/', {
            method: 'POST',
            headers: { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (response.ok) {
            const updated = [...new Set([...cancelledIds, String(tokenId)])];
            setCancelledIds(updated);
            localStorage.setItem('emp_cancelled_tokens', JSON.stringify(updated));
            setBulkOrders(prev => prev.map(t => String(t.id) === String(tokenId) ? { ...t, status: 'Cancelled' } : t));
            showToast('Token cancelled successfully.', 'success');
          } else {
            showToast('Failed to cancel token. Please try again.', 'error');
          }
        } catch (err) {
          showToast('Network error while cancelling token.', 'error');
        }
      }
    });
  };

  const handleStatusChange = async (tokenId, newStatus) => {
    setBulkOrders(prev => prev.map(t => String(t.id) === String(tokenId) ? { ...t, status: newStatus } : t));
  };

  const handleDelete = async (tokenId) => {
    showConfirm({
      title: 'Delete Token',
      message: 'Are you sure you want to permanently delete this token?',
      icon: 'delete',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const response = await fetch(`${BULK_ORDERS_URL}${tokenId}/`, {
            method: 'DELETE',
            headers: { 'ngrok-skip-browser-warning': 'true' }
          });
          if (response.ok) {
            setBulkOrders(prev => prev.filter(t => String(t.id) !== String(tokenId)));
            showToast('Token deleted successfully.', 'success');
          } else {
            showToast('Failed to delete token. Please try again.', 'error');
          }
        } catch (e) {
          showToast('Network error while deleting token.', 'error');
        }
      }
    });
  };

  const todayStr = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];

  const dateFilteredTokens = bulkOrders.filter(t => {
    if (!t.createdAt) return false;
    const tDate = new Date(t.createdAt);
    const sDate = new Date(selectedDate);
    return tDate.getDate() === sDate.getDate() && tDate.getMonth() === sDate.getMonth() && tDate.getFullYear() === sDate.getFullYear();
  });

  const todayTokens = dateFilteredTokens.filter(t => {
    const s = (t.status || '').toLowerCase();
    return s !== 'cancelled'
      && s !== 'delivered'
      && s !== 'completed'
      && !cancelledIds.includes(String(t.id));
  });

  const pendingTokensList = bulkOrders.filter(t => {
    const s = (t.status || '').toLowerCase();
    if (!t.createdAt) return false;
    const tDate = new Date(t.createdAt);
    const now = new Date();
    const isToday = tDate.getDate() === now.getDate() &&
      tDate.getMonth() === now.getMonth() &&
      tDate.getFullYear() === now.getFullYear();

    return s !== 'delivered' &&
      s !== 'completed' &&
      s !== 'cancelled' &&
      !cancelledIds.includes(String(t.id)) &&
      !isToday;
  });

  const deliveredTokensList = bulkOrders.filter(t => {
    const s = (t.status || '').toLowerCase();
    return s === 'delivered' || s === 'completed';
  });

  const cancelledTokensList = bulkOrders.filter(t => {
    const s = (t.status || '').toLowerCase();
    return s === 'cancelled' || cancelledIds.includes(String(t.id));
  });

  const displayTokens = (() => {
    if (activeFilter === 'pending') return pendingTokensList;
    if (activeFilter === 'cancelled') return cancelledTokensList;
    if (activeFilter === 'completed') return deliveredTokensList;
    if (activeFilter === 'date') return dateFilteredTokens;
    return todayTokens;
  })();

  /* ═══════════════ RENDER ══════════════ */
  return (
    <>
      {/* ── Toast Notification ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold tracking-wide ${toast.type === 'error'
              ? 'bg-red-600 text-white shadow-red-500/30'
              : 'bg-emerald-600 text-white shadow-emerald-500/30'
              }`}
          >
            {toast.type === 'error' ? <X size={18} /> : <CheckCircle size={18} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Custom Confirm Dialog ── */}
      <AnimatePresence>
        {confirmDialog && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="bg-white rounded-[24px] shadow-2xl w-full max-w-sm overflow-hidden"
            >
              {/* Icon Header */}
              <div className={`px-6 pt-8 pb-4 flex flex-col items-center text-center ${confirmDialog.icon === 'cancel' ? 'bg-orange-50' :
                confirmDialog.icon === 'complete' ? 'bg-emerald-50' :
                  'bg-red-50'
                }`}>
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${confirmDialog.icon === 'cancel' ? 'bg-orange-100' :
                  confirmDialog.icon === 'complete' ? 'bg-emerald-100' :
                    'bg-red-100'
                  }`}>
                  {confirmDialog.icon === 'cancel' && <XCircle size={32} className="text-orange-500" />}
                  {confirmDialog.icon === 'complete' && <CheckCircle size={32} className="text-emerald-500" />}
                  {confirmDialog.icon === 'delete' && <Trash2 size={32} className="text-red-500" />}
                </div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">{confirmDialog.title}</h3>
                <p className="text-sm text-slate-500 font-medium mt-2 leading-relaxed">{confirmDialog.message}</p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 p-5">
                <button
                  onClick={() => setConfirmDialog(null)}
                  className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors text-[14px]"
                >
                  No, Go Back
                </button>
                <button
                  onClick={confirmDialog.onConfirm}
                  className={`flex-1 py-3 rounded-xl font-bold text-white transition-colors text-[14px] ${confirmDialog.icon === 'cancel' ? 'bg-orange-500 hover:bg-orange-600' :
                    confirmDialog.icon === 'complete' ? 'bg-emerald-500 hover:bg-emerald-600' :
                      'bg-red-500 hover:bg-red-600'
                    }`}
                >
                  Yes, Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white min-h-screen pt-[80px] pb-24">
        <div className="container mx-auto px-4 md:px-6">

          {/* Top bar: Back Button (left) + Date (right) — same as Attendance page */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => { navigate(userRole.toLowerCase() === 'admin' ? '/orders' : '/cart'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                <ChevronLeft size={16} strokeWidth={4} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
            </button>

            {/* Date pill moved to filter tabs */}
          </div>

          {/* Header: TOKEN title + description (left) | Create button + token count (right) */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 md:gap-8">
            <div>
              <div className="flex items-center gap-4 mb-2 md:mb-3">
                <ClipboardList size={40} className="text-blue-600 hidden md:block" />
                <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                  TOKEN
                </h1>
              </div>
              <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest">
                {isCustomer
                  ? 'Submit your dispatch request and track your order tokens.'
                  : 'Manage and track all dispatch tokens for the day.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {displayTokens.length > 0 && !isCustomer && (
                <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-sm font-bold text-[12px] border border-blue-100">
                  <FileText size={14} />
                  <span>{displayTokens.length} Token{displayTokens.length !== 1 ? 's' : ''}</span>
                </div>
              )}
              {!isCustomer && (
                <button
                  onClick={() => { setIsEditing(false); setEditTokenId(null); setFormData(emptyForm); setIsOtherVehicle(false); setShowModal(true); }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 py-3 flex items-center gap-2 shadow-md transition-colors"
                >
                  <Plus size={20} /> Create
                </button>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-slate-200 mb-6 w-full" />

          {!isCustomer && (
            <>
              {/* Filter Tabs */}
              <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2 custom-scrollbar flex-wrap">
                {[
                  { key: 'today', label: 'Today', count: todayTokens.length, color: 'blue' },
                  { key: 'pending', label: 'All Pending', count: pendingTokensList.length, color: 'yellow' },
                  { key: 'cancelled', label: 'Cancelled', count: cancelledTokensList.length, color: 'red' },
                  { key: 'completed', label: 'Completed', count: deliveredTokensList.length, color: 'green' },
                ].map(({ key, label, count, color }) => {
                  const isActive = activeFilter === key;
                  let activeClass = 'bg-blue-600 text-white shadow-md shadow-blue-200 border-blue-700';
                  if (color === 'yellow') activeClass = 'bg-purple-600 text-white shadow-md shadow-purple-200 border-purple-700';
                  if (color === 'red') activeClass = 'bg-red-500 text-white shadow-md shadow-red-200 border-red-600';
                  if (color === 'green') activeClass = 'bg-[#059669] text-white shadow-md shadow-emerald-200 border-emerald-700';

                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setActiveFilter(key);
                        if (key === 'today') setSelectedDate(new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]);
                      }}
                      className={`group shrink-0 flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all shadow-sm border
                    ${isActive ? activeClass : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-blue-600'}`}
                    >
                      <span>{label}</span>
                      <span className={`flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-black transition-colors ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600'
                        }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}

                {/* Date Picker Filter like Orders */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-bold text-sm transition-all shadow-sm ${activeFilter === 'date'
                  ? 'bg-blue-600 border-blue-700 text-white'
                  : 'bg-white border-slate-200 hover:border-blue-300'
                  }`}>
                  <Calendar size={14} className={activeFilter === 'date' ? 'text-white' : 'text-blue-500'} />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setActiveFilter('date');
                    }}
                    className={`bg-transparent outline-none text-sm font-bold cursor-pointer ${activeFilter === 'date' ? 'text-white' : 'text-slate-600'
                      }`}
                  />
                  {selectedDate && activeFilter === 'date' && (
                    <span className="bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded-full whitespace-nowrap">
                      {dateFilteredTokens.length} tokens
                    </span>
                  )}
                </div>
              </div>

              {/* Tokens List */}
              <div className="w-full">
                {displayTokens.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center py-20 text-center"
                  >
                    <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center mb-5 shadow-lg shadow-blue-100">
                      <ClipboardList size={40} className="text-blue-400" />
                    </div>
                    <div className="text-xl font-black text-gray-700 mb-2">
                      {activeFilter === 'today' ? 'No Tokens Created Today' : 'No Token Bookings Yet'}
                    </div>
                    <div className="text-sm text-gray-400 max-w-xs leading-relaxed">
                      Tokens matching your filter will appear here in a beautiful grid.
                    </div>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
                    {displayTokens.map((token, idx) => {
                      const isCompleted = token.status === 'Delivered' || token.status === 'Completed';
                      return (
                        <div
                          key={token.id}
                          className={`bg-white rounded-2xl shadow-sm border p-4 flex flex-col gap-2 transition-colors ${(token.status || '').toLowerCase() === 'cancelled' || cancelledIds.includes(String(token.id))
                            ? 'border-red-300 bg-red-50/20'
                            : isCompleted
                              ? 'border-emerald-300 bg-emerald-50/10'
                              : 'border-blue-400 hover:border-blue-500'
                            }`}
                        >
                          {/* Top Section */}
                          <div className="flex justify-between items-start">
                            <div className="flex flex-col flex-1 min-w-0 pr-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[15px] font-bold text-slate-800 leading-tight truncate">{token.partyName || 'Customer'}</span>
                                {token.token && token.token !== token.id && (
                                  <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 rounded shrink-0">
                                    {token.token}
                                  </span>
                                )}
                              </div>
                              {/* Phone */}
                              {token.phoneNumber && (
                                <div className="flex items-center gap-1 text-[12px] font-bold text-slate-600 mt-0.5">
                                  <Phone size={11} className="text-purple-400 shrink-0" />
                                  <span className="text-purple-600">{token.phoneNumber}</span>
                                </div>
                              )}
                              {/* Payment badge */}
                              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                                {((token.paymentOption || '').toLowerCase() === 'cash') && (
                                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">Cash</span>
                                )}
                                {((token.paymentOption || '').toLowerCase() === 'credit') && (
                                  <span className="text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-md">Credit</span>
                                )}
                                <span className="text-[11px] text-blue-600 font-medium">#{token.id}</span>
                              </div>
                              {token.deliveryLocation && (
                                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 mt-1">
                                  <MapPin size={10} className="text-red-500 fill-red-500 shrink-0" />
                                  <span className="truncate max-w-[150px]">{token.deliveryLocation}</span>
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <StatusBadge status={token.status} />
                            </div>
                          </div>

                          {/* Items List */}
                          <div className="mt-2 pl-1 mb-1 space-y-1 flex-1">
                            {token.brand && token.brand.includes('*') ? (
                              <div className="flex flex-col gap-1.5">
                                {token.brand.split(',').map((itemStr, idx) => {
                                  const parts = itemStr.split('*');
                                  const namePart = parts[0] ? parts[0].trim() : '';
                                  const qtyPart = parts[1] ? parts[1].replace(/bag/i, '').trim() : '';
                                  return (
                                    <div key={idx} className="text-[13px] font-bold text-slate-800 flex items-start gap-2">
                                      <span className="text-slate-400 text-[18px] leading-none shrink-0 mt-[-2px]">•</span>
                                      <span>{namePart} <span className="text-blue-600 ml-1 font-black text-[12px]">x {qtyPart} Bags</span></span>
                                    </div>
                                  )
                                })}
                              </div>
                            ) : (
                              <div className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                                <span className="text-slate-400 text-[18px] leading-none">•</span>
                                <span className="truncate">{(token.brand && token.brand.toLowerCase() !== 'cement') ? `${token.brand} Cement` : (token.brand || 'Cement')}</span>
                                <span className="shrink-0 text-blue-600 font-black text-[12px]">x {token.numberOfBags || 0} Bags</span>
                              </div>
                            )}
                            {token.truckNumber && (
                              <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mt-1">
                                <Truck size={10} className="text-slate-400" />
                                {token.truckNumber}
                              </div>
                            )}
                          </div>

                          {/* Date row */}
                          <div className="flex justify-end items-center">
                            <div className="text-[11px] font-semibold text-slate-400">
                              {new Date(token.createdAt).toLocaleDateString('en-IN')}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="mt-1 flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
                            {(token.status || '').toLowerCase() !== 'completed' && (token.status || '').toLowerCase() !== 'delivered' && (token.status || '').toLowerCase() !== 'cancelled' && !cancelledIds.includes(String(token.id)) && (
                              <button
                                onClick={() => handleCompleteToken(token.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-all min-w-[80px]"
                              >
                                <CheckCircle size={13} /> Complete
                              </button>
                            )}
                          </div>
                          {((token.status || '').toLowerCase() === 'cancelled' || cancelledIds.includes(String(token.id))) && (
                            <div className="mt-1 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold text-red-400 bg-red-50 border border-red-200">
                              <XCircle size={13} /> Cancelled
                            </div>
                          )}
                          <button
                            onClick={() => handleBillOpen(token)}
                            className="mt-1 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all"
                          >
                            <FileText size={13} /> View Bill
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {isCustomer && (
            <div className="flex justify-center mt-4">
              <div className="bg-white p-6 md:p-8 rounded-[24px] border-2 border-blue-400/50 shadow-xl shadow-blue-900/5 w-full max-w-2xl relative overflow-hidden">
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'linear-gradient(90deg,#2563eb,#60a5fa,#a78bfa)' }} />

                <div className="mb-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <Package size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Schedule Dispatch</h3>
                    <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Fill in the details below</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  {/* Payment Type */}
                  <div>
                    <label style={{ fontSize: 11.5, fontWeight: 800, color: '#1e293b', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 10 }}>Payment Type</label>
                    <div style={{ display: 'flex', gap: 12 }}>
                      {[
                        { key: 'cash', label: 'Cash', Icon: Banknote },
                        { key: 'credit', label: 'Credit', Icon: CreditCard },
                      ].map(({ key, label, Icon }) => (
                        <div
                          key={key}
                          onClick={() => setFormData(p => ({ ...p, paymentOption: key }))}
                          style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                            padding: '10px 16px', borderRadius: 12, cursor: 'pointer', transition: 'all .22s',
                            border: formData.paymentOption === key ? '2px solid #2563eb' : '2px solid #e5e7eb',
                            background: formData.paymentOption === key ? 'linear-gradient(135deg,#eff6ff,#dbeafe)' : '#f9fafb',
                            color: formData.paymentOption === key ? '#1d4ed8' : '#6b7280',
                            fontWeight: 700, fontSize: 13,
                          }}
                        >
                          <Icon size={16} />
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

                  {/* Customer Name */}
                  <Field icon={User} label="Customer / Party Name" iconColor="#2563eb">
                    <input type="text" required placeholder="e.g. Rajan Constructions" value={formData.partyName} onChange={set('partyName')} style={inputStyle} />
                  </Field>

                  {formData.paymentOption === 'credit' && (
                    <Field icon={Phone} label="Contact Phone Number" iconColor="#7c3aed" optional>
                      <input type="tel" placeholder="e.g. 98765 43210" value={formData.phoneNumber} onChange={set('phoneNumber')} style={inputStyle} />
                    </Field>
                  )}

                  <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

                  {/* Material */}
                  <div>
                    <label style={{ fontSize: 11.5, fontWeight: 800, color: '#1e293b', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 6 }}>Material Details</label>
                    {formData.items.map((item, index) => (
                      <div key={index} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                        <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', background: '#f8faff', border: '2px solid #bfdbfe', borderRadius: 13, padding: '0 10px', height: 48 }}>
                          <Tag size={18} color="#2563eb" style={{ marginRight: 6 }} />
                          <select
                            value={item.brand}
                            onChange={(e) => {
                              const newItems = [...formData.items];
                              newItems[index].brand = e.target.value;
                              setFormData(p => ({ ...p, items: newItems }));
                            }}
                            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 14, fontWeight: 700, color: '#111827', cursor: 'pointer', appearance: 'none', minWidth: 0 }}
                          >
                            {brands.map(b => <option key={b} value={b}>{b}</option>)}
                          </select>
                          <ChevronDown size={16} color="#64748b" style={{ position: 'absolute', right: 10, pointerEvents: 'none' }} />
                        </div>
                        <div style={{ width: '110px', display: 'flex', alignItems: 'center', background: '#f8faff', border: '2px solid #bfdbfe', borderRadius: 13, padding: '0 10px', height: 48 }}>
                          <input type="number" min="1" required placeholder="Bags" value={item.numberOfBags}
                            onChange={(e) => {
                              const newItems = [...formData.items];
                              newItems[index].numberOfBags = e.target.value;
                              setFormData(p => ({ ...p, items: newItems }));
                            }}
                            style={{ flex: 1, width: '100%', background: 'transparent', border: 'none', outline: 'none', fontSize: 14, fontWeight: 600, color: '#111827', fontVariantNumeric: 'tabular-nums' }} />
                        </div>
                        {formData.items.length > 1 && (
                          <button type="button" onClick={() => {
                            const newItems = formData.items.filter((_, i) => i !== index);
                            setFormData(p => ({ ...p, items: newItems }));
                          }}
                            style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 13, width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', shrink: 0 }}>
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button type="button" onClick={() => {
                      setFormData(p => ({ ...p, items: [...p.items, { brand: brands.length > 0 ? brands[0] : 'Cement', numberOfBags: '' }] }));
                    }} style={{ width: '100%', padding: '10px', background: '#eff6ff', color: '#2563eb', border: '2px dashed #bfdbfe', borderRadius: 13, fontWeight: 700, fontSize: 13, cursor: 'pointer', marginTop: 4, transition: 'background .2s' }}
                      onMouseOver={e => e.currentTarget.style.background = '#dbeafe'}
                      onMouseOut={e => e.currentTarget.style.background = '#eff6ff'}
                    >
                      + Add Another Brand
                    </button>
                  </div>

                  <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

                  {/* Delivery */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field icon={MapPin} label="Delivery Location" iconColor="#059669" optional>
                      <input type="text" placeholder="e.g. Madurai" value={formData.deliveryLocation} onChange={set('deliveryLocation')} style={inputStyle} />
                    </Field>

                    <Field icon={Truck} label="Truck / Vehicle" iconColor="#d97706" optional>
                      {!isOtherVehicle ? (
                        <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
                          <select
                            value={formData.truckNumber}
                            onChange={(e) => {
                              if (e.target.value === 'OTHERS') { setIsOtherVehicle(true); setFormData(p => ({ ...p, truckNumber: '' })); }
                              else setFormData(p => ({ ...p, truckNumber: e.target.value }));
                            }}
                            style={{ ...inputStyle, cursor: 'pointer', appearance: 'none', paddingRight: 24, fontSize: 13 }}
                          >
                            <option value="">Select Vehicle</option>
                            <option value="TN 36 P 0132">TN 36 P 0132</option>
                            <option value="TN 36 V 1270">TN 36 V 1270</option>
                            <option value="TN 22 BJ 2799">TN 22 BJ 2799</option>
                            <option value="TN 42 E 1408">TN 42 E 1408</option>
                            <option value="OWN">OWN</option>
                            <option value="OTHERS">OTHERS</option>
                          </select>
                          <ChevronDown size={14} color="#64748b" style={{ position: 'absolute', right: 0, pointerEvents: 'none' }} />
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center', flex: 1 }}>
                          <input
                            type="text" placeholder="TN 38 AA 1234"
                            value={formData.truckNumber}
                            onChange={(e) => setFormData(p => ({ ...p, truckNumber: e.target.value.toUpperCase() }))}
                            style={{ ...inputStyle, textTransform: 'uppercase', fontSize: 13 }}
                          />
                          <button type="button" onClick={() => { setIsOtherVehicle(false); setFormData(p => ({ ...p, truckNumber: '' })); }}
                            style={{ padding: '4px 8px', borderRadius: 6, background: '#f1f5f9', color: '#64748b', fontWeight: 'bold', fontSize: 11, cursor: 'pointer', border: '1px solid #cbd5e1' }}>
                            Back
                          </button>
                        </div>
                      )}
                    </Field>
                  </div>

                  <Field icon={Calendar} label="Delivery Date" iconColor="#0891b2" optional>
                    <input type="date" value={formData.dateTime} onChange={set('dateTime')} style={{ ...inputStyle, colorScheme: 'light' }} />
                  </Field>

                  {/* Submit Button */}
                  <div style={{ paddingTop: 12 }}>
                    <button
                      type="submit" disabled={submitting}
                      style={{
                        width: '100%', height: 56,
                        background: submitting ? '#93c5fd' : 'linear-gradient(135deg,#1d4ed8,#2563eb)',
                        color: '#fff', border: 'none', borderRadius: 16,
                        fontWeight: 900, fontSize: 16, cursor: submitting ? 'not-allowed' : 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        boxShadow: '0 12px 24px rgba(37,99,235,0.3)', fontFamily: 'Inter, sans-serif',
                        transition: 'all 0.2s'
                      }}
                    >
                      {submitting ? <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> Processing...</> : <>Generate Token <ArrowRight size={20} /></>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ══ Create Token Modal (For Admins/Employees) ══ */}
      <AnimatePresence>
        {showModal && !isCustomer && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#fff', borderRadius: 24, width: '100%', maxWidth: 520,
                boxShadow: '0 32px 80px rgba(0,0,0,0.22)', overflow: 'hidden', my: 8,
              }}
            >
              {/* Modal Header */}
              <div style={{ background: 'linear-gradient(135deg,#1d4ed8,#2563eb)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Sparkles size={20} color="#fff" />
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 18, color: '#fff', fontFamily: 'Inter, sans-serif' }}>{isEditing ? 'Edit Token' : 'Create Token'}</div>
                    <div style={{ fontSize: 12, color: '#bfdbfe', marginTop: 2 }}>{isEditing ? 'Update the dispatch details below' : 'Fill in the dispatch details below'}</div>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, maxHeight: '70vh', overflowY: 'auto' }}>

                {/* Payment Type */}
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 800, color: '#1e293b', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 10 }}>Payment Type</label>
                  <div style={{ display: 'flex', gap: 12 }}>
                    {[
                      { key: 'cash', label: 'Cash', Icon: Banknote },
                      { key: 'credit', label: 'Credit', Icon: CreditCard },
                    ].map(({ key, label, Icon }) => (
                      <div
                        key={key}
                        onClick={() => setFormData(p => ({ ...p, paymentOption: key }))}
                        style={{
                          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                          padding: '10px 16px', borderRadius: 12, cursor: 'pointer', transition: 'all .22s',
                          border: formData.paymentOption === key ? '2px solid #2563eb' : '2px solid #e5e7eb',
                          background: formData.paymentOption === key ? 'linear-gradient(135deg,#eff6ff,#dbeafe)' : '#f9fafb',
                          color: formData.paymentOption === key ? '#1d4ed8' : '#6b7280',
                          fontWeight: 700, fontSize: 13,
                        }}
                      >
                        <Icon size={16} />
                        {label}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

                {/* Customer Name */}
                <Field icon={User} label="Customer / Party Name" iconColor="#2563eb">
                  <input type="text" required placeholder="e.g. Rajan Constructions" value={formData.partyName} onChange={set('partyName')} style={inputStyle} />
                </Field>

                {formData.paymentOption === 'credit' && (
                  <Field icon={Phone} label="Contact Phone Number" iconColor="#7c3aed" optional>
                    <input type="tel" placeholder="e.g. 98765 43210" value={formData.phoneNumber} onChange={set('phoneNumber')} style={inputStyle} />
                  </Field>
                )}

                <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

                {/* Material */}
                {/* Materials List */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label style={{ fontSize: 11.5, fontWeight: 800, color: '#1e293b', textTransform: 'uppercase', letterSpacing: 0.8 }}>Materials / Brands</label>
                  </div>
                  {formData.items.map((item, index) => (
                    <div key={index} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', background: '#f8faff', border: '2px solid #bfdbfe', borderRadius: 13, padding: '0 10px', height: 48 }}>
                        <Tag size={18} color="#2563eb" style={{ marginRight: 6 }} />
                        <select
                          value={item.brand}
                          onChange={(e) => {
                            const newItems = [...formData.items];
                            newItems[index].brand = e.target.value;
                            setFormData(p => ({ ...p, items: newItems }));
                          }}
                          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 14, fontWeight: 700, color: '#111827', cursor: 'pointer', appearance: 'none', minWidth: 0 }}
                        >
                          {brands.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                        <ChevronDown size={16} color="#64748b" style={{ position: 'absolute', right: 10, pointerEvents: 'none' }} />
                      </div>
                      <div style={{ width: '110px', display: 'flex', alignItems: 'center', background: '#f8faff', border: '2px solid #bfdbfe', borderRadius: 13, padding: '0 10px', height: 48 }}>
                        <input type="number" min="1" required placeholder="Bags" value={item.numberOfBags}
                          onChange={(e) => {
                            const newItems = [...formData.items];
                            newItems[index].numberOfBags = e.target.value;
                            setFormData(p => ({ ...p, items: newItems }));
                          }}
                          style={{ flex: 1, width: '100%', background: 'transparent', border: 'none', outline: 'none', fontSize: 14, fontWeight: 600, color: '#111827', fontVariantNumeric: 'tabular-nums' }} />
                      </div>
                      {formData.items.length > 1 && (
                        <button type="button" onClick={() => {
                          const newItems = formData.items.filter((_, i) => i !== index);
                          setFormData(p => ({ ...p, items: newItems }));
                        }}
                          style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 13, width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', shrink: 0 }}>
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => {
                    setFormData(p => ({ ...p, items: [...p.items, { brand: brands.length > 0 ? brands[0] : 'Cement', numberOfBags: '' }] }));
                  }} style={{ width: '100%', padding: '10px', background: '#eff6ff', color: '#2563eb', border: '2px dashed #bfdbfe', borderRadius: 13, fontWeight: 700, fontSize: 13, cursor: 'pointer', marginTop: 4, transition: 'background .2s' }}
                    onMouseOver={e => e.currentTarget.style.background = '#dbeafe'}
                    onMouseOut={e => e.currentTarget.style.background = '#eff6ff'}
                  >
                    + Add Another Brand
                  </button>
                </div>

                <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

                {/* Delivery */}
                <Field icon={MapPin} label="Delivery Location" iconColor="#059669" optional>
                  <input type="text" placeholder="e.g. Madurai, Near Bus Stand" value={formData.deliveryLocation} onChange={set('deliveryLocation')} style={inputStyle} />
                </Field>

                <Field icon={Truck} label="Truck / Vehicle Number" iconColor="#d97706" optional>
                  {!isOtherVehicle ? (
                    <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <select
                        value={formData.truckNumber}
                        onChange={(e) => {
                          if (e.target.value === 'OTHERS') { setIsOtherVehicle(true); setFormData(p => ({ ...p, truckNumber: '' })); }
                          else setFormData(p => ({ ...p, truckNumber: e.target.value }));
                        }}
                        style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}
                      >
                        <option value="">Select Vehicle</option>
                        <option value="TN 36 P 0132">TN 36 P 0132</option>
                        <option value="TN 36 V 1270">TN 36 V 1270</option>
                        <option value="TN 22 BJ 2799">TN 22 BJ 2799</option>
                        <option value="TN 42 E 1408">TN 42 E 1408</option>
                        <option value="OWN">OWN</option>
                        <option value="OTHERS">OTHERS (Manual Entry)</option>
                      </select>
                      <ChevronDown size={16} color="#64748b" style={{ position: 'absolute', right: 0, pointerEvents: 'none' }} />
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                      <input
                        type="text" placeholder="e.g. TN 38 AA 1234"
                        value={formData.truckNumber}
                        onChange={(e) => setFormData(p => ({ ...p, truckNumber: e.target.value.toUpperCase() }))}
                        style={{ ...inputStyle, textTransform: 'uppercase' }}
                      />
                      <button type="button" onClick={() => { setIsOtherVehicle(false); setFormData(p => ({ ...p, truckNumber: '' })); }}
                        style={{ padding: '6px 10px', borderRadius: 8, background: '#f1f5f9', color: '#64748b', fontWeight: 'bold', fontSize: 12, cursor: 'pointer', border: '1px solid #cbd5e1' }}>
                        Back
                      </button>
                    </div>
                  )}
                </Field>

                <Field icon={Calendar} label="Delivery Date" iconColor="#0891b2" optional>
                  <input type="date" value={formData.dateTime} onChange={set('dateTime')} style={{ ...inputStyle, colorScheme: 'light' }} />
                </Field>

                {/* Submit Button */}
                <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
                  <button
                    type="button" onClick={() => setShowModal(false)}
                    style={{ flex: 1, height: 50, background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit" disabled={submitting}
                    style={{
                      flex: 2, height: 50,
                      background: submitting ? '#93c5fd' : 'linear-gradient(135deg,#1d4ed8,#2563eb)',
                      color: '#fff', border: 'none', borderRadius: 14,
                      fontWeight: 800, fontSize: 15, cursor: submitting ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      boxShadow: '0 8px 24px rgba(37,99,235,0.35)', fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {submitting ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Processing...</> : <><Sparkles size={18} /> {isEditing ? 'Update Token' : 'Generate Token'} <ArrowRight size={18} /></>}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bill Receipt Modal ── */}
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            body { margin: 0; padding: 0; background-color: white; }
            #token-receipt-modal, #token-receipt-modal * { visibility: visible; }
            #token-receipt-modal {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              height: auto;
              margin: 0;
              padding: 0;
              box-shadow: none !important;
              border: none !important;
              page-break-after: avoid;
              page-break-before: avoid;
            }
            @page { 
              margin: 0; 
            }
          }
        `}
      </style>
      <AnimatePresence>
        {showBill && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowBill(null)}
          >
            <motion.div
              id="token-receipt-modal"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-[380px] shadow-2xl overflow-hidden relative flex flex-col max-h-[95vh]"
            >
              <div className="px-4 py-3 flex items-center justify-between print:hidden bg-white shrink-0 border-b border-slate-200">
                <h2 className="text-[16px] font-bold text-slate-800">Receipt</h2>
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDirectPrint(showBill)}
                    disabled={isPrinting}
                    className={`font-bold rounded-lg px-4 py-1.5 flex items-center justify-center gap-1.5 transition-all text-[12px] shadow-sm ${isPrinting
                      ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
                      }`}
                  >
                    {isPrinting ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Printing...
                      </>
                    ) : (
                      <>
                        <FileText size={14} />
                        Print
                      </>
                    )}
                  </motion.button>
                  <button
                    onClick={() => setShowBill(null)}
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-all text-slate-500"
                  >
                    <X size={16} strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto print:overflow-visible flex justify-center items-start">
                <div className="bg-white flex flex-col relative overflow-hidden w-full" id="receipt-capture-area">
                  <div className="p-5 pt-6 pb-5">
                    <div className="text-center mb-4">
                      {/* Logo placeholder if no logo available, or use a text logo */}
                      <img src={logo} alt="Manoj Steels Logo" className="h-16 mx-auto object-contain" />
                    </div>
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>
                    <div className="flex flex-col space-y-2 mb-4 text-[11px]">
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Party Name:</div>
                        <div className="flex-1 font-black text-gray-900">{showBill.partyName || 'Customer'}</div>
                      </div>
                      {showBill.phoneNumber && showBill.phoneNumber.trim() !== '' && showBill.phoneNumber !== '-' && showBill.phoneNumber !== '1234567890' && (
                        <div className="flex items-start">
                          <div className="w-[80px] text-gray-500 font-bold">Phone:</div>
                          <div className="flex-1 font-black text-gray-900">{showBill.phoneNumber}</div>
                        </div>
                      )}
                      {showBill.truckNumber && (
                        <div className="flex items-start">
                          <div className="w-[80px] text-gray-500 font-bold">Truck No:</div>
                          <div className="flex-1 font-black text-gray-900">{showBill.truckNumber}</div>
                        </div>
                      )}
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Date & Time:</div>
                        <div className="flex-1 font-black text-gray-900">
                          {new Date().toLocaleString('en-IN', {
                            day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
                          })}
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Ordered By:</div>
                        <div className="flex-1 font-black text-gray-900">
                          {showBill.employeeName || showBill.createdBy || 'Unknown'}
                          {showBill.employeeRole ? ` (${showBill.employeeRole})` : ''}
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Payment:</div>
                        <div className="flex-1 font-black text-blue-500 uppercase tracking-wide">
                          {showBill.paymentOption || 'CREDIT'}
                        </div>
                      </div>
                    </div>
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>
                    <div className="w-full flex-1 mb-4">
                      <div className="flex font-black text-gray-900 mb-2 border-b-2 border-blue-500 pb-1.5 text-[11px]">
                        <div className="flex-1">Product</div>
                        <div className="w-12 text-center">Qty</div>
                        <div className="w-16 text-right">Rate</div>
                      </div>
                      <div className="space-y-2">
                        {(() => {
                          const brandsStr = showBill.brand || 'Cement';
                          const brandList = brandsStr.includes(',') ? brandsStr.split(',') : [brandsStr];

                          return brandList.map((b, i) => {
                            const parts = b.trim().split('*');
                            let bName = parts[0] ? parts[0].trim() : 'Cement';
                            let bQty = parts[1] ? parts[1].replace(/bag/i, '').trim() : (showBill.numberOfBags || 0);

                            return (
                              <div key={i} className="flex text-blue-500 font-bold text-[11px] items-center">
                                <div className="flex-1 pr-2 leading-tight flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0"></span>
                                  {bName}
                                </div>
                                <div className="w-12 text-center">{bQty}</div>
                                <div className="w-16 text-right">—</div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>
                    <div className="text-center w-full mt-6">
                      <div className="text-gray-400 text-[10px] italic mb-1.5">Goods once sold cannot be returned.</div>
                      <div className="text-blue-500 font-bold text-[12px]">~ Manoj Steels ~</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ Success Modal ═══ */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowSuccess(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#fff', borderRadius: 28, padding: '36px 28px 28px',
                width: '100%', maxWidth: 340,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                boxShadow: '0 32px 80px rgba(0,0,0,0.22)', position: 'relative', overflow: 'hidden',
              }}
            >
              {/* Top accent bar */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 5, background: 'linear-gradient(90deg,#2563eb,#60a5fa,#a78bfa)' }} />

              {/* Close */}
              <button onClick={() => setShowSuccess(false)}
                style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4 }}>
                <X size={20} strokeWidth={2.5} />
              </button>

              {/* Success icon */}
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: 0.12, type: 'spring', stiffness: 400, damping: 22 }}
                style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,#dcfce7,#bbf7d0)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(22,163,74,0.25)', marginBottom: 18 }}
              >
                <CheckCircle size={36} color="#16a34a" strokeWidth={2.5} />
              </motion.div>

              <div style={{ fontSize: 20, fontWeight: 900, color: '#111827', marginBottom: 6, letterSpacing: '-0.4px', textAlign: 'center' }}>Token Created!</div>
              <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 22, textAlign: 'center' }}>Order has been submitted successfully.</div>

              {/* Token number box */}
              <div style={{ width: '100%', background: 'linear-gradient(135deg,#eff6ff,#dbeafe)', border: '2px dashed #93c5fd', borderRadius: 16, padding: '14px 20px', textAlign: 'center', marginBottom: 20 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Token Number</div>
                <div style={{ fontSize: 34, fontWeight: 900, color: '#1d4ed8', letterSpacing: 5 }}>{generatedToken}</div>
              </div>

              <button
                onClick={() => setShowSuccess(false)}
                style={{ width: '100%', height: 50, background: 'linear-gradient(135deg,#1d4ed8,#2563eb)', color: '#fff', border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 800, cursor: 'pointer', fontFamily: 'Inter, sans-serif', boxShadow: '0 4px 16px rgba(37,99,235,0.35)' }}
              >
                ✓ Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
};

export default Token;














