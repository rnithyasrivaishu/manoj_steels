import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, User, Phone, MapPin, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clearCart } from '../store/cartSlice';

const Checkout = () => {
  const { items, totalAmount } = useSelector(state => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    partyName: '',
    contactNumber: '',
    deliveryAddress: ''
  });

  const [showSuccess, setShowSuccess] = useState(false);

  const handlePlaceOrder = () => {
    if (items.length === 0) return;

    // Create order object with zeroed prices for B2B admin quoting
    const orderItems = items.map(item => ({
      ...item,
      unitPrice: 0,
      totalPrice: 0
    }));

    const roleForAPI = localStorage.getItem('userRole') || 'Customer';
    let nameForAPI = 'User';
    try {
      const parsedUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      nameForAPI = parsedUser.name || 'User';
    } catch (e) { }

    const newOrder = {
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toISOString(),
      partyName: formData.partyName,
      contactNumber: formData.contactNumber,
      deliveryAddress: formData.deliveryAddress,
      items: orderItems,
      totalAmount: 0,
      status: 'Pending',
      employeeRole: roleForAPI,
      employeeName: nameForAPI
    };

    // Save to local storage
    const existingOrders = JSON.parse(localStorage.getItem('manoj_orders') || '[]');
    localStorage.setItem('manoj_orders', JSON.stringify([newOrder, ...existingOrders]));

    // Simulate order placement
    setShowSuccess(true);

    // After 3 seconds, clear cart and redirect
    setTimeout(() => {
      dispatch(clearCart());
      setShowSuccess(false);
      navigate('/');
    }, 3000);
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-24 relative font-sans">
      {/* Blue App Bar */}
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center sticky top-0 z-40 shadow-md">
        <button onClick={() => navigate(-1)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="flex-1 text-center text-xl font-bold pr-8">Checkout</h1>
      </div>

      <div className="px-5 pt-6 pb-6 max-w-lg mx-auto">
        <h2 className="text-[22px] font-bold text-black mb-5">Party Details</h2>

        <div className="space-y-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 flex items-center gap-3 shadow-sm">
            <User size={20} className="text-blue-500/80" />
            <input
              type="text"
              placeholder="Party Name"
              className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[15px]"
              value={formData.partyName}
              onChange={(e) => setFormData({ ...formData, partyName: e.target.value })}
            />
          </div>

          <div className="bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 flex items-center gap-3 shadow-sm">
            <Phone size={20} className="text-blue-500/80" />
            <input
              type="tel"
              placeholder="Contact Number"
              className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[15px]"
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
            />
          </div>

          <div className="bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 flex items-center gap-3 shadow-sm">
            <MapPin size={20} className="text-blue-500/80" />
            <input
              type="text"
              placeholder="Delivery Address"
              className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[15px]"
              value={formData.deliveryAddress}
              onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
            />
          </div>
        </div>

        <div className="h-px bg-gray-200 w-full mb-6"></div>

        <h2 className="text-[22px] font-bold text-black mb-5">Order Summary</h2>

        <div className="space-y-5 mb-5">
          {items.map((item, index) => (
            <div key={item.id || index} className="flex justify-between items-start">
              <div>
                <div className="text-black font-semibold text-[17px] leading-tight mb-1">{item.name}</div>
                <div className="text-gray-500 text-[15px]">Qty: {item.quantity}</div>
              </div>
              <div className="text-black font-bold text-[17px]">
                ₹{item.totalPrice?.toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        <div className="h-px bg-gray-200 w-full my-5"></div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-500 text-[16px] font-medium">Items Total</span>
            <span className="text-black font-bold text-[16px]">₹{totalAmount?.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-white drop-shadow-[0_0_1px_rgba(0,0,0,0.3)] font-bold text-xl">Total</span>
            <span className="text-blue-600 font-bold text-xl">₹{totalAmount?.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gray-50 border-t border-gray-200/50">
        <button
          onClick={handlePlaceOrder}
          disabled={items.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-2xl h-14 flex items-center justify-center text-[16px] shadow-sm transition-colors uppercase tracking-wide"
        >
          PLACE ORDER
        </button>
      </div>

      {/* Success Modal Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-3xl p-8 flex flex-col items-center text-center max-w-sm w-full shadow-2xl"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle size={40} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Placed!</h2>
              <p className="text-gray-500 mb-6">Your quotation request has been successfully submitted. We will contact you shortly.</p>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 3 }}
                  className="h-full bg-green-500"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Checkout;
