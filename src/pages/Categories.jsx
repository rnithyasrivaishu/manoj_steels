import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import CategoryCard from '../components/common/CategoryCard';
import { CATEGORIES } from '../utils/mockData';
import { fetchCategories } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Image as ImageIcon } from 'lucide-react';

const Categories = () => {
  const isAdmin = localStorage.getItem('userRole') === 'Admin';
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatImage, setNewCatImage] = useState(null);
  
  const [localCategories, setLocalCategories] = useState(() => {
    const saved = localStorage.getItem('manoj_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);


  // Fetch categories from API
  useEffect(() => {
    const loadCategories = async () => {
      setIsLoading(true);
      const apiCats = await fetchCategories();
      if (apiCats) {
        const deletedIds = JSON.parse(localStorage.getItem('deleted_categories') || '[]');
        
        const mappedCats = apiCats
          .filter(cat => !deletedIds.includes(cat.id.toString()))
          .map(cat => {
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


  const handleBackToHome = (e) => {
    e.preventDefault();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCategory = (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      const deletedIds = JSON.parse(localStorage.getItem('deleted_categories') || '[]');
      deletedIds.push(id.toString());
      localStorage.setItem('deleted_categories', JSON.stringify(deletedIds));
      
      setLocalCategories(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Basic check to prevent huge base64 strings
      if (file.size > 2 * 1024 * 1024) {
        alert("Image must be less than 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCatImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (newCatName.trim()) {
      const newCat = {
        id: 'new-' + Date.now(),
        name: newCatName.trim(),
        image: newCatImage || CATEGORIES[0].image,
        count: 0
      };
      setLocalCategories(prev => [newCat, ...prev]);
      setNewCatName('');
      setNewCatImage(null);
      setShowAddModal(false);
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

        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
          {localCategories.map((cat, i) => (
            <CategoryCard 
              key={cat.id} 
              category={cat} 
              index={i} 
              onDelete={isAdmin ? handleDeleteCategory : null}
              isAdmin={isAdmin}
            />
          ))}
        </div>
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
                    {/* Dark overlay for easy changing if image is set */}
                    {newCatImage && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-0">
                        <span className="text-white text-sm font-bold">Change Image</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <button 
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-[48px] flex items-center justify-center shadow-md transition-colors mt-2"
                >
                  Add Category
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
