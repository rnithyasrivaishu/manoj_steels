import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, Lock, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Customer');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    mobile: '',
    password: '',
    rememberMe: false
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (formData.mobile && formData.password) {
      if (activeTab === 'Admin') {
        // Admin Login (Local Storage)
        const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        
        // Find matching user
        const validUser = existingUsers.find(
          u => (u.mobile === formData.mobile || u.phone === formData.mobile) && u.password === formData.password && u.role === activeTab
        );

        if (validUser) {
          // Authentication successful
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('userRole', activeTab);
          localStorage.setItem('currentUser', JSON.stringify(validUser));
          navigate('/');
        } else {
          // Authentication failed
          alert(`Invalid ${activeTab.toLowerCase()} credentials. Please check your credentials.`);
        }
      } else {
        // Customer or Employee Login (API)
        try {
          const endpoint = activeTab === 'Customer' 
            ? 'https://api.codingboss.in/inventory/customer-login/'
            : 'https://api.codingboss.in/inventory/login/';

          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({
              phone: formData.mobile,
              username: formData.mobile,
              password: formData.password,
              role: activeTab.toLowerCase()
            })
          });

          if (response.ok) {
            const data = await response.json();
            // Merge backend response with what user typed to ensure name, phone, role are always present
            const userObj = data.user || data.employee || data.customer || data || {};
            
            // STRICT ROLE VALIDATION
            const backendRole = (userObj.role || '').toLowerCase();
            const requestedRole = activeTab.toLowerCase();
            
            // Ensure Employee doesn't login as Customer, and vice versa
            // Only strictly block if the backend returned 'employee' or 'customer' explicitly
            if (backendRole && (backendRole === 'employee' || backendRole === 'customer') && backendRole !== requestedRole) {
              alert(`Role Mismatch! You are registered as a ${backendRole}, but you are trying to log in as a ${requestedRole}. Please select the correct tab.`);
              return; // Prevent login
            }
            const mergedUser = {
              name:     userObj.name
                     || userObj.full_name
                     || userObj.fullname
                     || userObj.customer_name
                     || userObj.employee_name
                     || userObj.username
                     || '',
              phone:    userObj.phone
                     || userObj.mobile
                     || userObj.mobile_number
                     || userObj.phone_number
                     || formData.mobile,   // always fall back to what user typed
              role:     userObj.role || activeTab,
              address:  userObj.address
                     || userObj.location
                     || userObj.city
                     || '',
              ...userObj,  // keep any extra backend fields
            };
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('userRole', activeTab);
            localStorage.setItem('currentUser', JSON.stringify(mergedUser));
            navigate('/');
          } else {
            // Authentication failed
            const errorData = await response.json().catch(() => ({}));
            alert(errorData.error || errorData.message || `Invalid ${activeTab.toLowerCase()} credentials`);
          }
        } catch (error) {
          console.error('Login error:', error);
          alert('Network error. Please try again.');
        }
      }
    } else {
      alert("Please enter both mobile number and password.");
    }
  };

  return (
    <>
      {/* ── CSS Keyframe Animation ── */}
      <style>{`
        @keyframes gradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes floatOrb1 {
          0%   { transform: translate(0px, 0px) scale(1); }
          25%  { transform: translate(80px, 60px) scale(1.1); }
          50%  { transform: translate(140px, -40px) scale(0.95); }
          75%  { transform: translate(-60px, 80px) scale(1.05); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes floatOrb2 {
          0%   { transform: translate(0px, 0px) scale(1); }
          25%  { transform: translate(-100px, -80px) scale(0.9); }
          50%  { transform: translate(-60px, -160px) scale(1.1); }
          75%  { transform: translate(80px, -60px) scale(0.95); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes floatOrb3 {
          0%   { transform: translate(0px, 0px) scale(1); opacity: 0.15; }
          50%  { transform: translate(60px, -80px) scale(1.3); opacity: 0.28; }
          100% { transform: translate(0px, 0px) scale(1); opacity: 0.15; }
        }
        .login-bg {
          background: linear-gradient(-45deg, #0d1220, #0a1628, #0d2347, #0a1220, #1a2a4a, #0d1835);
          background-size: 500% 500%;
          animation: gradientShift 16s ease infinite;
        }
        .orb1 { animation: floatOrb1 20s ease-in-out infinite; }
        .orb2 { animation: floatOrb2 26s ease-in-out infinite; }
        .orb3 { animation: floatOrb3 15s ease-in-out infinite; }
        
        
      `}</style>

      <div className="login-bg min-h-screen relative flex flex-col items-center justify-center overflow-hidden">
        
        {/* Orb 1 — Blue */}
        <div className="orb1 absolute top-[-5%] left-[-5%] w-[520px] h-[520px] rounded-full blur-[130px] z-0"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.55) 0%, rgba(37,99,235,0.2) 60%, transparent 100%)' }}
        />

        {/* Orb 2 — Indigo/Violet */}
        <div className="orb2 absolute bottom-[-10%] right-[-5%] w-[580px] h-[580px] rounded-full blur-[140px] z-0"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.45) 0%, rgba(79,70,229,0.15) 60%, transparent 100%)' }}
        />

        {/* Orb 3 — Cyan accent */}
        <div className="orb3 absolute top-[35%] left-[25%] w-[380px] h-[380px] rounded-full blur-[110px] z-0"
          style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.18) 0%, transparent 70%)' }}
        />

        {/* Subtle grid */}
        <div className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '32px 32px'
          }}
        />

        <div className="relative z-10 w-full px-6 max-w-md flex flex-col items-center">
          {/* Header Text */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-white tracking-wide mb-2 drop-shadow-md">
              Welcome Back
            </h1>
            <p className="text-white/70 text-[15px] font-medium drop-shadow">
              Sign in to continue building your<br />dreams
            </p>
          </div>

          {/* Login Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full bg-white/95 backdrop-blur-xl rounded-[24px] p-6 shadow-2xl border-[4px] border-blue-400/30"
          >
            
            {/* Custom Tab Toggle */}
            <div className="bg-[#f0f4f8] p-1.5 rounded-2xl flex mb-8">
              <button
                onClick={() => setActiveTab('Customer')}
                className={`flex-1 py-2.5 text-[15px] font-bold rounded-xl transition-all duration-300 ${
                  activeTab === 'Customer' 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Customer
              </button>
              <button
                onClick={() => setActiveTab('Employee')}
                className={`flex-1 py-2.5 text-[15px] font-bold rounded-xl transition-all duration-300 ${
                  activeTab === 'Employee' 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Employee
              </button>
              <button
                onClick={() => setActiveTab('Admin')}
                className={`flex-1 py-2.5 text-[15px] font-bold rounded-xl transition-all duration-300 ${
                  activeTab === 'Admin' 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Admin
              </button>
            </div>

            <h2 className="text-[22px] font-bold text-center text-gray-900 mb-6">
              {activeTab === 'Customer' ? 'Customer Login' : activeTab === 'Employee' ? 'Employee Login' : 'Admin Portal'}
            </h2>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              
              {/* Mobile Number Input */}
              <div className="flex items-center bg-[#f4f7fb] border border-gray-200 rounded-xl px-4 py-3.5 focus-within:border-blue-500 focus-within:bg-white transition-colors shadow-sm">
                <Phone size={18} className="text-blue-500 mr-3 shrink-0" />
                <input 
                  type="tel" 
                  required
                  placeholder="Mobile Number" 
                  className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[15px] font-medium"
                  value={formData.mobile}
                  onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                />
              </div>

              {/* Password Input */}
              <div className="flex items-center bg-[#f4f7fb] border border-gray-200 rounded-xl px-4 py-3.5 focus-within:border-blue-500 focus-within:bg-white transition-colors shadow-sm">
                <Lock size={18} className="text-blue-500 mr-3 shrink-0" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  placeholder="Password" 
                  className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[15px] font-medium"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 ml-2"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between pt-1 pb-2">
                <label className="flex items-center cursor-pointer group">
                  <div className="relative flex items-center justify-center w-5 h-5 mr-2">
                    <input 
                      type="checkbox" 
                      className="peer appearance-none w-5 h-5 border-2 border-blue-500 rounded-md checked:bg-blue-500 transition-colors cursor-pointer"
                      checked={formData.rememberMe}
                      onChange={(e) => setFormData({...formData, rememberMe: e.target.checked})}
                    />
                    <svg className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100" viewBox="0 0 14 10" fill="none">
                      <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className="text-[14px] font-medium text-gray-600 group-hover:text-gray-800 transition-colors">Remember Me</span>
                </label>

                <button 
                  type="button"
                  onClick={() => alert("Forgot Password - Coming Soon!")}
                  className="text-[14px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Login Button */}
              <button 
                type="submit"
                className="w-full bg-[#1877f2] hover:bg-blue-700 text-white font-bold rounded-xl h-[52px] flex items-center justify-center shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98] uppercase tracking-wide text-[16px] mt-2"
              >
                {activeTab === 'Admin' ? 'Admin Login' : activeTab === 'Employee' ? 'Employee Login' : 'Login'}
              </button>

            </form>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Login;





