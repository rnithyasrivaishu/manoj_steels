import React, { useState, useEffect } from 'react';
import Hero from '../components/home/Hero';
import CategoryCard from '../components/common/CategoryCard';
import { CATEGORIES } from '../utils/mockData';
import { fetchCategories, addCategory, deleteCategory, editCategory } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';


const Home = () => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const isAdmin = isAuthenticated && localStorage.getItem('userRole') === 'Admin' && sessionStorage.getItem('adminViewMode') !== 'employee';
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatImage, setNewCatImage] = useState(null);
  const [newCatImageFile, setNewCatImageFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatImage, setEditCatImage] = useState(null);
  const [editCatImageFile, setEditCatImageFile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoading(true);
    const apiCats = await fetchCategories();
    if (apiCats) {
      const mappedCats = apiCats.map(cat => {
        const localCat = CATEGORIES.find(lc =>
          lc.name.toLowerCase().includes(cat.name.toLowerCase()) ||
          cat.name.toLowerCase().includes(lc.name.toLowerCase())
        );
        return {
          id: cat.id.toString(),
          name: cat.name,
          image: cat.image ? (cat.image.startsWith('/') ? `${cat.image}` : cat.image.replace(/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/, '')) : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
          count: 0
        };
      });
      setCategories(mappedCats);
    } else {
      setCategories([]);
    }
    setIsLoading(false);
  };

  const getSafeFile = (file) => {
    if (!file) return null;
    const ext = file.name.includes('.') ? '.' + file.name.split('.').pop() : '';
    const baseName = file.name.slice(0, 95 - ext.length);
    const safeFileName = (baseName + ext).slice(0, 99);
    return new File([file], safeFileName, { type: file.type });
  };

  const handleDeleteCategory = async (id, name) => {
    toast((t) => (
      <div className="flex flex-col gap-2 p-1">
        <p className="text-sm font-bold text-slate-800">Are you sure you want to delete this category?</p>
        <div className="flex gap-2 justify-end mt-2">
          <button
            className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-600"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                setCategories(prev => prev.filter(c => c.id !== id));
                await deleteCategory(id);
                await loadCategories();
              } catch (err) {
                console.error("Failed to delete category from API", err);
                await loadCategories();
              }
            }}
          >Delete</button>
          <button
            className="bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-300"
            onClick={() => toast.dismiss(t.id)}
          >Cancel</button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('name', newCatName.trim());
      if (newCatImageFile) {
        payload.append('image', getSafeFile(newCatImageFile));
      }

      // Direct raw fetch — no Content-Type header so browser sets multipart boundary
      const res = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/categories/', {
        method: 'POST',
        headers: { 'ngrok-skip-browser-warning': 'true' },
        body: payload,
      });

      const text = await res.text();
      console.log('Add category →', res.status, text);

      if (!res.ok) {
        let errMsg = `Server error ${res.status}`;
        try {
          const j = JSON.parse(text);
          const key = Object.keys(j)[0];
          if (key) {
            const v = j[key];
            errMsg = Array.isArray(v) ? v[0] : String(v);
          }
        } catch (_) { errMsg = text || errMsg; }
        throw new Error(errMsg);
      }

      setNewCatName('');
      setNewCatImage(null);
      setNewCatImageFile(null);
      setShowAddModal(false);
      await loadCategories();
    } catch (err) {
      console.error('Add category error:', err);
      toast.error(err.message || 'Failed to add category. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditCatImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditCatImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditCategorySubmit = async (e) => {
    e.preventDefault();
    if (!editCatName.trim()) return;
    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('id', editingCategory.id);
      payload.append('name', editCatName.trim());
      if (editCatImageFile) {
        payload.append('image', editCatImageFile);
      }

      await editCategory(payload);
      setEditingCategory(null);
      setEditCatName('');
      setEditCatImage(null);
      setEditCatImageFile(null);
      await loadCategories();
    } catch (err) {
      toast.error("Failed to update category. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      setNewCatImageFile(file);
      reader.onloadend = () => {
        setNewCatImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Hero />

      {/* Categories Section */}
      <section id="categories" className="pt-20 pb-20 relative">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8">
            <div className="max-w-2xl text-left">
              <h2 className="text-3xl md:text-6xl font-display font-extrabold text-industrial-gray tracking-tighter uppercase mb-4 md:mb-6 leading-none">
                <span className="text-industrial-accent">CATEGORIES</span>
              </h2>
              <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
                Explore our comprehensive selection of high-grade <br className="hidden md:block" />
                construction materials and structural components.
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 py-3 flex items-center justify-center gap-2 shadow-md transition-colors shrink-0"
              >
                <Plus size={20} />
                Add Category
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-10 h-10 border-4 border-industrial-accent border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
              {categories.map((cat, i) => (
                <CategoryCard
                  key={cat.id}
                  category={cat}
                  index={i}
                  onDelete={isAdmin ? (id) => handleDeleteCategory(id, cat.name) : null}
                  onEdit={isAdmin ? (cat) => {
                    setEditingCategory(cat);
                    setEditCatName(cat.name);
                    setEditCatImage(cat.image);
                    setEditCatImageFile(null);
                  } : null}
                  isAdmin={isAdmin}
                  onStaticClick={
                    (!isAuthenticated && cat.name.toLowerCase().includes('cement') && cat.name.toLowerCase().includes('product'))
                      ? () => navigate('/cement-products-brands')
                      : (!isAuthenticated && cat.name.toLowerCase().includes('cement') && !cat.name.toLowerCase().includes('product'))
                        ? () => navigate('/cements-brands')
                        : (!isAuthenticated && cat.name.toLowerCase().includes('tile fix'))
                          ? () => navigate('/tile-fix-brands')
                          : (!isAuthenticated && cat.name.toLowerCase().includes('tmt'))
                            ? () => navigate('/tmt-brands')
                            : (!isAuthenticated && cat.name.toLowerCase().includes('ready mix concrete'))
                              ? () => navigate('/ready-mix-concrete-brands')
                              : (!isAuthenticated && cat.name.toLowerCase().includes('blue metal'))
                                ? () => navigate('/blue-metals-brands')
                                : (!isAuthenticated && cat.name.toLowerCase().includes('building block'))
                                  ? () => navigate('/building-blocks-brands')
                                  : (!isAuthenticated && (cat.name.toLowerCase().includes('kadapa') || cat.name.toLowerCase().includes('cadapa')))
                                    ? () => navigate('/kadapa-stone-brands')
                                    : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Add Category Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[24px] p-6 shadow-2xl relative"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[22px] font-bold text-black">New Category</h2>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setNewCatImage(null);
                    setNewCatImageFile(null);
                    setNewCatName('');
                  }}
                  className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Category Name</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Paint, Hardware"
                      className="w-full bg-transparent outline-none text-black text-[15px] font-medium"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Category Image</label>
                  <div className="relative flex items-center justify-center bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl px-4 py-6 hover:border-blue-500 transition-colors cursor-pointer overflow-hidden group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {newCatImage ? (
                      <img src={newCatImage} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center text-gray-400 group-hover:text-blue-500 transition-colors">
                        <ImageIcon size={32} className="mb-2" />
                        <span className="text-[13px] font-medium">Click to upload image</span>
                        <span className="text-[11px] mt-1">(Max 2MB)</span>
                      </div>
                    )}
                    {newCatImage && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-0">
                        <span className="text-white text-sm font-bold">Change Image</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-wait text-white font-bold rounded-xl h-[48px] flex items-center justify-center shadow-md transition-colors mt-2"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Add Category'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Category Modal */}
      <AnimatePresence>
        {editingCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[24px] p-6 shadow-2xl relative"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[22px] font-bold text-black">Edit Category</h2>
                <button
                  onClick={() => {
                    setEditingCategory(null);
                    setEditCatName('');
                    setEditCatImage(null);
                    setEditCatImageFile(null);
                  }}
                  className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleEditCategorySubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Category Name</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Paint, Hardware"
                      className="w-full bg-transparent outline-none text-black text-[15px] font-medium"
                      value={editCatName}
                      onChange={(e) => setEditCatName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Category Image (Optional)</label>
                  <div className="relative flex items-center justify-center bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl px-4 py-6 hover:border-blue-500 transition-colors cursor-pointer overflow-hidden group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {editCatImage ? (
                      <div className="relative w-full h-32 rounded-lg overflow-hidden">
                        <img src={editCatImage} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white text-sm font-medium">Change Image</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                          <ImageIcon size={20} className="text-gray-400" />
                        </div>
                        <p className="text-sm font-medium text-gray-600">Click to upload new image</p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-wait text-white font-bold rounded-xl h-[48px] flex items-center justify-center shadow-md transition-colors mt-2"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Update Category'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};


export default Home;
