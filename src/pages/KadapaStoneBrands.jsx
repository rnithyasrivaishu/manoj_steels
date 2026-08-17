import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, CheckCircle, X, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const KADAPA_SIZES = [
  '6 × 3', '6 × 6', '9 × 6', '12 × 6',
  '12 × 9', '18 × 9', '18 × 12', '24 × 12',
  '24 × 18', 'Custom Sizes'
];

const SizeChip = ({ label, color = 'blue' }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className={`flex items-center gap-1.5 rounded-xl px-3 py-2 ${
      color === 'blue'
        ? 'bg-blue-50 border border-blue-100'
        : 'bg-gray-50 border border-gray-200'
    }`}
  >
    <CheckCircle size={13} className={color === 'blue' ? 'text-blue-500 shrink-0' : 'text-gray-400 shrink-0'} />
    <span className={`text-sm font-semibold ${color === 'blue' ? 'text-blue-800' : 'text-gray-700'}`}>
      {label}
    </span>
  </motion.div>
);

const KadapaStoneBrands = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white pt-[65px]">
      {/* Header */}
      <div className="sticky top-[65px] z-10 p-4 sm:p-6 bg-white border-b border-gray-200 shadow-sm flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center p-2 shrink-0 bg-gray-100">
            <Package size={24} className="text-gray-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold tracking-widest uppercase mb-0.5 text-gray-600">
              1 Product
            </p>
            <h3 className="text-lg sm:text-xl md:text-2xl font-black text-gray-900 truncate">Kadapa Stone</h3>
          </div>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Grid */}
      <div className="container mx-auto max-w-7xl px-4 md:px-8 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className={`flex flex-col bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-300 hover:shadow-sm transition-all gap-2`}
          >
            {/* Product Image */}
            <div className="w-full h-48 rounded-2xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center p-4 mb-3">
              <img
                src="/brands/kadapa-stone.png"
                alt="Kadapa Stone"
                className="w-full h-full object-contain transition-transform duration-300 hover:scale-105"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-sm truncate">Kadapa Stone</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                    Natural Stone
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 text-[13px] text-gray-600 leading-relaxed font-medium">
              Kadapa stone, also known as limestone slab, is a naturally occurring dark grey / black stone
              quarried from Kadapa district, Andhra Pradesh. It is widely used in construction for flooring,
              wall cladding, roofing slabs, and garden pathways.
            </div>

            {/* Sizes */}
            <div className="mt-4 mb-2">
              <div className="flex flex-wrap gap-2">
                {KADAPA_SIZES.map((size, i) => (
                  <span key={i} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                    {size}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100 flex justify-center mt-auto">
              <button 
                onClick={() => navigate('/login')}
                className="flex items-center justify-center gap-2 px-8 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm hover:shadow-md transition-all w-full sm:w-auto"
              >
                <ShoppingCart size={18} />
                Buy Now
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default KadapaStoneBrands;
