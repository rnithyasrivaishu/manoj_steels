import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw, Star, Plus, Minus, Share2, ChevronLeft, ChevronDown } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { PRODUCTS } from '../utils/mockData';
import ProductCard from '../components/common/ProductCard';
import PartySelectionModal from '../components/common/PartySelectionModal';
import { addToPartyCart } from '../utils/cartUtils';
import logo from '../assets/logo.jpeg';

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [localProducts, setLocalProducts] = useState(() => {
    const savedProducts = localStorage.getItem('manoj_products');
    return savedProducts ? JSON.parse(savedProducts) : PRODUCTS;
  });
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [showPartyModal, setShowPartyModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const isCement = product?.category?.toLowerCase().includes('cement');
  const unit = isCement ? 'Bag' : 'Unit';

  useEffect(() => {
    window.scrollTo(0, 0);
    
    const loadProduct = async () => {
      const savedProducts = localStorage.getItem('manoj_products');
      let localProds = savedProducts ? JSON.parse(savedProducts) : PRODUCTS;
      let found = localProds.find(p => p.id === productId) || PRODUCTS.find(p => p.id === productId);
      
      if (!found) {
        // Fallback to fetch from API
        try {
          const apiProducts = await import('../utils/api').then(m => m.fetchProducts());
          if (apiProducts) {
            const mappedProducts = apiProducts.map(p => ({
              id: p.id.toString(),
              name: p.product_name,
              brand: p.brand_name || 'Generic',
              price: p.price,
              category: p.category_name || p.category,
              stock: p.stock_quantity || p.stock || 0,
              image: p.product_image || p.image || '',
              description: p.description || ''
            }));
            found = mappedProducts.find(p => p.id === productId);
            if (found || mappedProducts.length > 0) {
              const existingIds = new Set(localProds.map(p => p.id.toString()));
              const newFromApi = mappedProducts.filter(p => !existingIds.has(p.id));
              localProds = [...localProds, ...newFromApi];
              localStorage.setItem('manoj_products', JSON.stringify(localProds));
              setLocalProducts(localProds);
            }
          }
        } catch (e) {
          console.error("Error fetching products:", e);
        }
      }
      
      setProduct(found || { name: 'Product Not Found', price: 0, stock: 0, category: '', image: '', brand: 'N/A' });
      if (found) setActiveImage(0);
    };

    loadProduct();
  }, [productId]);

  const handleBackToCategories = (e) => {
    e.preventDefault();
    navigate('/categories');
  };

  const handleBackToHome = (e) => {
    e.preventDefault();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddClick = () => {
    if (product.category?.toLowerCase().includes('tmt') && !selectedSize) {
      alert('Please select a size first.');
      setShowSizeModal(true);
      return;
    }
    setShowPartyModal(true);
  };

  const handlePartySelect = async (party) => {
    setIsAdding(true);
    await addToPartyCart(party, product, quantity, selectedSize);
    setIsAdding(false);
    setShowPartyModal(false);
    setQuantity(1);
    setSelectedSize('');
    alert('Added to ' + party.name + '\'s cart successfully!');
  };

  if (!product) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;

  const images = [product.image, ...Array(3).fill(product.image)]; // Mock gallery

  return (
    <div className="bg-background min-h-screen pt-20 pb-10 relative overflow-hidden">
      {/* Professional Background Accent */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-slate-50 -skew-x-6 transform origin-top translate-x-10 z-0 pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        {/* Back Button */}
        <button 
          onClick={handleBackToCategories}
          className="flex items-center gap-3 text-industrial-accent hover:text-industrial-accentDark transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-industrial-accent/20 flex items-center justify-center group-hover:bg-industrial-accent group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>


        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 mb-24">
          {/* Gallery */}
          <div className="space-y-6">

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="aspect-square rounded-3xl overflow-hidden bg-gray-50 border-2 border-gray-200"
            >
              <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
            </motion.div>
            <div className="grid grid-cols-4 gap-4">
              {images.map((img, i) => (
                <button 
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-industrial-accent' : 'border-gray-200 opacity-70 hover:opacity-100'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <span className="px-3 py-1 bg-industrial-accent/10 border border-industrial-accent/20 text-industrial-accent text-xs font-bold rounded-full uppercase tracking-widest">
                  {product.brand}
                </span>
                <div className="flex items-center gap-1 text-industrial-accent">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                  <span className="text-gray-500 text-xs ml-2">(4.8 / 120 reviews)</span>
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-extrabold text-industrial-gray mb-4 leading-tight">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-4 mb-6">
                <span className="text-4xl font-display font-black text-industrial-accent">₹{product.price}</span>
                <span className="text-gray-500 line-through">₹{Math.round(product.price * 1.2)}</span>
                <span className="text-green-500 text-sm font-bold">20% OFF</span>
              </div>
              <p className="text-gray-500 leading-relaxed mb-8 text-lg">
                {product.description}
              </p>
            </div>

            {/* Inventory Status */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 mb-8 grid grid-cols-2 gap-8">
              <div>
                <span className="text-gray-500 text-xs font-bold uppercase tracking-widest block mb-2">Available Stock</span>
                <span className="text-industrial-gray font-bold text-xl">{product.stock} {unit}s</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs font-bold uppercase tracking-widest block mb-2">Sold Count</span>
                <span className="text-industrial-gray font-bold text-xl">{product.sold}+ Sold</span>
              </div>
            </div>

            {product.category?.toLowerCase().includes('tmt') && (
              <div className="mb-6">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Select Size</label>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full sm:w-2/3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 font-bold focus:outline-none focus:border-industrial-accent"
                >
                  <option value="" disabled>Choose Size...</option>
                  {['6', '8', '10', '12', '16', '20', '25', '30'].map(sz => (
                    <option key={sz} value={sz}>{sz}MM</option>
                  ))}
                </select>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-6 mt-auto">
              <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 sm:gap-6">
                <div className="flex items-center bg-gray-50 border border-gray-100 rounded-xl overflow-hidden h-14 w-full sm:w-auto shrink-0">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex-1 sm:w-12 h-full flex items-center justify-center text-gray-400 hover:text-industrial-accent hover:bg-industrial-accent/5 transition-colors"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-16 sm:w-12 text-center text-industrial-gray font-bold">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="flex-1 sm:w-12 h-full flex items-center justify-center text-gray-400 hover:text-industrial-accent hover:bg-industrial-accent/5 transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                <button 
                  onClick={() => {
                    if (product.category?.toLowerCase().includes('tmt') && !selectedSize) {
                      alert('Please select a size from the dropdown first.');
                      return;
                    }
                    setShowPartyModal(true);
                  }}
                  disabled={isAdding}
                  className="w-full sm:flex-1 min-w-[200px] h-14 bg-industrial-accent text-white font-extrabold rounded-xl flex items-center justify-center gap-3 hover:bg-industrial-accentDark transition-all active:scale-95 shadow-lg shadow-industrial-accent/20 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <ShoppingCart size={20} />
                  {isAdding ? 'Adding...' : 'Add to Cart'}
                </button>
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <button className="flex-1 sm:w-14 h-14 rounded-xl border border-gray-100 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-500/30 transition-all">
                    <Heart size={20} />
                  </button>
                  <button className="flex-1 sm:w-14 h-14 rounded-xl border border-gray-100 flex items-center justify-center text-gray-400 hover:text-industrial-accent transition-all">
                    <Share2 size={20} />
                  </button>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/5">
                {[
                  { icon: ShieldCheck, text: 'Genuine Material' },
                  { icon: Truck, text: '24h Delivery' },
                  { icon: RefreshCw, text: 'Easy Returns' },
                ].map((badge, i) => (
                  <div key={i} className="flex flex-col items-center text-center gap-2">
                    <badge.icon size={20} className="text-industrial-accent" />
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">{badge.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section>
          <h2 className="text-3xl font-display font-extrabold text-industrial-gray mb-12">
            RELATED <span className="text-industrial-accent">PRODUCTS</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
            {localProducts.slice(0, 5).map((prod, i) => (
              <ProductCard key={prod.id} product={prod} index={i} />
            ))}
          </div>
        </section>
      </div>

      {/* Size Selection Modal */}
      <AnimatePresence>
        {showSizeModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-sm rounded-2xl shadow-xl flex flex-col overflow-hidden"
            >
              <div className="p-4 text-center border-b border-gray-100">
                <h3 className="text-lg font-bold text-black">Select MM Size</h3>
              </div>
              <div className="flex flex-col max-h-[60vh] overflow-y-auto">
                {['6', '8', '10', '12', '16', '20', '25', '30'].map(size => (
                  <button 
                    key={size}
                    onClick={() => { setSelectedSize(size); setShowSizeModal(false); }}
                    className="py-3 text-center text-gray-800 text-[15px] border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    {size}MM
                  </button>
                ))}
              </div>
              <div className="p-3 text-center">
                <button 
                  onClick={() => setShowSizeModal(false)}
                  className="text-red-500 font-bold text-base w-full py-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PartySelectionModal
        isOpen={showPartyModal}
        onClose={() => setShowPartyModal(false)}
        onSelectParty={handlePartySelect}
      />
    </div>
  );
};

export default ProductDetail;


