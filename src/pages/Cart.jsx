import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Truck, Info } from 'lucide-react';
import { removeFromCart, updateQuantity } from '../store/cartSlice';

const Cart = () => {
  const { items, totalAmount, gstAmount, grandTotal, totalQuantity } = useSelector(state => state.cart);
  const dispatch = useDispatch();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-industrial-black pt-32 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-24 h-24 bg-industrial-dark rounded-full flex items-center justify-center text-gray-700 mx-auto mb-8">
            <ShoppingBag size={48} />
          </div>
          <h2 className="text-4xl font-display font-extrabold text-white mb-4">YOUR CART IS EMPTY</h2>
          <p className="text-gray-400 mb-10 max-w-md mx-auto">Looks like you haven't added any building materials yet. Start exploring our categories to find what you need.</p>
          <Link to="/categories" className="btn-primary inline-flex items-center gap-2">
            Start Shopping
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-industrial-black min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        <h1 className="text-4xl md:text-5xl font-display font-extrabold text-white mb-12">
          SHOPPING <span className="text-industrial-accent">CART</span>
          <span className="ml-4 text-xl font-sans font-medium text-gray-500">({totalQuantity} Items)</span>
        </h1>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="xl:col-span-2 space-y-6">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div 
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-industrial-dark border border-white/5 rounded-2xl p-4 md:p-6 flex flex-col md:flex-row gap-6 items-center"
                >
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-industrial-gray shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 text-center md:text-left">
                    <span className="text-industrial-accent text-[10px] font-bold uppercase tracking-widest block mb-1">{item.brand}</span>
                    <h3 className="text-white font-bold text-lg mb-2">{item.name}</h3>
                    <div className="text-industrial-accent font-display font-bold text-xl">₹{item.price}</div>
                  </div>

                  <div className="flex items-center bg-industrial-black border border-white/10 rounded-xl overflow-hidden h-12">
                    <button 
                      onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                      className="w-10 h-full flex items-center justify-center text-gray-500 hover:text-white transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-10 text-center text-white font-bold">{item.quantity}</span>
                    <button 
                      onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                      className="w-10 h-full flex items-center justify-center text-gray-500 hover:text-white transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="text-right min-w-[100px]">
                    <div className="text-white font-display font-black text-xl mb-1">₹{item.totalPrice}</div>
                    <button 
                      onClick={() => dispatch(removeFromCart(item.id))}
                      className="text-gray-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            <div className="p-6 rounded-2xl bg-white/5 border border-white/5 border-dashed flex items-center gap-4 text-gray-400 text-sm">
              <Truck size={20} className="text-industrial-accent" />
              <span>Standard delivery within 24-48 hours for industrial zones.</span>
            </div>
          </div>

          {/* Summary */}
          <div className="xl:col-span-1">
            <div className="bg-industrial-dark border border-white/5 rounded-3xl p-8 sticky top-32">
              <h3 className="text-white font-display font-bold text-2xl mb-8">Order Summary</h3>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span className="text-white font-bold">₹{totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>GST (18%)</span>
                  <span className="text-white font-bold">₹{gstAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Shipping</span>
                  <span className="text-green-500 font-bold uppercase text-xs">Calculated at Checkout</span>
                </div>
                <div className="pt-4 border-t border-white/10 flex justify-between">
                  <span className="text-white font-bold text-xl">Grand Total</span>
                  <span className="text-industrial-accent font-display font-black text-2xl">₹{grandTotal.toLocaleString()}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-3 h-14 mb-6">
                Proceed to Checkout
                <ArrowRight size={20} />
              </Link>

              <div className="bg-industrial-accent/10 border border-industrial-accent/20 rounded-xl p-4 flex gap-3">
                <Info size={18} className="text-industrial-accent shrink-0" />
                <p className="text-[10px] text-gray-300 leading-relaxed font-medium">
                  Tax invoice will be generated upon delivery. Please ensure correct GST details in your profile for input credit.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
