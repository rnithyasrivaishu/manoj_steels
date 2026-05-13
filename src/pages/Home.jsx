import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Upload, Image as ImageIcon, LayoutGrid, Trash2, CheckCircle } from 'lucide-react';
import Hero from '../components/home/Hero';
import CategoryCard from '../components/common/CategoryCard';
import { CATEGORIES } from '../utils/mockData';

const Home = () => {
  const [localCategories, setLocalCategories] = useState(() => {
    const saved = localStorage.getItem('manoj_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const fileInputRef = useRef(null);
  const [newCategory, setNewCategory] = useState({
    name: '',
    image: null,
    count: 0
  });

  useEffect(() => {
    localStorage.setItem('manoj_categories', JSON.stringify(localCategories));
  }, [localCategories]);

  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCategory({ ...newCategory, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (newCategory.name && newCategory.image) {
      const categoryToAdd = {
        ...newCategory,
        id: Date.now().toString(),
      };
      setLocalCategories([categoryToAdd, ...localCategories]);
      setNewCategory({ name: '', image: null, count: 0 });
      setShowAddModal(false);
    }
  };

  const handleDeleteCategory = (categoryId) => {
    setCategoryToDelete(categoryId);
  };

  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const confirmDelete = () => {
    setLocalCategories(localCategories.filter(c => c.id !== categoryToDelete));
    setCategoryToDelete(null);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  return (
    <div className="bg-background min-h-screen">
      <Hero />

      {/* Categories Section */}
      <section id="categories" className="pt-10 pb-20 relative">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-display font-extrabold text-industrial-gray tracking-tighter uppercase mb-6 leading-none">
                ADD <span className="text-industrial-accent">CATEGORIES</span>
              </h2>
              <p className="text-gray-500 font-medium text-lg">
                Explore our comprehensive selection of high-grade construction materials and structural components, sourced from trusted manufacturers.
              </p>
            </div>

            <button 
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-industrial-accent text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-industrial-accentDark transition-all duration-300 shadow-lg shadow-industrial-accent/20 h-fit"
            >
              <Plus size={14} strokeWidth={3} />
              Add Category
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
            {localCategories.map((cat, i) => (
              <CategoryCard 
                key={cat.id} 
                category={cat} 
                index={i} 
                onDelete={handleDeleteCategory}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Add Category Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden z-10"
            >
              <div className="bg-industrial-accent px-8 py-6 flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <LayoutGrid size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-bold uppercase tracking-tight leading-none">New Category</h3>
                    <p className="text-white/60 text-[9px] font-black uppercase tracking-[0.2em] mt-1">Expansion Registry</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="p-8">
                <div className="space-y-6">
                  {/* Image Upload Area */}
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className="group relative aspect-[16/9] bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:border-industrial-accent transition-colors"
                  >
                    {newCategory.image ? (
                      <>
                        <img src={newCategory.image} alt="Preview" className="w-full h-full object-cover transition-opacity" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <Upload size={24} className="text-industrial-accent mb-2" />
                          <span className="text-[10px] font-black text-industrial-gray uppercase tracking-widest">Change Image</span>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-gray-300 mb-4 shadow-sm group-hover:scale-110 transition-transform">
                          <ImageIcon size={32} />
                        </div>
                        <span className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Upload Category Image</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      className="hidden" 
                      accept="image/*"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Category Designation</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. STRUCTURAL STEEL" 
                      className="w-full bg-white border-2 border-gray-400 rounded-xl px-4 py-3 outline-none focus:border-industrial-accent text-industrial-gray font-bold transition-all placeholder:text-gray-300"
                      value={newCategory.name}
                      onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full mt-8 bg-industrial-accent text-white py-4 rounded-xl font-black text-xs uppercase tracking-[0.3em] hover:bg-industrial-accentDark transition-all shadow-xl shadow-industrial-accent/20"
                >
                  ADD CATEGORY
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {categoryToDelete && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCategoryToDelete(null)}
              className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 z-10 text-center"
            >
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-display font-bold text-industrial-gray mb-2 uppercase tracking-tighter">Delete Category?</h3>
              <p className="text-gray-500 text-sm mb-8 leading-relaxed">
                This will permanently remove the category and all associated product mappings from the platform.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setCategoryToDelete(null)}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-600 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 px-6 py-3 bg-red-500 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                >
                  Delete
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
              <span className="text-xs font-bold tracking-tight">Category removed permanently</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
