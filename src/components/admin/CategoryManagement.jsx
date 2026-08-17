import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Edit2, Trash2, X, Upload, Check } from 'lucide-react';
import { CATEGORIES } from '../../utils/mockData';
import { fetchCategories, addCategory as apiAddCategory, deleteCategory as apiDeleteCategory } from '../../utils/api';

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', image: '', id: '' });
  const [newCatImageFile, setNewCatImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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
        let finalImage = 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop';
        if (cat.image) {
          finalImage = cat.image.startsWith('/')
            ? `${cat.image}`
            : cat.image.replace(/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/, '');
        }

        return {
          id: cat.id?.toString() || Date.now().toString(),
          name: cat.name,
          image: finalImage
        });
      setCategories(mappedCats);
    } else {
      // Fallback to mock data if API fails
      setCategories(CATEGORIES);
    }
    setIsLoading(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image must be less than 2MB");
        return;
      }
      setNewCatImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCategory(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('name', newCategory.name.trim());
      if (newCatImageFile) {
        payload.append('image', newCatImageFile);
      }

      // Direct raw fetch — do NOT set Content-Type, browser adds multipart boundary automatically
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

      await loadCategories();
      setIsModalOpen(false);
      setNewCategory({ name: '', image: '', id: '' });
      setNewCatImageFile(null);
    } catch (err) {
      console.error('Add category error:', err);
      alert(err.message || 'Failed to add category. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };


  const deleteCategory = async (id, name) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        // Optimistic UI update
        setCategories(prev => prev.filter(c => c.id !== id));
        await apiDeleteCategory(name);
        // Re-fetch to stay in sync with backend
        await loadCategories();
      } catch (err) {
        console.error("Failed to delete from API", err);
        await loadCategories();
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-industrial-gray mb-2">Category Management</h1>
          <p className="text-gray-500">Organize your product divisions and classifications.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-industrial-accent text-white font-bold rounded-xl flex items-center gap-2 hover:bg-industrial-accentDark transition-all shadow-lg shadow-industrial-accent/20"
        >
          <Plus size={20} />
          Add New Category
        </button>
      </div>

      {/* Categories Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-4 border-industrial-accent border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((category) => (
            <motion.div
              layout
              key={category.id}
              className="bg-white border border-gray-100 rounded-3xl overflow-hidden group shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <img src={category.image} alt={category.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                <div className="absolute top-4 right-4 flex gap-2 opacity-100 transition-opacity">
                  <button className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-industrial-gray hover:bg-industrial-accent hover:text-white transition-all shadow-md">
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => deleteCategory(category.id, category.name)}
                    className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-md"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-display font-extrabold text-industrial-gray uppercase tracking-tight">{category.name}</h3>
                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">ID: {category.id}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-2xl font-display font-extrabold text-industrial-gray uppercase tracking-tight">Add New Category</h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setNewCategory({ name: '', image: '', id: '' });
                    setNewCatImageFile(null);
                  }}
                  className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-50 transition-all shadow-sm"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category Name</label>
                  <input
                    required
                    type="text"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="e.g., Structural Steel"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 focus:border-industrial-accent outline-none transition-all text-industrial-gray font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category Image</label>
                  <div className="relative flex items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl px-4 py-6 hover:border-industrial-accent transition-colors cursor-pointer overflow-hidden group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {newCategory.image ? (
                      <img src={newCategory.image} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center text-gray-400 group-hover:text-industrial-accent transition-colors">
                        <Upload size={24} className="mb-2" />
                        <span className="text-[12px] font-bold">Click to upload image</span>
                        <span className="text-[10px] mt-1">(Max 2MB)</span>
                      </div>
                    )}
                    {newCategory.image && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-0">
                        <span className="text-white text-xs font-bold uppercase tracking-widest">Change Image</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="w-full py-5 bg-industrial-accent text-white font-black uppercase text-sm tracking-[0.2em] rounded-2xl hover:bg-industrial-accentDark transition-all duration-500 shadow-xl shadow-industrial-accent/20 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check size={20} />
                      Confirm & Create
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CategoryManagement;
