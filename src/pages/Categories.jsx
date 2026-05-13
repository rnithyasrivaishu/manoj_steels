import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Upload, Image as ImageIcon, LayoutGrid } from 'lucide-react';
import CategoryCard from '../components/common/CategoryCard';
import { CATEGORIES } from '../utils/mockData';

const Categories = () => {
  const [localCategories, setLocalCategories] = useState(CATEGORIES);
  const [showAddModal, setShowAddModal] = useState(false);
  const fileInputRef = useRef(null);
  const [newCategory, setNewCategory] = useState({
    name: '',
    image: null,
    count: 0
  });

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

  return (
    <div className="bg-white min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <h1 className="text-5xl md:text-6xl font-display font-extrabold text-industrial-gray mb-6 leading-none">
              OUR <span className="text-industrial-accent">CATEGORIES</span>
            </h1>
            <p className="text-gray-500 max-w-2xl text-lg font-light leading-relaxed">
              Find the perfect materials for your construction needs. From foundation to finishing, we have it all.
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {localCategories.map((cat, i) => (
            <CategoryCard key={cat.id} category={cat} index={i} />
          ))}
        </div>
      </div>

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
                    <p className="text-[9px] text-white/70 font-black uppercase tracking-widest mt-1">Manual Inventory Entry</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-red-500/20 transition-colors"
                >
                  <X size={24} className="text-red-400" />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="p-8 space-y-6">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-industrial-gray uppercase tracking-widest ml-1">Category Image</label>
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className="group relative h-48 w-full rounded-2xl border-2 border-dashed border-gray-100 hover:border-industrial-accent transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden bg-gray-50"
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
                      <>
                        <ImageIcon size={32} className="text-gray-200 mb-2" />
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Choose Category Photo</span>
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

                <div className="space-y-2">
                  <label className="text-sm font-bold text-industrial-gray uppercase tracking-widest ml-1">Category Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Premium Tiles" 
                    className="w-full bg-white border-2 border-gray-400 rounded-xl px-4 py-3 outline-none text-industrial-gray text-sm font-medium"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-industrial-accent text-white font-black uppercase text-xs tracking-widest rounded-xl hover:bg-industrial-accentDark transition-all duration-500 shadow-xl shadow-industrial-accent/20 mt-4"
                >
                  Create Category
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Categories;

