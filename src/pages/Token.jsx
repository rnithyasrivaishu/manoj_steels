import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, CheckCircle, Package, MapPin, Truck,
  Calendar, CreditCard, User, Phone, Tag, Banknote,
  Hash, Sparkles, ArrowRight, ClipboardList, X,
  RefreshCw, AlertCircle, Loader2, Clock, WifiOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/logo.jpeg';

/* ─── API BASE ─── */
const API_BASE = 'https://api.codingboss.in';
const BULK_ORDERS_URL = `${API_BASE}/inventory/bulk-orders/`;

/* ─── helpers ─── */
const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '—';
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2,'0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${hours}:${minutes} ${ampm}`;
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '—';
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

/* ─── reusable input row ─── */
const Field = ({ icon: Icon, iconColor = '#2563eb', label, children, optional = false }) => (
  <div className="tkn-field">
    <label className="tkn-label">
      {label}
      {optional && <span className="tkn-optional"> (optional)</span>}
    </label>
    <div className="tkn-input-wrap">
      <span className="tkn-icon" style={{ color: iconColor }}><Icon size={18} /></span>
      {children}
    </div>
  </div>
);

/* ─── Status Badge ─── */
const StatusBadge = ({ status }) => {
  const styles = {
    pending:    { bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
    processing: { bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
    delivered:  { bg: '#dcfce7', color: '#166534', border: '#86efac' },
    cancelled:  { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  };
  const key = (status || 'pending').toLowerCase();
  const s = styles[key] || styles.pending;
  return (
    <span style={{
      background: s.bg,
      color: s.color,
      border: `1.5px solid ${s.border}`,
      borderRadius: 8,
      padding: '2px 10px',
      fontSize: 11,
      fontWeight: 700,
      textTransform: 'capitalize',
      letterSpacing: 0.3,
    }}>
      {status || 'Pending'}
    </span>
  );
};

/* ═══════════════════════════════════════════════ */
const Token = () => {
  const navigate = useNavigate();

  /* ── Form state ── */
  const [formData, setFormData] = useState({
    paymentOption: 'cash',
    partyName: '',
    brand: 'Cement',
    numberOfBags: '',
    deliveryLocation: '',
    truckNumber: '',
    dateTime: '',
    phoneNumber: '',
  });

  /* ── API state ── */
  const [bulkOrders, setBulkOrders]   = useState([]);
  const [apiLoading, setApiLoading]   = useState(false);
  const [apiError, setApiError]       = useState(null);
  const [submitting, setSubmitting]   = useState(false);

  /* ── UI state ── */
  const [showSuccess, setShowSuccess]   = useState(false);
  const [generatedToken, setGeneratedToken] = useState('');
  const [savedOrderData, setSavedOrderData] = useState(null);
  const [focusedField, setFocusedField]     = useState('');
  const [activeTab, setActiveTab]           = useState('form'); // 'form' | 'orders'

  const set = (key) => (e) => setFormData((p) => ({ ...p, [key]: e.target.value }));

  /* ── Fetch bulk orders from API ── */
  const fetchBulkOrders = useCallback(async () => {
    setApiLoading(true);
    setApiError(null);
    try {
      const res = await fetch(BULK_ORDERS_URL, {
        method: 'GET',
        referrerPolicy: 'no-referrer',
        headers: {
          'ngrok-skip-browser-warning': 'true',
          'Accept': 'application/json',
        },
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setBulkOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch bulk orders:', err);
      setApiError(err.message || 'Failed to load orders');
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBulkOrders();
  }, [fetchBulkOrders]);

  /* ── Submit: POST to API + save locally ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.partyName || !formData.numberOfBags) {
      alert('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);

    // Generate sequential token number
    const existingTokens = JSON.parse(localStorage.getItem('manoj_tokens') || '[]');
    const existingNumbers = existingTokens
      .map(t => { const m = t.id?.match(/^MS(\d+)$/); return m ? parseInt(m[1], 10) : 0; })
      .filter(n => n > 0);
    const nextNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
    const tokenStr = 'MS' + String(nextNum).padStart(3, '0');
    setGeneratedToken(tokenStr);

    // Build payload for API
    const apiPayload = {
      category_name: formData.brand,
      customer_name: formData.partyName,
      number_of_bags: parseInt(formData.numberOfBags, 10),
      delivery_address: formData.deliveryLocation || '',
      truck_number: formData.truckNumber || '',
      delivery_date: formData.dateTime ? formData.dateTime.split('T')[0] : new Date().toISOString().split('T')[0],
      payment_type: formData.paymentOption === 'credit' ? 'online' : formData.paymentOption,
      category: 7,
    };

    // POST to API
    try {
      const res = await fetch(BULK_ORDERS_URL, {
        method: 'POST',
        referrerPolicy: 'no-referrer',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
          'Accept': 'application/json',
        },
        body: JSON.stringify(apiPayload),
      });
      if (res.ok) {
        const newApiOrder = await res.json();
        setBulkOrders(prev => [newApiOrder, ...prev]);
      } else {
        console.warn('API POST failed with status:', res.status);
      }
    } catch (err) {
      console.warn('API POST error (saved locally):', err);
    }

    let currentUser = {};
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser && storedUser !== 'undefined') {
        currentUser = JSON.parse(storedUser);
      }
    } catch (e) {
      console.error('Failed to parse currentUser', e);
    }
    const empName = currentUser.name || currentUser.username || 'Admin';

    const newTokenData = {
      id: tokenStr,
      employeeName: empName,
      partyName: formData.partyName,
      brand: formData.brand,
      numberOfBags: formData.numberOfBags,
      deliveryLocation: formData.deliveryLocation,
      truckNumber: formData.truckNumber,
      dateTime: formData.dateTime || new Date().toISOString(),
      phoneNumber: formData.phoneNumber,
      paymentOption: formData.paymentOption,
      date: new Date().toISOString(),
      status: 'Pending',
    };
    existingTokens.unshift(newTokenData);
    localStorage.setItem('manoj_tokens', JSON.stringify(existingTokens));

    setSavedOrderData({
      id: tokenStr,
      partyName: formData.partyName,
      dispatchDateTime: new Date().toISOString()
    });
    setSubmitting(false);
    setShowSuccess(true);
  };

  const inputProps = (field) => ({
    onFocus: () => setFocusedField(field),
    onBlur: () => setFocusedField(''),
  });

  /* ══════════════ RENDER ══════════════ */
  return (
    <>
      {/* ── inline styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .tkn-root {
          min-height: 100vh;
          background: linear-gradient(160deg, #f0f4ff 0%, #f8faff 60%, #fff 100%);
          font-family: 'Inter', sans-serif;
          padding-bottom: 120px;
        }

        /* ── tab bar ── */
        .tkn-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
          background: #f1f5f9;
          border-radius: 16px;
          padding: 5px;
        }
        .tkn-tab {
          flex: 1;
          padding: 10px 16px;
          border-radius: 12px;
          border: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all .22s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: 'Inter', sans-serif;
          color: #6b7280;
          background: transparent;
        }
        .tkn-tab.active {
          background: #fff;
          color: #2563eb;
          box-shadow: 0 2px 12px rgba(37,99,235,0.15);
        }
        .tkn-tab-badge {
          background: #2563eb;
          color: #fff;
          border-radius: 20px;
          padding: 1px 7px;
          font-size: 10px;
          font-weight: 800;
        }

        /* ── section card ── */
        .tkn-card {
          background: #fff;
          border-radius: 20px;
          padding: 20px;
          box-shadow: 0 4px 20px rgba(37,99,235,0.08);
          border: 1.5px solid #bfdbfe;
          margin-bottom: 16px;
        }
        .tkn-card-head {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #2563eb;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid #eff6ff;
        }

        /* ── payment toggle ── */
        .tkn-pay-grid { display: flex; gap: 12px; }
        .tkn-pay-opt {
          display: flex; flex-direction: row; align-items: center; justify-content: center;
          gap: 6px; padding: 10px 16px; border-radius: 10px; flex: 1;
          border: 1.5px solid #e5e7eb; cursor: pointer;
          transition: all .22s ease; background: #f9fafb;
        }
        .tkn-pay-opt:hover { border-color: #93c5fd; background: #f0f7ff; }
        .tkn-pay-opt.active {
          border-color: #2563eb;
          background: linear-gradient(135deg,#eff6ff,#dbeafe);
        }
        .tkn-pay-opt.active .tkn-pay-label { color: #1d4ed8; }
        .tkn-pay-icon {
          display: flex; align-items: center; justify-content: center; transition: all .22s;
        }
        .tkn-pay-opt.active .tkn-pay-icon { color: #2563eb; }
        .tkn-pay-opt:not(.active) .tkn-pay-icon { color: #9ca3af; }
        .tkn-pay-label { font-size: 13px; font-weight: 700; color: #6b7280; }
        .tkn-pay-check { display: none; }

        /* ── field ── */
        .tkn-field { margin-bottom: 0; }
        .tkn-field + .tkn-field { margin-top: 8px; }
        .tkn-label {
          font-size: 11.5px; font-weight: 700; color: #6b7280;
          text-transform: uppercase; letter-spacing: .8px;
          display: block; margin-bottom: 6px;
        }
        .tkn-optional { color: #9ca3af; font-weight: 600; text-transform: none; letter-spacing: 0; }
        .tkn-input-wrap {
          display: flex; align-items: center; background: #f8faff;
          border: 2px solid #bfdbfe; border-radius: 13px;
          padding: 0 14px; height: 48px; transition: all .2s ease;
        }
        .tkn-input-wrap:focus-within {
          border-color: #2563eb; background: #fff;
          box-shadow: 0 0 0 4px rgba(37,99,235,0.12);
        }
        .tkn-icon { display: flex; align-items: center; margin-right: 10px; flex-shrink: 0; }
        .tkn-input-wrap input {
          flex: 1; background: transparent; border: none; outline: none;
          font-size: 15px; font-weight: 600; color: #111827; font-family: 'Inter', sans-serif;
        }
        .tkn-input-wrap input::placeholder { color: #c4cad6; font-weight: 500; }

        /* ── info chip ── */
        .tkn-chip {
          display: inline-flex; align-items: center; gap: 6px;
          background: linear-gradient(135deg,#eff6ff,#dbeafe);
          border: 1.5px solid #bfdbfe; color: #1d4ed8;
          border-radius: 10px; padding: 8px 14px;
          font-size: 14px; font-weight: 700; letter-spacing: .3px;
        }

        /* ── divider ── */
        .tkn-divider { height: 1px; background: linear-gradient(90deg,transparent,#e5e7eb,transparent); margin: 6px 0; }

        /* ── submit btn ── */
        .tkn-submit {
          width: 100%; height: 56px;
          background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%);
          color: #fff; font-size: 16px; font-weight: 800;
          border: none; border-radius: 16px; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          letter-spacing: .5px;
          box-shadow: 0 8px 24px rgba(37,99,235,0.35);
          transition: all .22s ease; margin-top: 20px; font-family: 'Inter', sans-serif;
        }
        .tkn-submit:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(37,99,235,0.45); }
        .tkn-submit:active { transform: translateY(0); }
        .tkn-submit:disabled { opacity: .65; cursor: not-allowed; transform: none; }

        /* ── orders list ── */
        .tkn-order-card {
          background: #fff;
          border-radius: 18px;
          border: 1.5px solid #e2e8f0;
          padding: 16px;
          margin-bottom: 12px;
          box-shadow: 0 2px 12px rgba(37,99,235,0.06);
          transition: box-shadow .2s, border-color .2s;
        }
        .tkn-order-card:hover { box-shadow: 0 6px 24px rgba(37,99,235,0.12); border-color: #bfdbfe; }
        .tkn-order-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
        .tkn-order-label {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: .7px; color: #94a3b8; min-width: 80px;
        }
        .tkn-order-val { font-size: 13px; font-weight: 600; color: #1e293b; }
        .tkn-order-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
        .tkn-order-chip {
          background: #f8faff; border: 1px solid #e2e8f0;
          border-radius: 10px; padding: 8px 10px;
        }
        .tkn-order-chip-key { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px; color: #94a3b8; margin-bottom: 2px; }
        .tkn-order-chip-val { font-size: 13px; font-weight: 700; color: #0f172a; }

        /* ── loading / error ── */
        .tkn-spinner { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── success modal ── */
        .tkn-modal-overlay {
          position: fixed; inset: 0; z-index: 60;
          display: flex; align-items: center; justify-content: center;
          padding: 20px; background: rgba(15,23,42,0.65); backdrop-filter: blur(6px);
        }
      `}</style>

      <div className="bg-white min-h-screen pt-20 pb-20">
        <div className="px-4 md:px-6 w-full">

          {/* Back Button */}
          <button
            onClick={() => { navigate(-1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors mb-6 group"
          >
            <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
              <ChevronLeft size={16} strokeWidth={4} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
          </button>

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4 md:gap-8">
            <div>
              <div className="flex items-center gap-4 mb-2 md:mb-4">
                <ClipboardList size={40} className="text-blue-600" />
                <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                  TOKEN
                </h1>
              </div>
              <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
                Generate dispatch tokens &amp; view all bulk orders
              </p>
            </div>
          </div>
          
          {/* Full-width Divider */}
          <div className="h-px bg-slate-200 mb-8 w-full" />

          <div className="max-w-2xl mx-auto">

            {/* ══ TAB: New Token Form ══ */}
            <AnimatePresence mode="wait">
              {activeTab === 'form' && (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.18 }}
                >
                  <form onSubmit={handleSubmit}>

                    <div className="tkn-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div className="tkn-card-head" style={{ marginBottom: 0, paddingBottom: 12 }}>
                        <div style={{ width:6,height:6,borderRadius:'50%',background:'#2563eb' }} />
                        <Sparkles size={14} />
                        Token Details
                      </div>

                      {/* Payment */}
                      <div>
                        <div className="tkn-label" style={{ marginBottom: 10 }}>Payment Type</div>
                        <div className="tkn-pay-grid">
                          {[
                            { key: 'cash',   label: 'Cash',   Icon: Banknote },
                            { key: 'credit', label: 'Credit', Icon: CreditCard },
                          ].map(({ key, label, Icon }) => (
                            <div
                              key={key}
                              className={`tkn-pay-opt ${formData.paymentOption === key ? 'active' : ''}`}
                              onClick={() => setFormData(p => ({ ...p, paymentOption: key }))}
                            >
                              <div className="tkn-pay-icon"><Icon size={16} /></div>
                              <span className="tkn-pay-label">{label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="tkn-divider" />

                      {/* Customer */}
                      <div>
                        <Field icon={User} label="Customer / Party Name" iconColor="#2563eb">
                          <input
                            type="text"
                            required
                            placeholder="e.g. Rajan Constructions"
                            value={formData.partyName}
                            onChange={set('partyName')}
                            {...inputProps('partyName')}
                          />
                        </Field>
                        
                        {formData.paymentOption === 'credit' && (
                          <div style={{ marginTop: 10 }}>
                            <Field icon={Phone} label="Contact Phone Number" iconColor="#7c3aed" optional>
                              <input
                                type="tel"
                                placeholder="e.g. 98765 43210"
                                value={formData.phoneNumber}
                                onChange={set('phoneNumber')}
                                {...inputProps('phoneNumber')}
                              />
                            </Field>
                          </div>
                        )}
                      </div>

                      <div className="tkn-divider" />

                      {/* Order */}
                      <div>
                        <div style={{ marginBottom: 10 }}>
                          <label className="tkn-label">Material / Brand</label>
                          <div>
                            <span className="tkn-chip">
                              <Tag size={14} />
                              {formData.brand}
                              <span style={{ fontSize:10, background:'#bfdbfe', color:'#1e40af', borderRadius:6, padding:'1px 6px', marginLeft:4, fontWeight:700 }}>Fixed</span>
                            </span>
                          </div>
                        </div>

                        <Field icon={Package} label="Number of Bags" iconColor="#2563eb">
                          <input
                            type="number"
                            min="1"
                            required
                            placeholder="e.g. 50"
                            value={formData.numberOfBags}
                            onChange={set('numberOfBags')}
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                            {...inputProps('numberOfBags')}
                          />
                        </Field>
                      </div>

                      <div className="tkn-divider" />

                      {/* Delivery */}
                      <div>
                        <Field icon={MapPin} label="Delivery Location" iconColor="#059669" optional>
                          <input
                            type="text"
                            placeholder="e.g. Madurai, Near Bus Stand"
                            value={formData.deliveryLocation}
                            onChange={set('deliveryLocation')}
                            {...inputProps('deliveryLocation')}
                          />
                        </Field>

                        <div style={{ marginTop: 10 }}>
                          <Field icon={Truck} label="Truck / Vehicle Number" iconColor="#d97706" optional>
                            <input
                              type="text"
                              placeholder="e.g. TN 38 AA 1234"
                              value={formData.truckNumber}
                              onChange={(e) => setFormData(p => ({ ...p, truckNumber: e.target.value.toUpperCase() }))}
                              style={{ textTransform: 'uppercase' }}
                              {...inputProps('truckNumber')}
                            />
                          </Field>
                        </div>

                        <div style={{ marginTop: 10 }}>
                          <Field icon={Calendar} label="Delivery Date" iconColor="#0891b2" optional>
                            <input
                              type="date"
                              value={formData.dateTime}
                              onChange={set('dateTime')}
                              style={{ colorScheme: 'light' }}
                              {...inputProps('dateTime')}
                            />
                          </Field>
                        </div>
                      </div>

                    </div>

                    {/* ── Submit ── */}
                    <button type="submit" className="tkn-submit" disabled={submitting}>
                      {submitting ? (
                        <><Loader2 size={18} className="tkn-spinner" /> Processing...</>
                      ) : (
                        <><Sparkles size={18} /> Generate Token <ArrowRight size={18} /></>
                      )}
                    </button>

                  </form>
                </motion.div>
              )}


            </AnimatePresence>

          </div>
        </div>
      </div>

      {/* ═══ Success Toast — No Bill Shown ═══ */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { setShowSuccess(false); setFormData({ paymentOption:'cash', partyName:'', brand:'Cement', numberOfBags:'', deliveryLocation:'', truckNumber:'', dateTime:'', phoneNumber:'' }); }}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#fff',
                borderRadius: 28,
                padding: '36px 28px 28px',
                width: '100%',
                maxWidth: 340,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: '0 32px 80px rgba(0,0,0,0.22)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Top accent bar */}
              <div style={{
                position:'absolute', top:0, left:0, right:0, height:5,
                background:'linear-gradient(90deg,#2563eb,#60a5fa,#a78bfa)',
              }} />

              {/* Close */}
              <button
                onClick={() => { setShowSuccess(false); setFormData({ paymentOption:'cash', partyName:'', brand:'Cement', numberOfBags:'', deliveryLocation:'', truckNumber:'', dateTime:'', phoneNumber:'' }); }}
                style={{ position:'absolute', top:14, right:14, background:'none', border:'none', cursor:'pointer', color:'#94a3b8', padding:4 }}
              >
                <X size={20} strokeWidth={2.5} />
              </button>

              {/* Success icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.12, type:'spring', stiffness:400, damping:22 }}
                style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'linear-gradient(135deg,#dcfce7,#bbf7d0)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  boxShadow:'0 8px 24px rgba(22,163,74,0.25)',
                  marginBottom: 18,
                }}
              >
                <CheckCircle size={36} color="#16a34a" strokeWidth={2.5} />
              </motion.div>

              {/* Title */}
              <div style={{ fontSize:20, fontWeight:900, color:'#111827', marginBottom:6, letterSpacing:'-0.4px', textAlign:'center' }}>
                Token Created!
              </div>
              <div style={{ fontSize:13, color:'#6b7280', marginBottom:22, textAlign:'center' }}>
                Order has been submitted successfully.
              </div>

              {/* Token number box */}
              <div style={{
                width:'100%',
                background:'linear-gradient(135deg,#eff6ff,#dbeafe)',
                border:'2px dashed #93c5fd',
                borderRadius:16, padding:'14px 20px',
                textAlign:'center', marginBottom:20,
              }}>
                <div style={{ fontSize:10, fontWeight:700, color:'#60a5fa', textTransform:'uppercase', letterSpacing:1, marginBottom:4 }}>
                  Token Number
                </div>
                <div style={{ fontSize:34, fontWeight:900, color:'#1d4ed8', letterSpacing:5 }}>
                  {generatedToken}
                </div>
              </div>

              {/* OK Button */}
              <button
                onClick={() => { setShowSuccess(false); setFormData({ paymentOption:'cash', partyName:'', brand:'Cement', numberOfBags:'', deliveryLocation:'', truckNumber:'', dateTime:'', phoneNumber:'' }); }}
                style={{
                  width:'100%', height:50,
                  background:'linear-gradient(135deg,#1d4ed8,#2563eb)',
                  color:'#fff', border:'none', borderRadius:14,
                  fontSize:15, fontWeight:800, cursor:'pointer',
                  fontFamily:'Inter, sans-serif',
                  boxShadow:'0 4px 16px rgba(37,99,235,0.35)',
                  transition:'all .2s',
                }}
                onMouseEnter={e => e.currentTarget.style.transform='translateY(-1px)'}
                onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
              >
                ✓ Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Token;
