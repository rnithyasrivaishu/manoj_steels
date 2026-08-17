import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw, Star, Plus, Minus, Share2, ChevronLeft, ChevronDown } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { PRODUCTS } from '../utils/mockData';
import ProductCard from '../components/common/ProductCard';
import PartySelectionModal from '../components/common/PartySelectionModal';
import { addToPartyCart } from '../utils/cartUtils';
import toast from 'react-hot-toast';
import logo from '../assets/logo.jpeg';

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [localProducts, setLocalProducts] = useState(() => {
    const savedProducts = localStorage.getItem('manoj_products');
    if (savedProducts) {
      try { return JSON.parse(savedProducts); } catch(e) {}
    }
    return [];
  });
  const [quantity, setQuantity] = useState('');
  const [weight, setWeight] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [activeTmtSize, setActiveTmtSize] = useState('6');
  const [tmtInputQty, setTmtInputQty] = useState('');
  const [tmtInputWeight, setTmtInputWeight] = useState('');
  const [pendingTmtItems, setPendingTmtItems] = useState({});
  const [selectedCommaVariant, setSelectedCommaVariant] = useState('');

  const [showPartyModal, setShowPartyModal] = useState(false);
  const [showCashPartyModal, setShowCashPartyModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [parties, setParties] = useState(() => {
    const saved = localStorage.getItem('manoj_parties');
    let parsedParties = saved ? JSON.parse(saved) : [];
    if (!parsedParties.find(p => p.id === 'cash-sales')) {
      parsedParties = [{ id: 'cash-sales', name: 'Cash Sales', phone: '-' }, ...parsedParties];
      localStorage.setItem('manoj_parties', JSON.stringify(parsedParties));
    }
    return parsedParties;
  });
  const [selectedParty, setSelectedParty] = useState('');
  const [selectedCashParty, setSelectedCashParty] = useState('');

  const isCement = ['cement', 'ready mix concrete', 'blue metal', 'bule metal', 'kadapa stone'].some(k => String(product?.category || '').toLowerCase().includes(k) || String(product?.name || '').toLowerCase().includes(k));
  const unit = isCement ? 'Bag' : 'Unit';

  useEffect(() => {
    window.scrollTo(0, 0);
    
    const loadProduct = async () => {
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
          localStorage.setItem('manoj_products', JSON.stringify(mappedProducts));
          setLocalProducts(mappedProducts);
          
          const found = mappedProducts.find(p => p.id === productId);
          setProduct(found || { name: 'Product Not Found', price: 0, stock: 0, category: '', image: '', brand: 'N/A' });
          if (found) setActiveImage(0);
          return;
        }
      } catch (e) {
        console.error("Error fetching products:", e);
      }
      
      // Fallback to local storage if API fails
      const savedProducts = localStorage.getItem('manoj_products');
      let localProds = [];
      if (savedProducts) {
        try { localProds = JSON.parse(savedProducts); } catch(e) {}
      }
      let found = localProds.find(p => p.id === productId);
      setProduct(found || { name: 'Product Not Found', price: 0, stock: 0, category: '', image: '', brand: 'N/A' });
      if (found) {
        setActiveImage(0);
        setSelectedCommaVariant(found.name && found.name.includes(',') ? found.name.split(',')[0].trim() : found.name);
      }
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
    if (product.category?.toLowerCase().includes('tmt') && Object.keys(pendingTmtItems).length === 0) {
      toast.error('Please select a size first.');
      setShowSizeModal(true);
      return;
    }
    setShowPartyModal(true);
  };

  const handlePartySelect = async (party, isCashCustomer = false, isNew = false) => {
    if (isCashCustomer) {
      setShowCashPartyModal(false);
    } else {
      setShowPartyModal(false);
    }
    
    const saved = localStorage.getItem('manoj_parties');
    if (saved) {
      setParties(JSON.parse(saved));
      if (isCashCustomer) {
        setSelectedCashParty(party.id);
      } else {
        setSelectedParty(party.id);
      }
    }

    if (isNew) {
      toast.success('Party created successfully!');
      return;
    }

    setIsAdding(true);
    const productToAdd = { ...product, name: selectedCommaVariant || product.name };

    if (product.category?.toLowerCase().includes('tmt')) {
      for (const size of Object.keys(pendingTmtItems)) {
        const item = pendingTmtItems[size];
        await addToPartyCart(party, productToAdd, item.qty, size, item.weight);
      }
      setPendingTmtItems({});
    } else {
      await addToPartyCart(party, productToAdd, quantity, null, weight);
    }
    setIsAdding(false);
    setQuantity('');
    
    toast.success('Added to ' + party.name + '\'s cart successfully!');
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
              <div className="flex flex-col gap-4 mb-4">
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-industrial-accent/10 border border-industrial-accent/20 text-industrial-accent text-xs font-bold rounded-full uppercase tracking-widest">
                    {product.name && product.name.includes(',') ? selectedCommaVariant : product.name}
                  </span>
                  <div className="flex items-center gap-1 text-industrial-accent">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                    <span className="text-gray-500 text-xs ml-2">(4.8 / 120 reviews)</span>
                  </div>
                </div>

                {/* Brand Variants Dropdown */}
                {localProducts.filter(p => p.brand && p.brand === product.brand).length > 1 && (
                  <div className="w-full max-w-sm mt-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 block">
                      Select Variant / Product
                    </label>
                    <div className="relative">
                      <select
                        value={product.id}
                        onChange={(e) => navigate(`/product/${e.target.value}`)}
                        className="w-full bg-gray-50 border border-gray-200 text-industrial-gray font-bold rounded-xl px-4 py-3 appearance-none focus:outline-none focus:border-industrial-accent focus:ring-2 focus:ring-industrial-accent/20 transition-all cursor-pointer"
                      >
                        {localProducts
                          .filter(p => p.brand === product.brand)
                          .map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                    </div>
                  </div>
                )}

                {/* Comma-Separated Product Name Dropdown */}
                {product.name && product.name.includes(',') && (
                  <div className="w-full max-w-sm mt-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5 block">
                      Choose the product name
                    </label>
                    <div className="relative">
                      <select
                        value={selectedCommaVariant}
                        onChange={(e) => setSelectedCommaVariant(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 text-industrial-gray font-bold rounded-xl px-4 py-3 appearance-none focus:outline-none focus:border-industrial-accent focus:ring-2 focus:ring-industrial-accent/20 transition-all cursor-pointer"
                      >
                        {product.name.split(',').map((v, idx) => (
                          <option key={idx} value={v.trim()}>{v.trim()}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                    </div>
                  </div>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-extrabold text-industrial-gray mb-4 leading-tight">
                {product.brand}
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
              <div className="mb-6 bg-gray-50 border border-gray-100 p-4 rounded-xl">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Add TMT Sizes</div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={activeTmtSize}
                    onChange={(e) => setActiveTmtSize(e.target.value)}
                    className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold outline-none focus:border-industrial-accent"
                  >
                    {['6', '8', '10', '12', '16', '20', '25', '30'].map(sz => (
                      <option key={sz} value={sz}>{sz}MM</option>
                    ))}
                  </select>
                  <input
                    type="number" min="1" placeholder="Qty"
                    value={tmtInputQty} onChange={e => setTmtInputQty(e.target.value)}
                    className="w-24 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold outline-none focus:border-industrial-accent text-center"
                  />
                  <input
                    type="number" min="0" placeholder="Weight (kg)"
                    value={tmtInputWeight} onChange={e => setTmtInputWeight(e.target.value)}
                    className="w-32 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold outline-none focus:border-industrial-accent text-center"
                  />
                  <button
                    onClick={() => {
                      const qtyVal = parseInt(tmtInputQty) || 0;
                      const weightVal = parseFloat(tmtInputWeight) || 0;
                      if (qtyVal > 0) {
                        setPendingTmtItems(prev => {
                          const existingQty = prev[activeTmtSize]?.qty || 0;
                          const existingWeight = prev[activeTmtSize]?.weight || 0;
                          return {
                            ...prev,
                            [activeTmtSize]: { qty: existingQty + qtyVal, weight: existingWeight + weightVal }
                          };
                        });
                        setTmtInputQty('');
                        setTmtInputWeight('');
                      }
                    }}
                    className="bg-industrial-accent text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-industrial-accentDark transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus size={16} /> Add
                  </button>
                </div>
                
                {Object.keys(pendingTmtItems).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-2">
                    {Object.keys(pendingTmtItems).map(sz => (
                      <div key={sz} className="bg-industrial-accent/10 text-industrial-accent px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 border border-industrial-accent/20">
                        {sz}mm : {pendingTmtItems[sz].qty} units {pendingTmtItems[sz].weight ? `, ${pendingTmtItems[sz].weight}kg` : ''}
                        <button 
                          onClick={() => {
                            setPendingTmtItems(prev => {
                              const n = {...prev};
                              delete n[sz];
                              return n;
                            });
                          }}
                          className="text-red-500 hover:text-red-700 ml-1"
                        >
                          <Minus size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Main Party Selection */}
            <div className="mb-6">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Select Sale Type / Party</label>
              <select
                value={selectedParty}
                onChange={(e) => {
                  if (e.target.value === 'NEW') {
                     setShowPartyModal(true);
                  } else {
                     setSelectedParty(e.target.value);
                  }
                }}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 font-bold focus:outline-none focus:border-industrial-accent"
              >
                <option value="">Choose Party...</option>
                <optgroup label="Sale Type">
                  <option value="cash-sales">Cash Sales</option>
                </optgroup>
                <optgroup label="Existing Regular Parties">
                  {parties.filter(p => p.id !== 'cash-sales' && !(p.isWalkIn || p.isCash)).map(p => (
                    <option key={p.id} value={p.id}>{p.name} - {p.phone}</option>
                  ))}
                </optgroup>
                <optgroup label="Actions">
                  <option value="NEW" className="font-bold text-industrial-accent">+ Create New Regular Party</option>
                </optgroup>
              </select>
            </div>

            {/* Cash Sales Sub-Selection */}
            {selectedParty === 'cash-sales' && (
              <div className="mb-6 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                <label className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-2">Select Cash Customer</label>
                <select
                  value={selectedCashParty}
                  onChange={(e) => {
                    if (e.target.value === 'NEW_CASH') {
                       setShowCashPartyModal(true);
                    } else {
                       setSelectedCashParty(e.target.value);
                    }
                  }}
                  className="w-full bg-white border border-blue-200 rounded-xl px-4 py-3 text-gray-800 font-bold focus:outline-none focus:border-blue-500"
                >
                  <option value="">Choose Cash Customer...</option>
                  {parties.filter(p => (p.isWalkIn || p.isCash)).map(p => (
                    <option key={p.id} value={p.id}>{p.name} - {p.phone}</option>
                  ))}
                  <option value="NEW_CASH" className="font-bold text-blue-600">+ Create New Cash Customer</option>
                </select>
              </div>
            )}

            {/* Product Selection Override */}
            <div className="mb-6">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Choose Product Name</label>
              <select
                value={product.id}
                onChange={(e) => navigate(`/product/${e.target.value}`)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 font-bold focus:outline-none focus:border-industrial-accent"
              >
                {localProducts.map(p => (
                  <option key={p.id} value={p.id}>{p.name} {p.brand && p.brand !== 'Generic' ? `(${p.brand})` : ''}</option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="space-y-6 mt-auto">
              <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 sm:gap-6">
                {!product.category?.toLowerCase().includes('tmt') && (
                  <div className="flex items-center bg-gray-50 border border-gray-100 rounded-xl overflow-hidden h-14 w-full sm:w-auto shrink-0 px-4">
                    <input 
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="Qty"
                      className="w-16 sm:w-16 h-full text-center text-industrial-gray font-bold bg-transparent outline-none appearance-none"
                    />
                  </div>
                )}
                <button 
                  onClick={() => {
                    if (!selectedParty) {
                      toast.error('Please select a party or sale type first.');
                      return;
                    }
                    if (selectedParty === 'cash-sales' && !selectedCashParty) {
                      toast.error('Please select a cash customer.');
                      return;
                    }
                    if (product.category?.toLowerCase().includes('tmt') && Object.keys(pendingTmtItems).length === 0) {
                      toast.error('Please add at least one TMT size.');
                      return;
                    }
                    
                    if (selectedParty === 'cash-sales') {
                      const cashParty = parties.find(p => p.id === selectedCashParty);
                      if (cashParty) handlePartySelect(cashParty, true);
                    } else {
                      const party = parties.find(p => p.id === selectedParty);
                      if (party) handlePartySelect(party, false);
                    }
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
        onSelectParty={(party, isNew) => handlePartySelect(party, false, isNew)}
        isWalkInMode={false}
      />

      <PartySelectionModal
        isOpen={showCashPartyModal}
        onClose={() => setShowCashPartyModal(false)}
        onSelectParty={(party, isNew) => handlePartySelect(party, true, isNew)}
        isWalkInMode={true}
      />
    </div>
  );
};

export default ProductDetail;


