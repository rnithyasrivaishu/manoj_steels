import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Lock, LogOut, Save, ShieldCheck, Eye, EyeOff, CheckCircle, ChevronLeft, UserPlus, Users, Trash2, User, MapPin, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const Settings = () => {
  const navigate = useNavigate();

  // --- Users State ---
  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [admins, setAdmins] = useState([]);

  const [showUserPassword, setShowUserPassword] = useState(false);
  const [userLoading, setUserLoading] = useState(false);
  const [userFormData, setUserFormData] = useState({
    fullname: '',
    mobile: '',
    address: '',
    password: '',
    role: 'customer'
  });

  useEffect(() => {
    loadCustomers();
    loadEmployees();
    loadStaffs();
    loadAdmins();
  }, []);

  /* ==================== API LOGIC ==================== */

  const BASE_URL = 'https://refined-alone-causing.ngrok-free.dev/';
  const HEADERS = { 'ngrok-skip-browser-warning': 'true' };

  const loadCustomers = async () => {
    try {
      const response = await fetch(`${BASE_URL}/inventory/get-users/?role=customer`, { headers: HEADERS });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : (data.results || data.customers || []));
    } catch (err) {
      console.error('Failed to load customers:', err);
    }
  };

  const loadEmployees = async () => {
    try {
      const response = await fetch(`${BASE_URL}/inventory/get-users/?role=employee`, { headers: HEADERS });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setEmployees(Array.isArray(data) ? data : (data.results || data.employees || []));
    } catch (err) {
      console.error('Failed to load employees:', err);
    }
  };

  const loadStaffs = async () => {
    try {
      const response = await fetch(`${BASE_URL}/inventory/get-users/?role=staff`, { headers: HEADERS });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setStaffs(Array.isArray(data) ? data : (data.results || data.staffs || []));
    } catch (err) {
      console.error('Failed to load staffs:', err);
    }
  };

  const loadAdmins = async () => {
    try {
      const response = await fetch(`${BASE_URL}/inventory/get-users/?role=admin`, { headers: HEADERS });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setAdmins(Array.isArray(data) ? data : (data.results || data.admins || []));
    } catch (err) {
      console.error('Failed to load admins:', err);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!userFormData.fullname || !userFormData.mobile || !userFormData.address || !userFormData.password) {
      toast.error("Please fill in all fields.");
      return;
    }

    const selectedRole = userFormData.role;
    const isCustomer = selectedRole === 'customer';
    const isEmployee = selectedRole === 'employee';
    const isStaff = selectedRole === 'staff';
    const isAdmin = selectedRole === 'admin';
    const endpoint = `${BASE_URL}/inventory/signup/`;

    setUserLoading(true);
    try {
      let payload = {
        name: userFormData.fullname.trim(),
        phone: userFormData.mobile.trim(),
        password: userFormData.password.trim(),
        address: userFormData.address.trim(),
        role: selectedRole,
      };

      if (isCustomer) {
        payload.customer_name = userFormData.fullname.trim();
        payload.customer_phone = userFormData.mobile.trim();
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        let errorMessage = `Server error: ${response.status}`;
        if (err.detail) errorMessage = err.detail;
        else if (err.message) errorMessage = err.message;
        else if (Object.keys(err).length > 0) {
          errorMessage = Object.entries(err).map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(' ') : errors}`).join('\n');
        }
        throw new Error(errorMessage);
      }

      toast.success(`${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} created successfully!`);
      setUserFormData({ fullname: '', mobile: '', address: '', password: '', role: 'customer' });

      if (isCustomer) loadCustomers();
      if (isEmployee) loadEmployees();
      if (isStaff) loadStaffs();
      if (isAdmin) loadAdmins();
    } catch (err) {
      console.error(`Create ${selectedRole} Error:`, err);
      toast.error(err.message || 'Failed to create user. Please try again.');
    } finally {
      setUserLoading(false);
    }
  };

  const handleDeleteUser = async (id, phone, role) => {
    if (!id && !phone) return toast.error(`Error: Cannot delete ${role}. ID or Phone is missing.`);
    toast((t) => (
      <div className="flex flex-col gap-2 p-1">
        <p className="text-sm font-bold text-slate-800">Are you sure you want to delete this {role}?</p>
        <div className="flex gap-2 justify-end mt-2">
          <button
            className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-600"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                let endpoint = '';
                let payload = {};

                if (role === 'customer') {
                  endpoint = `${BASE_URL}/inventory/delete-customer/`;
                  payload = { id, customer_id: id, user_id: id, phone, mobile: phone };
                } else if (role === 'employee') {
                  endpoint = `${BASE_URL}/inventory/delete-employee/`;
                  payload = { id, employee_id: id, user_id: id };
                } else if (role === 'staff') {
                  endpoint = `${BASE_URL}/inventory/delete-staff/`;
                  payload = { id, user_id: id };
                } else {
                  endpoint = `${BASE_URL}/inventory/delete-employee/`;
                  payload = { id, user_id: id };
                }

                let response = await fetch(endpoint, {
                  method: 'DELETE',
                  headers: { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload)
                });

                if (!response.ok) {
                  const err = await response.json().catch(() => ({}));
                  throw new Error(err.message || err.detail || err.error || `Server error: ${response.status}`);
                }

                toast.success(`${role.charAt(0).toUpperCase() + role.slice(1)} deleted successfully.`);
                if (role === 'customer') loadCustomers();
                else if (role === 'employee') loadEmployees();
                else if (role === 'staff') loadStaffs();
                else loadAdmins();

              } catch (err) {
                console.error(`Delete ${role} Error:`, err);
                toast.error(err.message || `Failed to delete ${role}. Please try again.`);
              }
            }}
          >Delete</button>
          <button
            className="bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-300"
            onClick={() => toast.dismiss(t.id)}
          >Cancel</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('adminViewMode');
    navigate('/login');
  };

  /* ==================== ROLE CONFIG ==================== */
  const roleConfig = {
    customer: {
      gradient: 'from-blue-500 via-blue-600 to-indigo-700',
      glow: 'shadow-blue-500/30',
      border: 'border-blue-400',
      focusBorder: 'focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.15)]',
      iconColor: 'text-blue-500',
      pillBg: 'bg-blue-600 text-white shadow-blue-500/40',
      pillInactive: 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100',
      badge: 'bg-blue-100 text-blue-700',
      avatarBg: 'bg-blue-50 border-blue-200 text-blue-600',
      label: 'Customer',
      icon: <User size={18} />,
      glowColor: 'rgba(59,130,246,0.40)',
    },
    employee: {
      gradient: 'from-emerald-500 via-teal-500 to-cyan-600',
      glow: 'shadow-emerald-500/30',
      border: 'border-emerald-400',
      focusBorder: 'focus-within:border-emerald-500 focus-within:shadow-[0_0_0_3px_rgba(16,185,129,0.15)]',
      iconColor: 'text-emerald-500',
      pillBg: 'bg-emerald-600 text-white shadow-emerald-500/40',
      pillInactive: 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100',
      badge: 'bg-emerald-100 text-emerald-700',
      avatarBg: 'bg-emerald-50 border-emerald-200 text-emerald-600',
      label: 'Employee',
      icon: <Shield size={18} />,
      glowColor: 'rgba(16,185,129,0.40)',
    },
    staff: {
      gradient: 'from-orange-500 via-amber-500 to-yellow-600',
      glow: 'shadow-orange-500/30',
      border: 'border-orange-400',
      focusBorder: 'focus-within:border-orange-500 focus-within:shadow-[0_0_0_3px_rgba(249,115,22,0.15)]',
      iconColor: 'text-orange-500',
      pillBg: 'bg-orange-600 text-white shadow-orange-500/40',
      pillInactive: 'bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100',
      badge: 'bg-orange-100 text-orange-700',
      avatarBg: 'bg-orange-50 border-orange-200 text-orange-600',
      label: 'Staff',
      icon: <Users size={18} />,
      glowColor: 'rgba(249,115,22,0.40)',
    },
    admin: {
      gradient: 'from-violet-600 via-purple-600 to-fuchsia-700',
      glow: 'shadow-violet-500/30',
      border: 'border-violet-400',
      focusBorder: 'focus-within:border-violet-500 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,0.15)]',
      iconColor: 'text-violet-500',
      pillBg: 'bg-violet-600 text-white shadow-violet-500/40',
      pillInactive: 'bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100',
      badge: 'bg-violet-100 text-violet-700',
      avatarBg: 'bg-purple-50 border-purple-200 text-purple-600',
      label: 'Admin',
      icon: <ShieldCheck size={18} />,
      glowColor: 'rgba(139,92,246,0.40)',
    },
  };

  const rc = roleConfig[userFormData.role];

  /* ==================== RENDER HELPERS ==================== */

  const renderUserList = (list, role) => {
    const isCustomer = role === 'customer';
    const isEmployee = role === 'employee';
    const isStaff = role === 'staff';
    const isAdmin = role === 'admin';
    const title = isAdmin ? 'Admins' : (isStaff ? 'Staffs' : (isCustomer ? 'Customers' : 'Employees'));
    const cfg = roleConfig[role];

    return (
      <div className="mb-8">
        <h2 className={`text-lg sm:text-xl font-bold text-slate-800 mb-4 px-3 border-l-4 ${cfg.border} bg-gray-50 py-2 rounded-r-lg`}>
          {title} Section
        </h2>
        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 bg-white rounded-2xl shadow-sm border border-gray-100 text-gray-400">
            {isCustomer ? <Users size={40} className="mb-3 opacity-40" /> : (isStaff ? <Users size={40} className="mb-3 opacity-40" /> : <Shield size={40} className="mb-3 opacity-40" />)}
            <p className="text-sm font-bold text-gray-500">No {title.toLowerCase()} found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((u, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:border-blue-200 transition-all group">
                <div className="flex items-center gap-3 px-4 py-3">
                  {/* Avatar */}
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 border-2 shadow-sm transition-colors ${cfg.avatarBg}`}>
                    {isCustomer ? <User size={20} /> : (isAdmin ? <ShieldCheck size={20} /> : (isStaff ? <Users size={20} /> : <Shield size={20} />))}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-extrabold text-slate-800 text-[14px] sm:text-[16px] mb-0.5 leading-tight group-hover:text-blue-600 transition-colors truncate">
                      {u.customer_name || u.name || u.fullname || u.username || 'No Name'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="bg-slate-50 text-slate-700 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0 border border-slate-100">
                        <Phone size={10} /> {u.customer_phone || u.mobile_number || u.mobile || u.phone || 'N/A'}
                      </span>
                      {(u.address || u.business_address) && (
                        <span className="bg-slate-50 text-slate-700 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 border border-slate-100 max-w-[160px] sm:max-w-[220px]">
                          <MapPin size={10} className="shrink-0" /> <span className="truncate">{u.address || u.business_address}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Delete Button */}
                  <button
                    onClick={() => handleDeleteUser(u.id || u.customer_id || u.employee_id || u.pk, u.mobile || u.phone || u.customer_phone || u.mobile_number, role)}
                    className="flex items-center justify-center p-2 text-red-400 hover:text-white bg-red-50 hover:bg-red-500 rounded-xl transition-colors shadow-sm shrink-0"
                    title={`Delete ${role}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 pt-[72px]">
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">
        <button
          onClick={() => { navigate('/fuel-report'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between mb-4 gap-4 md:gap-8">
          <div>
            <div className="flex items-center gap-4 mb-2 md:mb-4">
              <ShieldCheck size={40} className="text-blue-600" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">SETTINGS</h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Manage your store configurations, admin credentials, <br className="hidden md:block" /> and user accounts all in one place.
            </p>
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

        <div className="mt-5 mb-8 h-px bg-slate-200" />
      </div>

      <div className="max-w-4xl mx-auto px-4 w-full space-y-12">

        {/* ========== PREMIUM CREATE USER FORM ========== */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-white rounded-[24px] overflow-hidden border-2 border-blue-300 shadow-md"
        >
          {/* Simple Header */}
          <div className="px-6 sm:px-8 pt-7 pb-4 border-b border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-sm shrink-0">
              <UserPlus size={24} />
            </div>
            <div>
              <h2 className="text-[22px] font-extrabold text-slate-800 tracking-tight leading-tight">Create New User</h2>
              <p className="text-slate-500 text-[13px] mt-0.5 font-medium">
                Add a new <span className="font-bold text-slate-700 capitalize">{rc.label}</span> account to the system
              </p>
            </div>
          </div>

          {/* === Form Body === */}
          <div className="p-6 sm:p-8">
            <form onSubmit={handleCreateUser} className="space-y-7">

              {/* Role Selector Pills */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.24em] mb-3">
                  Select Role
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['customer', 'employee', 'staff', 'admin'].map((r) => {
                    const cfg = roleConfig[r];
                    const active = userFormData.role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setUserFormData({ ...userFormData, role: r })}
                        className={`relative flex items-center justify-center gap-2 py-2 px-3 rounded-xl font-bold text-[12px] transition-all duration-200 capitalize border-2
                          ${active
                            ? `bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-200`
                            : `bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100`
                          }`}
                      >
                        <span className={`relative z-10 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`}>{cfg.icon}</span>
                        <span className="relative z-10 whitespace-nowrap">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Thin gradient divider */}
              <div className="h-px" style={{ background: 'linear-gradient(to right, transparent, #e2e8f0, transparent)' }} />

              {/* Input Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* Full Name */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.20em]">Full Name</label>
                  <div className={`flex items-center bg-white border-2 border-slate-200 rounded-xl px-4 py-3.5 transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.15)]`}>
                    <span className="mr-3 shrink-0 text-blue-500"><User size={18} /></span>
                    <input
                      type="text" required placeholder="e.g. Rajesh Kumar"
                      className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-semibold placeholder-gray-300"
                      value={userFormData.fullname}
                      onChange={(e) => setUserFormData({ ...userFormData, fullname: e.target.value })}
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.20em]">Mobile Number</label>
                  <div className={`flex items-center bg-white border-2 border-slate-200 rounded-xl px-4 py-3.5 transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.15)]`}>
                    <span className="mr-3 shrink-0 text-blue-500"><Phone size={18} /></span>
                    <input
                      type="tel" required placeholder="e.g. 9876543210"
                      className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-semibold placeholder-gray-300"
                      value={userFormData.mobile}
                      onChange={(e) => setUserFormData({ ...userFormData, mobile: e.target.value })}
                    />
                  </div>
                </div>

                {/* Business Address */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.20em]">Business Address</label>
                  <div className={`flex items-center bg-white border-2 border-slate-200 rounded-xl px-4 py-3.5 transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.15)]`}>
                    <span className="mr-3 shrink-0 text-blue-500"><MapPin size={18} /></span>
                    <input
                      type="text" required placeholder="Street, City"
                      className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-semibold placeholder-gray-300"
                      value={userFormData.address}
                      onChange={(e) => setUserFormData({ ...userFormData, address: e.target.value })}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.20em]">Assign Password</label>
                  <div className={`flex items-center bg-white border-2 border-slate-200 rounded-xl px-4 py-3.5 transition-all duration-200 focus-within:border-blue-500 focus-within:shadow-[0_0_0_3px_rgba(59,130,246,0.15)]`}>
                    <span className="mr-3 shrink-0 text-blue-500"><Lock size={18} /></span>
                    <input
                      type={showUserPassword ? 'text' : 'password'} required placeholder="Min 6 characters"
                      className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-semibold placeholder-gray-300"
                      value={userFormData.password}
                      onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowUserPassword(!showUserPassword)}
                      className="ml-2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none shrink-0"
                    >
                      {showUserPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={userLoading}
                  className="relative w-full md:w-auto md:min-w-[230px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl h-[54px] px-8 transition-all duration-200 active:scale-95 flex justify-center items-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed text-[15px] tracking-wide shadow-md shadow-blue-200"
                >
                  <span className="relative z-10 flex items-center gap-3">
                    {userLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={20} />
                        <span>Create {rc.label}</span>
                      </>
                    )}
                  </span>
                </button>
              </div>

            </form>
          </div>
        </motion.section>

        {/* LIST SECTIONS */}
        <section>
          {renderUserList(customers, 'customer')}
          {renderUserList(employees, 'employee')}
          {renderUserList(staffs, 'staff')}
          {renderUserList(admins, 'admin')}
        </section>

      </div>

      {/* Shimmer keyframe animation */}
      <style>{`
        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
};

export default Settings;
