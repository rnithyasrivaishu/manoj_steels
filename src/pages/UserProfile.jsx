import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Package, Settings, HelpCircle, LogOut, ChevronRight, User, Phone, Lock, Calendar, MapPin, Truck, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showMyOrders, setShowMyOrders] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  
  // Using currentUser from localStorage
  const [currentUser, setCurrentUser] = useState({ name: 'User', phone: '', role: '', address: '' });
  const [settingsForm, setSettingsForm] = useState({ mobile: '', password: '' });
  const [tokens, setTokens] = useState([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const savedRole = localStorage.getItem('userRole') || 'Customer';
    if (savedUser) {
      const u = JSON.parse(savedUser);

      const name =
        u.name || u.full_name || u.fullname ||
        u.customer_name || u.employee_name || u.username || 'User';

      const phone =
        u.phone || u.mobile || u.mobile_number || u.phone_number || '';

      const role = u.role || savedRole;

      const address =
        u.address || u.location || u.city || '';

      setCurrentUser({ name, phone, role, address });
      setSettingsForm({ mobile: phone, password: u.password || '' });
    }
  }, []);

  // Auto-open My Orders if navigated from Cart
  useEffect(() => {
    if (location.state?.openOrders) {
      setShowMyOrders(true);
      const saved = localStorage.getItem('manoj_tokens');
      if (saved) {
        // Only show tokens relevant to this user if needed, but for now we show all stored locally or adjust as needed
        setTokens(JSON.parse(saved));
      }
    }
  }, [location.state]);

  useEffect(() => {
    const savedTokens = localStorage.getItem('manoj_tokens');
    if (savedTokens) {
      setTokens(JSON.parse(savedTokens));
    }
  }, [showMyOrders]);

  const handleDownloadToken = (token) => {
    const isCartOrder = !!token.party;
    let lines;
    if (isCartOrder) {
      const total = (token.items || []).reduce((s, i) => s + (i.price || 0) * (i.qty || 1), 0);
      lines = [
        '╔══════════════════════════════╗',
        '║        CART ORDER RECEIPT    ║',
        '╚══════════════════════════════╝',
        '',
        `Order ID   : ${token.id}`,
        `Date       : ${new Date(token.date).toLocaleString('en-IN')}`,
        `Status     : ${token.status || 'Pending'}`,
        '',
        '── PARTY DETAILS ─────────────',
        `Name       : ${token.party?.name || 'N/A'}`,
        `Phone      : ${token.party?.phone || 'Walk-in'}`,
        '',
        '── ITEMS ─────────────────────',
        ...(token.items || []).map((item, i) =>
          `${i+1}. ${item.brand || ''} ${item.name}  |  ${item.qty} Bags  |  Rs.${((item.price||0)*(item.qty||1)).toLocaleString()}`
        ),
        '',
        `TOTAL      : Rs.${total.toLocaleString()}`,
      ];
    } else {
      lines = [
        '╔══════════════════════════════╗',
        '║   BULK ORDER TOKEN RECEIPT  ║',
        '╚══════════════════════════════╝',
        '',
        `Token ID         : ${token.id}`,
        `Date             : ${new Date(token.date).toLocaleString('en-IN')}`,
        `Status           : ${token.status || 'Pending'}`,
        '',
        '── ORDER DETAILS ─────────────',
        `Categories       : ${(token.selectedCategories || []).join(', ') || 'N/A'}`,
        `Number of Bags   : ${token.numberOfBags || 'N/A'}`,
        `Delivery Location: ${token.deliveryLocation || 'N/A'}`,
        `Truck Number     : ${token.truckNumber || 'Not provided'}`,
        `Delivery Date    : ${token.preferredDeliveryDate || 'N/A'}`,
        `Payment Type     : ${token.paymentType || 'N/A'}`,
      ];
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isCartOrder ? 'Order' : 'Token'}_${token.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    localStorage.removeItem('currentUser');
    window.location.replace('/login');
  };

  const handleNav = (route) => {
    if (route === 'My Orders') {
      setShowMyOrders(true);
    } else if (route === 'Account Settings') {
      setShowAccountSettings(true);
    } else {
      alert(`Navigate to ${route} - Page coming soon!`);
    }
  };

  const handleSettingsUpdate = (e) => {
    e.preventDefault();
    alert('Account settings updated successfully!');
    setShowAccountSettings(false);
  };

  return (
    <div className="bg-white min-h-screen pt-20 pb-24 font-sans relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-start mb-8 gap-4">
          {/* Back Button */}
          <button 
            onClick={() => {
              navigate(-1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-industrial-accent hover:text-industrial-accentDark transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-white border-2 border-industrial-accent/20 flex items-center justify-center group-hover:bg-industrial-accent group-hover:text-white transition-all shadow-sm">
              <ChevronLeft size={16} strokeWidth={4} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
          </button>

          <div className="flex items-center gap-3">
            <User size={28} className="text-industrial-accent" />
            <h1 className="text-2xl md:text-3xl font-display font-extrabold text-industrial-accent leading-none">
              PROFILE
            </h1>
          </div>
          <div className="h-px bg-slate-200 w-full" />
        </div>
      </div>

      <div className="w-full max-w-md mx-auto px-5">
        {/* Profile Card (All in one border) */}
        <div className="bg-white border-2 border-blue-400 rounded-3xl p-6 shadow-sm flex flex-col items-center mb-8">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4 shadow-sm border-4 border-white">
            <User size={40} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">{currentUser.name}</h2>
          
          <div className="mt-8 w-full space-y-4">
             <div className="flex items-center gap-4">
               <Phone size={20} className="text-blue-500" />
               <div>
                 <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Phone</p>
                 <p className="text-gray-800 font-bold">{currentUser.phone || 'N/A'}</p>
               </div>
             </div>
             
             <div className="w-full h-px bg-gray-100"></div>

             <div className="flex items-center gap-4">
               <User size={20} className="text-blue-500" />
               <div>
                 <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Role</p>
                 <p className="text-gray-800 font-bold capitalize">{currentUser.role}</p>
               </div>
             </div>

             <div className="w-full h-px bg-gray-100"></div>

             <div className="flex items-center gap-4">
               <MapPin size={20} className="text-blue-500" />
               <div>
                 <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Location</p>
                 <p className="text-gray-800 font-bold">{currentUser.address || 'Not Provided'}</p>
               </div>
             </div>
          </div>
        </div>

        {/* Menu Sections (Static) */}
        <div className="space-y-3 mb-8">
          
          {/* My Orders */}
          <div className="w-full bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <Package size={20} className="text-blue-600" />
              </div>
              <span className="text-gray-800 font-semibold text-[16px]">My Orders</span>
            </div>
          </div>

          {/* Account Settings */}
          <div className="w-full bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <Settings size={20} className="text-gray-600" />
              </div>
              <span className="text-gray-800 font-semibold text-[16px]">Account Settings</span>
            </div>
          </div>

          {/* Help & Support */}
          <div className="w-full bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                <HelpCircle size={20} className="text-green-600" />
              </div>
              <span className="text-gray-800 font-semibold text-[16px]">Help & Support</span>
            </div>
          </div>

        </div>

        {/* Logout Button */}
        <button 
          onClick={handleLogout}
          className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-2xl p-4 flex items-center justify-center gap-3 transition-colors border border-red-100"
        >
          <LogOut size={20} />
          <span className="text-[16px]">Logout</span>
        </button>

      </div>

      {/* My Orders / Tokens Modal View */}
      <AnimatePresence>
        {showMyOrders && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-50 bg-gray-50 flex flex-col"
          >
            {/* Modal Header */}
            <div className="bg-blue-600 text-white px-4 py-4 flex items-center shadow-md">
              <button onClick={() => setShowMyOrders(false)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                <ChevronLeft size={24} />
              </button>
              <h1 className="flex-1 text-center text-xl font-bold pr-8">My Orders</h1>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {tokens.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <Package size={60} className="mb-4 opacity-50" />
                  <p className="text-lg font-medium">No orders found</p>
                </div>
              ) : (
                tokens.map((token, idx) => {
                  const isCartOrder = !!token.party;

                  return (
                    <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                      {/* Header Row */}
                      <div className="flex justify-between items-center px-4 py-3 bg-slate-50 border-b border-gray-100">
                        <div>
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                            isCartOrder ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {isCartOrder ? 'Cart Order' : 'Bulk Token'}
                          </span>
                          <div className="text-base font-black text-gray-900 mt-0.5">{token.id}</div>
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Calendar size={9} />
                            {new Date(token.date).toLocaleString('en-IN')}
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                          token.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                          token.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                          token.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {token.status || 'Pending'}
                        </span>
                      </div>

                      {/* Cart Order Layout */}
                      {isCartOrder ? (
                        <div className="px-4 py-3 space-y-3">
                          {/* Party Info */}
                          <div className="flex items-center gap-2 bg-blue-50 rounded-xl px-3 py-2">
                            <User size={14} className="text-blue-600 shrink-0" />
                            <div>
                              <div className="text-blue-700 font-bold text-sm">{token.party.name}</div>
                              {!token.party.isWalkIn && (
                                <div className="text-blue-500 text-[11px] flex items-center gap-1">
                                  <Phone size={10} /> {token.party.phone}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Items compact grid */}
                          <div className="grid grid-cols-1 gap-1">
                            {(token.items || []).map((item, i) => (
                              <div key={i} className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
                                <div>
                                  <span className="text-blue-600 font-bold text-[11px]">{item.brand} </span>
                                  <span className="text-gray-700 text-[12px] font-medium">{item.name}</span>
                                </div>
                                <div className="text-right">
                                  <div className="text-gray-400 text-[10px]">{item.qty} Bags</div>
                                  <div className="text-gray-800 font-bold text-[12px]">₹{((item.price || 0) * (item.qty || 1)).toLocaleString()}</div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Total */}
                          <div className="flex justify-between items-center bg-blue-600 rounded-xl px-3 py-2">
                            <span className="text-white font-bold text-sm">Total</span>
                            <span className="text-white font-black text-base">
                              ₹{(token.items || []).reduce((s, i) => s + (i.price || 0) * (i.qty || 1), 0).toLocaleString()}
                            </span>
                          </div>

                          {/* Download */}
                          <button
                            onClick={() => handleDownloadToken(token)}
                            className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl py-2 text-[12px] transition-colors"
                          >
                            <Download size={13} /> Download Receipt
                          </button>
                        </div>
                      ) : (
                        /* Bulk Token — compact grid */
                        <div className="px-4 py-3 space-y-3">
                          {/* Categories */}
                          {(token.selectedCategories || []).length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {token.selectedCategories.map((cat, ci) => (
                                <span key={ci} className="bg-blue-50 text-blue-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-blue-100">{cat}</span>
                              ))}
                            </div>
                          )}

                          {/* Details 3-col grid */}
                          <div className="grid grid-cols-3 gap-2">
                            <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
                              <div className="text-[9px] font-bold text-gray-400 uppercase mb-0.5">Bags</div>
                              <div className="text-[13px] font-black text-gray-800">{token.numberOfBags || '—'}</div>
                            </div>
                            <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
                              <div className="text-[9px] font-bold text-gray-400 uppercase mb-0.5">Payment</div>
                              <div className="text-[10px] font-bold text-gray-800 truncate">{token.paymentType || '—'}</div>
                            </div>
                            <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
                              <div className="text-[9px] font-bold text-gray-400 uppercase mb-0.5">Del. Date</div>
                              <div className="text-[10px] font-bold text-gray-800">
                                {token.preferredDeliveryDate
                                  ? new Date(token.preferredDeliveryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
                                  : '—'}
                              </div>
                            </div>
                            <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100 col-span-3">
                              <div className="text-[9px] font-bold text-gray-400 uppercase mb-0.5 flex items-center gap-1"><Truck size={9}/> Truck</div>
                              <div className="text-[11px] font-bold text-gray-800">{token.truckNumber || 'Not provided'}</div>
                            </div>
                            <div className="bg-blue-50 rounded-xl px-3 py-2 border border-blue-100 col-span-3">
                              <div className="text-[9px] font-bold text-blue-400 uppercase mb-0.5 flex items-center gap-1"><MapPin size={9}/> Location</div>
                              <div className="text-[11px] font-semibold text-blue-800 leading-snug">{token.deliveryLocation || '—'}</div>
                            </div>
                          </div>

                          {/* Download */}
                          <button
                            onClick={() => handleDownloadToken(token)}
                            className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl py-2 text-[12px] transition-colors"
                          >
                            <Download size={13} /> Download Token Receipt
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Account Settings Modal */}
      <AnimatePresence>
        {showAccountSettings && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-50 bg-gray-50 flex flex-col"
          >
            <div className="bg-blue-600 text-white px-4 py-4 flex items-center shadow-md">
              <button onClick={() => setShowAccountSettings(false)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                <ChevronLeft size={24} />
              </button>
              <h1 className="flex-1 text-center text-xl font-bold pr-8">Account Settings</h1>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <form onSubmit={handleSettingsUpdate} className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 space-y-5 max-w-lg mx-auto">
                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Mobile Number</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Phone size={18} className="text-blue-500 mr-3" />
                    <input 
                      type="tel" 
                      required
                      className="w-full bg-transparent outline-none text-black text-[15px] font-medium"
                      value={settingsForm.mobile}
                      onChange={(e) => setSettingsForm({...settingsForm, mobile: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Password</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Lock size={18} className="text-blue-500 mr-3" />
                    <input 
                      type="text" 
                      required
                      className="w-full bg-transparent outline-none text-black text-[15px] font-medium tracking-widest"
                      value={settingsForm.password}
                      onChange={(e) => setSettingsForm({...settingsForm, password: e.target.value})}
                    />
                  </div>
                </div>
                
                <button 
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-[48px] flex items-center justify-center shadow-md transition-colors mt-6 text-[16px]"
                >
                  Save Changes
                </button>
              </form>
              
              <div className="mt-8 max-w-lg mx-auto">
                <button 
                  onClick={handleLogout}
                  className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-2xl p-4 flex items-center justify-center gap-3 transition-colors border border-red-100 shadow-sm"
                >
                  <LogOut size={20} />
                  <span className="text-[16px]">Logout</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfile;
