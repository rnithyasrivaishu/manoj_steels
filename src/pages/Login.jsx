import toast from 'react-hot-toast';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Lock, Eye, EyeOff, Loader2, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import hero1 from '../assets/hero1.png';
import logo from '../assets/logo.jpeg';

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ mobile: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!formData.mobile || !formData.password) {
      toast.error('Please enter both phone number and password.');
      return;
    }
    setLoading(true);

    // Bypass API for local admin login
    const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const customAdmin = existingUsers.find((u) => u.role === 'Admin');
    const adminMobile = customAdmin ? customAdmin.mobile || customAdmin.phone : '1234567890';
    const adminPassword = customAdmin ? customAdmin.password : 'admin';

    if (formData.mobile === adminMobile && formData.password === adminPassword) {
      const adminUser = customAdmin || { name: 'Admin', mobile: '1234567890', phone: '1234567890', role: 'Admin' };
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userRole', 'Admin');
      localStorage.setItem('currentUser', JSON.stringify(adminUser));
      sessionStorage.removeItem('adminViewMode');
      navigate('/');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({
          phone: formData.mobile,
          mobile: formData.mobile,
          username: formData.mobile,
          password: formData.password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const userObj = data.user || data.admin || data.employee || data.customer || data || {};
        const backendRole = (userObj.role || 'Customer').toLowerCase();
        const finalRole = backendRole.charAt(0).toUpperCase() + backendRole.slice(1);
        const computedName = userObj.name || userObj.full_name || userObj.fullname ||
          userObj.customer_name || userObj.employee_name || userObj.username || '';
        const mergedUser = {
          ...userObj,
          // Place computed fields AFTER spread so they override empty API values
          name: computedName,
          phone: userObj.phone || userObj.mobile || userObj.mobile_number || userObj.phone_number || formData.mobile,
          mobile: userObj.mobile || userObj.phone || formData.mobile,
          loginPhone: formData.mobile,
          role: finalRole,
          address: userObj.address || userObj.location || userObj.city || '',
        };
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userRole', finalRole);
        localStorage.setItem('currentUser', JSON.stringify(mergedUser));
        sessionStorage.removeItem('adminViewMode');
        if (finalRole === 'Admin') {
          const eu = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
          const filtered = eu.filter((u) => u.role !== 'Admin');
          filtered.push({ ...mergedUser, role: 'Admin', mobile: formData.mobile, password: formData.password });
          localStorage.setItem('registeredUsers', JSON.stringify(filtered));
          navigate('/');
        } else {
          navigate('/');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.detail || errorData.message || errorData.error || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      console.error('Login error:', error);
      const eu = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const ca = eu.find((u) => u.role === 'Admin');
      const am = ca ? ca.mobile || ca.phone : '1234567890';
      const ap = ca ? ca.password : 'admin';
      if (formData.mobile === am && formData.password === ap) {
        const adminUser = ca || { name: 'Admin', mobile: '1234567890', phone: '1234567890', role: 'Admin' };
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userRole', 'Admin');
        localStorage.setItem('currentUser', JSON.stringify(adminUser));
        sessionStorage.removeItem('adminViewMode');
        navigate('/');
        return;
      }
      toast.error(error.message || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row overflow-hidden">

      {/* ── LEFT: Hero Image Panel (desktop only) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Image */}
        <img src={hero1} alt="Manoj Steels" className="absolute inset-0 w-full h-full object-cover" />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/70 to-slate-900/80" />
        {/* Content over image */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div>
              <p className="text-white font-black text-[17px] tracking-tight leading-none">MANOJ STEELS</p>
              <p className="text-blue-200 text-[11px] font-bold uppercase tracking-[0.25em]">Premium Steel Solutions</p>
            </div>
          </div>

          {/* Center tagline */}
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              <span className="text-blue-100 text-[11px] font-black uppercase tracking-widest">Industry Excellence</span>
            </div>
            <h2 className="text-5xl font-black text-white leading-[1.1] uppercase tracking-tight mb-4"
              style={{ textShadow: '0 2px 20px rgba(59,130,246,0.5)' }}
            >
              Build Your<br />Dream Home<br />With Us
            </h2>
            <p className="text-blue-100 text-[15px] leading-relaxed font-medium max-w-sm">
              Providing premium industrial-grade steel and structural solutions for the most ambitious architectural projects.
            </p>
          </div>

          {/* Bottom stats */}
          <div className="flex items-center gap-8">
            {[['10+', 'Years Experience'], ['500+', 'Projects Done'], ['100%', 'Quality Assured']].map(([val, label]) => (
              <div key={label}>
                <p className="text-white font-black text-[22px] leading-none">{val}</p>
                <p className="text-blue-200 text-[11px] font-bold uppercase tracking-wide mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT: Login Form Panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-16 bg-white relative">

        {/* Mobile brand */}
        <div className="lg:hidden flex items-center gap-3 mb-10">
          <div>
            <p className="text-slate-800 font-black text-[16px] tracking-tight leading-none">MANOJ STEELS</p>
            <p className="text-blue-500 text-[10px] font-bold uppercase tracking-widest">Premium Steel Solutions</p>
          </div>
        </div>

        {/* Decorative top-right blob */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-slate-50 rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md relative z-10"
        >
          <div className="bg-white rounded-[24px] border-2 border-blue-200 shadow-lg shadow-blue-100/50 p-8 sm:p-10">
            {/* Heading */}
            <div className="mb-10">
              <h1 className="text-[32px] font-black text-slate-900 tracking-tight leading-tight mb-2">
                Welcome Back
              </h1>
              <p className="text-slate-400 text-[14px] font-medium">
                Sign in to your account to continue
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-400">
                    <Phone size={18} />
                  </div>
                  <input
                    type="tel"
                    required
                    placeholder="Enter your phone number"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none text-slate-800 font-semibold placeholder-slate-300 focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] transition-all text-[15px]"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    className="w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none text-slate-800 font-semibold placeholder-slate-300 focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] transition-all text-[15px]"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full mt-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 disabled:cursor-wait text-white font-black rounded-2xl h-[56px] flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all text-[15px] tracking-wide"
              >
                {loading ? (
                  <><Loader2 size={20} className="animate-spin" /> Signing in...</>
                ) : (
                  <><span>Sign In</span><ChevronRight size={18} /></>
                )}
              </motion.button>
            </form>

          </div>{/* end border card */}

          {/* Back to home */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-slate-400 hover:text-blue-600 text-[13px] font-semibold transition-colors"
            >
              ← Back to Home
            </button>
          </div>
        </motion.div>

        {/* Bottom copyright */}
        <p className="absolute bottom-5 text-slate-300 text-[11px] font-medium">
          © {new Date().getFullYear()} Manoj Steels. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
