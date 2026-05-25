import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, User, Phone, Trash2, CheckCircle,
  CreditCard, Banknote, FileText, IndianRupee,
  ShoppingBag, TrendingUp, Edit2, Check, X, Calendar, ChevronLeft,
  MessageCircle, Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/logo.jpeg';

const Orders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [editingPrice, setEditingPrice] = useState({});
  const [showBill, setShowBill] = useState(null);
  const [showHistoryBasket, setShowHistoryBasket] = useState(false);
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
  const [focusedOrderId, setFocusedOrderId] = useState(null);
  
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

  const handleBillOpen = (order) => {
    setShowBill(order);
    setBillConfig(prev => ({
      ...prev,
      whatsappNumber: order.contactNumber || prev.whatsappNumber,
      paymentMethod: order.paymentType || 'CASH / CREDIT',
      customerName: order.partyName || '',
      balanceAmount: order.totalAmount || ''
    }));
  };

  const handleShareWhatsapp = () => {
    if (!billConfig.whatsappNumber) {
      alert('Please enter a WhatsApp number');
      return;
    }
    const msg = `🔔 *Payment Reminder* 🔔

Hello *${billConfig.customerName || 'Customer'}* 👋

This is a gentle reminder regarding your pending payment.

💰 *Balance Due Amount:* ₹*${Number(billConfig.balanceAmount || 0).toLocaleString()}*
📅 *Due Date:* ${billConfig.dueDate || 'N/A'}

Kindly make the payment at your earliest convenience to avoid delays.

📲 *Google Pay:* *8124488447*

Thank you for your support 🙏

━━━━━━━━━━━━━━
🏢 *${billConfig.businessName}*`;
    
    const url = `https://wa.me/91${billConfig.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('https://api.codingboss.in/inventory/orders/', {
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        if (response.ok) {
          const data = await response.json();
          const deletedOrderIds = JSON.parse(localStorage.getItem('manoj_deleted_orders') || '[]');
          
          const fetchedOrders = (Array.isArray(data) ? data : (data.orders || data.results || []))
            .filter(o => !deletedOrderIds.includes(String(o.id)) && !deletedOrderIds.includes(String(o.order_id)) && !deletedOrderIds.includes(String(o.token)));
          
          let formattedOrders = fetchedOrders.map(o => ({
            ...o,
            dbId: o.id, // Keep the primary key for API calls
            id: o.order_id || o.token || o.id,
            date: o.date || o.created_at || new Date().toISOString(),
            employeeName: o.employeeName || o.employee_name,
            employeeRole: o.employeeRole || o.employee_role,
            partyName: o.partyName || o.customer_name || o.name || 'Unknown',
            contactNumber: o.customer_phone || o.contactNumber || o.phone || o.phone_number || '',
            deliveryLocation: o.deliveryLocation || o.deliveryAddress || o.address || '',
            status: o.status || o.order_status || 'Pending',
            totalAmount: parseFloat(o.totalAmount || o.total_amount || o.total_price || 0),
            paymentType: o.paymentType || o.payment_type || 'Cash',
            items: (o.items || o.order_items || []).map(i => ({
              ...i,
              dbItemId: i.id, // Keep the raw integer primary key safe!
              id: i.id || i.product_id || i.productId,
              name: i.name || i.product_name || i.productName || 'Product',
              brand: i.brand || i.brand_name || i.brandName || '',
              quantity: parseInt(i.quantity || i.qty || 1, 10),
              unitPrice: parseFloat(i.unitPrice || i.unit_price || i.price || 0),
              totalPrice: parseFloat(i.totalPrice || i.total_price || 0)
            }))
          }));
          
          try {
            const localOrders = JSON.parse(localStorage.getItem('manoj_orders') || '[]');
            
            formattedOrders = formattedOrders.map(apiOrder => {
              const match = localOrders.find(l => 
                l.id === apiOrder.id || 
                (l.partyName === apiOrder.partyName && 
                 l.contactNumber === apiOrder.contactNumber &&
                 Math.abs(new Date(l.date) - new Date(apiOrder.date)) < 120000) // 2 minutes
              );
              if (match) {
                return {
                  ...apiOrder,
                  id: match.id || apiOrder.id, // Prefer local ID to deduplicate
                  employeeName: match.employeeName || apiOrder.employeeName,
                  employeeRole: match.employeeRole || apiOrder.employeeRole,
                  partyName: match.partyName || apiOrder.partyName,
                  contactNumber: match.contactNumber || apiOrder.contactNumber,
                  items: match.items && match.items.length > 0 
                    ? match.items.map((mItem, index) => {
                        const apiItem = apiOrder.items.find(ai => 
                          (ai.product_id && mItem.product_id && ai.product_id === mItem.product_id) || 
                          (ai.id && mItem.id && String(ai.id) === String(mItem.id)) ||
                          (ai.name && mItem.name && ai.name === mItem.name)
                        ) || apiOrder.items[index]; // Fallback to index matching!
                        return {
                          ...apiItem,
                          name: mItem.name || apiItem?.name || 'Product',
                          brand: mItem.brand || apiItem?.brand || '',
                          unitPrice: apiItem?.unitPrice || mItem.unitPrice || 0,
                          price: apiItem?.price || mItem.price || 0,
                          totalPrice: apiItem?.totalPrice || mItem.totalPrice || 0,
                          dbItemId: apiItem?.dbItemId || mItem.dbItemId || undefined
                        };
                      })
                    : apiOrder.items
                };
              }
              return apiOrder;
            });

            const apiSignatures = new Set(formattedOrders.map(o => o.id));
            const remainingLocal = localOrders.filter(l => !apiSignatures.has(l.id));

            setOrders([...formattedOrders, ...remainingLocal].sort((a,b) => new Date(b.date) - new Date(a.date)));
          } catch (e) {
            console.error('Error merging local orders:', e);
            setOrders(formattedOrders);
          }
        } else {
          setOrders(JSON.parse(localStorage.getItem('manoj_orders') || '[]'));
        }
      } catch (err) {
        console.error('Failed to fetch orders:', err);
        setOrders(JSON.parse(localStorage.getItem('manoj_orders') || '[]'));
      }
    };
    load();
    // optionally could poll or just fetch once
  }, []);

  const saveOrders = (updated) => {
    setOrders(updated);
    localStorage.setItem('manoj_orders', JSON.stringify(updated));
  };

  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.date).toDateString() === today);
  const todaySales = todayOrders
    .filter(o => o.status === 'Completed')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const handlePriceEdit = (orderId, itemIdx, currentVal) => {
    setEditingPrice(prev => ({ ...prev, [`${orderId}_${itemIdx}`]: String(currentVal) }));
  };

  const handlePriceSave = (orderId, itemIdx) => {
    const key = `${orderId}_${itemIdx}`;
    const newPrice = parseFloat(editingPrice[key]);
    if (isNaN(newPrice) || newPrice < 0) return;
    const updated = orders.map(o => {
      if (o.id !== orderId) return o;
      const newItems = o.items.map((item, idx) => {
        if (idx !== itemIdx) return item;
        const qty = item.quantity || item.qty || 1;
        return { ...item, unitPrice: newPrice, totalPrice: newPrice * qty };
      });
      const newTotal = newItems.reduce((s, i) => s + (i.totalPrice || 0), 0);
      return { ...o, items: newItems, totalAmount: newTotal };
    });
    saveOrders(updated);
    setEditingPrice(prev => { const n = { ...prev }; delete n[key]; return n; });
  };

  const handleEditAllPrices = (order) => {
    setEditingPrice(prev => {
      const newState = { ...prev };
      (order.items || []).forEach((item, idx) => {
        const qty = item.quantity || item.qty || 1;
        const unit = item.unitPrice ?? (item.totalPrice ? item.totalPrice / qty : 0);
        newState[`${order.id}_${idx}`] = String(unit);
      });
      return newState;
    });
  };

  const handleSaveAllPrices = async (order) => {
    let updatedOrder = { ...order };
    const newItems = [...(order.items || [])];
    let changed = false;

    newItems.forEach((item, idx) => {
      const key = `${order.id}_${idx}`;
      if (key in editingPrice) {
        const newPrice = parseFloat(editingPrice[key]);
        if (!isNaN(newPrice) && newPrice >= 0) {
          const qty = item.quantity || item.qty || 1;
          newItems[idx] = { ...item, unitPrice: newPrice, totalPrice: newPrice * qty };
          changed = true;
        }
      }
    });

    if (changed) {
      const newTotal = newItems.reduce((s, i) => s + (i.totalPrice || 0), 0);
      updatedOrder = { ...updatedOrder, items: newItems, totalAmount: newTotal };
      
      try {
        const response = await fetch('https://api.codingboss.in/inventory/fix-order-prices/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true'
          },
          body: JSON.stringify({
            order_id: order.dbId || order.id,
            token: order.id,
            id: order.dbId || order.id,
            total_amount: newTotal,
            total_price: newTotal,
            items: newItems.map(item => ({
              product_id: item.product_id || item.id,
              item_id: item.dbItemId || item.id,
              id: item.dbItemId || item.id,
              quantity: item.quantity || item.qty || 1,
              unit_price: item.unitPrice,
              price: item.unitPrice,
              total_price: item.totalPrice
            }))
          })
        });

        if (!response.ok) {
          console.error("Backend returned status:", response.status);
          throw new Error(`Failed to save prices on the server. Status: ${response.status}`);
        }

        const updatedOrdersList = orders.map(o => o.id === order.id ? updatedOrder : o);
        saveOrders(updatedOrdersList);

      } catch (err) {
        console.error('Error saving prices:', err);
        alert('Failed to save prices. Please try again.');
        return; // Early return to keep editing state open so user can retry
      }
    }
    
    setEditingPrice(prev => {
      const newState = { ...prev };
      newItems.forEach((_, idx) => {
        delete newState[`${order.id}_${idx}`];
      });
      return newState;
    });
  };

  const handlePaymentType = (orderId, type) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, paymentType: type } : o);
    saveOrders(updated);
  };

  const handleComplete = async (orderId) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status: 'Completed' } : o);
    saveOrders(updated);

    const orderToComplete = orders.find(o => o.id === orderId);
    const dbId = orderToComplete?.dbId || orderId;

    try {
      const response = await fetch('https://api.codingboss.in/inventory/complete-order/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ order_id: dbId })
      });
      if (!response.ok) {
        console.error('Failed to complete order on backend');
      }
    } catch (err) {
      console.error('Error completing order on backend:', err);
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm('Delete this order?')) return;
    
    const orderToDelete = orders.find(o => o.id === orderId);
    const deleteId = orderToDelete?.dbId || orderId;

    const deletedIds = JSON.parse(localStorage.getItem('manoj_deleted_orders') || '[]');
    deletedIds.push(String(orderId));
    if (orderToDelete?.dbId) deletedIds.push(String(orderToDelete.dbId));
    if (orderToDelete?.token) deletedIds.push(String(orderToDelete.token));
    localStorage.setItem('manoj_deleted_orders', JSON.stringify([...new Set(deletedIds)]));

    const updated = orders.filter(o => o.id !== orderId);
    saveOrders(updated);

    try {
      await fetch(`https://api.codingboss.in/inventory/orders/${deleteId}/`, {
        method: 'DELETE',
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });
    } catch (err) {
      console.error('Failed to delete order from API:', err);
    }
  };



  const completedOrders = orders.filter(o => o.status === 'Completed').sort((a, b) => new Date(b.date) - new Date(a.date));
  const pendingOrders = [...orders].filter(o => o.status !== 'Completed').sort((a, b) => new Date(a.date) - new Date(b.date));

  const todayDate = new Date();
  todayDate.setHours(0,0,0,0);
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  const filterOrder = (o, filterId) => {
    const orderDate = new Date(o.date);
    orderDate.setHours(0,0,0,0);
    
    if (filterId === 'today') {
      return orderDate.getTime() === todayDate.getTime();
    } else if (filterId === 'yesterday') {
      return orderDate.getTime() === yesterdayDate.getTime();
    } else if (filterId === 'lastweek') {
      return orderDate.getTime() < yesterdayDate.getTime();
    }
    return true;
  };

  const displayOrders = (() => {
    if (activeFilter === 'complete') return completedOrders;
    return pendingOrders.filter(o => filterOrder(o, activeFilter));
  })();

  const currentOrder = focusedOrderId 
    ? displayOrders.find(o => o.id === focusedOrderId) || displayOrders[0]
    : displayOrders[0];

  const nextOrders = displayOrders.filter(o => o.id !== currentOrder?.id);

  return (
    <div className="bg-slate-50 min-h-screen pb-20 pt-[72px] relative overflow-hidden">
      {/* ── Header Area ── */}
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">

        {/* ── Top Row: Back + Title + Stats ── */}
        <button
          onClick={() => {
            navigate('/');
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
              <ShoppingBag size={40} className="text-blue-600" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                ORDERS TRIAGE
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Process your orders in a streamlined queue. <br className="hidden md:block" />
              Complete the current order to move to the next.
            </p>
          </div>

          {/* Right: inline stat chips */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-2">
              <ShoppingBag size={16} className="text-blue-600 shrink-0" />
              <div>
                <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest leading-none">Total</div>
                <div className="text-[18px] font-black text-blue-700 leading-tight">{orders.length}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-2xl px-4 py-2">
              <Package size={16} className="text-purple-600 shrink-0" />
              <div>
                <div className="text-[9px] font-black text-purple-400 uppercase tracking-widest leading-none">Pending</div>
                <div className="text-[18px] font-black text-purple-700 leading-tight">{pendingOrders.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Filter Buttons ── */}
        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
          {[
            { id: 'today', label: 'Today', count: pendingOrders.filter(o => filterOrder(o, 'today')).length },
            { id: 'yesterday', label: 'Yesterday', count: pendingOrders.filter(o => filterOrder(o, 'yesterday')).length },
            { id: 'lastweek', label: 'Last Week', count: pendingOrders.filter(o => filterOrder(o, 'lastweek')).length },
            { id: 'complete', label: 'Complete', count: completedOrders.length }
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

        <div className="mt-4 mb-6 h-px bg-slate-200" />

        {/* ── Auto-Scrolling Display ── */}
        <div className="w-full max-w-full overflow-hidden min-h-[65vh] relative py-4">
          {displayOrders.length === 0 ? (
             <div className="flex flex-col items-center justify-center mt-12 text-slate-400 w-full max-w-xl mx-auto bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12">
               <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                 <CheckCircle size={40} className="text-emerald-400" />
               </div>
               <h2 className="text-xl font-black text-slate-600">No Orders Found</h2>
               <p className="mt-2 text-sm text-slate-400 text-center">There are no orders matching this filter.</p>
             </div>
          ) : (
            <>
              <style>
                {`
                  @keyframes scroll-left {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                  }
                  .animate-scroll {
                    animation: scroll-left 40s linear infinite;
                  }
                  .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                  }
                  .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 4px;
                  }
                  .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 4px;
                  }
                `}
              </style>
              
              {(() => {
                const renderOrderCard = (order, index, groupIndex = 0) => {
                  const payType = order.paymentType || 'Cash';
                  const key = `${groupIndex}_${order.id}_${index}`;
                  const isCompleted = order.status === 'Completed';
                  return (
                    <div
                      key={key}
                      className={`${activeFilter === 'complete' ? 'w-full' : 'w-[350px]'} shrink-0 bg-white rounded-[24px] shadow-sm border-2 border-blue-200 hover:border-blue-300 p-5 flex flex-col gap-3 relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-md`}
                    >
                            {/* Header */}
                            <div className="flex justify-between items-start mt-1">
                              <div className="flex flex-col">
                                <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest mb-1 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"/> ACTIVE ORDER
                                </span>
                                <span className="text-[18px] font-extrabold text-slate-800 leading-tight truncate max-w-[170px]">{order.partyName || 'Customer'}</span>
                                <span className="text-[11px] font-semibold text-slate-600 mt-1 flex items-center gap-1.5">
                                  <Phone size={11} className="text-slate-400"/> {order.contactNumber || '—'}
                                </span>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <button onClick={() => handleDelete(order.id)} className="text-red-500 hover:text-red-600 transition-colors bg-red-50 p-1.5 rounded-lg hover:bg-red-100 shadow-sm">
                                  <Trash2 size={13} />
                                </button>
                                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 shadow-inner mt-1">
                                  <button
                                    onClick={() => handlePaymentType(order.id, 'Cash')}
                                    className={`px-2 py-1 text-[9px] font-bold rounded-md transition-all ${
                                      payType === 'Cash' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                  >
                                    Cash
                                  </button>
                                  <button
                                    onClick={() => handlePaymentType(order.id, 'Credit')}
                                    className={`px-2 py-1 text-[9px] font-bold rounded-md transition-all ${
                                      payType === 'Credit' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                  >
                                    Credit
                                  </button>
                                </div>
                              </div>
                            </div>

                            {order.deliveryLocation && (
                              <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-600 mt-1 bg-blue-50 p-1.5 rounded-lg border border-blue-100">
                                <MapPin size={12} className="text-blue-500 shrink-0" />
                                <span className="truncate max-w-[260px] leading-snug">{order.deliveryLocation}</span>
                              </div>
                            )}

                            <div className="h-px bg-slate-100 my-0.5" />

                            {/* Items */}
                            <div className="space-y-1.5 flex-1 min-h-[100px] max-h-[140px] overflow-y-auto pr-1 custom-scrollbar">
                              <div className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1 sticky top-0 bg-white pb-1 z-10">Order Items ({order.items?.length || 0})</div>
                              {(order.items || []).map((item, idx) => {
                                const itemKey = `${order.id}_${idx}`;
                                const isEditing = itemKey in editingPrice;
                                const qty = item.quantity || item.qty || 1;

                                return (
                                  <div key={idx} className="text-[12px] font-bold text-slate-800 flex items-center justify-between bg-slate-50 border border-slate-100 p-1.5 rounded-xl hover:border-blue-200 transition-colors">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                      <div className="w-5 h-5 shrink-0 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm text-[9px] font-black">
                                        {idx + 1}
                                      </div>
                                      <div className="flex flex-col min-w-0">
                                        <span className="text-[11px] leading-tight text-slate-900 truncate">{item.name || item.product_name || 'Product'}</span>
                                        {(item.brand || item.brand_name) && <span className="text-[8px] font-bold text-blue-600 uppercase tracking-widest mt-0.5 truncate">{item.brand || item.brand_name}</span>}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 ml-1">
                                      <span className="shrink-0 text-slate-600 font-bold bg-white px-1.5 py-0.5 rounded-md border border-slate-200 shadow-sm text-[9px]">
                                        {qty} {(item.name || '').toLowerCase().includes('cement') ? 'Bags' : 'Qty'}
                                      </span>
                                      {isEditing && !isCompleted ? (
                                        <div className="flex items-center gap-1 shrink-0 bg-white p-0.5 rounded-lg border border-blue-300 shadow-sm">
                                          <span className="text-slate-400 text-[9px] pl-1">₹</span>
                                          <input
                                            type="number"
                                            className="w-10 text-[10px] px-0.5 py-0.5 bg-transparent outline-none font-black text-blue-700"
                                            value={editingPrice[itemKey]}
                                            onChange={e => handlePriceEdit(order.id, idx, e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handlePriceSave(order.id, idx)}
                                          />
                                          <button onClick={() => handlePriceSave(order.id, idx)} className="text-emerald-600 hover:text-emerald-700 p-0.5 bg-emerald-50 rounded-md"><Check size={10} strokeWidth={3}/></button>
                                        </div>
                                      ) : (
                                        <span className="text-[11px] font-black text-blue-600 ml-1">
                                          ₹{((item.unitPrice || 0) * qty).toLocaleString()}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="h-px bg-slate-100 my-0.5" />

                            {/* Total & Time */}
                            <div className="flex justify-between items-end mt-0.5 mb-1 bg-gradient-to-r from-blue-50 to-slate-50 p-2.5 rounded-xl border border-blue-100">
                              <div>
                                <div className="text-[8px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Total Amount</div>
                                <div className="text-[18px] font-black text-blue-700 leading-none tracking-tight">
                                  ₹{(order.totalAmount || 0).toLocaleString()}
                                </div>
                              </div>
                              <div className="text-[9px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded-md border border-slate-200 shadow-sm">
                                {new Date(order.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between gap-1.5 mt-auto pt-1">
                              {order.items?.some((_, idx) => `${order.id}_${idx}` in editingPrice) && !isCompleted ? (
                                <button onClick={() => handleSaveAllPrices(order)} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-xl font-bold text-[11px] transition-all shadow-sm flex items-center justify-center gap-1">
                                  <Check size={12} strokeWidth={3} /> Save
                                </button>
                              ) : (
                                <button disabled={isCompleted} onClick={() => handleEditAllPrices(order)} className={`flex-1 py-2 rounded-xl text-[11px] font-bold transition-all shadow-sm flex items-center justify-center gap-1 ${isCompleted ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
                                  <Edit2 size={12} /> Fix Price
                                </button>
                              )}
                              <button onClick={() => handleBillOpen(order)} className="flex-1 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 py-2 rounded-xl text-[11px] font-bold transition-colors shadow-sm flex items-center justify-center gap-1">
                                <FileText size={12} /> Bill
                              </button>
                              <button disabled={isCompleted} onClick={() => {
                                handleComplete(order.id);
                                setEditingPrice(prev => {
                                  const newState = { ...prev };
                                  (order.items || []).forEach((_, idx) => delete newState[`${order.id}_${idx}`]);
                                  return newState;
                                });
                              }} className={`flex-1 py-2 rounded-xl text-[11px] font-black transition-all shadow-sm flex items-center justify-center gap-1 ${isCompleted ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' : 'bg-[#059669] hover:bg-[#047857] text-white'}`}>
                                <Check size={14} strokeWidth={3}/> {isCompleted ? 'Completed' : 'Complete'}
                              </button>
                            </div>
                          </div>
                  );
                };

                if (activeFilter === 'complete') {
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 px-4">
                      {displayOrders.map((order, index) => renderOrderCard(order, index, 0))}
                    </div>
                  );
                } else {
                  const minCards = 8;
                  const repeatCount = Math.ceil(minCards / Math.max(displayOrders.length, 1));
                  let paddedOrders = [];
                  for(let i=0; i<repeatCount; i++) paddedOrders.push(...displayOrders);

                  return (
                    <div className="flex w-max animate-scroll hover:[animation-play-state:paused] px-4 gap-6">
                      <div className="flex gap-6 pr-6">
                        {paddedOrders.map((order, index) => renderOrderCard(order, index, 1))}
                      </div>
                      <div className="flex gap-6 pr-6">
                        {paddedOrders.map((order, index) => renderOrderCard(order, index, 2))}
                      </div>
                    </div>
                  );
                }
              })()}
            </>
          )}
        </div>
      </div>

      {/* ── View Bill Modal ── */}
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            #order-receipt-modal, #order-receipt-modal * { visibility: visible; }
            #order-receipt-modal {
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
              id="order-receipt-modal"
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
                        <div className="flex-1 font-black text-gray-900">{showBill.contactNumber || '—'}</div>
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
                          {showBill.paymentType || 'CREDIT'}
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
                        {(showBill.items || []).map((item, i) => {
                          const qty = item.quantity || item.qty || 1;
                          const unit = item.unitPrice ?? (item.totalPrice ? item.totalPrice / qty : 0);
                          return (
                            <div key={i} className="flex text-blue-500 font-bold text-[11px] items-start">
                              <div className="flex-1 pr-2 leading-tight">
                                <div className="text-slate-900">{item.name || item.product_name || 'Product'}</div>
                                {(item.brand || item.brand_name) && <div className="text-[8px] font-bold text-blue-600 uppercase tracking-wider mt-0.5">{item.brand || item.brand_name}</div>}
                              </div>
                              <div className="w-12 text-center text-slate-800">{qty}</div>
                              <div className="w-16 text-right text-slate-800">₹{unit.toLocaleString()}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Squiggle separator */}
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>

                    <div className="flex justify-between items-center text-[16px] font-black text-blue-500 mb-6">
                      <span>Grand Total</span>
                      <span>₹{(showBill.totalAmount || 0).toLocaleString()}</span>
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

export default Orders;





