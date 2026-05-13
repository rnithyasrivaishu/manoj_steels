import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Truck, MapPin, CheckCircle2, ArrowLeft } from 'lucide-react';
import { clearCart } from '../store/cartSlice';

const Checkout = () => {
  const { items, grandTotal } = useSelector(state => state.cart);
  const [isOrdered, setIsOrdered] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setIsOrdered(true);
    setTimeout(() => {
      dispatch(clearCart());
      navigate('/');
    }, 5000);
  };

  if (isOrdered) {
    return (
      <div className="min-h-screen bg-industrial-black flex items-center justify-center pt-20">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center p-12 bg-industrial-dark border border-white/5 rounded-3xl max-w-lg mx-4"
        >
          <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-display font-extrabold text-white mb-4">ORDER PLACED SUCCESSFULLY!</h2>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Your order has been received and is being processed. An invoice will be sent to your registered email/phone.
          </p>
          <div className="bg-industrial-black border border-white/10 rounded-2xl p-6 mb-8 text-left">
            <div className="flex justify-between mb-2">
              <span className="text-gray-500 text-sm">Order ID:</span>
              <span className="text-white font-bold">#MS-99824</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Amount Paid:</span>
              <span className="text-industrial-accent font-bold">₹{grandTotal.toLocaleString()}</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 italic">Redirecting you to home page in 5 seconds...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-industrial-black min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center gap-4 mb-12">
          <Link to="/cart" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-white">
            CHECK<span className="text-industrial-accent">OUT</span>
          </h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 xl:grid-cols-3 gap-12">
          <div className="xl:col-span-2 space-y-8">
            {/* Shipping Info */}
            <div className="p-8 bg-industrial-dark border border-white/5 rounded-3xl">
              <h3 className="text-white font-bold text-xl mb-8 flex items-center gap-3">
                <MapPin className="text-industrial-accent" size={24} />
                Shipping Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                  <input type="text" required className="input-field" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Phone Number</label>
                  <input type="tel" required className="input-field" placeholder="+91 98765 43210" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Site Address</label>
                  <input type="text" required className="input-field" placeholder="123 Construction Site, Sector 4..." />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">City</label>
                  <input type="text" required className="input-field" placeholder="Mumbai" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Pincode</label>
                  <input type="text" required className="input-field" placeholder="400001" />
                </div>
              </div>
            </div>

            {/* Delivery Method */}
            <div className="p-8 bg-industrial-dark border border-white/5 rounded-3xl">
              <h3 className="text-white font-bold text-xl mb-8 flex items-center gap-3">
                <Truck className="text-industrial-accent" size={24} />
                Delivery Method
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-industrial-black border-2 border-industrial-accent rounded-2xl flex items-center gap-4">
                  <div className="w-4 h-4 rounded-full bg-industrial-accent" />
                  <div>
                    <div className="text-white font-bold">Standard Delivery</div>
                    <div className="text-gray-500 text-xs">Within 24-48 Hours</div>
                  </div>
                  <div className="ml-auto text-industrial-accent font-bold">FREE</div>
                </div>
                <div className="p-4 bg-industrial-black border border-white/5 rounded-2xl flex items-center gap-4 opacity-50 cursor-not-allowed">
                  <div className="w-4 h-4 rounded-full border border-gray-600" />
                  <div>
                    <div className="text-white font-bold">Express Delivery</div>
                    <div className="text-gray-500 text-xs">Within 12 Hours</div>
                  </div>
                  <div className="ml-auto text-white font-bold">₹2,000</div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="p-8 bg-industrial-dark border border-white/5 rounded-3xl">
              <h3 className="text-white font-bold text-xl mb-8 flex items-center gap-3">
                <CreditCard className="text-industrial-accent" size={24} />
                Payment Method
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-industrial-black border border-white/10 rounded-2xl flex items-center gap-4">
                  <input type="radio" name="payment" defaultChecked className="accent-industrial-accent" />
                  <span className="text-white font-bold">Cash on Delivery / On-Site Payment</span>
                </div>
                <div className="p-4 bg-industrial-black border border-white/10 rounded-2xl flex items-center gap-4 opacity-50 cursor-not-allowed">
                  <input type="radio" name="payment" disabled className="accent-industrial-accent" />
                  <span className="text-white font-bold">Net Banking / UPI (Coming Soon)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Review */}
          <div className="xl:col-span-1">
            <div className="bg-industrial-dark border border-white/5 rounded-3xl p-8 sticky top-32">
              <h3 className="text-white font-display font-bold text-2xl mb-8">Order Review</h3>
              <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2">
                {items.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <img src={item.image} className="w-12 h-12 rounded-lg object-cover" alt="" />
                    <div className="flex-1">
                      <div className="text-white text-sm font-bold line-clamp-1">{item.name}</div>
                      <div className="text-gray-500 text-xs">Qty: {item.quantity}</div>
                    </div>
                    <div className="text-white text-sm font-bold">₹{item.totalPrice}</div>
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t border-white/10">
                <div className="flex justify-between text-white font-bold text-xl mb-8">
                  <span>Grand Total</span>
                  <span className="text-industrial-accent">₹{grandTotal.toLocaleString()}</span>
                </div>
                <button type="submit" className="btn-primary w-full h-14 font-extrabold text-lg">
                  Place Order
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
