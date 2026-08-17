import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, X, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BLUE_METALS_PRODUCTS = [
  { name: 'P Sand', image: '/brands/psand.png', description: 'Plastering sand engineered for smooth finishes and strong adhesion.' },
  { name: 'M Sand', image: '/brands/msand.png', description: 'Manufactured sand with optimal gradation for robust concrete mixes.' },
  { name: 'Aggregate 6mm', image: '/brands/aggregate.png', description: 'Fine aggregate suitable for specialized construction needs.' },
  { name: 'Aggregate 12mm', image: '/brands/aggregate.png', description: 'Medium aggregate ensuring high structural density.' },
  { name: 'Aggregate 20mm', image: '/brands/aggregate.png', description: 'Standard aggregate ideal for all-purpose concrete applications.' },
  { name: 'Aggregate 40mm', image: '/brands/aggregate.png', description: 'Coarse aggregate for heavy-duty foundation and paving works.' },
  { name: 'Wet Mix', image: '/brands/wet-mix.png', description: 'Pre-mixed aggregates tailored for road base construction.' },
  { name: 'Crusher Dust', image: '/brands/crusher-dust.png', description: 'High-quality quarry dust for effective leveling and filling.' },
  { name: 'Sludge', image: '/brands/sludge.png', description: 'Construction sludge material for reliable backfilling applications.' }
];

const BlueMetalsBrands = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white pt-[65px]">
      {/* Header */}
      <div className="sticky top-[65px] z-10 p-4 sm:p-6 bg-white border-b border-gray-200 shadow-sm flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center p-2 shrink-0 bg-blue-50">
            <Package size={24} className="text-blue-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold tracking-widest uppercase mb-0.5 text-blue-600">
              {BLUE_METALS_PRODUCTS.length} Products
            </p>
            <h3 className="text-lg sm:text-xl md:text-2xl font-black text-gray-900 truncate">Blue Metals</h3>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {BLUE_METALS_PRODUCTS.map((product, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className={`flex flex-col bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-300 hover:shadow-sm transition-all ${product.image ? 'gap-2' : 'gap-4'}`}
            >
              {product.image && (
                <div className="w-full h-48 rounded-2xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center p-4 mb-3">
                  <img src={product.image} alt={product.name} className="w-full h-full object-contain transition-transform duration-300 hover:scale-105" />
                </div>
              )}
              <div className="flex items-center gap-4">
                {!product.image && (
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-blue-50">
                    <Package size={16} className="text-blue-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 text-sm truncate">{product.name}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                      Metals
                    </span>
                  </div>
                </div>
              </div>
              {product.description && (
                <div className="mt-3 text-[13px] text-gray-600 leading-relaxed font-medium">
                  {product.description}
                </div>
              )}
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlueMetalsBrands;
