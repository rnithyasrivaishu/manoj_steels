import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingCart, Minus, Plus, ChevronDown, Package, ChevronLeft } from 'lucide-react';
import PartySelectionModal from './PartySelectionModal';
import { addToPartyCart } from '../../utils/cartUtils';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const ProductCard = ({ product, onDelete }) => {
  const [quantity, setQuantity] = useState('');
  const [weight, setWeight] = useState('');
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [showPartyModal, setShowPartyModal] = useState(false);
  const [showCashPartyModal, setShowCashPartyModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [parties, setParties] = useState(() => {
    const saved = localStorage.getItem('manoj_parties');
    let parsedParties = saved ? JSON.parse(saved) : [];
    if (!parsedParties.find(p => p.id === 'cash-sales')) {
      parsedParties = [{ id: 'cash-sales', name: 'Cash Sales', phone: '-' }, ...parsedParties];
      localStorage.setItem('manoj_parties', JSON.stringify(parsedParties));
    }
    return parsedParties;
  });
  const [selectedParty, setSelectedParty] = useState('');
  const [selectedCashParty, setSelectedCashParty] = useState('');

  const currentUserObj = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const userId = currentUserObj.phone || currentUserObj.mobile || currentUserObj.id || 'anonymous';
  const userRole = localStorage.getItem('userRole')?.toLowerCase() || 'customer';
  
  const visibleParties = userRole === 'admin' 
    ? parties 
    : parties.filter(p => p.id === 'cash-sales' || p.createdBy === userId);

  const hasVariants = product.name && product.name.includes(',');
  const [selectedVariant, setSelectedVariant] = useState(() => 
    hasVariants ? product.name.split(',')[0].trim() : product.name
  );

  const handleIncrement = () => setQuantity(prev => (Number(prev) || 0) + 1);
  const handleDecrement = () => setQuantity(prev => Math.max(1, (Number(prev) || 0) - 1));

  const handleAddClick = () => {
    // We already have selectedSize from the modal if it's TMT
    setShowPartyModal(true);
  };

  const handlePartySelect = async (party, isCashCustomer = false, isNew = false) => {
    if (isCashCustomer) {
      setShowCashPartyModal(false);
    } else {
      setShowPartyModal(false);
    }
    
    const saved = localStorage.getItem('manoj_parties');
    if (saved) {
      setParties(JSON.parse(saved));
      if (isCashCustomer) {
        setSelectedCashParty(party.id);
      } else {
        setSelectedParty(party.id);
      }
    }

    if (isNew) {
      toast.success('Party created successfully!');
      return;
    }

    setIsAdding(true);
    const productToAdd = { ...product, name: hasVariants ? selectedVariant : product.name };
    await addToPartyCart(party, productToAdd, quantity, selectedSize, weight);
    setIsAdding(false);
    
    // Optionally, reset quantity and size
    setQuantity('');
    setWeight('');
    setSelectedSize('');
    toast.success('Added to ' + party.name + '\'s cart successfully!');
  };

  const isTMT = product.category?.toLowerCase().includes('tmt');
  const isCement = ['cement', 'ready mix concrete', 'blue metal', 'bule metal', 'kadapa stone'].some(k => String(product?.category || '').toLowerCase().includes(k) || String(product?.name || '').toLowerCase().includes(k));
  const unit = isCement ? 'Bag' : 'Unit';

  return (
    <>
    <div className="w-full max-w-[240px] mx-auto bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm relative flex flex-col gap-2.5 sm:gap-3 border-2 border-blue-400 transition-colors h-full">
      
      {/* Image, Brand, Name, Trash Layout */}
      <div className="flex gap-2.5 sm:gap-4">
        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-lg sm:rounded-xl overflow-hidden shrink-0 border border-gray-200 block">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <Package size={20} />
            </div>
          )}
        </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-0.5">
              <div className="text-blue-600 font-bold text-[14px] sm:text-[16px] uppercase leading-tight pr-1 sm:pr-4">
                {product.brand || 'PR'}
              </div>
              {localStorage.getItem('isAuthenticated') === 'true' && localStorage.getItem('userRole')?.toLowerCase() === 'admin' && (
                <button 
                onClick={(e) => {
                  e.preventDefault();
                  if (onDelete) onDelete(product.id);
                }} 
                className="text-red-400 hover:text-red-600 transition-colors relative z-10 shrink-0 mt-0.5"
              >
                <Trash2 size={16} />
              </button>
              )}
            </div>
            <h3 className="block text-gray-900 font-bold text-[11px] sm:text-[13px] uppercase mt-0.5 leading-snug">
              {hasVariants ? selectedVariant : product.name}
            </h3>
          </div>
      </div>
      
      {/* Stock */}
      <div className="text-gray-500 text-[11px] sm:text-[12px] truncate">
        Available Stock: <span className="text-green-600 font-bold">{product.stock || '500'} {unit}s</span>
      </div>

      {/* Variants Dropdown if needed */}
      {hasVariants && (
        <div className="w-full shrink-0 mt-1 mb-1">
          <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Choose the product name</label>
          <select 
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
            className="w-full bg-blue-50 border border-blue-200 rounded-lg px-2 py-1.5 text-blue-700 text-[11px] font-bold focus:outline-none focus:border-blue-500"
          >
            {product.name.split(',').map((v, idx) => (
              <option key={idx} value={v.trim()}>{v.trim()}</option>
            ))}
          </select>
        </div>
      )}

      {/* Controls Row */}
      <div className="mt-auto flex flex-col gap-2">
        <select 
          value={selectedParty}
          onChange={(e) => {
            if (e.target.value === 'NEW') setShowPartyModal(true);
            else setSelectedParty(e.target.value);
          }}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-gray-800 text-[11px] font-bold focus:outline-none focus:border-blue-400"
        >
          <option value="">Sale Type / Party</option>
          <optgroup label="Sale Type">
            <option value="cash-sales">Cash Sales</option>
          </optgroup>
          <optgroup label="Existing Regular Parties">
            {visibleParties.filter(p => p.id !== 'cash-sales' && !(p.isWalkIn || p.isCash)).map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </optgroup>
          <optgroup label="Actions">
            <option value="NEW" className="text-blue-600">+ Create Regular Party</option>
          </optgroup>
        </select>
        
        {selectedParty === 'cash-sales' && (
          <select
            value={selectedCashParty}
            onChange={(e) => {
              if (e.target.value === 'NEW_CASH') setShowCashPartyModal(true);
              else setSelectedCashParty(e.target.value);
            }}
            className="w-full bg-blue-50 border border-blue-200 rounded-lg px-2 py-1.5 text-blue-700 text-[11px] font-bold focus:outline-none focus:border-blue-500"
          >
            <option value="">Select Cash Customer</option>
            {visibleParties.filter(p => (p.isWalkIn || p.isCash)).map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
            <option value="NEW_CASH" className="text-blue-600 font-bold">+ Create Cash Customer</option>
          </select>
        )}
        
        {isTMT ? (
          <button 
            onClick={() => { 
              if (!selectedParty) { alert('Please select a party first.'); return; }
              if (selectedParty === 'cash-sales' && !selectedCashParty) { alert('Please select a cash customer.'); return; }
              setSelectedSize(''); setQuantity(''); setShowSizeModal(true); 
            }}
            className="w-full bg-blue-600 text-white font-bold text-[11px] rounded-lg py-2 flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
          >
            <ShoppingCart size={14} /> Choose Size & Add
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
            {/* Quantity Selector with − input + */}
            <div className="flex items-center bg-gray-100 border border-gray-200 rounded-lg overflow-hidden flex-1">
              {!isCement && (
                <button
                  type="button"
                  onClick={handleDecrement}
                  className="px-3 py-2 text-blue-600 font-black text-lg hover:bg-blue-50 transition-colors border-r border-gray-200 leading-none select-none"
                >−</button>
              )}
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value) || 1)}
                placeholder="Qty"
                className={`flex-1 text-center font-bold text-[13px] text-black bg-transparent border-none outline-none appearance-none py-2 ${isCement ? 'w-full px-2' : 'w-0'}`}
                style={{ MozAppearance: 'textfield' }}
              />
              {!isCement && (
                <button
                  type="button"
                  onClick={handleIncrement}
                  className="px-3 py-2 text-blue-600 font-black text-lg hover:bg-blue-50 transition-colors border-l border-gray-200 leading-none select-none"
                >+</button>
              )}
            </div>

            <button
              onClick={() => {
                if (!selectedParty) { alert('Please select a party first.'); return; }
                if (selectedParty === 'cash-sales' && !selectedCashParty) { alert('Please select a cash customer.'); return; }
                
                if (selectedParty === 'cash-sales') {
                  const cashParty = parties.find(p => p.id === selectedCashParty);
                  if (cashParty) handlePartySelect(cashParty, true);
                } else {
                  const party = parties.find(p => p.id === selectedParty);
                  if (party) handlePartySelect(party, false);
                }
              }}
              disabled={isAdding}
              className="bg-blue-600 text-white font-bold text-[11px] rounded-lg px-3 py-2 sm:py-1.5 flex items-center justify-center gap-1 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex-1 sm:w-auto w-full transition-colors hover:bg-blue-700"
            >
              <ShoppingCart size={12} /> {isAdding ? 'Adding...' : 'Add'}
            </button>
          </div>
        )}
      </div>
    </div>

    {/* Size & Quantity Selection Modal */}
    <AnimatePresence>
      {showSizeModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white w-full max-w-sm rounded-2xl shadow-xl flex flex-col overflow-hidden"
          >
            {!selectedSize ? (
              <>
                <div className="p-4 text-center border-b border-gray-100">
                  <h3 className="text-lg font-bold text-black">Select MM Size</h3>
                </div>
                <div className="flex flex-col max-h-[60vh] overflow-y-auto">
                  {['6', '8', '10', '12', '16', '20', '25', '32'].map(size => (
                    <button 
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className="py-3 text-center text-gray-800 text-[15px] border-b border-gray-100 last:border-0 hover:bg-gray-50 font-bold"
                    >
                      {size}MM
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <button onClick={() => setSelectedSize('')} className="p-1 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                    <ChevronLeft size={20} />
                  </button>
                  <h3 className="text-lg font-bold text-black">{selectedSize}MM Quantity</h3>
                  <div className="w-7"></div>
                </div>
                <div className="p-6">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-bold text-gray-700 mb-2 text-center">Quantity</label>
                      <input 
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                        className="w-full border-2 border-blue-400 rounded-xl px-2 py-3 text-xl font-black text-center focus:outline-none focus:ring-4 focus:ring-blue-100"
                        autoFocus
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-bold text-gray-700 mb-2 text-center">Weight (kg)</label>
                      <input 
                        type="number"
                        min="0"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="0"
                        className="w-full border-2 border-blue-400 rounded-xl px-2 py-3 text-xl font-black text-center focus:outline-none focus:ring-4 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (selectedParty === 'cash-sales') {
                        const cashParty = parties.find(p => p.id === selectedCashParty);
                        if (cashParty) handlePartySelect(cashParty, true);
                      } else {
                        const party = parties.find(p => p.id === selectedParty);
                        if (party) handlePartySelect(party, false);
                      }
                      setShowSizeModal(false);
                    }}
                    className="w-full bg-blue-600 text-white font-bold text-lg py-3 rounded-xl mt-6 flex items-center justify-center gap-2 hover:bg-blue-700 shadow-md transition-all"
                  >
                    <ShoppingCart size={20} /> Add to Cart
                  </button>
                </div>
              </>
            )}
            <div className="p-3 text-center bg-gray-50 border-t border-gray-100">
              <button 
                onClick={() => { setShowSizeModal(false); setSelectedSize(''); setQuantity(''); setWeight(''); }}
                className="text-red-500 font-bold text-sm w-full py-2 hover:bg-red-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>

    <PartySelectionModal
      isOpen={showPartyModal}
      onClose={() => setShowPartyModal(false)}
      onSelectParty={(party, isNew) => handlePartySelect(party, false, isNew)}
      isWalkInMode={false}
    />
    <PartySelectionModal
      isOpen={showCashPartyModal}
      onClose={() => setShowCashPartyModal(false)}
      onSelectParty={(party, isNew) => handlePartySelect(party, true, isNew)}
      isWalkInMode={true}
    />
    </>
  );
};

export default ProductCard;
