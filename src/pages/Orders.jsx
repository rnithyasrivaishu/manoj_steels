import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, User, Phone, Trash2, CheckCircle,
  CreditCard, Banknote, FileText, IndianRupee,
  ShoppingBag, TrendingUp, Edit2, Check, X, Calendar, ChevronLeft,
  MessageCircle, Share2, AlertTriangle, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/logo.jpeg';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';

const Orders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [editingPrice, setEditingPrice] = useState({});
  const [showBill, setShowBill] = useState(null);
  const [showHistoryBasket, setShowHistoryBasket] = useState(false);
  const [activeFilter, setActiveFilter] = useState('today'); // 'today', 'pending', 'complete', 'date'
  const [selectedDate, setSelectedDate] = useState('');
  const [clearMonth, setClearMonth] = useState(''); // 'YYYY-MM' format
  const [showClearModal, setShowClearModal] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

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
  } catch (e) { }
  const [focusedOrderId, setFocusedOrderId] = useState(null);
  const [paidAmount, setPaidAmount] = useState('');
  const [showWhatsappInput, setShowWhatsappInput] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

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

  const handleBillOpen = (order) => {
    setShowBill(order);
    setPaidAmount('');
    setShowWhatsappInput(false);
    setBillConfig(prev => ({
      ...prev,
      whatsappNumber: order.contactNumber || prev.whatsappNumber,
      paymentMethod: order.paymentType || 'CASH / CREDIT',
      customerName: order.partyName || '',
      balanceAmount: order.totalAmount || ''
    }));
  };

  const handleShareWhatsapp = async () => {
    if (!billConfig.whatsappNumber) {
      toast.error('Please enter a WhatsApp number');
      return;
    }

    try {
      const element = document.getElementById('receipt-capture-area');
      if (element) {
        toast.loading('Generating image...', { id: 'whatsappShare' });
        setIsCapturing(true);
        // Wait for React to re-render with plain text (no input boxes)
        await new Promise(r => setTimeout(r, 100));
        const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
        setIsCapturing(false);
        canvas.toBlob(async (blob) => {
          if (!blob) {
            toast.error('Failed to generate image.', { id: 'whatsappShare' });
            return;
          }
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            toast.success('Bill copied! Paste it in WhatsApp.', { id: 'whatsappShare' });
            const url = `https://wa.me/91${billConfig.whatsappNumber.replace(/\D/g, '')}`;
            window.location.href = url;
          } catch (err) {
            console.error('Clipboard copy failed:', err);
            toast.error('Failed to copy image to clipboard. (Clipboard API might be blocked)', { id: 'whatsappShare' });
          }
        }, 'image/png', 1.0);
      } else {
        toast.error('Could not capture receipt.');
      }
    } catch (e) {
      console.error('html2canvas error:', e);
      setIsCapturing(false);
      toast.error('Failed to generate receipt image.');
    }

    setShowWhatsappInput(false);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/orders/', {
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        if (response.ok) {
          const data = await response.json();

          const fetchedOrders = (Array.isArray(data) ? data : (data.orders || data.results || []));

          let savedProducts = [];
          try { savedProducts = JSON.parse(localStorage.getItem('manoj_products') || '[]'); } catch (e) { }

          let formattedOrders = fetchedOrders.map(o => {
            let finalPartyName = o.partyName || o.customer_name || o.name || 'Unknown';
            let parsedEmployeeName = '';
            let parsedEmployeeRole = '';
            let parsedPhone = '';

            if (finalPartyName.includes('||')) {
              const parts = finalPartyName.split('||');
              finalPartyName = parts[0];
              if (parts.length >= 5) {
                parsedPhone = parts[2] || '';
                parsedEmployeeRole = parts[3] || '';
                parsedEmployeeName = parts[4] || '';
              } else {
                parsedEmployeeName = parts[2] || '';
                parsedEmployeeRole = parts[3] || '';
              }
            }

            let finalPhone = o.customer_phone || o.contactNumber || o.phone || o.phone_number || '';
            if (!finalPhone && parsedPhone && parsedPhone !== parsedEmployeeName) finalPhone = parsedPhone;
            if (finalPhone === '1234567890') finalPhone = '';

            return {
              ...o,
              dbId: o.id, // Keep the primary key for API calls
              id: o.order_id || o.token || o.id,
              date: o.date || o.created_at || new Date().toISOString(),
              employeeName: o.employeeName || o.employee_name || parsedEmployeeName || finalPartyName,
              employeeRole: o.employeeRole || o.employee_role || parsedEmployeeRole || 'Customer',
              partyName: finalPartyName,
              contactNumber: finalPhone,
              deliveryLocation: o.deliveryLocation || o.deliveryAddress || o.address || '',
              status: o.status || o.order_status || 'Pending',
              totalAmount: parseFloat(o.totalAmount || o.total_amount || o.total_price || 0),
              paymentType: o.paymentType || o.payment_type || 'Cash',
              items: (o.items || o.order_items || []).map(i => {
                const pId = String(i.product || i.product_id || i.productId || i.id);
                const matchingProduct = savedProducts.find(p => String(p.id) === pId);
                const finalName = i.name || i.product_name || i.productName || matchingProduct?.name || 'Product';
                const finalBrand = i.tmt_brand || i.brand || i.brand_name || i.brandName || matchingProduct?.brand || '';

                return {
                  ...i,
                  dbItemId: i.id, // Keep the raw integer primary key safe!
                  id: pId,
                  name: finalName,
                  brand: finalBrand,
                  size: i.size || '',
                  weight: parseFloat(i.weight || 0),
                  tmt_brand: i.tmt_brand || '',
                  quantity: parseInt(i.quantity || i.qty || 1, 10),
                  unitPrice: parseFloat(i.unitPrice || i.unit_price || i.price || 0),
                  totalPrice: parseFloat(i.totalPrice || i.total_price || 0)
                };
              })
            };
          });

          // Graceful read-only fallback: recover missing names or missing items for orders from localStorage
          try {
            const localOrders = JSON.parse(localStorage.getItem('manoj_orders') || '[]');
            formattedOrders = formattedOrders.map(apiOrder => {
              const match = localOrders.find(l => String(l.id) === String(apiOrder.id));
              if (match && match.items && match.items.length > 0) {
                return { ...apiOrder, items: match.items, totalAmount: match.totalAmount || apiOrder.totalAmount };
              }
              return apiOrder;
            });
          } catch (e) {
            console.error('Failed to parse local fallback for old orders:', e);
          }

          setOrders(formattedOrders.sort((a, b) => new Date(b.date) - new Date(a.date)));
        } else {
          console.error('Failed to fetch orders from server. Status:', response.status);
        }
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      }
    };
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  const saveOrders = (updated) => {
    setOrders(updated);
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
        const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/fix-order-prices/', {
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
        toast.error();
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
      const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/complete-order/', {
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
    toast((t) => (
      <div className="flex flex-col gap-3 p-1">
        <div className="font-bold text-gray-800 flex items-center gap-2">
          <Trash2 className="text-red-500" size={18} />
          Delete Order?
        </div>
        <div className="text-sm text-gray-600 mb-2">Are you sure you want to delete this order?</div>
        <div className="flex gap-2 justify-end mt-1">
          <button
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-bold text-gray-700 transition-colors"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-bold shadow-sm transition-colors"
            onClick={async () => {
              toast.dismiss(t.id);
              const orderToDelete = orders.find(o => o.id === orderId);
              if (!orderToDelete) return;

              let deleteId = orderToDelete.dbId || orderId;
              if (typeof deleteId === 'string' && deleteId.startsWith('MS')) {
                const parsed = parseInt(deleteId.replace('MS', ''), 10);
                if (!isNaN(parsed)) deleteId = parsed;
              }

              try {
                const response = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/delete_order/`, {
                  method: 'DELETE',
                  headers: { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' },
                  body: JSON.stringify({ order_id: parseInt(deleteId, 10) || deleteId })
                });

                if (response.ok || response.status === 404) {
                  const updated = orders.filter(o => o.id !== orderId);
                  saveOrders(updated);
                  toast.success('Order deleted successfully');
                } else {
                  const data = await response.json().catch(() => ({}));
                  toast.error('Failed to delete order on server: ' + (data.message || data.error || 'Unknown error'));
                }
              } catch (err) {
                console.error('API delete error:', err);
                toast.error('Network error while deleting order.');
              }
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const handleClearMonth = async () => {
    if (!clearMonth) return;
    const [year, month] = clearMonth.split('-').map(Number);
    const monthOrders = orders.filter(o => {
      const d = new Date(o.date);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
    if (monthOrders.length === 0) { setShowClearModal(false); return; }
    setIsClearing(true);
    let deletedCount = 0;
    for (const order of monthOrders) {
      let deleteId = order.dbId || order.id;
      if (typeof deleteId === 'string' && deleteId.startsWith('MS')) {
        const parsed = parseInt(deleteId.replace('MS', ''), 10);
        if (!isNaN(parsed)) deleteId = parsed;
      }
      try {
        await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/delete_order/', {
          method: 'DELETE',
          headers: { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' },
          body: JSON.stringify({ order_id: parseInt(deleteId, 10) || deleteId })
        });
        deletedCount++;
      } catch (e) {
        console.error('Failed to delete order:', order.id, e);
      }
    }
    setOrders(prev => prev.filter(o => {
      const d = new Date(o.date);
      return !(d.getFullYear() === year && d.getMonth() + 1 === month);
    }));
    setIsClearing(false);
    setShowClearModal(false);
    setClearMonth('');
  };

  const clearMonthOrders = clearMonth ? (() => {
    const [y, m] = clearMonth.split('-').map(Number);
    return orders.filter(o => {
      const d = new Date(o.date);
      return d.getFullYear() === y && d.getMonth() + 1 === m;
    });
  })() : [];

  const completedOrders = orders.filter(o => o.status === 'Completed').sort((a, b) => new Date(b.date) - new Date(a.date));
  const pendingOrders = [...orders].filter(o => o.status !== 'Completed').sort((a, b) => new Date(b.date) - new Date(a.date));

  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  const filterOrder = (o, filterId) => {
    const orderDate = new Date(o.date);
    orderDate.setHours(0, 0, 0, 0);

    if (filterId === 'today') {
      return orderDate.getTime() === todayDate.getTime();
    } else if (filterId === 'date' && selectedDate) {
      const picked = new Date(selectedDate);
      picked.setHours(0, 0, 0, 0);
      return orderDate.getTime() === picked.getTime();
    } else if (filterId === 'pending') {
      return true;
    }
    return true;
  };

  const displayOrders = (() => {
    if (activeFilter === 'complete') return completedOrders;
    if (activeFilter === 'date' && selectedDate) {
      return [...orders].filter(o => filterOrder(o, 'date')).sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    return pendingOrders.filter(o => filterOrder(o, activeFilter));
  })();

  const currentOrder = focusedOrderId
    ? displayOrders.find(o => o.id === focusedOrderId) || displayOrders[0]
    : displayOrders[0];

  const nextOrders = displayOrders.filter(o => o.id !== currentOrder?.id);

  return (
    <div className="bg-slate-50 min-h-screen pb-20 pt-[72px] relative overflow-hidden">

      {/* ── Clear Month Confirmation Modal ── */}
      <AnimatePresence>
        {showClearModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 24 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="bg-white rounded-[28px] shadow-2xl w-full max-w-[340px] overflow-hidden"
            >
              <div className="bg-red-50 px-6 pt-8 pb-5 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                  <AlertTriangle size={32} className="text-red-500" />
                </div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Clear Month Orders?</h3>
                <p className="text-sm text-slate-500 font-medium mt-2 leading-relaxed">
                  You are about to permanently delete
                  <span className="font-black text-red-600"> {clearMonthOrders.length} order{clearMonthOrders.length !== 1 ? 's' : ''} </span>
                  from <span className="font-black text-slate-700">{clearMonth ? new Date(clearMonth + '-01').toLocaleString('en-IN', { month: 'long', year: 'numeric' }) : ''}</span>.
                  <br />This action <span className="font-black text-red-600">cannot be undone</span>.
                </p>
              </div>
              <div className="flex gap-3 p-5">
                <button
                  onClick={() => setShowClearModal(false)}
                  disabled={isClearing}
                  className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors text-[14px] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearMonth}
                  disabled={isClearing}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-colors text-[14px] flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isClearing ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Deleting...</>
                  ) : (
                    <><Trash2 size={15} /> Yes, Delete All</>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar flex-wrap">
          {[
            { id: 'today', label: 'Today', count: pendingOrders.filter(o => filterOrder(o, 'today')).length },
            { id: 'pending', label: 'All Pending', count: pendingOrders.length },
            { id: 'complete', label: 'Complete', count: completedOrders.length }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`group flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all shadow-sm ${activeFilter === filter.id
                ? 'bg-blue-600 text-white border border-blue-700'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-blue-600'
                }`}
            >
              <span>{filter.label}</span>
              <span className={`flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-black transition-colors ${activeFilter === filter.id
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600'
                }`}>
                {filter.count}
              </span>
            </button>
          ))}

          {/* Date Picker Filter */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-bold text-sm transition-all shadow-sm ${activeFilter === 'date'
            ? 'bg-blue-600 border-blue-700'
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
                {[...orders].filter(o => filterOrder(o, 'date')).length} orders
              </span>
            )}
          </div>

          {/* Month-wise Clear All */}
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5">
            <Trash2 size={14} className="text-red-500 shrink-0" />
            <input
              type="month"
              value={clearMonth}
              onChange={e => setClearMonth(e.target.value)}
              className="bg-transparent outline-none text-sm font-bold cursor-pointer text-red-600"
              title="Select month to clear all orders"
            />
            {clearMonth && (
              <button
                onClick={() => setShowClearModal(true)}
                className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap"
              >
                Clear All ({clearMonthOrders.length})
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 mb-6 h-px bg-slate-200" />

        {/* ── Static Token Display ── */}
        <div className="w-full overflow-y-auto custom-scrollbar min-h-[65vh] relative py-4">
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
                      className={`w-full bg-white rounded-3xl shadow-sm border-2 p-4 flex flex-col relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-md ${isCompleted ? 'border-emerald-400 bg-emerald-50/10 hover:border-emerald-500' : 'border-blue-500 hover:border-blue-600'
                        }`}
                      style={{ height: '340px' }}
                    >
                      {/* Header */}
                      <div className="flex justify-between items-start shrink-0">
                        <div className="flex flex-col min-w-0 flex-1 pr-2">
                          <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest mb-0.5 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" /> ACTIVE ORDER
                          </span>
                          <span className="text-[17px] font-extrabold text-slate-800 leading-tight truncate">
                            {order.partyName || 'Customer'}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 mt-0.5 flex items-center gap-1">
                            <Phone size={10} className="text-slate-400 shrink-0" />{(order.contactNumber && order.contactNumber !== '1234567890') ? order.contactNumber : '—'}
                          </span>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          {!isCompleted && (
                            <button onClick={() => handleDelete(order.id)} className="text-red-400 hover:text-red-600 transition-colors bg-red-50 p-1.5 rounded-lg hover:bg-red-100">
                              <Trash2 size={12} />
                            </button>
                          )}
                          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 shadow-inner">
                            <button
                              onClick={() => handlePaymentType(order.id, 'Cash')}
                              className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${payType === 'Cash' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                            >Cash</button>
                            <button
                              onClick={() => handlePaymentType(order.id, 'Credit')}
                              className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${payType === 'Credit' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                            >Credit</button>
                          </div>
                        </div>
                      </div>

                      <div className="h-px bg-slate-100 my-2 shrink-0" />

                      {/* Items — scrollable fixed area */}
                      <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0 space-y-1.5 pr-0.5">
                        <div className="text-[8px] font-black uppercase text-slate-400 tracking-widest mb-1">
                          Order Items <span className="text-blue-500">({order.items?.length || 0})</span>
                        </div>
                        {(order.items || []).map((item, idx) => {
                          const itemKey = `${order.id}_${idx}`;
                          const isEditing = itemKey in editingPrice;
                          const qty = item.quantity || item.qty || 1;
                          const unit = item.unitPrice || 0;
                          const isCement = ['cement', 'ready mix concrete', 'blue metal', 'bule metal', 'kadapa stone'].some(k => String(item?.category || '').toLowerCase().includes(k) || String(item?.name || '').toLowerCase().includes(k));
                          return (
                            <div key={idx} className="flex items-center justify-between gap-2">
                              <div className="flex items-start gap-1.5 min-w-0 flex-1">
                                <span className="text-slate-300 text-[14px] leading-none mt-0.5 shrink-0">•</span>
                                <div className="min-w-0">
                                  <div className="text-[11px] font-bold text-slate-800 truncate leading-tight">
                                    {(isCement && item.size) ? item.size : (item.name || item.product_name || 'Product')}
                                  </div>
                                  <div className="flex items-center gap-1 flex-wrap">
                                    {(item.brand || item.brand_name) && (
                                      <span className="text-[8px] font-bold text-blue-500 uppercase tracking-widest">{item.brand || item.brand_name}</span>
                                    )}
                                    {item.size && !isCement && (
                                      <span className="text-[7px] font-black text-orange-600 bg-orange-50 border border-orange-200 px-1 py-0.5 rounded uppercase shrink-0">{item.size}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <span className="text-[9px] font-bold text-slate-400 whitespace-nowrap">
                                  ×{qty} {isCement ? 'Bags' : (item.weight ? 'Units' : 'Qty')}
                                  {item.weight ? ` | ${item.weight}kg` : ''}
                                </span>
                                {isEditing && !isCompleted ? (
                                  <div className="flex items-center gap-0.5 bg-white px-1 py-0.5 rounded-lg border border-blue-300 shadow-sm">
                                    <span className="text-slate-400 text-[8px]">₹</span>
                                    <input
                                      type="number"
                                      className="w-10 text-[9px] bg-transparent outline-none font-black text-blue-700"
                                      value={editingPrice[itemKey]}
                                      onChange={e => handlePriceEdit(order.id, idx, e.target.value)}
                                      onKeyDown={e => e.key === 'Enter' && handlePriceSave(order.id, idx)}
                                    />
                                    <button onClick={() => handlePriceSave(order.id, idx)} className="text-emerald-600 p-0.5 bg-emerald-50 rounded">
                                      <Check size={9} strokeWidth={3} />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[10px] font-black text-blue-600">
                                    ₹{(unit * qty).toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="h-px bg-slate-100 my-2 shrink-0" />

                      {/* Total & Time */}
                      <div className="flex justify-between items-center shrink-0">
                        <div>
                          <div className="text-[7px] font-black uppercase text-slate-400 tracking-widest">Total</div>
                          <div className="text-[16px] font-black text-blue-700 leading-none">
                            ₹{(order.totalAmount || 0).toLocaleString()}
                          </div>
                        </div>
                        <div className="text-[8px] font-bold text-slate-400 text-right">
                          {new Date(order.date).toLocaleDateString('en-IN')}<br />
                          {new Date(order.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-2 flex items-center gap-1.5 shrink-0">
                        {order.items?.some((_, idx) => `${order.id}_${idx}` in editingPrice) && !isCompleted ? (
                          <button
                            onClick={() => handleSaveAllPrices(order)}
                            className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-bold text-amber-600 bg-amber-50 border border-amber-200 hover:bg-amber-100 active:scale-95 transition-all"
                          >
                            <Check size={12} strokeWidth={3} /> Save
                          </button>
                        ) : (
                          <button
                            disabled={isCompleted}
                            onClick={() => handleEditAllPrices(order)}
                            className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-bold transition-all active:scale-95 ${isCompleted
                              ? 'bg-slate-50 text-slate-300 border border-slate-200 cursor-not-allowed'
                              : 'text-blue-600 bg-blue-50 border border-blue-200 hover:bg-blue-100'
                              }`}
                          >
                            <Edit2 size={12} /> Fix Price
                          </button>
                        )}
                        <button
                          onClick={() => handleBillOpen(order)}
                          className="flex-none flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 active:scale-95 transition-all"
                        >
                          <FileText size={12} /> Bill
                        </button>
                        <button
                          disabled={isCompleted}
                          onClick={() => {
                            handleComplete(order.id);
                            setEditingPrice(prev => {
                              const newState = { ...prev };
                              (order.items || []).forEach((_, idx) => delete newState[`${order.id}_${idx}`]);
                              return newState;
                            });
                          }}
                          className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-bold transition-all active:scale-95 ${isCompleted
                            ? 'bg-emerald-50 text-emerald-400 border border-emerald-200 cursor-not-allowed'
                            : 'text-emerald-600 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100'
                            }`}
                        >
                          <Check size={12} strokeWidth={3} /> {isCompleted ? '✓ Done' : 'Complete'}
                        </button>
                      </div>
                    </div>
                  );
                };

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 px-4 w-full h-max pb-8">
                    {displayOrders.map((order, index) => renderOrderCard(order, index, 0))}
                  </div>
                );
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
            body { margin: 0; padding: 0; background-color: white; }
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
                  {showWhatsappInput ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        placeholder="WhatsApp No."
                        className="border border-slate-300 rounded px-2 py-1 text-[11px] w-28 outline-none font-bold"
                        value={billConfig.whatsappNumber}
                        onChange={e => setBillConfig(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                        autoFocus
                      />
                      <button onClick={handleShareWhatsapp} className="bg-emerald-500 hover:bg-emerald-600 text-white px-2 py-1 rounded text-[11px] font-bold shadow">Send</button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowWhatsappInput(true)}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg px-3 py-1.5 flex items-center justify-center gap-1.5 transition-all shadow-sm text-[12px] active:scale-90"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </button>
                  )}
                  <button
                    onClick={() => handleDirectPrint(showBill)}
                    disabled={isPrinting}
                    className={`bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-4 py-1.5 flex items-center justify-center gap-1.5 transition-all shadow-sm text-[12px] ${isPrinting ? 'opacity-70 cursor-not-allowed' : 'active:scale-90 active:bg-blue-800'}`}
                  >
                    {isPrinting ? (
                      <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Printing...</>
                    ) : (
                      <><FileText size={14} /> Print</>
                    )}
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
                <div className="bg-white flex flex-col relative overflow-hidden w-full" id="receipt-capture-area">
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
                            <div key={i} className="flex text-[11px] items-start border-b border-slate-100 pb-1.5 mb-1.5 last:border-0 last:mb-0">
                              <div className="flex-1 pr-2">
                                {(() => {
                                  const isCement = ['cement', 'ready mix concrete', 'blue metal', 'bule metal', 'kadapa stone'].some(k => String(item?.category || '').toLowerCase().includes(k) || String(item?.name || '').toLowerCase().includes(k));
                                  const productName = (isCement && item.size) ? item.size : (item.name || item.product_name || 'Product');
                                  const brand = item.brand || item.brand_name || '';
                                  const sizePart = (item.size && !isCement) ? `| ${item.size}` : '';
                                  const weightPart = item.weight > 0 ? `| ${item.weight} kg` : '';
                                  return (
                                    <>
                                      <div className="font-bold text-slate-900 leading-tight">{productName}</div>
                                      {(brand || sizePart || weightPart) && (
                                        <div className="text-[9px] text-slate-500 font-semibold mt-0.5 leading-tight">
                                          {[brand, sizePart, weightPart].filter(Boolean).join(' ')}
                                        </div>
                                      )}
                                    </>
                                  );
                                })()}
                              </div>
                              <div className="w-12 text-center font-bold text-slate-700">{qty}</div>
                              <div className="w-16 text-right font-bold text-slate-900">₹{unit.toLocaleString()}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Squiggle separator */}
                    <div className="w-full text-gray-800 font-black overflow-hidden whitespace-nowrap tracking-widest mb-4 select-none opacity-50 text-[10px]">
                      {'~'.repeat(100)}
                    </div>

                    <div className="flex justify-between items-center text-[16px] font-black text-blue-500 mb-2">
                      <span>Grand Total</span>
                      <span>₹{(showBill.totalAmount || 0).toLocaleString()}</span>
                    </div>

                    {/* Paid Amount - shows input when editing, plain text when capturing */}
                    {isCapturing ? (
                      <div className="flex justify-between items-center text-[14px] font-bold text-slate-700 mb-2">
                        <span>Paid Amount</span>
                        <span>₹{(Number(paidAmount) || 0).toLocaleString()}</span>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center text-[14px] font-bold text-slate-700 mb-2 print:hidden">
                        <span>Paid Amount</span>
                        <div className="flex items-center gap-1">
                          <span>₹</span>
                          <input
                            type="number"
                            className="w-24 border border-slate-300 rounded-md px-2 py-1 outline-none text-right font-bold text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-slate-50"
                            placeholder="0"
                            value={paidAmount}
                            onChange={e => setPaidAmount(e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                    {/* For print view */}
                    <div className="hidden print:flex justify-between items-center text-[14px] font-bold text-slate-700 mb-2">
                      <span>Paid Amount</span>
                      <span>₹{(Number(paidAmount) || 0).toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center text-[15px] font-black text-red-500 mb-6">
                      <span>Balance Amount</span>
                      <span>₹{((showBill.totalAmount || 0) - (Number(paidAmount) || 0)).toLocaleString()}</span>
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







