import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search, ChevronLeft, ChevronRight, PhoneCall, Package, Plus, X, Upload, Trash2, Image as ImageIcon, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/common/ProductCard';
import { CATEGORIES, PRODUCTS, BRANDS } from '../utils/mockData';

const CategoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeBrands, setActiveBrands] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [localProducts, setLocalProducts] = useState(() => {
    const saved = localStorage.getItem('manoj_products');
    return saved ? JSON.parse(saved) : PRODUCTS;
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  
  // New Product Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    stock: '',
    image: null,
    description: ''
  });

  const [localBrands, setLocalBrands] = useState(() => {
    const saved = localStorage.getItem('manoj_brands');
    return saved ? JSON.parse(saved) : BRANDS;
  });
  const [newBrandName, setNewBrandName] = useState('');

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('manoj_products', JSON.stringify(localProducts));
  }, [localProducts]);

  useEffect(() => {
    localStorage.setItem('manoj_brands', JSON.stringify(localBrands));
  }, [localBrands]);

  useEffect(() => {
    const savedCats = localStorage.getItem('manoj_categories');
    const currentCategories = savedCats ? JSON.parse(savedCats) : CATEGORIES;
    const category = currentCategories.find(c => c.id === id);
    setActiveCategory(category);
    
    // Auto-scroll to top/hero on mount
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, [id]);

  const filteredBrands = localBrands.filter(b => b.categoryId === id);

  const handleAddBrand = (e) => {
    e.preventDefault();
    if (!newBrandName) return;
    
    const brandToAdd = {
      id: `b-${Date.now()}`,
      name: newBrandName,
      categoryId: id,
      image: 'https://via.placeholder.com/100' // Placeholder for manual entry
    };
    
    setLocalBrands([brandToAdd, ...localBrands]);
    setNewBrandName('');
  };
  
  const filteredProducts = localProducts.filter(p => {
    const matchesCategory = p.category === activeCategory?.name;
    const matchesBrand = activeBrands.length === 0 || activeBrands.includes(p.brand);
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesBrand && matchesSearch;
  });

  const toggleBrand = (brandName) => {
    if (activeBrands.includes(brandName)) {
      setActiveBrands([]);
    } else {
      setActiveBrands([brandName]);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct({ ...newProduct, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.brand || !newProduct.image) return;

    const productToAdd = {
      ...newProduct,
      id: `p-${Date.now()}`,
      category: activeCategory.name,
      stock: newProduct.stock || '500',
    };

    setLocalProducts([productToAdd, ...localProducts]);
    setShowAddModal(false);
    
    // Reset form
    setNewProduct({
      name: '',
      brand: '',
      stock: '',
      image: null,
      description: ''
    });
  };

  const handleDeleteProduct = (productId) => {
    setProductToDelete(productId);
  };

  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const confirmDelete = () => {
    setLocalProducts(localProducts.filter(p => p.id !== productToDelete));
    setProductToDelete(null);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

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

  return (
    <div className="bg-background min-h-screen pt-28 pb-20">
      <div className="container mx-auto px-4 md:px-6">

        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
          <Link to="/" className="hover:text-industrial-accent transition-colors">Home</Link>
          <span className="text-gray-300">/</span>
          <button onClick={handleBackToCategories} className="hover:text-industrial-accent transition-colors">Categories</button>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-medium">{activeCategory?.name}</span>
        </nav>

        {/* Professional Header - Side by Side Layout */}
        <div className="flex flex-col md:flex-row gap-8 items-start mb-16">
          <div className="w-full md:w-64 h-64 shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-gray-100">
            <img 
              src={activeCategory?.image} 
              alt={activeCategory?.name} 
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex-1 pt-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl font-display font-black text-industrial-gray mb-4 tracking-tight">
                {activeCategory?.name}
              </h1>
              <p className="text-gray-600 text-lg leading-relaxed mb-6 max-w-3xl">
                Premium grade construction materials sourced for structural integrity and longevity. 
                Explore our curated collection of verified {activeCategory?.name} inventory.
              </p>
              
              <button 
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-industrial-accent text-white text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-industrial-accentDark transition-all duration-300 shadow-lg shadow-industrial-accent/20"
              >
                <Plus size={14} strokeWidth={3} />
                Add Product
              </button>
            </motion.div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3 space-y-12">


            <div>
              <div className="flex items-center justify-between mb-8 group">
                <h4 className="text-industrial-gray text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3">
                  <Filter size={14} className="text-industrial-accent" />
                  BRAND
                </h4>
                <div className="flex items-center gap-2">
                  <form onSubmit={handleAddBrand} className="flex items-center gap-2">
                    <input 
                      type="text" 
                      placeholder="Add..." 
                      value={newBrandName}
                      onChange={(e) => setNewBrandName(e.target.value)}
                      className="w-24 bg-white border border-gray-200 rounded-lg px-2 py-1 text-[10px] outline-none focus:border-industrial-accent transition-all"
                    />
                    <button 
                      type="submit"
                      className="w-8 h-8 bg-industrial-accent text-white rounded-lg flex items-center justify-center hover:bg-industrial-accentDark transition-colors shadow-sm"
                    >
                      <Plus size={14} strokeWidth={3} />
                    </button>
                  </form>
                </div>
              </div>

              <div className="space-y-3">
                {filteredBrands.length > 0 ? filteredBrands.map(brand => (
                  <button
                    key={brand.id}
                    onClick={() => toggleBrand(brand.name)}
                    className={`flex items-center justify-between w-full p-2.5 rounded-xl border transition-all duration-300 group ${activeBrands.includes(brand.name) ? 'border-industrial-accent bg-industrial-accent/5' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200 shadow-sm'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${activeBrands.includes(brand.name) ? 'bg-industrial-accent scale-100' : 'bg-gray-200 scale-0'}`} />
                      <span className={`text-[11px] font-black tracking-tight uppercase ${activeBrands.includes(brand.name) ? 'text-industrial-gray' : 'text-gray-500 group-hover:text-industrial-accent'}`}>{brand.name}</span>
                    </div>
                  </button>
                )) : null}
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="lg:col-span-9">
            <div className="flex items-center justify-between mb-12 pb-6 border-b border-gray-100">
              <h2 className="text-industrial-gray text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3">
                <Package size={14} className="text-industrial-accent" />
                PRODUCTS
              </h2>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                Showing {filteredProducts.length} Results
              </p>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map((prod, i) => (
                  <ProductCard 
                    key={prod.id} 
                    product={prod} 
                    index={i} 
                    onDelete={handleDeleteProduct} 
                  />
                ))}
              </div>
            ) : (
              <div className="py-32 text-center rounded-[40px] bg-gray-50 border border-dashed border-gray-200">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-gray-200 mx-auto mb-6 shadow-sm">
                  <Search size={40} />
                </div>
                <h3 className="text-industrial-gray font-display font-bold text-2xl mb-2 uppercase tracking-tighter">No Materials Found</h3>
                <p className="text-gray-500 text-sm max-w-xs mx-auto mb-10">We currently don't have SKU matching these parameters. Contact us for custom sourcing.</p>
                <button 
                  onClick={() => {setActiveBrands([]); setSearchQuery('');}}
                  className="px-8 py-3 bg-white text-industrial-gray text-xs font-black uppercase tracking-widest rounded-full hover:bg-industrial-accent hover:text-white transition-all shadow-sm border border-gray-100"
                >
                  Reset Parameters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Add Product Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-navy-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-2xl my-auto"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h3 className="text-2xl font-display font-extrabold text-industrial-gray uppercase tracking-tight">Add New <span className="text-industrial-accent">Product</span></h3>
                  <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">Manual Inventory Entry</p>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-red-500 hover:bg-red-50 transition-all border border-red-100 shadow-sm"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="p-8 space-y-6">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-industrial-gray uppercase tracking-widest ml-1">Product Image</label>
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className="group relative h-40 w-full rounded-2xl border-2 border-dashed border-gray-400 hover:border-industrial-accent transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden bg-gray-50"
                  >
                    {newProduct.image ? (
                      <>
                        <img src={newProduct.image} alt="Preview" className="w-full h-full object-cover transition-opacity" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <Upload size={24} className="text-industrial-accent mb-2" />
                          <span className="text-[10px] font-black text-industrial-gray uppercase tracking-widest">Change Image</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <ImageIcon size={32} className="text-gray-400 mb-2" />
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Choose Product Image</span>
                      </>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      className="hidden" 
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-industrial-gray uppercase tracking-widest ml-1">Product Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. UltraTech Cement" 
                      className="w-full bg-white border-2 border-gray-400 rounded-xl px-4 py-3 outline-none text-gray-800 text-sm font-medium placeholder-gray-400"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-industrial-gray uppercase tracking-widest ml-1">Brand Name</label>
                    <select 
                      required
                      className="w-full bg-white border-2 border-gray-400 rounded-xl px-4 py-3 outline-none text-gray-800 text-sm font-medium appearance-none cursor-pointer"
                      value={newProduct.brand}
                      onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})}
                    >
                      <option value="" disabled>Select brand...</option>
                      {filteredBrands.map(b => (
                        <option key={b.id} value={b.name} className="bg-white">{b.name}</option>
                      ))}
                      <option value="Generic" className="bg-white">Generic / Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-industrial-gray uppercase tracking-widest ml-1">Stock Quantity</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g. 500" 
                      className="w-full bg-white border-2 border-gray-400 rounded-xl px-4 py-3 outline-none text-gray-800 text-sm font-medium"
                      value={newProduct.stock || ''}
                      onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-industrial-gray uppercase tracking-widest ml-1">Category</label>
                    <select 
                      required
                      className="w-full bg-white border-2 border-gray-400 rounded-xl px-4 py-3 outline-none text-gray-800 text-sm font-medium appearance-none cursor-pointer"
                      value={activeCategory?.name || ''}
                      onChange={() => {}} // Disabled as we are already in this category's detail page
                      disabled
                    >
                      <option value={activeCategory?.name}>{activeCategory?.name}</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-5 bg-industrial-accent text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-industrial-accentDark transition-all duration-500 shadow-xl shadow-industrial-accent/20 mt-4"
                >
                  Save to Inventory
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {productToDelete && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProductToDelete(null)}
              className="fixed inset-0 bg-navy-black/90 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-2xl p-8 text-center"
            >
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-display font-extrabold text-industrial-gray uppercase tracking-tight mb-2">Verify Deletion</h3>
              <p className="text-gray-400 text-sm mb-10">Are you sure you want to remove this material from your permanent inventory? This action cannot be undone.</p>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 py-4 bg-gray-50 text-industrial-gray font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-gray-100 transition-all border border-gray-100"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-4 bg-red-600 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-red-700 transition-all shadow-xl shadow-red-600/20"
                >
                  Delete Now
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-10 left-1/2 z-[300] flex items-center gap-3 px-6 py-4 bg-green-500 text-white rounded-2xl shadow-2xl shadow-green-500/30"
          >
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <CheckCircle size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1">Success</span>
              <span className="text-xs font-bold tracking-tight">Material removed permanently</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CategoryDetail;
