import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Package, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import hardWorkerBrandImg from '../assets/hardworkers.png';
import ultratechBrandImg from '../assets/ultratech tilefixo.png';

const BRANDS = [
  {
    id: 'hardworker',
    name: 'Hard Worker',
    tagline: 'Premium Tile Fix Adhesive',
    image: hardWorkerBrandImg,
    badgeColor: '#EA580C',
    bgColor: '#FFF7ED',
    products: [
      { name: 'Tile Fix Standard', image: '/brands/201.avif', type: 'Standard', description: 'Standard quality tile adhesive for general indoor applications.' },
      { name: 'Tile Fix Premium', image: '/brands/202.avif', type: 'Premium', description: 'Premium tile adhesive offering superior bond strength for specialized applications.' },
      { name: 'Tile Fix Heavy Duty', image: '/brands/203.avif', type: 'Heavy Duty', description: 'Heavy-duty tile adhesive engineered for high-traffic and exterior use.' },
      { name: 'Tile Fix Special', image: '/brands/204.avif', type: 'Special', description: 'Specialized tile fixing solution providing enhanced durability.' },
      { name: 'Tile Fix Supreme', image: '/brands/206.avif', type: 'Supreme', description: 'Supreme quality tile adhesive ensuring long-lasting and robust installations.' },
    ],
  },
  {
    id: 'ultratech',
    name: 'UltraTech Tilefixo',
    tagline: 'Engineered Tile Bonding Solutions',
    image: ultratechBrandImg,
    badgeColor: '#1D4ED8',
    bgColor: '#EFF6FF',
    products: [],
  },
];

/* ─── Product Drawer (same style as CementsBrands) ─── */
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
                <h3 className="text-xl md:text-2xl font-black text-gray-900 truncate">Products</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
            >
              <ArrowLeft size={20} />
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
                  className="flex flex-col bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-300 hover:shadow-sm transition-all gap-2"
                >
                  {product.image && (
                    <div className="w-full h-48 rounded-2xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center p-4 mb-3">
                      <img src={product.image} alt={product.name} className="w-full h-full object-contain transition-transform duration-300 hover:scale-105" />
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 text-sm">{product.name}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: brand.bgColor, color: brand.badgeColor }}
                        >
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
const TileFixBrands = () => {
  const navigate = useNavigate();
  const [selectedBrand, setSelectedBrand] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white pt-[65px]">
      {/* Header */}
      <div className="sticky top-[65px] z-10 p-4 sm:p-6 bg-white border-b border-gray-200 shadow-sm flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center p-2 shrink-0 bg-orange-50">
            <Package size={24} className="text-orange-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold tracking-widest uppercase mb-0.5 text-orange-600">
              {BRANDS.length} Brands
            </p>
            <h3 className="text-lg sm:text-xl md:text-2xl font-black text-gray-900 truncate">Tile Fix</h3>
          </div>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Brand Grid — same structure as CementsBrands */}
      <div className="container mx-auto max-w-7xl px-4 md:px-8 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BRANDS.map((brand, idx) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              onClick={() => setSelectedBrand(brand)}
              className="flex flex-col bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-300 hover:shadow-sm transition-all gap-2 cursor-pointer group"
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
                <button className="flex items-center justify-center gap-2 px-8 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm hover:shadow-md transition-all w-full sm:w-auto">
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

export default TileFixBrands;
