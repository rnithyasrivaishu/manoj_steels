import toast from 'react-hot-toast';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Phone, MapPin, Lock, Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react';

const SIGNUP_API = 'https://refined-alone-causing.ngrok-free.dev/inventory/signup/';

// Role tab config — label shown to user → value sent to API
const ROLE_TABS = [
  { label: 'User', value: 'user' },
  { label: 'Employee', value: 'employee' },
  { label: 'Customer', value: 'customer' },
  { label: 'Admin', value: 'admin' },
];

const Signup = () => {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    password: '',
  });

  const set = (key) => (e) => setFormData((p) => ({ ...p, [key]: e.target.value }));

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.phone || !formData.address || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        password: formData.password,
        role: activeRole,
      };

      const response = await fetch(SIGNUP_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        // Cache to localStorage
        const existing = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        existing.push({ ...payload });
        localStorage.setItem('registeredUsers', JSON.stringify(existing));

        toast.error();
        navigate('/login');
      } else {
        setError(
          data?.message || data?.detail || data?.error ||
          Object.values(data || {})?.[0]?.[0] ||
          'Signup failed. Please try again.'
        );
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col justify-center overflow-hidden bg-[#1a2332]">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#b5c6d6] via-[#637d99] to-[#121927] z-0" />
      <div className="absolute top-[-5%] left-[10%] w-64 h-64 bg-white/10 rounded-full blur-3xl z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[#0a4291]/40 rounded-full blur-3xl z-0" />
      <div className="absolute bottom-[5%] left-[5%] w-48 h-48 bg-[#0a4291]/30 rounded-full blur-2xl z-0" />

      <div className="relative z-10 w-full px-6 max-w-md mx-auto flex flex-col pt-8 pb-12">

        {/* Back Button */}
        <button onClick={() => navigate(-1)} className="text-white mb-8 hover:opacity-80 transition-opacity w-fit">
          <ArrowLeft size={24} />
        </button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-[32px] font-bold text-white tracking-wide mb-1 drop-shadow-md leading-tight">
            Create Account
          </h1>
          <p className="text-white/80 text-[16px] font-medium drop-shadow">
            Join Manoj Steels today
          </p>
        </div>

        {/* Role Tab Toggle */}
        <div className="bg-[#f0f4f8] p-1.5 rounded-2xl flex mb-8">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveRole(tab.value)}
              className={`flex-1 py-2.5 text-[15px] font-bold rounded-xl transition-all duration-300 ${activeRole === tab.value
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSignup} className="space-y-4">

          {/* Name */}
          <div className="flex items-center bg-white rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-blue-400 transition-shadow shadow-sm">
            <User size={20} className="text-[#3b82f6] mr-3 shrink-0" />
            <input
              type="text"
              required
              placeholder="Full Name"
              className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[16px] font-medium"
              value={formData.name}
              onChange={set('name')}
            />
          </div>

          {/* Phone */}
          <div className="flex items-center bg-white rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-blue-400 transition-shadow shadow-sm">
            <Phone size={20} className="text-[#3b82f6] mr-3 shrink-0" />
            <input
              type="tel"
              required
              maxLength={10}
              placeholder="Phone Number"
              className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[16px] font-medium"
              value={formData.phone}
              onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))}
            />
          </div>

          {/* Address */}
          <div className="flex items-center bg-white rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-blue-400 transition-shadow shadow-sm">
            <MapPin size={20} className="text-[#3b82f6] mr-3 shrink-0" />
            <input
              type="text"
              required
              placeholder="Address"
              className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[16px] font-medium"
              value={formData.address}
              onChange={set('address')}
            />
          </div>

          {/* Password */}
          <div className="flex items-center bg-white rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-blue-400 transition-shadow shadow-sm">
            <Lock size={20} className="text-[#3b82f6] mr-3 shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Password"
              className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[16px] font-medium"
              value={formData.password}
              onChange={set('password')}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-500 hover:text-gray-700 ml-2">
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-[14px] font-semibold flex items-start gap-2">
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1877f2] hover:bg-blue-600 disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold rounded-xl h-[52px] flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98] tracking-wide text-[16px] mt-6 uppercase"
          >
            {loading ? (
              <><Loader2 size={20} className="animate-spin" /> Signing up...</>
            ) : (
              `${ROLE_TABS.find(t => t.value === activeRole)?.label} Sign Up`
            )}
          </button>

        </form>

        {/* Login Link */}
        <div className="mt-8 text-center">
          <p className="text-white/80 text-[15px] font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-[#4b9eff] hover:text-blue-300 font-bold transition-colors">
              Login
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Signup;
