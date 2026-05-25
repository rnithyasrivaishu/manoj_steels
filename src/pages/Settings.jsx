import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Lock, LogOut, Save, ShieldCheck, Eye, EyeOff, CheckCircle, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ mobile: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setFormData({
        mobile: parsedUser.mobile || '',
        password: parsedUser.password || ''
      });
    }
  }, []);

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!formData.mobile || !formData.password) {
      alert('Please fill in both mobile number and password.');
      return;
    }

    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const updatedUsers = existingUsers.map(u => {
        if (u.role === 'Admin' && u.mobile === parsedUser.mobile) {
          return { ...u, mobile: formData.mobile, password: formData.password };
        }
        return u;
      });
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
      const updatedCurrentUser = { ...parsedUser, mobile: formData.mobile, password: formData.password };
      localStorage.setItem('currentUser', JSON.stringify(updatedCurrentUser));

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    localStorage.removeItem('currentUser');
    window.location.replace('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-16 pt-[72px]">
      {/* ── Header Area ── */}
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">
        <button
          onClick={() => {
            navigate('/manage-employees');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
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
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                SETTINGS
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Manage your admin credentials securely <br className="hidden md:block" />
              and update your account details.
            </p>
          </div>
        </div>

        <div className="mt-5 mb-6 h-px bg-slate-200" />
      </div>

      <div className="max-w-2xl mx-auto px-4">
        {/* Success Banner */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl shadow-sm"
            >
              <CheckCircle size={18} className="text-emerald-500 shrink-0" />
              <span className="text-sm font-semibold">Admin credentials updated successfully!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Credentials Card */}
        <div className="bg-white rounded-2xl border-2 border-blue-200 shadow-sm overflow-hidden mb-6 transition-all hover:shadow-md hover:border-blue-300">
          {/* Card Header */}
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 mt-1">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Account Credentials</h2>
          </div>

          <form onSubmit={handleUpdate} className="p-6 space-y-5">

            {/* Mobile Number Field */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                Admin Mobile Number
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 flex items-center pointer-events-none">
                  <Phone size={16} className="text-blue-500" />
                </div>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9876543210"
                  className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-gray-800 font-medium text-[15px] outline-none transition-all duration-200 focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] placeholder-slate-400"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                />
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-slate-100" />

            {/* Password Field */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                Admin Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 flex items-center pointer-events-none">
                  <Lock size={16} className="text-blue-500" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter new password"
                  className="w-full pl-10 pr-12 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-gray-800 font-medium text-[15px] outline-none transition-all duration-200 focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] placeholder-slate-400"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-slate-100 pt-1" />

            {/* Save Button */}
            <button
              type="submit"
              className="w-full h-[50px] bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-xl flex items-center justify-center gap-2.5 shadow-md shadow-blue-500/20 transition-all duration-200 text-[15px] tracking-wide uppercase"
            >
              <Save size={17} />
              Confirm & Save Changes
            </button>
          </form>
        </div>

        {/* Logout Card */}
        <div className="bg-white rounded-2xl border-2 border-red-200 shadow-sm overflow-hidden transition-all hover:shadow-md hover:border-red-300">
          <div className="px-6 py-4 border-b border-red-100 bg-red-50 mt-1">
            <h2 className="text-sm font-bold text-red-600 uppercase tracking-widest">Danger Zone</h2>
          </div>
          <div className="p-6">
            <p className="text-sm text-slate-500 font-medium mb-4">
              Logging out will end your current admin session. You will need to sign in again to access the admin panel.
            </p>
            <button
              onClick={handleLogout}
              className="w-full h-[50px] bg-red-50 hover:bg-red-100 active:scale-[0.98] text-red-600 font-bold rounded-xl flex items-center justify-center gap-2.5 border-2 border-red-200 hover:border-red-300 transition-all duration-200 text-[15px] tracking-wide uppercase"
            >
              <LogOut size={17} />
              Logout from Admin Panel
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
