import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Key, Calendar, Layers, Package,
  MapPin, Truck, CreditCard, Clock, Trash2,
  FileText, X, CheckCircle, Hash, ShoppingBag,
  TrendingUp, ClipboardList, User, Phone,
  MessageCircle, Share2, Edit2, XCircle,
  Tag, Banknote, Sparkles, ArrowRight, Loader2, ChevronDown,
  Printer, Wallet, Search, CheckCircle2, Check, ChevronUp, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import logo from '../assets/logo.jpeg';
import toast, { Toaster } from 'react-hot-toast';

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

const StatusSelect = ({ status, onChange }) => {
  const styles = {
    pending: { bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
    processing: { bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
    delivered: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
    completed: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
    cancelled: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  };
  const key = (status || 'pending').toLowerCase();
  const s = styles[key] || styles.pending;
  return (
    <select
      value={status || 'Pending'}
      onChange={onChange}
      style={{
        background: s.bg, color: s.color, border: `1.5px solid ${s.border}`,
        borderRadius: 8, padding: '2px 20px 2px 10px', fontSize: 11, fontWeight: 700,
        textTransform: 'capitalize', letterSpacing: 0.3, outline: 'none', cursor: 'pointer',
        appearance: 'none'
      }}
    >
      <option value="Pending">Pending</option>
      <option value="Processing">Processing</option>
      <option value="Delivered">Completed</option>
      <option value="Cancelled">Cancelled</option>
    </select>
  );
};

const AdminTokens = () => {
  const navigate = useNavigate();
  const [tokens, setTokens] = useState([]);
  const [showBill, setShowBill] = useState(null);
  const [activeFilter, setActiveFilter] = useState('today'); // 'today', 'pending', 'deliver'
  const [selectedDate, setSelectedDate] = useState(new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]);

  const [brands, setBrands] = useState(() => {
    try {
      const stored = localStorage.getItem('manoj_token_brands');
      return stored ? JSON.parse(stored) : ['Cement'];
    } catch {
      return ['Cement'];
    }
  });
  const [brandObjects, setBrandObjects] = useState([]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/brands/', {
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        if (response.ok) {
          const data = await response.json();
          const apiBrands = Array.isArray(data) ? data : (data.value || data.data || []);
          setBrandObjects(apiBrands);
          const brandNames = apiBrands.map(b => b.name);
          setBrands(brandNames);
          localStorage.setItem('manoj_token_brands', JSON.stringify(brandNames));
        }
      } catch (err) {
        console.error('Failed to fetch brands from API:', err);
      }
    };
    fetchBrands();
  }, []);
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [editingBrand, setEditingBrand] = useState(null);
  const [editBrandName, setEditBrandName] = useState('');

  const handleAddBrand = async (e) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const cleanName = newBrandName.trim();
    if (!brands.includes(cleanName)) {
      try {
        const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/brands/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true'
          },
          body: JSON.stringify({ name: cleanName })
        });

        if (response.ok) {
          const resJson = await response.json();
          const newBrandObj = resJson.data || resJson;
          setBrandObjects(prev => [...prev, newBrandObj]);

          const updated = [...brands, cleanName];
          setBrands(updated);
          localStorage.setItem('manoj_token_brands', JSON.stringify(updated));
          setNewBrandName('');
          showToast('Brand added successfully');
        } else {
          console.error('Failed to save brand to backend');
          showToast('Failed to add brand', 'error');
        }
      } catch (err) {
        console.error('Error posting brand to backend:', err);
        showToast('Error connecting to server', 'error');
      }
    } else {
      setNewBrandName('');
      showToast('Brand already exists', 'error');
    }
  };

  const handleSaveEditBrand = async (oldName) => {
    const cleanName = editBrandName.trim();
    if (!cleanName || cleanName === oldName) {
      setEditingBrand(null);
      return;
    }
    const bObj = brandObjects.find(b => b.name === oldName);
    if (bObj && bObj.id) {
      try {
        const response = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/brands/${bObj.id}/`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true'
          },
          body: JSON.stringify({ name: cleanName })
        });

        if (response.ok) {
          setBrandObjects(prev => prev.map(obj => obj.id === bObj.id ? { ...obj, name: cleanName } : obj));
          const updated = brands.map(b => b === oldName ? cleanName : b);
          setBrands(updated);
          localStorage.setItem('manoj_token_brands', JSON.stringify(updated));
          setEditingBrand(null);
          showToast('Brand updated successfully');
        } else {
          console.error('Failed to update brand on backend');
          showToast('Failed to update brand', 'error');
        }
      } catch (e) {
        console.error('Failed to update brand on backend', e);
        showToast('Error connecting to server', 'error');
      }
    } else {
      showToast('Brand ID not found for update', 'error');
    }
  };

  const handleDeleteBrand = (brandToRemove) => {
    toast((t) => (
      <div className="flex flex-col gap-2 p-1">
        <p className="text-sm font-bold text-slate-800">Are you sure you want to delete {brandToRemove}?</p>
        <div className="flex gap-2 justify-end mt-2">
          <button className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-600 transition-colors" onClick={async () => {
            toast.dismiss(t.id);
            const bObj = brandObjects.find(b => b.name === brandToRemove);
            if (bObj && bObj.id) {
              try {
                const response = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/brands/${bObj.id}/`, {
                  method: 'DELETE',
                  headers: { 'ngrok-skip-browser-warning': 'true' }
                });
                if (response.ok) {
                  const updated = brands.filter(b => b !== brandToRemove);
                  setBrands(updated);
                  localStorage.setItem('manoj_token_brands', JSON.stringify(updated));
                  setBrandObjects(prev => prev.filter(b => b.id !== bObj.id));
                  showToast('Brand deleted successfully');
                } else {
                  console.error('Failed to delete brand in backend');
                  showToast('Failed to delete brand', 'error');
                }
              } catch (e) {
                console.error('Failed to delete brand in backend', e);
                showToast('Error connecting to server', 'error');
              }
            } else {
              const updated = brands.filter(b => b !== brandToRemove);
              setBrands(updated);
              localStorage.setItem('manoj_token_brands', JSON.stringify(updated));
              setBrandObjects(prev => prev.filter(b => b.name !== brandToRemove));
              showToast('Local brand removed successfully');
            }
          }}>Delete</button>
          <button className="bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-300 transition-colors" onClick={() => toast.dismiss(t.id)}>Cancel</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const [toastNotif, setToastNotif] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const showToast = (msg, type = 'success') => {
    setToastNotif({ msg, type });
    setTimeout(() => setToastNotif(null), 2000);
  };

  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTokenId, setEditTokenId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isOtherVehicle, setIsOtherVehicle] = useState(false);
  const emptyForm = {
    paymentOption: 'cash', partyName: '', items: [{ brand: 'Cement', numberOfBags: '' }], deliveryLocation: '', truckNumber: '', dateTime: new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0], phoneNumber: '',
  };
  const [formData, setFormData] = useState(emptyForm);
  const set = (key) => (e) => setFormData((p) => ({ ...p, [key]: e.target.value }));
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

  const openEditModal = (token) => {
    setIsEditing(true);
    setEditTokenId(token.id);
    let parsedItems = [];
    if (token.brand && token.brand.includes('*')) {
      token.brand.split(',').forEach(str => {
        const match = str.trim().match(/(.*?) \* (\d+) bag/);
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
      deliveryLocation: token.deliveryLocation || '',
      truckNumber: token.truckNumber || '',
      dateTime: token.dateTime ? token.dateTime.split('T')[0] : '',
      phoneNumber: token.phoneNumber || '',
    });
    setIsOtherVehicle(!['TN 36 P 0132', 'TN 36 V 1270', 'TN 22 BJ 2799', 'TN 42 E 1408', 'OWN', ''].includes(token.truckNumber));
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const hasEmptyBags = formData.items.some(i => !i.numberOfBags);
    if (!formData.partyName || hasEmptyBags) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    const combinedBrand = formData.items.map(i => {
      const bName = (i.brand && i.brand.toLowerCase() !== 'cement') ? `${i.brand} Cement` : (i.brand || 'Cement');
      return `${bName} * ${i.numberOfBags} bag`;
    }).join(', ');
    const totalBags = formData.items.reduce((sum, i) => sum + parseInt(i.numberOfBags || 0, 10), 0);

    const apiPayload = {
      category_name: 'Cement',
      customer_name: formData.partyName + '||' + combinedBrand + '||' + (formData.phoneNumber || '') + '||' + (empRoleFallback || 'Admin') + '||' + (empNameFallback || 'Admin'),
      number_of_bags: totalBags,
      delivery_address: formData.deliveryLocation || null, truck_number: formData.truckNumber || '',
      delivery_date: formData.dateTime ? formData.dateTime.split('T')[0] : new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0],
      payment_type: formData.paymentOption === 'credit' ? 'online' : formData.paymentOption,
      phone: formData.phoneNumber || '',
    };

    if (isEditing) {
      apiPayload.id = editTokenId;
      apiPayload.action = 'edit';
    }

    try {
      let url = 'https://refined-alone-causing.ngrok-free.dev/inventory/bulk-orders/';
      let method = 'POST';

      if (isEditing) {
        url = 'https://refined-alone-causing.ngrok-free.dev/inventory/edit-bulk-order/';
        method = 'PUT';
      }

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true', 'Accept': 'application/json' },
        body: JSON.stringify(apiPayload),
      });
      if (res.ok) {
        if (isEditing) {
          setTokens(prev => prev.map(t => String(t.id) === String(editTokenId) ? {
            ...t, partyName: formData.partyName, brand: combinedBrand, numberOfBags: totalBags,
            deliveryLocation: formData.deliveryLocation, truckNumber: formData.truckNumber, dateTime: formData.dateTime,
            paymentOption: formData.paymentOption, contactNumber: formData.phoneNumber || '',
          } : t));
          setShowEditModal(false);
          showToast('Token updated successfully');
        } else {
          const result = await res.json();
          const newApiOrder = result.data || result;
          const newTokenStr = newApiOrder.id ? `MS${String(newApiOrder.id).padStart(3, '0')}` : 'MS' + Date.now().toString().slice(-3);

          const newToken = {
            id: newApiOrder.id || Date.now().toString(),
            tokenNumber: newTokenStr,
            partyName: formData.partyName,
            employeeName: empNameFallback,
            employeeRole: empRoleFallback,
            brand: combinedBrand,
            numberOfBags: totalBags,
            deliveryLocation: formData.deliveryLocation,
            truckNumber: formData.truckNumber,
            dateTime: formData.dateTime,
            paymentOption: formData.paymentOption,
            contactNumber: formData.phoneNumber || '',
            date: new Date().toISOString(),
            status: 'Pending',
          };
          setTokens(prev => [newToken, ...prev]);
          setShowEditModal(false);
          showToast('Token created successfully');
        }
      } else {
        showToast(`Failed to ${isEditing ? 'update' : 'create'} token.`, 'error');
      }
    } catch (err) {
      showToast(`Network error while ${isEditing ? 'updating' : 'creating'} token.`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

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

  const handleDirectPrint = async (bill) => {
    if (isPrinting) return;
    setIsPrinting(true);
    try {
      const ESC = '\x1b';
      const GS = '\x1d';
      const INIT = ESC + '@';
      const BOLD_ON = ESC + 'E' + '\x01';
      const BOLD_OFF = ESC + 'E' + '\x00';
      const CENTER = ESC + 'a' + '\x01';
      const LEFT = ESC + 'a' + '\x00';
      const CUT = GS + 'V' + '\x41' + '\x00';

      let text = INIT;
      text += CENTER + BOLD_ON + "MANOJ STEELS\n" + BOLD_OFF;
      text += "66/A, Thiru-vi-ka industrial estate\nGuindy, Chennai - 32\n";
      text += "Ph: 22500858, 22501099, 9841029306\n";
      text += "------------------------------------------------\n";
      text += LEFT;
      text += `Party Name: ${bill.partyName || 'Customer'}\n`;
      text += `Phone: ${bill.phoneNumber || bill.contactNumber || bill.phone || '-'}\n`;
      text += `Date: ${new Date().toLocaleString('en-IN')}\n`;
      text += `Payment: ${(bill.paymentOption || bill.paymentType || 'CREDIT').toUpperCase()}\n`;
      text += "------------------------------------------------\n";

      text += "Product                     Qty      Rate\n";
      text += "------------------------------------------------\n";
      if (bill.items && bill.items.length > 0) {
        bill.items.forEach(item => {
          const name = (item.name || item.product_name || 'Product').substring(0, 24).padEnd(24);
          const qty = String(item.quantity || item.qty || 1).padStart(5);
          const unit = item.unitPrice ?? (item.totalPrice ? item.totalPrice / (item.quantity || item.qty || 1) : 0);
          const rate = String(unit > 0 ? unit : '-').padStart(10);
          text += `${name} ${qty} ${rate}\n`;
        });
      } else {
        const brandsStr = bill.brand || 'Cement';
        const brandList = brandsStr.includes(',') ? brandsStr.split(',') : [brandsStr];
        brandList.forEach(b => {
          const parts = b.trim().split('*');
          let bName = parts[0] ? parts[0].trim() : 'Cement';
          let bQty = parts[1] ? parts[1].replace(/bag/i, '').trim() : (bill.numberOfBags || 0);
          const name = bName.substring(0, 24).padEnd(24);
          const qty = String(bQty).padStart(5);
          const rate = "-".padStart(10);
          text += `${name} ${qty} ${rate}\n`;
        });
      }

      text += "------------------------------------------------\n";
      if (bill.totalAmount) {
        text += BOLD_ON + `Grand Total: Rs ${bill.totalAmount.toLocaleString()}\n` + BOLD_OFF;
      }

      text += CENTER + "\nGoods once sold cannot be returned.\n";
      text += "~ Manoj Steels ~\n\n\n\n";
      text += CUT;

      const response = await fetch('http://192.168.1.87:9100/', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        mode: 'no-cors',
        body: text,
      });
      showToast('Receipt sent to printer automatically!');
      setTimeout(() => { window.location.reload(); }, 1500);
    } catch (error) {
      console.error('Direct print error:', error);
      showToast('Printer error. Ensure you are on the same WiFi network.', 'error');
      setIsPrinting(false);
    }
  };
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

  useEffect(() => {
    const fetchTokens = async () => {
      try {
        const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/bulk-orders/', {
          cache: 'no-store',
          headers: { 'ngrok-skip-browser-warning': 'true', 'Accept': 'application/json' },
        });
        if (response.ok) {
          const data = await response.json();
          const apiTokens = Array.isArray(data) ? data : (data.value || []);

          const formattedTokens = apiTokens.map(t => {
            const rawTruck = (t.truck_number || '').replace(/^\[(CREDIT|CASH|ONLINE|credit|cash|online)\]/i, '').trim();
            const payType = t.payment_type === 'online' ? 'credit' : (t.payment_type || 'cash');

            let finalPartyName = t.customer_name || 'Customer';
            let finalBrand = t.category_name || 'Cement';
            let finalEmployeeName = '';
            let finalEmployeeRole = 'Customer';
            let finalPhone = t.phone || '';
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

            finalPhone = (t.phone && t.phone !== finalEmployeeName) ? t.phone : (parsedPhone || '');
            if (finalPhone === '1234567890') finalPhone = '';

            return {
              id: t.id,
              tokenNumber: t.id ? `MS${String(t.id).padStart(3, '0')}` : t.id,
              partyName: finalPartyName,
              employeeName: finalEmployeeName,
              employeeRole: finalEmployeeRole,
              contactNumber: finalPhone,
              phoneNumber: finalPhone,
              numberOfBags: t.number_of_bags || 0,
              brand: finalBrand,
              deliveryLocation: t.delivery_address || '',
              truckNumber: rawTruck,
              paymentOption: payType,
              date: t.created_at || new Date().toISOString(),
              deliveryDate: t.delivery_date || '',
              status: t.status || 'Pending'
            };
          }).sort((a, b) => new Date(b.date) - new Date(a.date));

          setTokens(formattedTokens);
        }
      } catch (err) {
        console.error('Failed to fetch tokens:', err);
      }
    };
    fetchTokens();
  }, []);

  const saveTokens = (updated) => {
    setTokens(updated);
  };

  const handleStatusChange = (tokenId, newStatus) => {
    const updated = tokens.map(t =>
      String(t.id) === String(tokenId) ? { ...t, status: newStatus } : t
    );
    saveTokens(updated);
  };

  const handleCompleteToken = async (tokenId) => {
    try {
      const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/complete-bulk-order/', {
        method: 'POST',
        headers: { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: tokenId })
      });
      if (response.ok) {
        setTokens(prev => prev.map(t => String(t.id) === String(tokenId) ? { ...t, status: 'Delivered' } : t));
        showToast('Token completed successfully');
      } else {
        showToast('Failed to complete token on server.', 'error');
      }
    } catch (err) {
      console.error('Complete Error:', err);
      showToast('Network error while completing token.', 'error');
    }
  };

  const handleCancelToken = async (tokenId) => {
    toast((t) => (
      <div className="flex flex-col gap-2 p-1">
        <p className="text-sm font-bold text-slate-800">Are you sure you want to cancel this token?</p>
        <div className="flex gap-2 justify-end mt-2">
          <button className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-600 transition-colors" onClick={async () => {
            toast.dismiss(t.id);
            try {
              const payload = { id: tokenId };
              const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/cancel-bulk-order/', {
                method: 'POST',
                headers: { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
              });
              if (response.ok) {
                setTokens(prev => prev.map(tk => String(tk.id) === String(tokenId) ? { ...tk, status: 'Cancelled' } : tk));
                showToast('Token cancelled successfully');
              } else {
                showToast('Failed to cancel token on server.', 'error');
              }
            } catch (err) {
              console.error('Cancel Error:', err);
              showToast('Network error while cancelling token.', 'error');
            }
          }}>Cancel Token</button>
          <button className="bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-300 transition-colors" onClick={() => toast.dismiss(t.id)}>Back</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const handleDelete = async (tokenId) => {
    toast((t) => (
      <div className="flex flex-col gap-2 p-1">
        <p className="text-sm font-bold text-slate-800">Delete this token?</p>
        <div className="flex gap-2 justify-end mt-2">
          <button className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-600 transition-colors" onClick={async () => {
            toast.dismiss(t.id);
            try {
              const response = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/bulk-orders/${tokenId}/`, {
                method: 'DELETE',
                headers: { 'ngrok-skip-browser-warning': 'true' }
              });
              if (response.ok) {
                const updated = tokens.filter(tk => String(tk.id) !== String(tokenId));
                saveTokens(updated);
                showToast('Token deleted successfully');
              } else {
                showToast('Failed to delete token.', 'error');
              }
            } catch (e) {
              console.error('Delete failed', e);
              showToast('Network error while deleting token.', 'error');
            }
          }}>Delete</button>
          <button className="bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-300 transition-colors" onClick={() => toast.dismiss(t.id)}>Cancel</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const dateFilteredTokens = tokens.filter(t => {
    if (!t.date) return false;
    const tDate = new Date(t.date);
    const sDate = new Date(selectedDate);
    return tDate.getDate() === sDate.getDate() && tDate.getMonth() === sDate.getMonth() && tDate.getFullYear() === sDate.getFullYear();
  });

  const todayTokens = dateFilteredTokens.filter(t => (t.status || '').toLowerCase() !== 'cancelled' && (t.status || '').toLowerCase() !== 'delivered' && (t.status || '').toLowerCase() !== 'completed');
  const pendingTokensList = tokens.filter(t => { const s = (t.status || '').toLowerCase(); return s !== 'delivered' && s !== 'completed' && s !== 'cancelled'; });
  const deliveredTokensList = tokens.filter(t => { const s = (t.status || '').toLowerCase(); return s === 'delivered' || s === 'completed'; });
  const cancelledTokensList = tokens.filter(t => (t.status || '').toLowerCase() === 'cancelled');

  const displayTokens = (() => {
    if (activeFilter === 'pending') return pendingTokensList;
    if (activeFilter === 'deliver') return deliveredTokensList;
    if (activeFilter === 'cancel') return cancelledTokensList;
    if (activeFilter === 'date') return dateFilteredTokens;
    return todayTokens;
  })();

  return (
    <div className="bg-white min-h-screen pt-20 pb-20">
      <AnimatePresence>
        {toastNotif && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold tracking-wide ${toastNotif.type === 'error'
              ? 'bg-red-600 text-white shadow-red-500/30'
              : 'bg-green-600 text-white shadow-green-500/30'
              }`}
          >
            {toastNotif.type === 'error' ? <XCircle size={18} /> : <CheckCircle size={18} />}
            {toastNotif.msg}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="px-4 md:px-6 w-full">
        {/* Back Button */}
        <button
          onClick={() => { navigate('/orders'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        {/* Header + Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 md:gap-8">
          <div>
            <div className="flex items-center gap-4 mb-2 md:mb-4">
              <ClipboardList size={40} className="text-blue-600 hidden md:block" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                TOKEN BOOKINGS
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Review and manage your token bookings efficiently
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {displayTokens.length > 0 && (
              <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-xl flex items-center gap-2 shadow-sm font-bold text-sm border border-blue-100 h-[48px]">
                <FileText size={16} />
                <span>{displayTokens.length} Token{displayTokens.length !== 1 ? 's' : ''}</span>
              </div>
            )}
            <button
              onClick={() => setShowBrandModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 py-3 flex items-center gap-2 shadow-md transition-colors h-[48px]"
            >
              <Tag size={18} /> Add Brand
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-200 mb-6 w-full" />

        <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2 custom-scrollbar flex-wrap">
          {[
            { key: 'today', label: 'Today', count: todayTokens.length, color: 'blue' },
            { key: 'pending', label: 'Pending', count: pendingTokensList.length, color: 'yellow' },
            { key: 'cancel', label: 'Cancelled', count: cancelledTokensList.length, color: 'red' },
            { key: 'deliver', label: 'Completed', count: deliveredTokensList.length, color: 'green' },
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

          {/* Date Picker Filter */}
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
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4"
            >
              <AnimatePresence mode="popLayout">
                {displayTokens.map((token, idx) => {
                  const bags = token.items ? token.items.reduce((s, i) => s + (i.quantity || i.qty || 1), 0) : token.numberOfBags;
                  const product = token.items
                    ? (token.items.length === 1 ? token.items[0]?.name : 'Multiple Items')
                    : (token.brand ? token.brand : (token.selectedCategories ? token.selectedCategories.join(', ') : 'Cement'));
                  const isCompleted = token.status === 'Delivered' || token.status === 'Completed';

                  return (
                    <motion.div
                      key={token.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.04 }}
                      className={`bg-white rounded-[16px] shadow-sm border-2 p-4 flex flex-col gap-2 transition-all hover:-translate-y-1 hover:shadow-md ${(token.status || '').toLowerCase() === 'cancelled'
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
                            <span className="text-[15px] font-bold text-slate-800 leading-tight">
                              {token.partyName || 'Customer'}
                            </span>
                            {token.tokenNumber && token.tokenNumber !== token.id && (
                              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 rounded">
                                {token.tokenNumber}
                              </span>
                            )}
                          </div>
                          {/* Phone — only for Credit tokens */}
                          {((token.paymentOption || '').toLowerCase() === 'credit') && (token.contactNumber || token.phoneNumber) && (
                            <div className="flex items-center gap-1 text-[12px] font-bold text-slate-600 mt-0.5">
                              <Phone size={12} className="text-purple-400" />
                              <span className="text-purple-600">{token.contactNumber || token.phoneNumber}</span>
                            </div>
                          )}
                          {/* Payment badge */}
                          {((token.paymentOption || '').toLowerCase() === 'cash') && (
                            <div className="mt-0.5">
                              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">Cash</span>
                            </div>
                          )}
                          {((token.paymentOption || '').toLowerCase() === 'credit') && (
                            <div className="mt-0.5">
                              <span className="text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-md">Credit</span>
                            </div>
                          )}
                          <span className="text-[11px] text-blue-600 mt-1.5 font-medium">Token ID: {token.id}</span>
                          {token.deliveryLocation && (
                            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 mt-1">
                              <MapPin size={10} className="text-red-500 fill-red-500 shrink-0" />
                              <span className="truncate max-w-[150px]">{token.deliveryLocation}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <StatusSelect
                            status={token.status}
                            onChange={(e) => handleStatusChange(token.id, e.target.value)}
                          />
                        </div>
                      </div>

                      {/* Items List */}
                      <div className="mt-3 pl-1 mb-1 space-y-1.5 flex-1">
                        <div className="text-[13px] font-bold text-slate-800">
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
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400 text-[18px] leading-none mb-1">•</span>
                              <span className="truncate max-w-[140px]">{(token.brand && token.brand.toLowerCase() !== 'cement' && !token.brand.toLowerCase().includes('multiple')) ? `${token.brand} Cement` : token.brand}</span>
                              <span className="shrink-0 text-blue-600 font-black text-[12px]">x {token.numberOfBags || 0} Bags</span>
                            </div>
                          )}
                        </div>
                        {token.truckNumber && (
                          <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mt-1">
                            <Truck size={10} className="text-slate-400" />
                            {token.truckNumber}
                          </div>
                        )}
                      </div>

                      {/* Date row */}
                      <div className="flex justify-end items-center mt-1">
                        <div className="text-[11px] font-semibold text-slate-400">
                          {new Date(token.date).toLocaleDateString('en-IN')}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-1 flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
                        {token.status !== 'Completed' && token.status !== 'Delivered' && token.status !== 'Cancelled' && (
                          <button
                            onClick={() => handleCompleteToken(token.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-all min-w-[80px]"
                          >
                            <CheckCircle size={13} /> Complete
                          </button>
                        )}
                      </div>

                      {/* View Bill Button */}
                      <button
                        onClick={() => handleBillOpen(token)}
                        className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-all"
                      >
                        <FileText size={14} /> View Bill
                      </button>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      {/* ══ Edit/Create Token Modal ══ */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={() => setShowEditModal(false)}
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
              <div style={{ background: 'linear-gradient(135deg,#1d4ed8,#2563eb)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Sparkles size={20} color="#fff" />
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 18, color: '#fff', fontFamily: 'Inter, sans-serif' }}>{isEditing ? 'Edit Token' : 'Create Token'}</div>
                    <div style={{ fontSize: 12, color: '#bfdbfe', marginTop: 2 }}>{isEditing ? 'Update the dispatch details below' : 'Enter dispatch details for new token'}</div>
                  </div>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, maxHeight: '70vh', overflowY: 'auto' }}>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 800, color: '#1e293b', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 10 }}>Payment Type</label>
                  <div style={{ display: 'flex', gap: 12 }}>
                    {[{ key: 'cash', label: 'Cash', Icon: Banknote }, { key: 'credit', label: 'Credit', Icon: CreditCard }].map(({ key, label, Icon }) => (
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
                        <Icon size={16} /> {label}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

                <Field icon={User} label="Customer / Party Name" iconColor="#2563eb">
                  <input type="text" required placeholder="e.g. Rajan Constructions" value={formData.partyName} onChange={set('partyName')} style={inputStyle} />
                </Field>

                {formData.paymentOption === 'credit' && (
                  <Field icon={Phone} label="Contact Phone Number" iconColor="#7c3aed" optional>
                    <input type="tel" placeholder="e.g. 98765 43210" value={formData.phoneNumber} onChange={set('phoneNumber')} style={inputStyle} />
                  </Field>
                )}

                <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,#e5e7eb,transparent)' }} />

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

                <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
                  <button
                    type="button" onClick={() => setShowEditModal(false)}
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
                    {submitting ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Processing...</> : <><Sparkles size={18} /> {isEditing ? 'Update Token' : 'Create Token'} <ArrowRight size={18} /></>}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ Create Brand Modal ══ */}
      <AnimatePresence>
        {showBrandModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowBrandModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Tag size={20} className="text-white" />
                  <div>
                    <h3 className="font-black text-white text-lg">Add New Brand</h3>
                  </div>
                </div>
                <button onClick={() => setShowBrandModal(false)} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleAddBrand} className="p-6">
                <div className="mb-4">
                  <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-widest block mb-2">Brand Name</label>
                  <input
                    type="text" autoFocus
                    placeholder="e.g. Ramco, Ultratech, JSW"
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-slate-200 focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-bold outline-none transition-colors"
                  />
                </div>
                {brands.length > 0 && (
                  <div className="mb-6">
                    <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-widest block mb-2">Existing Brands</label>
                    <div className="max-h-36 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-2 flex flex-col gap-1.5 custom-scrollbar">
                      {brands.map((b, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-100 shadow-sm">
                          {editingBrand === b ? (
                            <div className="flex items-center gap-2 w-full">
                              <input
                                type="text"
                                value={editBrandName}
                                onChange={e => setEditBrandName(e.target.value)}
                                className="flex-1 bg-slate-50 border border-slate-300 rounded px-2 py-1 text-sm outline-none focus:border-blue-500 font-bold text-slate-800"
                                autoFocus
                              />
                              <button type="button" onClick={() => handleSaveEditBrand(b)} className="text-green-600 hover:text-green-700 p-1 bg-green-50 rounded"><Check size={16} /></button>
                              <button type="button" onClick={() => setEditingBrand(null)} className="text-slate-400 hover:text-slate-600 p-1 bg-slate-100 rounded"><X size={16} /></button>
                            </div>
                          ) : (
                            <>
                              <span className="text-sm font-bold text-slate-700">{b}</span>
                              <div className="flex items-center gap-2">
                                <button type="button" onClick={() => { setEditingBrand(b); setEditBrandName(b); }} className="text-blue-500 hover:text-blue-700 transition-colors p-1" title="Edit Brand">
                                  <Edit2 size={15} />
                                </button>
                                <button type="button" onClick={() => handleDeleteBrand(b)} className="text-red-400 hover:text-red-600 transition-colors p-1" title="Delete Brand">
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowBrandModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors">Close</button>
                  <button type="button" onClick={handleAddBrand} disabled={!newBrandName.trim()} className="flex-[2] py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-md shadow-blue-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Save Brand</button>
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

              <div className="flex-1 overflow-y-auto print:overflow-visible flex justify-center items-start">
                <div className="bg-white flex flex-col relative overflow-hidden w-full">
                  <div className="p-5 pt-6 pb-5">
                    <div className="text-center mb-4">
                      <img src={logo} alt="Logo" className="h-[40px] w-auto object-contain mx-auto" />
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
                          {new Date(showBill.date || new Date()).toLocaleString('en-IN', {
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
                          (() => {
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
                          })()
                        )}
                      </div>
                    </div>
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










