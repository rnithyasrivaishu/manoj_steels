import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search, ChevronLeft, ChevronRight, PhoneCall, Package, Plus, X, Upload, Trash2, Image as ImageIcon, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/common/ProductCard';
import { CATEGORIES, PRODUCTS, BRANDS } from '../utils/mockData';
import { fetchProducts, addProduct, deleteProduct } from '../utils/api';


const CategoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeBrands, setActiveBrands] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [localProducts, setLocalProducts] = useState(() => {
    const saved = localStorage.getItem('manoj_products');
    return saved ? JSON.parse(saved) : PRODUCTS;
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [brandToDelete, setBrandToDelete] = useState(null);

  // Fetch products from API
  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      const savedCats = localStorage.getItem('manoj_categories');
      const currentCategories = savedCats ? JSON.parse(savedCats) : CATEGORIES;
      const currentCat = currentCategories.find(c => c.id === id);
      
      const apiProducts = await fetchProducts();
      if (apiProducts) {
        const mappedProducts = apiProducts.map(p => ({
          id: p.id.toString(),
          name: p.name,
          brand: p.brand || 'Generic',
          price: p.price,
          category: p.category_name || (p.category === parseInt(id) ? currentCat?.name : p.category),
          stock: p.stock_quantity || p.stock || 0,
          image: p.image || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop', // Default image if null
          description: p.description || ''
        }));
        
        // Sync: API is the source of truth for existing products
        setLocalProducts(mappedProducts);

      }
      setIsLoading(false);
    };

    loadProducts();
  }, []);

  
  // New Product Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    stock: '',
    price: '',
    image: null,
    imageFile: null,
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

  const handleDeleteBrandClick = (e, brandId) => {
    e.preventDefault();
    e.stopPropagation();
    setBrandToDelete(brandId);
  };

  const confirmDeleteBrand = () => {
    if (!brandToDelete) return;
    setLocalBrands(localBrands.filter(b => b.id !== brandToDelete));
    const brandToRemove = localBrands.find(b => b.id === brandToDelete);
    if (brandToRemove) {
      setActiveBrands(activeBrands.filter(b => b !== brandToRemove.name));
    }
    setBrandToDelete(null);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  
  const filteredProducts = localProducts.filter(p => {
    // Robust category matching (handles 'TMT Bar' vs 'TMT Bars', etc.)
    const normalize = (name) => name?.toLowerCase().replace(/\s+s$/, '').replace(/s$/, '').trim();
    const matchesCategory = normalize(p.category) === normalize(activeCategory?.name) || 
                            p.category?.toLowerCase().includes(activeCategory?.name?.toLowerCase()) ||
                            activeCategory?.name?.toLowerCase().includes(p.category?.toLowerCase());
                            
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
        setNewProduct({ 
          ...newProduct, 
          image: reader.result,
          imageFile: file 
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.brand) return;

    // Use FormData for binary file upload
    const formData = new FormData();
    formData.append('name', newProduct.name);
    formData.append('brand', newProduct.brand);
    formData.append('category', activeCategory.id); // Send category ID
    formData.append('price', newProduct.price || 0);
    formData.append('stock_quantity', newProduct.stock || 0);
    formData.append('unit', 'Nos');
    formData.append('description', newProduct.description || '');
    
    if (newProduct.imageFile) {
      formData.append('image', newProduct.imageFile);
    }

    setIsLoading(true);
    try {
      const result = await addProduct(formData);
      
      if (result) {
        // Refresh local list or just add the new one
        const productToAdd = {
          id: result?.id?.toString() || Date.now().toString(),
          name: result?.name || newProduct.name,
          brand: result?.brand || newProduct.brand || 'Generic',
          price: result?.price || newProduct.price || 0,
          category: activeCategory.name,
          stock: result?.stock_quantity || result?.stock || newProduct.stock || 0,

          image: result?.image || newProduct.image || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
          description: result?.description || newProduct.description || ''
        };

        setLocalProducts([productToAdd, ...localProducts]);
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 3000);
        setShowAddModal(false);
        
        // Reset form
        setNewProduct({
          name: '',
          brand: '',
          stock: '',
          price: '',
          image: null,
          imageFile: null,
          description: ''
        });
      } else {
        alert("Failed to add product to backend. Please check if the endpoint is running and accepts this data format.");
      }
    } catch (error) {
      alert("Error adding product: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };



  const handleDeleteProduct = (productId) => {
    setProductToDelete(productId);
  };

  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const confirmDelete = async () => {
    if (!productToDelete) return;
    
    setIsLoading(true);
    // Note: Assuming deleteProduct endpoint is available. Adjust if it uses category endpoint as per prompt.
    const success = await deleteProduct(productToDelete);
    
    if (success) {
      setLocalProducts(localProducts.filter(p => p.id !== productToDelete));
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } else {
      alert("Failed to delete product from server.");
    }
    
    setProductToDelete(null);
    setIsLoading(false);
  };


  const handleBackToCategories = (e) => {
    e.preventDefault();
    navigate('/categories');
  };

  return (
    <div className="bg-background min-h-screen pt-20 pb-12">




      <div className="container mx-auto px-4 md:px-6">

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

        {/* Professional Header - Side by Side Layout */}
        <div className="flex flex-row gap-4 md:gap-8 items-start mb-4 md:mb-6">

          <div className="w-24 h-24 md:w-48 md:h-48 shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-gray-100">

            <img 
              src={activeCategory?.image} 
              alt={activeCategory?.name} 
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex-1 pt-0 md:pt-2">


              <h1 className="text-2xl md:text-5xl font-display font-black text-industrial-gray mb-1 md:mb-2 tracking-tight uppercase leading-none">
                {activeCategory?.name}
              </h1>
              <p className="text-gray-400 text-[8px] md:text-[10px] font-black uppercase tracking-widest mb-3">
                ADD CATEGORIES
              </p>
              
              <button 
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 md:px-5 md:py-2.5 bg-industrial-accent text-white text-[8px] md:text-[10px] font-black uppercase tracking-widest rounded-lg md:rounded-xl hover:bg-industrial-accentDark transition-all duration-300 shadow-lg shadow-industrial-accent/20"
              >
                <Plus size={10} className="md:w-3.5 md:h-3.5" strokeWidth={4} />
                Add Product
              </button>


          </div>
        </div>

        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 md:gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3 space-y-8 lg:space-y-12">
            <div>
              <div className="flex flex-col gap-4 mb-6 group">
                <h4 className="text-industrial-gray text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3">
                  <Filter size={14} className="text-industrial-accent" />
                  BRAND
                </h4>
                <form onSubmit={handleAddBrand} className="flex items-center gap-2">
                  <input 
                    type="text" 
                    placeholder="New Brand..." 
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    className="flex-1 max-w-[200px] bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-2 text-[10px] outline-none focus:border-gray-300 transition-all uppercase tracking-widest font-black"
                  />
                  <button 
                    type="submit"
                    className="w-10 h-10 bg-industrial-accent text-white rounded-xl flex items-center justify-center hover:bg-industrial-accentDark transition-colors shadow-lg shadow-industrial-accent/10"
                  >
                    <Plus size={16} strokeWidth={3} />
                  </button>
                </form>
              </div>


              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                {filteredBrands.length > 0 ? filteredBrands.map(brand => (
                  <div
                    key={brand.id}
                    className={`flex items-center justify-between w-full lg:max-w-[250px] p-2.5 rounded-xl border transition-all duration-300 group ${activeBrands.includes(brand.name) ? 'border-industrial-accent bg-industrial-accent/5' : 'bg-white border-gray-100 shadow-sm hover:border-gray-200'}`}
                  >
                    <button
                      onClick={() => toggleBrand(brand.name)}
                      className="flex items-center gap-2 flex-1 text-left overflow-hidden"
                    >
                      <span className={`text-[11px] font-black tracking-tight uppercase truncate ${activeBrands.includes(brand.name) ? 'text-industrial-gray' : 'text-gray-500 group-hover:text-industrial-accent'}`}>{brand.name}</span>
                    </button>
                    <button
                      onClick={(e) => handleDeleteBrandClick(e, brand.id)}
                      className="opacity-100 md:opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all shrink-0 ml-2"
                      title="Delete Brand"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                )) : null}
              </div>
            </div>
          </aside>


          {/* Product Grid Area */}
          <main className="lg:col-span-9">
            <div className="flex items-center justify-between mb-4 md:mb-6 pb-2 md:pb-3 border-b-2 border-gray-300">
              <h2 className="text-industrial-gray text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3">
                <Package size={14} className="text-industrial-accent" />
                PRODUCTS
              </h2>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                Showing {filteredProducts.length} Results
              </p>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="w-12 h-12 border-4 border-industrial-accent border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-400 text-xs font-black uppercase tracking-widest">Synchronizing Inventory...</p>
              </div>
            ) : filteredProducts.length > 0 ? (

              <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4">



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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-2xl md:rounded-[24px] border border-industrial-accent/30 overflow-hidden shadow-2xl my-auto"
            >
              <div className="p-3 md:p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h3 className="text-base md:text-xl font-display font-extrabold text-industrial-gray uppercase tracking-tight">Add New <span className="text-industrial-accent">Product</span></h3>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-white flex items-center justify-center text-red-500 hover:bg-red-50 transition-all border border-red-100 shadow-sm"
                >
                  <X size={14} className="md:w-4 md:h-4" />
                </button>
              </div>
              <form onSubmit={handleAddProduct} className="px-3 py-2 md:px-5 md:py-3 space-y-2 md:space-y-3">
                <div className="space-y-1 md:space-y-1.5">
                  <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Product Image</label>
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className="group relative h-16 md:h-24 w-full rounded-xl md:rounded-2xl border-2 border-dashed border-industrial-accent/40 hover:border-industrial-accent transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden bg-gray-50"
                  >
                    {newProduct.image ? (
                      <>
                        <img src={newProduct.image} alt="Preview" className="w-full h-full object-cover transition-opacity" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 backdrop-blur-[2px]">
                          <Upload size={16} className="text-white mb-1 md:w-5 md:h-5 md:mb-1.5" />
                          <span className="text-[8px] md:text-[9px] font-black text-white uppercase tracking-widest">Change Image</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <ImageIcon size={20} className="text-gray-400 mb-0.5 md:w-6 md:h-6 md:mb-1.5" />
                        <span className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest">Choose Product Image</span>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-4">
                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Product Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. UltraTech Cement" 
                      className="w-full bg-white border border-industrial-accent/40 rounded-lg md:rounded-xl px-2.5 py-1.5 md:px-3 md:py-2 outline-none text-gray-800 text-[11px] md:text-xs font-medium placeholder-gray-400 focus:border-industrial-accent transition-all"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Brand Name</label>
                    <select 
                      required
                      className="w-full bg-white border border-gray-400 rounded-lg md:rounded-xl px-2.5 py-1.5 md:px-3 md:py-2 outline-none text-gray-800 text-[11px] md:text-xs font-medium appearance-none cursor-pointer"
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-4">
                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Stock Quantity</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g. 500" 
                      className="w-full bg-white border border-gray-400 rounded-lg md:rounded-xl px-2.5 py-1.5 md:px-3 md:py-2 outline-none text-gray-800 text-[11px] md:text-xs font-medium"
                      value={newProduct.stock || ''}
                      onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Price (₹) <span className="text-gray-400 font-normal lowercase tracking-normal">(Optional)</span></label>
                    <input 
                      type="number" 
                      placeholder="e.g. 450" 
                      className="w-full bg-white border border-gray-400 rounded-lg md:rounded-xl px-2.5 py-1.5 md:px-3 md:py-2 outline-none text-gray-800 text-[11px] md:text-xs font-medium"
                      value={newProduct.price || ''}
                      onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-4">
                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Category</label>
                    <select 
                      required
                      className="w-full bg-white border border-gray-400 rounded-lg md:rounded-xl px-2.5 py-1.5 md:px-3 md:py-2 outline-none text-gray-800 text-[11px] md:text-xs font-medium appearance-none cursor-pointer bg-gray-50/50"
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
                  className="w-full py-2.5 md:py-3.5 bg-industrial-accent text-white font-black uppercase text-[9px] md:text-[11px] tracking-widest rounded-lg md:rounded-xl hover:bg-industrial-accentDark transition-all duration-500 shadow-xl shadow-industrial-accent/20 mt-1 md:mt-4"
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
              className="relative w-full max-w-xs md:max-w-sm bg-white rounded-2xl md:rounded-3xl border-2 border-gray-200 overflow-hidden shadow-2xl p-6 text-center"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-5">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl md:text-2xl font-display font-extrabold text-industrial-gray uppercase tracking-tight mb-2">Verify Deletion</h3>
              <p className="text-gray-400 text-xs md:text-sm mb-8">Are you sure you want to remove this material from your permanent inventory? This action cannot be undone.</p>
              
              <div className="flex gap-3 md:gap-4">
                <button 
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 py-3 bg-gray-50 text-industrial-gray font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-gray-100 transition-all border border-gray-200"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-red-600 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-red-700 transition-all shadow-xl shadow-red-600/20"
                >
                  Delete Now
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Brand Delete Confirmation Modal */}
      <AnimatePresence>
        {brandToDelete && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBrandToDelete(null)}
              className="fixed inset-0 bg-navy-black/90 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xs md:max-w-sm bg-white rounded-2xl md:rounded-3xl border-2 border-gray-200 overflow-hidden shadow-2xl p-6 text-center"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-5">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl md:text-2xl font-display font-extrabold text-industrial-gray uppercase tracking-tight mb-2">Verify Deletion</h3>
              <p className="text-gray-400 text-xs md:text-sm mb-8">Are you sure you want to remove this brand? This action cannot be undone.</p>
              
              <div className="flex gap-3 md:gap-4">
                <button 
                  onClick={() => setBrandToDelete(null)}
                  className="flex-1 py-3 bg-gray-50 text-industrial-gray font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-gray-100 transition-all border border-gray-200"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDeleteBrand}
                  className="flex-1 py-3 bg-red-600 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-red-700 transition-all shadow-xl shadow-red-600/20"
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
