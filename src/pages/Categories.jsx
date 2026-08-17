import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import CategoryCard from '../components/common/CategoryCard';
import { CATEGORIES } from '../utils/mockData';
import { fetchCategories, addCategory, deleteCategory, editCategory } from '../utils/api';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Image as ImageIcon } from 'lucide-react';

const Categories = () => {
  const isAdmin = localStorage.getItem('isAuthenticated') === 'true' && localStorage.getItem('userRole') === 'Admin' && sessionStorage.getItem('adminViewMode') !== 'employee';
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatImage, setNewCatImage] = useState(null);
  const [newCatImageFile, setNewCatImageFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatImage, setEditCatImage] = useState(null);
  const [editCatImageFile, setEditCatImageFile] = useState(null);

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
      localStorage.setItem('manoj_categories', JSON.stringify(mappedCats));
    } else {
      setCategories([]);
    }
    setIsLoading(false);
  };

  const handleBackToHome = (e) => {
    e.preventDefault();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCategory = async (id, name) => {
    toast((t) => (
      <div className="flex flex-col gap-3 p-1">
        <div className="font-bold text-gray-800 flex items-center gap-2">
          <Trash2 className="text-red-500" size={18} />
          Delete Category?
        </div>
        <div className="text-sm text-gray-600 mb-2">Are you sure you want to delete the "{name}" category?</div>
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
              try {
                setCategories(prev => prev.filter(c => c.id !== id));
                await deleteCategory(id);
                await loadCategories();
                toast.success('Category deleted successfully');
              } catch (err) {
                console.error("Failed to delete category from API", err);
                await loadCategories();
              }
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error();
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

  const getSafeFile = (file) => {
    if (!file) return null;
    const ext = file.name.includes('.') ? '.' + file.name.split('.').pop() : '';
    const baseName = file.name.slice(0, 95 - ext.length);
    const safeFileName = (baseName + ext).slice(0, 99);
    return new File([file], safeFileName, { type: file.type });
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
      toast.error();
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
        payload.append('image', getSafeFile(editCatImageFile));
      }

      await editCategory(payload);
      setEditingCategory(null);
      setEditCatName('');
      setEditCatImage(null);
      setEditCatImageFile(null);
      await loadCategories();
    } catch (err) {
      toast.error();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen pt-20 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        {/* Back Button */}
        <button
          onClick={handleBackToHome}
          className="flex items-center gap-3 text-industrial-accent hover:text-industrial-accentDark transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-industrial-accent/20 flex items-center justify-center group-hover:bg-industrial-accent group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 md:gap-8">
          <div>
            <h1 className="text-[28px] font-display font-extrabold text-industrial-accent mb-2 md:mb-4 leading-none">
              CATEGORIES
            </h1>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Explore our comprehensive selection of high-grade <br className="hidden md:block" />
              construction materials and structural components.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 py-3 flex items-center justify-center gap-2 shadow-md transition-colors"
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
              />
            ))}
          </div>
        )}
      </div>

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

export default Categories;
