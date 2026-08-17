import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, Phone, Sparkles, ShoppingBag } from 'lucide-react';

const getInitials = (name) => name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('');
const PARTY_GRADIENTS = [
  { from: '#3b82f6', to: '#1d4ed8', light: '#eff6ff', text: '#1e40af' },
  { from: '#60a5fa', to: '#2563eb', light: '#dbeafe', text: '#1e3a8a' },
  { from: '#0ea5e9', to: '#0284c7', light: '#e0f2fe', text: '#0c4a6e' },
  { from: '#2563eb', to: '#1e40af', light: '#eff6ff', text: '#1e3a8a' },
];
const getGradient = (idx) => PARTY_GRADIENTS[idx % PARTY_GRADIENTS.length];

const PartySelectionModal = ({ isOpen, onClose, onSelectParty, isWalkInMode = false }) => {
  const [parties, setParties] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [partyForm, setPartyForm] = useState({ name: '', phone: '' });
  const [partyError, setPartyError] = useState('');

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const userId = currentUser.phone || currentUser.mobile || currentUser.id || 'anonymous';

  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem('manoj_parties');
      let parsedParties = saved ? JSON.parse(saved) : [];
      if (!parsedParties.find(p => p.id === 'cash-sales')) {
        parsedParties = [{ id: 'cash-sales', name: 'Cash Sales', phone: '-' }, ...parsedParties];
        localStorage.setItem('manoj_parties', JSON.stringify(parsedParties));
      }
      setParties(parsedParties);
      setShowAddForm(false);
      setPartyForm({ name: '', phone: '' });
      setPartyError('');
    }
  }, [isOpen]);

  const handleCreateParty = () => {
    if (!partyForm.name.trim()) { setPartyError('Please enter a party name.'); return; }
    if (!partyForm.phone.trim() || partyForm.phone.length < 10) {
      setPartyError('Please enter a valid 10-digit phone number.'); return;
    }
    
    if (parties.some(p => p.phone === partyForm.phone.trim())) {
      setPartyError('This phone number already exists.'); 
      return;
    }
    
    const newParty = {
      id: Date.now().toString(),
      name: partyForm.name.trim(),
      phone: partyForm.phone.trim(),
      isWalkIn: isWalkInMode,
      isCash: isWalkInMode,
      createdBy: userId,
    };
    
    const updatedParties = [...parties, newParty];
    setParties(updatedParties);
    localStorage.setItem('manoj_parties', JSON.stringify(updatedParties));
    
    // Also initialize empty cart items for this party
    const partyItems = JSON.parse(localStorage.getItem('manoj_party_items') || '{}');
    partyItems[newParty.id] = [];
    localStorage.setItem('manoj_party_items', JSON.stringify(partyItems));

    onSelectParty(newParty, true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white w-full max-w-md rounded-2xl shadow-xl flex flex-col overflow-hidden max-h-[85vh]"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <ShoppingBag size={20} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-[17px] font-extrabold text-gray-900 font-display uppercase tracking-wider">Select Party</h3>
              <p className="text-xs text-gray-500 font-medium">Choose who to add this product for</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200/50 hover:bg-gray-200 text-gray-500 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 flex-1">
          {showAddForm ? (
            <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles size={16} className="text-blue-500" /> New Party Details
              </h4>
              
              {partyError && (
                <div className="bg-red-50 text-red-500 text-sm font-medium px-4 py-2.5 rounded-lg mb-4 border border-red-100">
                  {partyError}
                </div>
              )}

              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                    <Users size={18} />
                  </div>
                  <input
                    type="text"
                    placeholder="Party Name *"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none text-sm font-medium"
                    value={partyForm.name}
                    onChange={(e) => setPartyForm({ ...partyForm, name: e.target.value })}
                  />
                </div>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                    <Phone size={18} />
                  </div>
                  <input
                    type="tel"
                    placeholder="Phone Number *"
                    maxLength={10}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none text-sm font-medium"
                    value={partyForm.phone}
                    onChange={(e) => setPartyForm({ ...partyForm, phone: e.target.value.replace(/\D/, '') })}
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-3 font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCreateParty}
                  className="flex-1 py-3 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors text-sm shadow-md"
                >
                  Create & Select
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <button 
                onClick={() => setShowAddForm(true)}
                className="w-full border-2 border-dashed border-blue-200 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-50 text-blue-600 rounded-xl p-4 flex items-center justify-center gap-2 transition-all font-bold group"
              >
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <Sparkles size={16} />
                </div>
                Create New Party
              </button>

              {parties.length > 0 && (
                <div className="mt-6 mb-2">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Existing Parties</div>
                  <div className="space-y-2">
                    {[...parties]
                      .filter(p => {
                        if (p.id === 'cash-sales') return false;
                        if (!!(p.isWalkIn || p.isCash) !== isWalkInMode) return false;
                        
                        const userRole = localStorage.getItem('userRole')?.toLowerCase() || 'customer';
                        if (userRole === 'admin') return true; // admin sees all
                        return p.createdBy === userId; // others see their own
                      })
                      .map((party, idx) => {
                      const grad = getGradient(idx);
                      return (
                        <button
                          key={party.id}
                          onClick={() => onSelectParty(party)}
                          className="w-full bg-white border border-gray-200 hover:border-blue-400 rounded-xl p-3 flex items-center gap-4 transition-all hover:shadow-md text-left group"
                        >
                          <div 
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm"
                            style={{ background: `linear-gradient(135deg, ${grad.from}, ${grad.to})` }}
                          >
                            {getInitials(party.name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                              {party.name}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                              <Phone size={12} />
                              {party.phone}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default PartySelectionModal;
