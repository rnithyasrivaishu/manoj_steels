import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Key, Calendar, Layers, Package,
  MapPin, Truck, CreditCard, Clock, Trash2,
  FileText, X, CheckCircle, Hash, ShoppingBag,
  TrendingUp, ClipboardList, User, Phone,
  MessageCircle, Share2, Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import logo from '../assets/logo.jpeg';

const AdminTokens = () => {
  const navigate = useNavigate();
  const [tokens, setTokens] = useState([]);
  const [showBill, setShowBill] = useState(null);
  const [activeFilter, setActiveFilter] = useState('today'); // 'today', 'yesterday', 'lastweek', 'complete'

  let empNameFallback = '';
  let empRoleFallback = 'Employee';
  try {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser && storedUser !== 'undefined') {
      const currentUser = JSON.parse(storedUser);
      empNameFallback = currentUser.name || currentUser.username || '';
    }
    const storedRole = localStorage.getItem('userRole');
    if (storedRole && storedRole !== 'undefined') {
      empRoleFallback = storedRole;
    }
  } catch (e) {}

  // State for the Receipt Modal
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

  const handleBillOpen = (token) => {
    setShowBill(token);
    setBillConfig(prev => ({
      ...prev,
      whatsappNumber: token.contactNumber || token.phoneNumber || prev.whatsappNumber,
      paymentMethod: (token.paymentOption || token.paymentType || 'CASH / CREDIT').toUpperCase(),
      customerName: token.partyName || '',
      balanceAmount: token.totalAmount || ''
    }));
  };


  useEffect(() => {
    // Only load tokens from manoj_tokens
    const savedTokens = JSON.parse(localStorage.getItem('manoj_tokens') || '[]');
    
    // Assign tokenNumber to existing tokens if missing
    const allTokens = savedTokens.map(t => ({
      ...t,
      tokenNumber: t.id?.startsWith('TKN') || t.id?.startsWith('MS') ? t.id : t.tokenNumber || t.id,
    })).sort((a, b) => new Date(b.date) - new Date(a.date));
    
    setTokens(allTokens);
  }, []);

  const saveTokens = (updated) => {
    setTokens(updated);
    localStorage.setItem('manoj_tokens', JSON.stringify(updated));
  };

  const handleStatusChange = (tokenId, newStatus) => {
    const updated = tokens.map(t =>
      t.id === tokenId ? { ...t, status: newStatus } : t
    );
    saveTokens(updated);
  };

  const handleDelete = (tokenId) => {
    if (!window.confirm('Delete this token?')) return;
    const updated = tokens.filter(t => t.id !== tokenId);
    saveTokens(updated);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending':     return 'bg-yellow-100 text-yellow-700';
      case 'Processing':  return 'bg-blue-100 text-blue-700';
      case 'Delivered':
      case 'Completed':   return 'bg-green-100 text-green-700';
      case 'Cancelled':   return 'bg-red-100 text-red-700';
      default:            return 'bg-gray-100 text-gray-600';
    }
  };

  // Stats & Filters
  const todayDate = new Date();
  todayDate.setHours(0,0,0,0);
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  const filterToken = (t, filterId) => {
    const tDate = new Date(t.date);
    tDate.setHours(0,0,0,0);
    
    if (filterId === 'today') {
      return tDate.getTime() === todayDate.getTime();
    } else if (filterId === 'yesterday') {
      return tDate.getTime() === yesterdayDate.getTime();
    } else if (filterId === 'lastweek') {
      return tDate.getTime() < yesterdayDate.getTime();
    }
    return true;
  };

  const completedTokens = tokens.filter(t => t.status === 'Delivered' || t.status === 'Completed');
  const activeTokens = tokens.filter(t => t.status !== 'Delivered' && t.status !== 'Completed');

  const displayTokens = (() => {
    if (activeFilter === 'complete') return completedTokens;
    return activeTokens.filter(t => filterToken(t, activeFilter));
  })();

  const pendingTokens = activeTokens;
  const deliveredTokens = completedTokens;

  return (
    <div className="bg-gray-50 min-h-screen pb-20 pt-[72px]">
      {/* ── Header Area ── */}
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">
        <button
          onClick={() => {
            navigate('/orders');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4 md:gap-8">
          <div>
            <div className="flex items-center gap-4 mb-2 md:mb-4">
              <ClipboardList size={40} className="text-blue-600" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                TOKEN BOOKINGS
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Review and manage your token bookings efficiently <br className="hidden md:block" />
              to keep track of deliveries.
            </p>
          </div>
          
          {/* Right: inline stat chips */}
          <div className="flex items-center gap-3 flex-wrap md:justify-end">
            {/* Total Tokens */}
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-2">
              <Hash size={16} className="text-blue-600 shrink-0" />
              <div>
                <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest leading-none">Total Tokens</div>
                <div className="text-[18px] font-black text-blue-700 leading-tight">{tokens.length}</div>
              </div>
            </div>
            {/* Pending */}
            <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-2xl px-4 py-2">
              <ShoppingBag size={16} className="text-yellow-600 shrink-0" />
              <div>
                <div className="text-[9px] font-black text-yellow-500 uppercase tracking-widest leading-none">Pending</div>
                <div className="text-[18px] font-black text-yellow-700 leading-tight">{pendingTokens.length}</div>
              </div>
            </div>
            {/* Delivered */}
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2">
              <TrendingUp size={16} className="text-emerald-600 shrink-0" />
              <div>
                <div className="text-[9px] font-black text-emerald-400 uppercase tracking-widest leading-none">Delivered</div>
                <div className="text-[18px] font-black text-emerald-700 leading-tight">{deliveredTokens.length}</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* ── Filter Buttons ── */}
        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
          {[
            { id: 'today', label: 'Today', count: activeTokens.filter(t => filterToken(t, 'today')).length },
            { id: 'yesterday', label: 'Yesterday', count: activeTokens.filter(t => filterToken(t, 'yesterday')).length },
            { id: 'lastweek', label: 'Last Week', count: activeTokens.filter(t => filterToken(t, 'lastweek')).length },
            { id: 'complete', label: 'Complete', count: completedTokens.length }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`group flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all shadow-sm ${
                activeFilter === filter.id 
                  ? 'bg-blue-600 text-white border border-blue-700' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-blue-600'
              }`}
            >
              <span>{filter.label}</span>
              <span className={`flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-black transition-colors ${
                activeFilter === filter.id 
                  ? 'bg-white/20 text-white' 
                  : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600'
              }`}>
                {filter.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── Horizontal Divider ── */}
        <div className="mt-4 mb-6 h-px bg-slate-200" />
        {displayTokens.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-20 text-gray-400">
            <Key size={64} className="mb-4 opacity-40" />
            <h2 className="text-xl font-bold text-gray-600">No Token Bookings Yet</h2>
            <p className="mt-2 text-center text-sm">Tokens generated will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {displayTokens.map((token) => {
              const bags = token.items ? token.items.reduce((s,i)=>s+(i.quantity||i.qty||1),0) : token.numberOfBags;
              const product = token.items
                ? (token.items.length === 1 ? token.items[0]?.name : 'Multiple Items')
                : (token.selectedCategories ? token.selectedCategories.join(', ') : 'Cement');

              const isCompleted = token.status === 'Delivered' || token.status === 'Completed';

              return (
                <motion.div
                  key={token.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-[16px] shadow-sm border border-slate-200 p-4 flex flex-col gap-2 ${
                    isCompleted ? 'border-emerald-300 bg-emerald-50/10' : ''
                  }`}
                >
                  {/* Top Section */}
                  <div className="flex justify-between items-start">
                    {/* Left: Customer Info */}
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[15px] font-bold text-slate-800 leading-tight">{token.partyName || 'Customer'}</span>
                        {token.tokenNumber && token.tokenNumber !== token.id && (
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 rounded">
                            {token.tokenNumber}
                          </span>
                        )}
                      </div>
                      <span className="text-[13px] font-semibold text-slate-700 leading-tight mt-1">{token.contactNumber || token.phoneNumber || '—'}</span>
                      <span className="text-[11px] text-blue-600 mt-1.5 font-medium">Token ID: {token.id}</span>
                      {token.deliveryLocation && (
                        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 mt-1">
                          <MapPin size={10} className="text-red-500 fill-red-500 shrink-0" />
                          <span className="truncate max-w-[120px]">{token.deliveryLocation}</span>
                        </div>
                      )}
                    </div>

                    {/* Right: Actions & Status */}
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleDelete(token.id)} className="text-red-500 hover:text-red-600 transition-colors">
                          <Trash2 size={16} />
                        </button>
                        <select
                          value={token.status || 'Pending'}
                          onChange={(e) => handleStatusChange(token.id, e.target.value)}
                          className={`text-[10px] font-bold px-2 py-1 rounded-md border-none outline-none cursor-pointer ${getStatusStyle(token.status)}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="mt-3 pl-1 mb-1 space-y-1.5 flex-1">
                    {(token.items && token.items.length > 0) ? (
                      token.items.map((item, idx) => (
                        <div key={idx} className="text-[13px] font-bold text-slate-800 flex items-center justify-between">
                          <div className="flex items-start gap-2">
                            <span className="text-slate-400 text-[18px] leading-none mb-1">•</span>
                            <div className="flex flex-col max-w-[140px]">
                              <span className="truncate text-[13px] leading-tight text-slate-900">{item.name || item.product_name || 'Product'}</span>
                              {(item.brand || item.brand_name) && <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest truncate mt-0.5">{item.brand || item.brand_name}</span>}
                            </div>
                            <span className="shrink-0 text-slate-600 ml-1">x {item.quantity || item.qty || 1} {(item.name || '').toLowerCase().includes('cement') ? 'Bags' : ''}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-[13px] font-bold text-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 text-[18px] leading-none mb-1">•</span>
                          <span className="truncate max-w-[140px]">{product}</span> x {bags || 0} Bags
                        </div>
                      </div>
                    )}
                    {token.truckNumber && (
                      <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mt-1">
                        <Truck size={10} className="text-slate-400" />
                        {token.truckNumber}
                      </div>
                    )}
                  </div>

                  {/* Date/Time */}
                  <div className="flex justify-between items-end mt-2 mb-2">
                    <div className="text-[12px] font-bold text-slate-700">
                      Payment: <span className="capitalize">{token.paymentOption || token.paymentType || 'CASH / CREDIT'}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-0.5">
                      {new Date(token.date).toLocaleDateString('en-IN')}
                    </div>
                  </div>

                  {/* Buttons Row */}
                  <div className="flex items-center justify-between gap-2 mt-auto pt-2">
                    <button
                      onClick={() => handleBillOpen(token)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 py-2 rounded-xl text-[12px] font-bold transition-colors shadow-sm"
                    >
                      View Bill
                    </button>
                    <button
                      onClick={() => handleStatusChange(token.id, 'Delivered')}
                      disabled={isCompleted}
                      className={`flex-1 py-2 rounded-xl text-[12px] font-bold transition-colors shadow-sm ${
                        isCompleted ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' : 'bg-[#059669] hover:bg-[#047857] text-white'
                      }`}
                    >
                      {isCompleted ? 'Delivered' : 'Deliver'}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Bill Receipt Modal ── */}
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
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
            @page { margin: 0.5cm; }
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
              {/* ── Header inside Modal ── */}
              <div className="px-4 py-3 flex items-center justify-between print:hidden bg-white shrink-0 border-b border-slate-200">
                <h2 className="text-[16px] font-bold text-slate-800">Receipt</h2>
                <div className="flex items-center gap-2">

                  <button
                    onClick={() => window.print()}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-1.5 flex items-center justify-center gap-1.5 transition-all shadow-sm text-[12px]"
                  >
                    <FileText size={14} /> Print
                  </button>
                  <button
                    onClick={() => setShowBill(null)}
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-all text-slate-500"
                  >
                    <X size={16} strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* ── Content ── */}
              <div className="flex-1 overflow-y-auto print:overflow-visible flex justify-center items-start">

                {/* Receipt only — centered */}
                <div className="bg-white flex flex-col relative overflow-hidden w-full">
                  <div className="p-5 pt-6 pb-5">
                    {/* Logo Area */}
                    <div className="text-center mb-4">
                      <img src={logo} alt="Logo" className="h-[40px] w-auto object-contain mx-auto" />
                    </div>

                    {/* Squiggle separator */}
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>

                    {/* Info Area */}
                    <div className="flex flex-col space-y-2 mb-4 text-[11px]">
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Party Name:</div>
                        <div className="flex-1 font-black text-gray-900">{showBill.partyName || 'Customer'}</div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Phone:</div>
                        <div className="flex-1 font-black text-gray-900">{showBill.contactNumber || showBill.phoneNumber || '—'}</div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Date & Time:</div>
                        <div className="flex-1 font-black text-gray-900">
                          {new Date().toLocaleString('en-IN', {
                            day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
                          })}
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold capitalize">
                          {showBill.employeeRole && showBill.employeeRole !== 'Admin' ? showBill.employeeRole : (empRoleFallback !== 'Admin' ? empRoleFallback : 'Employee')}:
                        </div>
                        <div className="flex-1 font-black text-gray-900">
                          {showBill.employeeName && showBill.employeeName !== 'Admin' 
                            ? showBill.employeeName 
                            : empNameFallback}
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-[80px] text-gray-500 font-bold">Payment:</div>
                        <div className="flex-1 font-black text-blue-500 uppercase tracking-wide">
                          {showBill.paymentOption || showBill.paymentType || 'CREDIT'}
                        </div>
                      </div>
                    </div>

                    {/* Squiggle separator */}
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>

                    {/* Items */}
                    <div className="w-full flex-1 mb-4">
                      <div className="flex font-black text-gray-900 mb-2 border-b-2 border-blue-500 pb-1.5 text-[11px]">
                        <div className="flex-1">Product</div>
                        <div className="w-12 text-center">Qty</div>
                        <div className="w-16 text-right">Rate</div>
                      </div>
                      <div className="space-y-2">
                        {showBill.items && showBill.items.length > 0 ? (
                          showBill.items.map((item, i) => {
                            const qty = item.quantity || item.qty || 1;
                            const unit = item.unitPrice ?? (item.totalPrice ? item.totalPrice / qty : 0);
                            return (
                              <div key={i} className="flex text-blue-500 font-bold text-[11px] items-center">
                                <div className="flex-1 pr-2 leading-tight">{item.name || item.product_name || 'Product'}</div>
                                <div className="w-12 text-center">{qty}</div>
                                <div className="w-16 text-right">{unit > 0 ? `₹${unit.toLocaleString()}` : '—'}</div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="flex text-blue-500 font-bold text-[11px] items-center">
                            <div className="flex-1 pr-2 leading-tight">Cement</div>
                            <div className="w-12 text-center">{showBill.numberOfBags || 0}</div>
                            <div className="w-16 text-right">—</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Squiggle separator */}
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>

                    <div className="flex justify-between items-center text-[16px] font-black text-blue-500 mb-6">
                      <span>Grand Total</span>
                      <span>{showBill.totalAmount ? `₹${showBill.totalAmount.toLocaleString()}` : '—'}</span>
                    </div>

                    <div className="text-center w-full">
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
    </div>
  );
};

export default AdminTokens;