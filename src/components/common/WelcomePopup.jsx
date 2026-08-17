import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, ShieldCheck, ArrowRight, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const WelcomePopup = () => {
  const [show, setShow] = useState(false);
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');
  const navigate = useNavigate();

  // Only show for non-authenticated (public) users who haven't filled details yet
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const hasVisitorDetails = sessionStorage.getItem('visitorDetails');

  useEffect(() => {
    // Show ONLY on the public home page (not logged in)
    if (!isAuthenticated && !hasVisitorDetails) {
      const t = setTimeout(() => setShow(true), 300);
      return () => clearTimeout(t);
    }
    // Do NOT show after login
  }, []);

  // Popup closes only after form is submitted
  const handleClose = () => {}; // backdrop click does nothing — must fill form

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pincode.trim().length === 6 && phone.trim().length >= 10) {
      sessionStorage.setItem('visitorDetails', JSON.stringify({ pincode, phone }));
      setShow(false);
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-[92vw] sm:max-w-[540px] md:max-w-[750px] overflow-hidden flex flex-col md:flex-row mx-auto"
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-full transition-colors"
            >
              <X size={16} />
            </button>

            {/* ── LEFT SIDE: Brand & Context (Dark Theme) ── */}
            <div className="relative w-full md:w-[40%] bg-gradient-to-br from-[#01206D] to-[#01206D] p-6 sm:p-8 flex flex-col justify-between overflow-hidden text-white">
              {/* Abstract decorative circles */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/4"></div>
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#42A5F5] opacity-20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/3"></div>

              <div className="relative z-10">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-xl flex items-center justify-center shadow-lg mb-4 sm:mb-6 overflow-hidden">
                  <img src="/title.jpeg" alt="Manoj Steels Logo" className="w-full h-full object-cover" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight mb-2">
                  Welcome to{' '}
                  <span className="text-yellow-400">Manoj Steels</span>
                </h3>
                <p className="text-blue-100 text-sm sm:text-[15px] font-semibold italic mb-2 sm:mb-3">
                  "Build your dream home with us"
                </p>
                <p className="text-blue-100 text-xs sm:text-sm leading-relaxed hidden sm:block">
                  To provide you with accurate pricing and delivery options, we need to know your location.
                </p>
              </div>

              <div className="relative z-10 mt-4 sm:mt-8 flex flex-row sm:flex-col gap-3 sm:gap-3">
                <div className="flex items-center gap-2 sm:gap-3 text-blue-100 text-xs sm:text-sm font-medium">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/20 shrink-0">
                    <ShieldCheck size={13} className="text-green-400" />
                  </div>
                  100% Genuine Products
                </div>
              </div>
            </div>

            {/* ── RIGHT SIDE: Action Form (Light Theme) ── */}
            <div className="w-full md:w-[60%] bg-white p-6 sm:p-8 md:p-10 flex flex-col justify-center relative">

              <div className="mb-5 sm:mb-8 flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#01206D] shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <h2 className="text-lg sm:text-[22px] font-bold text-gray-900 leading-none mb-1">
                    Access Required
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                    <span className="text-red-500 font-bold">You must enter your Phone Number and Pincode to open the website.</span>
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2 ml-1">
                    Check Pincode Availability
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={6}
                      inputMode="numeric"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit Pincode"
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm font-medium rounded-xl sm:rounded-2xl px-4 sm:px-5 py-3 sm:py-4 outline-none focus:bg-white focus:border-[#01206D] focus:ring-4 focus:ring-[#01206D]/10 transition-all placeholder:text-gray-400 placeholder:font-normal"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2 ml-1">
                    Enter Your Phone Number
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-[#01206D]">
                      <Phone size={16} />
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 10-digit mobile number"
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm font-medium rounded-xl sm:rounded-2xl pl-10 pr-4 sm:pr-5 py-3 sm:py-4 outline-none focus:bg-white focus:border-[#01206D] focus:ring-4 focus:ring-[#01206D]/10 transition-all placeholder:text-gray-400 placeholder:font-normal"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={pincode.length !== 6 || phone.length < 10}
                  className="w-full bg-[#01206D] disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-[#01206D] text-white font-bold text-sm rounded-xl sm:rounded-2xl py-3 sm:py-4 transition-all active:scale-[0.98] shadow-lg shadow-[#01206D]/20 disabled:shadow-none flex items-center justify-center gap-2"
                >
                  Verify & Continue
                </button>
              </form>

              {!isAuthenticated && (
                <div className="mt-4 sm:mt-6">
                  <div className="flex items-center gap-3 sm:gap-4 my-4 sm:my-5">
                    <div className="flex-1 h-px bg-gray-100"></div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest whitespace-nowrap">Or sign in</span>
                    <div className="flex-1 h-px bg-gray-100"></div>
                  </div>
                  <button
                    onClick={() => { setShow(false); navigate('/login'); }}
                    className="w-full group flex items-center justify-between bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-[#01206D]/30 rounded-xl sm:rounded-2xl p-3 sm:p-4 transition-all"
                  >
                    <div className="flex flex-col text-left">
                      <span className="text-[#01206D] font-bold text-sm">Sign In to Account</span>
                      <span className="text-gray-500 text-xs mt-0.5">Use your saved addresses</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400 group-hover:text-[#01206D] group-hover:bg-[#01206D]/10 transition-colors">
                      <ArrowRight size={16} />
                    </div>
                  </button>
                </div>
              )}
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomePopup;
