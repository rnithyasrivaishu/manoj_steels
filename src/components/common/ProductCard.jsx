import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingCart, Minus, Plus, ChevronDown } from 'lucide-react';
import PartySelectionModal from './PartySelectionModal';
import { addToPartyCart } from '../../utils/cartUtils';
import { motion, AnimatePresence } from 'framer-motion';

const ProductCard = ({ product, onDelete }) => {
  const [quantity, setQuantity] = useState(1);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [showPartyModal, setShowPartyModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleIncrement = () => setQuantity(prev => prev + 1);
  const handleDecrement = () => setQuantity(prev => prev > 1 ? prev - 1 : 1);

  const handleAddClick = () => {
    setShowPartyModal(true);
  };

  const handlePartySelect = async (party) => {
    setIsAdding(true);
    await addToPartyCart(party, product, quantity, selectedSize);
    setIsAdding(false);
    setShowPartyModal(false);
    // Optionally, reset quantity and size
    setQuantity(1);
    setSelectedSize('');
    alert('Added to ' + party.name + '\'s cart successfully!');
  };

  const isTMT = product.category?.toLowerCase().includes('tmt');
  const isCement = product.category?.toLowerCase().includes('cement');
  const unit = isCement ? 'Bag' : 'Unit';

  return (
    <>
    <div className="w-full max-w-[240px] mx-auto bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm relative flex flex-col gap-2.5 sm:gap-3 border-2 border-blue-400 transition-colors h-full">
      
      {/* Image, Brand, Name, Trash Layout */}
      <div className="flex gap-2.5 sm:gap-4">
        <Link to={`/product/${product.id}`} className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-lg sm:rounded-xl overflow-hidden shrink-0 border border-gray-200 block">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gray-200"></div>
          )}
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-0.5">
            <Link to={`/product/${product.id}`} className="block text-gray-900 font-bold text-[14px] sm:text-[16px] leading-tight hover:text-blue-600 transition-colors pr-1 sm:pr-4 truncate">
              {product.name}
            </Link>
            <button 
              onClick={(e) => {
                e.preventDefault();
                if (onDelete) onDelete(product.id);
              }} 
              className="text-red-400 hover:text-red-600 transition-colors relative z-10 shrink-0 mt-0.5"
            >
              <Trash2 size={16} />
            </button>
          </div>
          <Link to={`/product/${product.id}`} className="text-blue-600 font-bold text-[10px] sm:text-[11px] uppercase hover:underline truncate block">
            {product.brand || 'PR'}
          </Link>
        </div>
      </div>
      
      {/* Stock */}
      <div className="text-gray-500 text-[11px] sm:text-[12px] truncate">
        Available Stock: <span className="text-green-600 font-bold">{product.stock || '500'} {unit}s</span>
      </div>

      {/* Controls Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-auto pt-1">
        {/* Quantity Selector */}
        <div className="flex items-center justify-between gap-1 sm:gap-2 bg-gray-100 border border-gray-200 rounded-lg px-2 py-1.5 flex-1">
          <button onClick={handleDecrement} className="text-gray-500 hover:text-blue-600 transition-colors p-1">
            <Minus size={12} strokeWidth={3} />
          </button>
          <span className="font-bold text-[11px] text-black text-center whitespace-nowrap">{quantity} {unit}{quantity > 1 ? 's' : ''}</span>
          <button onClick={handleIncrement} className="text-gray-500 hover:text-blue-600 transition-colors p-1">
            <Plus size={12} strokeWidth={3} />
          </button>
        </div>

        {/* Add Button */}
        <button 
          onClick={handleAddClick}
          disabled={isAdding}
          className="bg-blue-600 text-white font-bold text-[11px] rounded-lg px-3 py-2 sm:py-1.5 flex items-center justify-center gap-1 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed sm:w-auto w-full transition-colors hover:bg-blue-700"
        >
          <ShoppingCart size={12} /> {isAdding ? 'Adding...' : 'Add'}
        </button>
      </div>
    </div>

    {/* Size Selection Modal */}
    <AnimatePresence>
      {showSizeModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white w-full max-w-sm rounded-2xl shadow-xl flex flex-col overflow-hidden"
          >
            <div className="p-4 text-center border-b border-gray-100">
              <h3 className="text-lg font-bold text-black">Select MM Size</h3>
            </div>
            <div className="flex flex-col max-h-[60vh] overflow-y-auto">
              {['6', '8', '10', '12', '16', '20', '25', '32'].map(size => (
                <button 
                  key={size}
                  onClick={() => { setSelectedSize(size); setShowSizeModal(false); }}
                  className="py-3 text-center text-gray-800 text-[15px] border-b border-gray-100 last:border-0 hover:bg-gray-50"
                >
                  {size}MM
                </button>
              ))}
            </div>
            <div className="p-3 text-center">
              <button 
                onClick={() => setShowSizeModal(false)}
                className="text-red-500 font-bold text-base w-full py-2 hover:bg-red-50 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>

    <PartySelectionModal
      isOpen={showPartyModal}
      onClose={() => setShowPartyModal(false)}
      onSelectParty={handlePartySelect}
    />
    </>
  );
};

export default ProductCard;
