import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, X, ArrowLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CEMENT_BRANDS = [
  {
    id: 'ramco',
    name: 'Ramco Cement',
    image: '/brands/ramco-cement.webp',
    badgeColor: '#EA580C',
    bgColor: '#FFF7ED',
    products: [
      { 
        name: 'Ramco Super Grade PPC', 
        weight: '50 Kg', 
        price: '₹360', 
        type: 'Portland Pozzolana',
        image: '/brands/ramco-super-grade.webp',
        description: 'High-quality Portland Pozzolana Cement offering high durability, excellent workability, and superior resistance to chemical attacks for general construction.'
      },
      {
        name: 'Ramco Supercrete',
        type: 'High Strength',
        image: '/brands/ramco-supercrete.jpeg',
        description: 'Specialized for concrete. Ramco Supercrete is a premium quality cement that provides high early strength and excellent durability. Ideal for fast-paced construction and heavy-duty structural elements.'
      },
      {
        name: 'Ramco Super Fast',
        type: 'Rapid Hardening',
        image: '/brands/ramco-super-fast.jpg',
        description: 'Rapid hardening cement formulated for fast setting and early strength gain, perfect for urgent construction needs.',
        features: ['Hollow blocks', 'Solid blocks', 'Paving blocks', 'Window & door frames', 'Ornamental blocks']
      }
    ]
  },
  {
    id: 'ultratech',
    name: 'UltraTech Cement',
    image: '/brands/ultratech-cement.jpg',
    badgeColor: '#1D4ED8',
    bgColor: '#EFF6FF',
    products: [
      { 
        name: 'UltraTech Composite', 
        weight: '50 Kg', 
        price: '₹390', 
        type: 'Composite Cement',
        image: '/brands/ultratech-composite.png',
        description: 'Advanced composite cement providing high strength, low heat of hydration, and enhanced durability for modern construction needs.'
      },
      { 
        name: 'UltraTech PPC', 
        weight: '50 Kg', 
        price: '₹380', 
        type: 'Portland Pozzolana',
        image: '/brands/ultratech-ppc.png',
        description: 'Premium blended cement offering high fineness and superior workable properties for all general purpose construction.'
      },
      { 
        name: 'UltraTech Super', 
        weight: '50 Kg', 
        price: '₹420', 
        type: 'Premium Grade',
        image: '/brands/ultratech-super.png',
        description: 'High performance cement ideal for critical structural applications requiring high early strength.'
      },
      { 
        name: 'UltraTech Block Build', 
        weight: '50 Kg', 
        price: '₹360', 
        type: 'Block Joining',
        image: '/brands/ultratech-block-build.png',
        description: 'Specialized block jointing mortar engineered for strong bonding, better adhesion, and highly durable masonry work.'
      }
    ]
  },
  {
    id: 'dalmia',
    name: 'Dalmia Cement',
    image: '/brands/dalmia-cement.jpg',
    badgeColor: '#15803D',
    bgColor: '#F0FDF4',
    products: [
      { 
        name: 'Dalmia RCF', 
        weight: '50 Kg', 
        price: '₹380', 
        type: 'Roof Column Foundation',
        image: '/brands/dalmia-rcf.png',
        description: 'Specialized cement for Roof, Column, and Foundation applications ensuring supreme structural integrity.'
      },
      { 
        name: 'Dalmia DSP Cement', 
        weight: '50 Kg', 
        price: '₹390', 
        type: 'Duraplast',
        image: '/brands/dalmia-dsp.png',
        description: 'Premium slag cement specifically engineered for superior strength and long-lasting durability.'
      },
      { 
        name: 'Dalmia Insta Pro', 
        weight: '50 Kg', 
        price: '₹370', 
        type: 'Professional Grade',
        image: '/brands/dalmia-insta-pro.png',
        description: 'High-performance cement designed for fast setting, early strength gain, and efficient construction work.'
      }
    ]
  },
  {
    id: 'chettinad',
    name: 'Chettinad Cement',
    image: '/brands/chettinad-cement.jpg',
    badgeColor: '#7E22CE',
    bgColor: '#FAF5FF',
    products: [
      { 
        name: 'Chettinad Max Crete', 
        weight: '50 Kg', 
        price: '₹380', 
        type: 'Premium Quality',
        image: '/brands/chettinad-max-crete.png',
        description: 'Advanced cement tailored for high-strength concrete, offering rapid hardening and excellent finishing properties.'
      },
      { 
        name: 'Chettinad Super Grade', 
        weight: '50 Kg', 
        price: '₹370', 
        type: 'Super Grade',
        image: '/brands/chettinad-super-grade.png',
        description: 'High-quality blended cement ensuring long-term durability and resistance to harsh environmental conditions.'
      },
      { 
        name: 'Chettinad HBC', 
        weight: '50 Kg', 
        price: '₹390', 
        type: 'High Bonding Cement',
        image: '/brands/chettinad-hbc.png',
        description: 'Specialized High Bonding Cement perfect for critical structural elements and heavy-duty foundations.'
      }
    ]
  },
  {
    id: 'valimai',
    name: 'Valimai Cement',
    image: '/brands/valimai-cement.jpg',
    badgeColor: '#B45309',
    bgColor: '#FFFBEB',
    products: []
  },
  {
    id: 'maha',
    name: 'Maha Cement',
    image: '/brands/maha-cement.jpg',
    badgeColor: '#BE123C',
    bgColor: '#FFF1F2',
    products: []
  },
  {
    id: 'acc',
    name: 'ACC Cement',
    image: '/brands/acc-cement.webp',
    badgeColor: '#334155',
    bgColor: '#F8FAFC',
    products: [
      { 
        name: 'ACC PPC', 
        weight: '50 Kg', 
        price: '₹380', 
        type: 'Portland Pozzolana',
        image: '/brands/acc-ppc.png',
        description: 'Premium blended cement offering superior strength, enhanced workability, and protection against harsh environmental elements.'
      },
      { 
        name: 'ACC Concrete Plus', 
        weight: '50 Kg', 
        price: '₹410', 
        type: 'High Performance',
        image: '/brands/acc-cibcrete-plus.png',
        description: 'High-performance specialized cement engineered for crucial structural applications ensuring advanced durability and strength.'
      }
    ]
  }
];

/* ─── Product Side Drawer ─── */
const ProductDrawer = ({ brand, onClose, navigate }) => (
  <AnimatePresence>
    {brand && (
      <>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 w-full h-full bg-gray-50 flex flex-col overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 p-6 bg-white border-b border-gray-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center p-2 shrink-0" style={{ backgroundColor: brand.bgColor }}>
                <img src={brand.image} alt={brand.name} className="w-full h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold tracking-widest uppercase mb-0.5" style={{ color: brand.badgeColor }}>
                  {brand.products.length} Products
                </p>
                <h3 className="text-xl md:text-2xl font-black text-gray-900 truncate">{brand.name}</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Products */}
          <div className="flex-1 w-full max-w-[1400px] mx-auto p-6 md:p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {brand.products.map((product, idx) => (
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
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: brand.bgColor }}>
                      <Package size={16} style={{ color: brand.badgeColor }} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 text-sm truncate">{product.name}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: brand.bgColor, color: brand.badgeColor }}>
                        {product.type}
                      </span>
                    </div>
                  </div>
                </div>
                {product.description && (
                  <div className="mt-3 text-[13px] text-gray-600 leading-relaxed font-medium">
                    {product.description}
                  </div>
                )}
                {product.features && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.features.map((feature, fIdx) => (
                      <span key={fIdx} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                        {feature}
                      </span>
                    ))}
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

        </motion.div>
      </>
    )}
  </AnimatePresence>
);

/* ─── Page ─── */
const CementsBrands = () => {
  const [selectedBrand, setSelectedBrand] = useState(null);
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
              {CEMENT_BRANDS.length} Brands
            </p>
            <h3 className="text-lg sm:text-xl md:text-2xl font-black text-gray-900 truncate">Cements</h3>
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
          {CEMENT_BRANDS.map((brand, idx) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              onClick={() => setSelectedBrand(brand)}
              className={`flex flex-col bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-300 hover:shadow-sm transition-all gap-2 cursor-pointer group`}
            >
              <div className="w-full h-48 rounded-2xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center p-4 mb-3">
                <img
                  src={brand.image}
                  alt={brand.name}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 text-sm truncate">{brand.name}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span 
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit" 
                      style={{ backgroundColor: brand.bgColor, color: brand.badgeColor }}
                    >
                      <Package size={10} />
                      {brand.products.length} Products
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex justify-center mt-auto">
                <button
                  className="flex items-center justify-center gap-2 px-8 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm hover:shadow-md transition-all w-full sm:w-auto"
                >
                  <ShoppingCart size={18} />
                  View Products
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <ProductDrawer brand={selectedBrand} onClose={() => setSelectedBrand(null)} navigate={navigate} />
    </div>
  );
};

export default CementsBrands;
