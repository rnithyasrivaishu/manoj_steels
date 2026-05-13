import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Edit2, Trash2, X, Upload, Check } from 'lucide-react';
import { CATEGORIES } from '../../utils/mockData';

const CategoryManagement = () => {
  const [categories, setCategories] = useState(CATEGORIES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', image: '', id: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddCategory = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      const categoryToAdd = {
        ...newCategory,
        id: newCategory.name.toLowerCase().replace(/\s+/g, '-'),
        image: newCategory.image || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800'
      };
      
      setCategories([...categories, categoryToAdd]);
      setIsModalOpen(false);
      setNewCategory({ name: '', image: '', id: '' });
      setIsSubmitting(false);
    }, 1000);
  };

  const deleteCategory = (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      setCategories(categories.filter(c => c.id !== id));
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
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-industrial-gray hover:bg-industrial-accent hover:text-white transition-all">
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => deleteCategory(category.id)}
                  className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all"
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
                  onClick={() => setIsModalOpen(false)}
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
                    onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                    placeholder="e.g., Structural Steel"
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 focus:border-industrial-accent outline-none transition-all text-industrial-gray font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Image URL</label>
                  <div className="flex gap-4">
                    <input 
                      type="text"
                      value={newCategory.image}
                      onChange={(e) => setNewCategory({...newCategory, image: e.target.value})}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 focus:border-industrial-accent outline-none transition-all text-industrial-gray text-sm"
                    />
                    <button type="button" className="w-14 h-14 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400 hover:border-industrial-accent hover:text-industrial-accent transition-all">
                      <Upload size={20} />
                    </button>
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
