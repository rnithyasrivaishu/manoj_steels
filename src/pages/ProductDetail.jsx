import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw, Star, Plus, Minus, Share2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { PRODUCTS } from '../utils/mockData';
import ProductCard from '../components/common/ProductCard';
import logo from '../assets/logo.jpeg';

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const found = PRODUCTS.find(p => p.id === productId);
    setProduct(found);
    if (found) setActiveImage(0);
  }, [productId]);

  const handleBackToCategories = (e) => {
    e.preventDefault();
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById('categories');
      if (element) {
        const offset = 60;
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - offset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 300);
  };

  const handleBackToHome = (e) => {
    e.preventDefault();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!product) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;

  const images = [product.image, ...Array(3).fill(product.image)]; // Mock gallery

  return (
    <div className="bg-background min-h-screen pt-28 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs text-gray-400 mb-8">
          <button onClick={handleBackToHome} className="hover:text-industrial-accent transition-colors">Home</button>
          <span className="text-gray-300">/</span>
          <button onClick={handleBackToCategories} className="hover:text-industrial-accent transition-colors">Categories</button>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-medium">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-24">
          {/* Gallery */}
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="aspect-square rounded-3xl overflow-hidden bg-gray-50 border border-gray-100"
            >
              <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
            </motion.div>
            <div className="grid grid-cols-4 gap-4">
              {images.map((img, i) => (
                <button 
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-industrial-accent' : 'border-transparent opacity-50 hover:opacity-100'}`}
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
                <span className="text-industrial-gray font-bold text-xl">{product.stock} Units</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs font-bold uppercase tracking-widest block mb-2">Sold Count</span>
                <span className="text-industrial-gray font-bold text-xl">{product.sold}+ Sold</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-6 mt-auto">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center bg-gray-50 border border-gray-100 rounded-xl overflow-hidden h-14">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-full flex items-center justify-center text-gray-400 hover:text-industrial-accent hover:bg-industrial-accent/5 transition-colors"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-12 text-center text-industrial-gray font-bold">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-12 h-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                <button 
                  onClick={() => dispatch(addToCart({ ...product, quantity }))}
                  className="flex-1 min-w-[200px] h-14 bg-industrial-accent text-white font-extrabold rounded-xl flex items-center justify-center gap-3 hover:bg-industrial-accentDark transition-all active:scale-95 shadow-lg shadow-industrial-accent/20"
                >
                  <ShoppingCart size={20} />
                  Add to Cart
                </button>
                <button className="w-14 h-14 rounded-xl border border-gray-100 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-500/30 transition-all">
                  <Heart size={20} />
                </button>
                <button className="w-14 h-14 rounded-xl border border-gray-100 flex items-center justify-center text-gray-400 hover:text-industrial-accent transition-all">
                  <Share2 size={20} />
                </button>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PRODUCTS.map((prod, i) => (
              <ProductCard key={prod.id} product={prod} index={i} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
