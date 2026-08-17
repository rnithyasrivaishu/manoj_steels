import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Package, Settings, HelpCircle, LogOut, ChevronRight, User, Phone, Lock, Calendar, MapPin, Truck, Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showMyOrders, setShowMyOrders] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const [currentUser, setCurrentUser] = useState({ name: 'User', phone: '', role: '', address: '' });
  const [settingsForm, setSettingsForm] = useState({ mobile: '', password: '' });
  const [adminLoginForm, setAdminLoginForm] = useState({ mobile: '', password: '' });
  const [tokens, setTokens] = useState([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const savedRole = localStorage.getItem('userRole') || 'Customer';
    const adminViewMode = sessionStorage.getItem('adminViewMode') || 'admin';
    if (savedUser) {
      const u = JSON.parse(savedUser);
      const baseRole = savedRole || u.role || 'Customer';

      let name = u.name || u.full_name || u.fullname || u.username || u.customer_name || u.employee_name;
      if (baseRole === 'Admin') {
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        // Find the specific admin if multiple exist, else fallback to first admin
        let adminRecord = registeredUsers.find(r => r.role === 'Admin' && (r.phone === (u.phone || u.mobile) || r.mobile === (u.phone || u.mobile)));
        if (!adminRecord) adminRecord = registeredUsers.find(r => r.role === 'Admin');

        name = name || (adminRecord && (adminRecord.name || adminRecord.full_name || adminRecord.fullname || adminRecord.username || adminRecord.customer_name || adminRecord.employee_name)) || 'Admin';

        if (adminRecord && !u.address) {
          u.address = adminRecord.address || adminRecord.location || adminRecord.city || '';
        }
      } else {
        name = name || 'User';
      }

      const phone = u.phone || u.mobile || u.mobile_number || u.phone_number || '';
      // If Admin is viewing in employee mode, show that clearly
      const displayRole = (baseRole === 'Admin' && adminViewMode === 'employee')
        ? 'Admin (Employee View)'
        : baseRole;
      const address = u.address || u.location || u.city || '';
      setCurrentUser({ name, phone, role: displayRole, address });
      setSettingsForm({ mobile: phone, password: u.password || '' });

      // Async fetch to sync latest name/address from backend
      const fetchFreshUserDetails = async () => {
        try {
          if (!phone) return;
          const rolesToTry = ['admin', 'employee', 'staff', 'customer'];
          for (const role of rolesToTry) {
            const res = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/get-users/?role=${role}`, {
              headers: { 'ngrok-skip-browser-warning': 'true' }
            });
            if (res.ok) {
              const data = await res.json();
              const users = Array.isArray(data) ? data : (data.users || data.results || data.admins || data.employees || []);
              const match = users.find(usr => (usr.phone === phone || usr.mobile === phone || usr.mobile_number === phone));
              if (match) {
                const freshName = match.name || match.full_name || match.fullname || match.first_name ||
                  match.employee_name || match.customer_name || match.username || '';
                const freshAddress = match.address || match.location || match.city || match.business_address || '';

                if (freshName && freshName !== 'Admin' && freshName !== 'User') {
                  const updatedCu = { ...u, name: freshName, address: freshAddress || u.address };
                  localStorage.setItem('currentUser', JSON.stringify(updatedCu));
                  setCurrentUser(prev => ({ ...prev, name: freshName, address: freshAddress || prev.address }));

                  const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
                  const idx = registered.findIndex(r => (r.phone === phone || r.mobile === phone));
                  if (idx !== -1) {
                    registered[idx].name = freshName;
                    if (freshAddress) registered[idx].address = freshAddress;
                    localStorage.setItem('registeredUsers', JSON.stringify(registered));
                  }
                  return;
                }
              }
            }
          }
        } catch (e) {
          console.error("Failed to fetch fresh user details", e);
        }
      };
      fetchFreshUserDetails();
    }
  }, []);

  useEffect(() => {
    if (location.state?.openOrders) {
      setShowMyOrders(true);
      const saved = localStorage.getItem('manoj_tokens');
      if (saved) {
        try {
          const allTokens = JSON.parse(saved);
          const userPhone = currentUser.phone;
          if (userPhone) {
            const userTokens = allTokens.filter(t => t.party?.phone === userPhone || (t.party?.name && t.party?.name === currentUser.name));
            setTokens(userTokens);
          } else {
            setTokens([]);
          }
        } catch (e) {
          setTokens([]);
        }
      }
    }
  }, [location.state, currentUser]);

  useEffect(() => {
    if (showMyOrders && !location.state?.openOrders) {
      const savedTokens = localStorage.getItem('manoj_tokens');
      if (savedTokens) {
        try {
          const allTokens = JSON.parse(savedTokens);
          const userPhone = currentUser.phone;
          if (userPhone) {
            const userTokens = allTokens.filter(t => t.party?.phone === userPhone || (t.party?.name && t.party?.name === currentUser.name));
            setTokens(userTokens);
          } else {
            setTokens([]);
          }
        } catch (e) {
          setTokens([]);
        }
      }
    }
  }, [showMyOrders, currentUser, location.state]);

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
          `${i + 1}. ${item.brand || ''} ${item.name}  |  ${item.qty} Bags  |  Rs.${((item.price || 0) * (item.qty || 1)).toLocaleString()}`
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
    sessionStorage.removeItem('adminViewMode');
    window.location.replace('/');
  };

  const handleNav = (route) => {
    if (route === 'My Orders') {
      setShowMyOrders(true);
    } else if (route === 'Account Settings') {
      setShowAccountSettings(true);
    } else if (route === 'Admin Panel') {
      setShowAdminLogin(true);
    } else {
      toast.error("Feature coming soon!");
    }
  };

  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const adminUser = users.find(u =>
      u.role === 'Admin' &&
      (u.mobile === adminLoginForm.mobile || u.phone === adminLoginForm.mobile) &&
      u.password === adminLoginForm.password
    );

    if (adminUser || (adminLoginForm.mobile === '1234567890' && adminLoginForm.password === 'admin')) {
      setShowAdminLogin(false);
      localStorage.setItem('userRole', 'Admin');
      const newAdminUser = adminUser || { name: 'Admin', mobile: '1234567890', phone: '1234567890', role: 'Admin', address: '' };
      localStorage.setItem('currentUser', JSON.stringify(newAdminUser));
      sessionStorage.removeItem('adminViewMode');
      window.location.href = '/';
    } else {
      toast.error("Invalid Admin Credentials. Please try again.");
    }
  };

  const handleSettingsUpdate = (e) => {
    e.preventDefault();
    toast.error("Failed to update settings. Please try again.");
    setShowAccountSettings(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-24 font-sans relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-start mb-8 gap-4">
          <button
            onClick={() => {
              const role = (currentUser.role || localStorage.getItem('userRole') || 'Customer').toLowerCase();
              if (role === 'employee' || role === 'staff') {
                navigate('/fuel');
              } else if (role === 'admin') {
                navigate(-1);
              } else {
                navigate('/token');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
              <ChevronLeft size={16} strokeWidth={4} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-start justify-between w-full gap-4">
            <div className="flex items-center gap-3">
              <User size={28} className="text-blue-600" />
              <h1 className="text-2xl md:text-3xl font-display font-extrabold text-blue-600 leading-none">
                PROFILE
              </h1>
            </div>
            <div className="shrink-0">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-5 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl border-2 border-red-200 hover:border-red-300 transition-all shadow-sm text-sm uppercase tracking-wide"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>
          <div className="h-px bg-slate-200 w-full" />
        </div>
      </div>

      <div className="w-full max-w-lg mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="bg-white rounded-[24px] md:rounded-[32px] p-6 md:p-8 shadow-sm border-2 border-blue-400/50 flex flex-col items-center mb-6 md:mb-8 relative overflow-hidden"
        >
          <div className="relative w-24 h-24 md:w-28 md:h-28 mb-4 md:mb-5 group cursor-pointer">
            <div className="absolute inset-0 bg-blue-100 rounded-full blur-md opacity-40 group-hover:opacity-70 transition-opacity duration-300"></div>
            <div className="relative w-full h-full bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200 z-10 overflow-hidden">
              <div className="w-full h-full bg-blue-50 flex items-center justify-center text-blue-600">
                <User size={40} className="md:w-12 md:h-12 drop-shadow-sm" />
              </div>
            </div>
          </div>

          <h2 className="text-xl md:text-2xl font-black text-gray-800 tracking-tight z-10 text-center">{currentUser.name}</h2>
          <span className="mt-1 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-widest z-10 border border-slate-200">
            {currentUser.role}
          </span>

          <div className="mt-6 md:mt-8 w-full grid gap-3 md:gap-4 z-10">
            <div className="flex items-center gap-3 md:gap-4 bg-white rounded-2xl p-3 md:p-4 shadow-sm border-2 border-blue-200 hover:border-blue-300 transition-colors group">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors shrink-0">
                <Phone size={20} className="md:w-[22px] md:h-[22px] text-blue-600" />
              </div>
              <div className="overflow-hidden">
                <p className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</p>
                <p className="text-slate-800 font-extrabold text-[14px] md:text-[15px] truncate">{currentUser.phone || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-4 bg-white rounded-2xl p-3 md:p-4 shadow-sm border-2 border-indigo-200 hover:border-indigo-300 transition-colors group">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors shrink-0">
                <MapPin size={20} className="md:w-[22px] md:h-[22px] text-indigo-600" />
              </div>
              <div className="overflow-hidden">
                <p className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider">Location</p>
                <p className="text-slate-800 font-extrabold text-[14px] md:text-[15px] truncate">{currentUser.address || 'Not Provided'}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="space-y-3 mb-6 md:mb-8">
          <div onClick={() => handleNav('Admin Panel')} className="w-full bg-white border border-slate-100 rounded-[16px] md:rounded-[20px] p-3 md:p-4 flex items-center justify-between shadow-sm shadow-slate-200/50 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all group">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-[12px] md:rounded-[16px] flex items-center justify-center shadow-inner shadow-indigo-400/50 shrink-0">
                <Lock size={20} className="md:w-[22px] md:h-[22px] text-white drop-shadow-sm" />
              </div>
              <span className="text-slate-800 font-bold text-[15px] md:text-[16px]">Admin Panel</span>
            </div>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-indigo-50 transition-colors shrink-0">
              <ChevronRight size={16} className="md:w-[18px] md:h-[18px] text-slate-400 group-hover:text-indigo-600 transition-colors" />
            </div>
          </div>

          <div onClick={() => handleNav('Help & Support')} className="w-full bg-white border border-slate-100 rounded-[16px] md:rounded-[20px] p-3 md:p-4 flex items-center justify-between shadow-sm shadow-slate-200/50 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all group">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-slate-700 to-slate-800 rounded-[12px] md:rounded-[16px] flex items-center justify-center shadow-inner shadow-slate-600/50 shrink-0">
                <HelpCircle size={20} className="md:w-[22px] md:h-[22px] text-white drop-shadow-sm" />
              </div>
              <span className="text-slate-800 font-bold text-[15px] md:text-[16px]">Help & Support</span>
            </div>
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-slate-100 transition-colors shrink-0">
              <ChevronRight size={16} className="md:w-[18px] md:h-[18px] text-slate-400 group-hover:text-slate-600 transition-colors" />
            </div>
          </div>
        </motion.div>


      </div>

      <AnimatePresence>
        {showAdminLogin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white w-full max-w-sm rounded-[24px] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="bg-blue-600 text-white px-5 py-4 flex items-center justify-between shadow-sm relative z-10">
                <h1 className="text-lg font-bold">Admin Access</h1>
                <button onClick={() => setShowAdminLogin(false)} className="p-1.5 hover:bg-white/20 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6">
                <form onSubmit={handleAdminLoginSubmit} className="space-y-5">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Lock size={32} className="text-blue-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Admin Authentication</h2>
                    <p className="text-sm text-gray-500 mt-1">Verify your credentials</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Mobile Number</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <Phone size={18} className="text-blue-500 mr-3" />
                      <input
                        type="tel"
                        required
                        className="w-full bg-transparent outline-none text-black text-[15px] font-medium"
                        value={adminLoginForm.mobile}
                        onChange={(e) => setAdminLoginForm({ ...adminLoginForm, mobile: e.target.value })}
                        placeholder="Enter mobile number"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Password</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <Lock size={18} className="text-blue-500 mr-3" />
                      <input
                        type="password"
                        required
                        className="w-full bg-transparent outline-none text-black text-[15px] font-medium tracking-widest"
                        value={adminLoginForm.password}
                        onChange={(e) => setAdminLoginForm({ ...adminLoginForm, password: e.target.value })}
                        placeholder="Enter password"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-[48px] flex items-center justify-center shadow-md transition-colors mt-6 text-[16px]"
                  >
                    Login
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfile;
