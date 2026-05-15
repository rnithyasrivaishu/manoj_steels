import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Upload, Image as ImageIcon, LayoutGrid, Trash2, CheckCircle, ChevronLeft } from 'lucide-react';
import CategoryCard from '../components/common/CategoryCard';
import { CATEGORIES } from '../utils/mockData';
import { fetchCategories, deleteCategory, addCategory } from '../utils/api';

const Categories = () => {
  const [localCategories, setLocalCategories] = useState(() => {
    const saved = localStorage.getItem('manoj_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const fileInputRef = useRef(null);
  const [newCategory, setNewCategory] = useState({
    name: '',
    image: null,
    imageFile: null,
    count: 0
  });

  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Fetch categories from API
  useEffect(() => {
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
            image: localCat ? localCat.image : CATEGORIES[0].image,
            count: 0
          };
        });

        setLocalCategories(prev => {
          const apiIds = new Set(mappedCats.map(c => c.id));
          const existingFiltered = prev.filter(c => !apiIds.has(c.id));
          return [...mappedCats, ...existingFiltered];
        });
      }
      setIsLoading(false);
    };

    loadCategories();
  }, []);

  useEffect(() => {
    localStorage.setItem('manoj_categories', JSON.stringify(localCategories));
  }, [localCategories]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCategory({ ...newCategory, image: reader.result, imageFile: file });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (newCategory.name && newCategory.image) {
      setIsLoading(true);
      const formData = new FormData();
      formData.append('name', newCategory.name);
      if (newCategory.imageFile) {
        formData.append('image', newCategory.imageFile);
      }

      try {
        const result = await addCategory(formData);
        if (result) {
          const categoryToAdd = {
            id: result.id?.toString() || Date.now().toString(),
            name: result.name || newCategory.name,
            image: result.image || newCategory.image,
            count: 0
          };
          setLocalCategories([categoryToAdd, ...localCategories]);
          setNewCategory({ name: '', image: null, imageFile: null, count: 0 });
          setShowAddModal(false);
          setShowSuccessToast(true);
          setTimeout(() => setShowSuccessToast(false), 3000);
        }
      } catch (error) {
        alert("Failed to add category to backend.");
      }
      setIsLoading(false);
    }
  };

  const handleDeleteCategory = (categoryId) => {
    setCategoryToDelete(categoryId);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    
    const cat = localCategories.find(c => c.id === categoryToDelete);
    if (!cat) return;

    setIsLoading(true);
    const result = await deleteCategory(cat.name);
    
    if (result) {
      if (Array.isArray(result)) {
        // Backend returned updated list, sync UI
        const mappedCats = result.map(cat => {
          const existingCat = localCategories.find(c => c.id === cat.id.toString());
          if (existingCat) return existingCat;
          
          const mockCat = CATEGORIES.find(lc => 
            lc.name.toLowerCase().includes(cat.name.toLowerCase()) || 
            cat.name.toLowerCase().includes(lc.name.toLowerCase())
          );
          
          return {
            id: cat.id.toString(),
            name: cat.name,
            image: mockCat ? mockCat.image : CATEGORIES[0].image,
            count: 0
          };
        });
        
        // Retain local-only items that haven't been synced yet, minus the deleted one
        const apiIds = new Set(mappedCats.map(c => c.id));
        const localOnlyCats = localCategories.filter(c => !apiIds.has(c.id) && c.id !== categoryToDelete);
        
        setLocalCategories([...mappedCats, ...localOnlyCats]);
      } else {
        // Fallback for local-only deletion
        setLocalCategories(localCategories.filter(c => c.id !== categoryToDelete));
      }
      
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } else {
      alert("Failed to delete category from server.");
    }
    
    setCategoryToDelete(null);
    setIsLoading(false);
  };

  const handleBackToHome = (e) => {
    e.preventDefault();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
            <h1 className="text-4xl md:text-6xl font-display font-extrabold text-industrial-accent mb-2 md:mb-4 leading-none">
              CATEGORIES
            </h1>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Explore our comprehensive selection of high-grade <br className="hidden md:block" />
              construction materials and structural components.
            </p>
          </div>
          
          <button 
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 md:px-5 md:py-2.5 bg-industrial-accent text-white text-[8px] md:text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-industrial-accentDark transition-all duration-300 shadow-lg shadow-industrial-accent/20 h-fit w-fit"
          >
            <Plus size={12} strokeWidth={4} className="md:w-3.5 md:h-3.5" />
            Add Category
          </button>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-2xl md:rounded-[24px] border border-industrial-accent/30 overflow-hidden shadow-2xl my-auto z-10"
            >
              <div className="p-3 md:p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h3 className="text-base md:text-xl font-display font-extrabold text-industrial-gray uppercase tracking-tight">Add New <span className="text-industrial-accent">Category</span></h3>
                </div>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-white flex items-center justify-center text-red-500 hover:bg-red-50 transition-all border border-red-100 shadow-sm"
                >
                  <X size={14} className="md:w-4 md:h-4" />
                </button>
              </div>
              <form onSubmit={handleAddCategory} className="px-3 py-2 md:px-5 md:py-3 space-y-2 md:space-y-3">
                <div className="space-y-1 md:space-y-1.5">
                  <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Category Image</label>
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className="group relative h-24 md:h-32 w-full rounded-xl md:rounded-2xl border-2 border-dashed border-industrial-accent/40 hover:border-industrial-accent transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden bg-gray-50"
                  >
                    {newCategory.image ? (
                      <>
                        <img src={newCategory.image} alt="Preview" className="w-full h-full object-cover transition-opacity" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 backdrop-blur-[2px]">
                          <Upload size={16} className="text-white mb-1 md:w-5 md:h-5 md:mb-1.5" />
                          <span className="text-[8px] md:text-[9px] font-black text-white uppercase tracking-widest">Change Image</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <ImageIcon size={20} className="text-gray-400 mb-0.5 md:w-6 md:h-6 md:mb-1.5" />
                        <span className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest">Choose Category Image</span>
                      </>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      className="hidden" 
                      accept="image/*"
                    />
                  </div>
                </div>

                <div className="space-y-1 md:space-y-1.5">
                  <label className="text-[10px] md:text-xs font-bold text-industrial-gray uppercase tracking-widest ml-1">Category Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. STRUCTURAL STEEL" 
                    className="w-full bg-white border border-industrial-accent/40 rounded-lg md:rounded-xl px-2.5 py-1.5 md:px-3 md:py-2 outline-none text-gray-800 text-[11px] md:text-xs font-medium placeholder-gray-400 focus:border-industrial-accent transition-all"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 md:py-3.5 bg-industrial-accent text-white font-black uppercase text-[9px] md:text-[11px] tracking-widest rounded-lg md:rounded-xl hover:bg-industrial-accentDark transition-all duration-500 shadow-xl shadow-industrial-accent/20 mt-1 md:mt-4"
                >
                  Add Category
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
              className="relative w-full max-w-xs md:max-w-sm bg-white rounded-2xl md:rounded-3xl border-2 border-gray-200 overflow-hidden shadow-2xl p-6 z-10 text-center"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-5">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl md:text-2xl font-display font-extrabold text-industrial-gray uppercase tracking-tight mb-2">Delete Category?</h3>
              <p className="text-gray-400 text-xs md:text-sm mb-8 leading-relaxed">
                This will permanently remove the category and all associated product mappings from the platform.
              </p>
              <div className="flex gap-3 md:gap-4">
                <button 
                  onClick={() => setCategoryToDelete(null)}
                  className="flex-1 py-3 bg-gray-50 text-industrial-gray font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-gray-100 transition-all border border-gray-200"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-red-600 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-red-700 transition-all shadow-xl shadow-red-600/20"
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

export default Categories;
