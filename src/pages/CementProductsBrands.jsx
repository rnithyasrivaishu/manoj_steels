import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, CheckCircle, X, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PRODUCTS = [
  {
    name: 'Cement Post',
    image: '/brands/cement-post.png',
    description:
      'Cement posts are precast concrete structural members manufactured using high-grade cement, fine aggregates, and steel reinforcement. They are widely used in fencing, boundary walls, agricultural land demarcation, compound walls, and general civil construction. Known for their high compressive strength, weather resistance, and long service life, cement posts require minimal maintenance and offer excellent value compared to timber or steel alternatives.',
    sizeLabel: 'Available Lengths',
    sizes: ["6'", "7'", "8'", "9'", "10'", "12'"],
  },
  {
    name: 'Cement Jolly',
    image: '/brands/cement-jolly.png',
    description:
      'Cement jollies are precast concrete members used for roofing, pergola supports, and structural spanning applications. Manufactured with reinforced concrete for superior load-bearing capacity, they are an economical and durable alternative to wooden or steel joists in residential and commercial construction.',
    sizeLabel: 'Available Sizes',
    sizes: ['1 × 1', '1 × 1½', '1½ × 1½', '2 × 1', '2 × 1½', '2 × 2'],
  },
  {
    name: 'Hollow Ring',
    image: '/brands/hollow-ring.png',
    description:
      'Hollow rings are precast concrete rings commonly used for septic tank construction, open wells, borewell lining, and underground drainage chambers. Made with high-quality cement and aggregate mix, these rings provide excellent structural strength, are resistant to soil pressure, and ensure long-lasting performance in underground applications.',
    sizeLabel: 'Available Sizes',
    sizes: ['3 × 1', '3 × 1½'],
  },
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

const CementProductsBrands = () => {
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
              {PRODUCTS.length} Products
            </p>
            <h3 className="text-lg sm:text-xl md:text-2xl font-black text-gray-900 truncate">Cement Products</h3>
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
          {PRODUCTS.map((product, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
            className={`flex flex-col bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-300 hover:shadow-sm transition-all gap-2`}
          >
            {/* Product Image */}
            <div className="w-full h-48 rounded-2xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center p-4 mb-3">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain transition-transform duration-300 hover:scale-105"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-sm truncate">{product.name}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                    Precast
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 text-[13px] text-gray-600 leading-relaxed font-medium">
              {product.description}
            </div>

            {/* Sizes */}
            <div className="mt-4 mb-2">
              <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                {product.sizeLabel}
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size, i) => (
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
        ))}
        </div>
      </div>
    </div>
  );
};

export default CementProductsBrands;
