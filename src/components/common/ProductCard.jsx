import React from 'react';
import { Trash2 } from 'lucide-react';

const ProductCard = ({ product, onDelete }) => {
  return (
    <div
      className="bg-white border border-industrial-accent/30 rounded-xl overflow-hidden relative"
    >
      {/* Delete Action - Top Right */}
      {onDelete && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(product.id);
          }}
          className="absolute top-2 right-2 z-30 w-7 h-7 bg-white border border-red-100 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white shadow-sm"
          title="Delete Material"
        >
          <Trash2 size={12} />
        </button>
      )}

      <div className="relative h-36 border-b border-gray-100">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 left-2 bg-white border border-gray-200 text-industrial-gray text-[8px] font-bold uppercase px-2 py-0.5 rounded shadow-sm">
          {product.brand}
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-industrial-gray font-black text-xs mb-3 uppercase tracking-widest truncate">
          {product.name}
        </h3>
        
        <div className="flex items-center justify-between py-3 border-t border-gray-100">
          <div className="flex flex-col">
            <span className="text-[8px] text-gray-400 font-black uppercase tracking-widest mb-0.5">Stock</span>
            <span className="text-industrial-gray font-bold text-[10px] uppercase">{product.stock || '500'} Units</span>
          </div>
          <div className="text-right flex flex-col">
            <span className="text-[8px] text-gray-400 font-black uppercase tracking-widest mb-0.5">Category</span>
            <span className="text-industrial-accent font-black text-[10px] uppercase">{product.category || 'General'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
