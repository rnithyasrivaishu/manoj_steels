import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Plus, X, Image as ImageIcon,
  Trash2, Package, Search, Tag, Layers, Folder, Edit2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { CATEGORIES, PRODUCTS } from '../utils/mockData';
import { fetchProducts } from '../utils/api';

const Inventory = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [products, setProducts] = useState([]);

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('manoj_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });

  // API categories with IDs for product form
  const [apiCategories, setApiCategories] = useState([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [editingProductId, setEditingProductId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    brand: '',
    quantity: '',
    price: '',
    category: '',    // display name
    categoryId: '',  // numeric ID sent to backend
    image: null,
    imageFile: null
  });

  // Persist products to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('manoj_products', JSON.stringify(products));
  }, [products]);

  // Fetch products & categories from API on mount
  useEffect(() => {
    const loadData = async () => {
      // Load products
      const apiProducts = await fetchProducts();
      if (apiProducts && apiProducts.length > 0) {
        const mappedProducts = apiProducts
          .map(p => ({
            id: p.id?.toString(),
            name: p.name || p.product_name || p.productName || 'Unknown Product',
            brand: p.brand || p.brand_name || p.brandName || 'N/A',
            stock: p.stock_quantity || 0,
            price: parseFloat(p.price) || 0,
            category: p.category_name || '',
            image: p.product_image || PRODUCTS.find(mp => mp.name === p.product_name)?.image || '',
            description: p.description || '',
            isFeatured: false,
            sold: 0
          }));
        setProducts(mappedProducts);
      }

      // Load categories from API for the dropdown (with IDs)
      try {
        const catRes = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/categories/', {
          headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        if (catRes.ok) {
          const catData = await catRes.json();
          // Handle all possible backend response shapes
          let cats = [];
          if (Array.isArray(catData)) {
            cats = catData;
          } else if (Array.isArray(catData.results)) {
            cats = catData.results;
          } else if (Array.isArray(catData.value)) {
            cats = catData.value;
          } else if (Array.isArray(catData.data)) {
            cats = catData.data;
          } else if (Array.isArray(catData.categories)) {
            cats = catData.categories;
          }
          if (cats.length > 0) {
            setApiCategories(cats);

            // Sync local storage and categories state so the filter dropdown is updated
            const mappedCats = cats.map(cat => ({
              id: cat.id.toString(),
              name: cat.name,
              image: cat.image ? (cat.image.startsWith('/') ? `${cat.image}` : cat.image.replace(/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/, '')) : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
              count: 0
            }));
            setCategories(mappedCats);
            localStorage.setItem('manoj_categories', JSON.stringify(mappedCats));
          }
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    loadData();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error();
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setForm(prev => ({ ...prev, image: reader.result, imageFile: file }));
    reader.readAsDataURL(file);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.brand.trim() || !form.category || !form.quantity) {
      toast.error();
      return;
    }

    let finalCategoryId = form.categoryId;
    if (finalCategoryId) {
      const isBackendId = apiCategories.some(c => c.id.toString() === finalCategoryId.toString());
      if (!isBackendId && form.category) {
        const existing = apiCategories.find(c => c.name?.toLowerCase() === form.category.toLowerCase());
        if (existing) {
          finalCategoryId = existing.id.toString();
        } else {
          try {
            const catRes = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/categories/', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
              body: JSON.stringify({ name: form.category })
            });
            if (catRes.ok) {
              const catData = await catRes.json();
              finalCategoryId = catData.data?.id?.toString() || '';
              if (catData.data) {
                setApiCategories(prev => [...prev, catData.data]);
              }
            } else {
              finalCategoryId = '';
            }
          } catch (err) {
            console.error('Failed to create missing category:', err);
            finalCategoryId = '';
          }
        }
      }
    }

    const formDataToSubmit = new FormData();
    formDataToSubmit.append('product_name', form.name.trim());
    formDataToSubmit.append('brand_name', form.brand.trim());
    formDataToSubmit.append('stock_quantity', parseInt(form.quantity) || 0);
    formDataToSubmit.append('price', parseFloat(form.price) || 0);
    // Send numeric category ID as required by the backend
    if (finalCategoryId) {
      formDataToSubmit.append('category', finalCategoryId);
    }
    formDataToSubmit.append('description', '');

    if (form.imageFile) {
      // Truncate filename to max 100 characters to satisfy backend validation
      const ext = form.imageFile.name.includes('.')
        ? '.' + form.imageFile.name.split('.').pop()
        : '';
      const baseName = form.imageFile.name.slice(0, 100 - ext.length);
      const safeFileName = (baseName + ext).slice(0, 100);
      const renamedFile = new File([form.imageFile], safeFileName, { type: form.imageFile.type });
      formDataToSubmit.append('product_image', renamedFile);
    }

    try {
      let response;
      const isEditing = !!editingProductId;
      const idStr = String(editingProductId);
      const isMock = isEditing && (idStr.startsWith('p') || idStr.startsWith('prod-'));

      if (isEditing && !isMock) {
        response = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/products/${editingProductId}/`, {
          method: 'PATCH',
          headers: {
            'ngrok-skip-browser-warning': 'true'
          },
          body: formDataToSubmit
        });
        if (response && response.status === 405) {
          response = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/products/${editingProductId}/`, {
            method: 'PUT',
            headers: {
              'ngrok-skip-browser-warning': 'true'
            },
            body: formDataToSubmit
          });
        }
      } else if (!isEditing) {
        response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/products/', {
          method: 'POST',
          headers: {
            'ngrok-skip-browser-warning': 'true'
          },
          body: formDataToSubmit
        });
      }

      if (isMock || (response && response.ok)) {
        let createdProduct = {};
        if (response && response.ok) {
          const result = await response.json();
          createdProduct = result.data || result || {};
        }

        const newProduct = {
          id: isEditing ? editingProductId : (createdProduct.id || 'prod-' + Date.now()),
          name: createdProduct.product_name || form.name.trim(),
          brand: createdProduct.brand_name || form.brand.trim(),
          stock: createdProduct.stock_quantity !== undefined ? createdProduct.stock_quantity : (parseInt(form.quantity) || 0),
          price: createdProduct.price !== undefined ? createdProduct.price : (parseFloat(form.price) || 0),
          category: (createdProduct.category_name && createdProduct.category_name !== 'Uncategorized')
            ? createdProduct.category_name
            : form.category,
          image: createdProduct.product_image || form.image || '',
          description: '',
          isFeatured: false,
          sold: 0
        };

        if (isEditing) {
          setProducts(prev => prev.map(p => String(p.id) === String(editingProductId) ? { ...p, ...newProduct } : p));
          toast.success('Product updated successfully!');
        } else {
          setProducts(prev => [newProduct, ...prev]);
          toast.success('Product added successfully!');
        }

        setForm({ name: '', brand: '', quantity: '', price: '', category: '', categoryId: '', image: null, imageFile: null });
        setEditingProductId(null);
        setShowAddModal(false);
      } else if (response) {
        const errData = await response.json().catch(() => ({}));
        toast.error('Operation failed');
      }
    } catch (err) {
      console.error('Add/Edit product error:', err);
      toast.error('An error occurred');
    }
  };

  const handleDeleteProduct = async (id) => {
    toast((t) => (
      <div className="flex flex-col gap-3 p-1">
        <div className="font-bold text-gray-800 flex items-center gap-2">
          <Trash2 className="text-red-500" size={18} />
          Delete Product?
        </div>
        <div className="text-sm text-gray-600 mb-2">Are you sure you want to delete this product?</div>
        <div className="flex gap-2 justify-end mt-1">
          <button
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-bold text-gray-700 transition-colors"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-bold shadow-sm transition-colors"
            onClick={async () => {
              toast.dismiss(t.id);
              const deletedIds = JSON.parse(localStorage.getItem('manoj_deleted_products') || '[]');
              deletedIds.push(String(id));
              localStorage.setItem('manoj_deleted_products', JSON.stringify([...new Set(deletedIds)]));

              setProducts(prev => prev.filter(p => String(p.id) !== String(id)));

              try {
                // Skip API call for mock products or locally generated products
                const idStr = String(id);
                if (!idStr.startsWith('p') && !idStr.startsWith('prod-')) {
                  await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/products/${id}/`, {
                    method: 'DELETE',
                    headers: { 'ngrok-skip-browser-warning': 'true' }
                  });
                }
                toast.success('Product deleted successfully');
              } catch (err) {
                console.error('API delete failed:', err);
              }
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const resetForm = () => {
    setForm({ name: '', brand: '', quantity: '', price: '', category: '', categoryId: '', image: null, imageFile: null });
    setEditingProductId(null);
    setShowAddModal(false);
  };

  const handleEditClick = (product) => {
    let catId = '';
    if (product.category) {
      const matchingCat = apiCategories.find(c => c.name?.toLowerCase() === product.category?.toLowerCase());
      if (matchingCat) catId = matchingCat.id;
    }
    setForm({
      name: product.name || '',
      brand: product.brand || '',
      quantity: product.stock || 0,
      price: product.price || 0,
      category: product.category || '',
      categoryId: catId || '',
      image: product.image || null,
      imageFile: null
    });
    setEditingProductId(product.id);
    setShowAddModal(true);
  };

  const filteredProducts = products.filter(p => {
    const safeName = p.name || '';
    const safeBrand = p.brand || '';
    const matchSearch = safeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      safeBrand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = filterCategory === 'All' || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  // Group products by category
  const groupedProducts = {};
  filteredProducts.forEach(p => {
    const cat = p.category || 'Uncategorized';
    if (!groupedProducts[cat]) groupedProducts[cat] = [];
    groupedProducts[cat].push(p);
  });

  return (
    <div className="bg-gray-50 min-h-screen pb-24 pt-[72px]">
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">
        <button
          onClick={() => {
            navigate('/admin-tokens');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between mb-6 gap-4">
          <div>
            <div className="flex items-center gap-4 mb-2 md:mb-4">
              <Package size={40} className="text-blue-600" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                INVENTORY
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left mb-6">
              Manage your products, stock, and categories <br className="hidden md:block" />
              to keep your store up to date.
            </p>

            {/* Stats placed on the left side, above the horizontal line */}
            <div className="flex flex-wrap gap-4 mt-2">
              <div className="bg-white rounded-xl px-5 py-3 shadow-sm border border-gray-200 flex items-center gap-3">
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Products</div>
                  <div className="text-2xl font-black text-blue-600 leading-none mt-1">{products.length}</div>
                </div>
              </div>
              <div className="bg-white rounded-xl px-5 py-3 shadow-sm border border-gray-200 flex items-center gap-3">
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Categories</div>
                  <div className="text-2xl font-black text-purple-600 leading-none mt-1">{categories.length}</div>
                </div>
              </div>
              <div className="bg-white rounded-xl px-5 py-3 shadow-sm border border-gray-200 flex items-center gap-3">
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Showing</div>
                  <div className="text-2xl font-black text-green-600 leading-none mt-1">{filteredProducts.length}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-[0_4px_12px_rgba(37,99,235,0.25)] text-[14px]"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 px-4 md:px-6 w-full">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search products by name or brand..."
                className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-gray-200 rounded-xl text-[15px] font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all shadow-sm"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="bg-white border-2 border-gray-200 rounded-xl px-4 py-3.5 text-[15px] font-semibold text-gray-700 shadow-sm outline-none cursor-pointer hover:border-gray-300 transition-colors"
            >
              <option value="All">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Product List */}
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <Package size={56} className="mb-4 opacity-40" />
              <h2 className="text-lg font-bold text-gray-500">No Products Found</h2>
              <p className="text-sm mt-1 text-center">Add a product using the + Add button above.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {Object.keys(groupedProducts).map(categoryName => (
                <div key={categoryName} className="space-y-4">
                  <div className="flex items-center gap-2 border-b-2 border-gray-100 pb-2 pl-1">
                    <Folder size={20} className="text-blue-500" />
                    <h3 className="text-[18px] font-extrabold text-gray-800 uppercase tracking-wide">{categoryName}</h3>
                    <span className="bg-gray-100 text-gray-600 text-[11px] font-bold px-2 py-0.5 rounded-full ml-1">
                      {groupedProducts[categoryName].length}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {groupedProducts[categoryName].map(product => (
                      <div key={product.id} className="bg-white rounded-2xl shadow-sm border-2 border-blue-200 overflow-hidden flex flex-col md:flex-row gap-4 px-5 py-4 hover:shadow-md hover:border-blue-300 transition-all">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                            {product.image ? (
                              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300">
                                <Package size={28} />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-gray-900 font-bold text-[17px] truncate leading-tight">{product.brand}</div>
                            <div className="text-[12px] font-bold text-blue-600 uppercase tracking-wider truncate mt-0.5">{product.name}</div>
                          </div>
                        </div>

                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Stock</span>
                          <span className="text-sm font-bold text-gray-900">{product.stock} <span className="text-gray-500 text-xs font-medium">units</span></span>
                        </div>
                        <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0">
                          <div className="text-gray-900 font-black text-[18px]">
                            ₹{product.price}
                          </div>
                          <div className="flex gap-2 mt-3 md:mt-0">
                            <button
                              onClick={() => handleEditClick(product)}
                              className="bg-blue-50 hover:bg-blue-100 text-blue-600 p-2 rounded-lg transition-colors border border-blue-200 shadow-sm"
                              title="Edit product"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-lg transition-colors border border-red-200 shadow-sm"
                              title="Delete product"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-5 pt-4 pb-3 flex justify-between items-center border-b border-gray-100">
                <div>
                  <h2 className="text-[16px] font-black text-gray-900 flex items-center gap-2">
                    {editingProductId ? <Edit2 size={16} className="text-blue-600" /> : <Plus size={16} className="text-blue-600" />}
                    {editingProductId ? 'Edit Product' : 'Add Product'}
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">Fields marked * are required</p>
                </div>
                <button onClick={resetForm} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="px-5 py-4 space-y-3">

                {/* Image Upload — compact strip */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative flex items-center gap-3 bg-gray-50 border border-dashed border-gray-300 rounded-xl px-4 py-3 hover:border-blue-400 transition-colors cursor-pointer group"
                >
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  {form.image ? (
                    <>
                      <img src={form.image} alt="Preview" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <span className="text-[13px] font-semibold text-blue-600">Image selected — tap to change</span>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                        <ImageIcon size={18} className="text-gray-400 group-hover:text-blue-500" />
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold text-gray-600">Upload product image</div>
                        <div className="text-[11px] text-gray-400">Optional · Max 2MB</div>
                      </div>
                    </>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="text-[11px] font-bold text-gray-900 uppercase tracking-wider block mb-1">Category *</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Layers size={14} className="text-gray-400 mr-2 shrink-0" />
                    <select
                      required
                      className="w-full bg-transparent outline-none text-gray-800 text-[13px]"
                      value={form.categoryId}
                      onChange={e => {
                        const selectedId = e.target.value;
                        const selectedLocalCat = categories.find(c => c.id.toString() === selectedId);
                        const catName = selectedLocalCat ? selectedLocalCat.name : '';
                        setForm(prev => ({
                          ...prev,
                          categoryId: selectedId,
                          category: catName
                        }));
                      }}
                    >
                      <option value="">Select a category</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Brand */}
                <div>
                  <label className="text-[11px] font-bold text-gray-900 uppercase tracking-wider block mb-1">Brand *</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Tag size={14} className="text-gray-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. UltraTech, ACC"
                      className="w-full bg-transparent outline-none text-gray-800 text-[13px] placeholder-gray-400"
                      value={form.brand}
                      onChange={e => setForm(prev => ({ ...prev, brand: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Product Name */}
                <div>
                  <label className="text-[11px] font-bold text-gray-900 uppercase tracking-wider block mb-1">Product Name *</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <Package size={14} className="text-gray-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. 53 Grade OPC Cement"
                      className="w-full bg-transparent outline-none text-gray-800 text-[13px] placeholder-gray-400"
                      value={form.name}
                      onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Quantity & Price side by side */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-gray-900 uppercase tracking-wider block mb-1">Qty (Stock) *</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <input
                        type="number"
                        required
                        min="0"
                        placeholder="e.g. 100"
                        className="w-full bg-transparent outline-none text-gray-800 text-[13px] placeholder-gray-400"
                        value={form.quantity}
                        onChange={e => setForm(prev => ({ ...prev, quantity: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-900 uppercase tracking-wider block mb-1">Price (₹) <span className="normal-case text-gray-300 font-medium">optional</span></label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <span className="text-gray-400 mr-1 text-[13px] font-bold">₹</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        className="w-full bg-transparent outline-none text-gray-800 text-[13px] placeholder-gray-400"
                        value={form.price}
                        onChange={e => setForm(prev => ({ ...prev, price: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-3 flex items-center justify-center text-[14px] shadow-sm transition-colors mt-1"
                >
                  {editingProductId ? <Edit2 size={16} className="mr-1.5" /> : <Plus size={16} className="mr-1.5" />}
                  {editingProductId ? 'Save Changes' : 'Add to Inventory'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Inventory;

