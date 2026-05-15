import React from 'react';
import { Trash2 } from 'lucide-react';

const ProductCard = ({ product, onDelete }) => {
  return (
    <div
      className="bg-white border border-industrial-accent/30 rounded-xl overflow-hidden relative group"
    >
      {/* Delete Action - Top Right */}
      {onDelete && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(product.id);
          }}
          className="absolute top-1 right-1 md:top-2 md:right-2 z-30 w-6 h-6 md:w-7 md:h-7 bg-white/90 backdrop-blur-sm border border-red-100 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white shadow-md opacity-0 group-hover:opacity-100 transition-all duration-150"
          title="Delete Material"
        >
          <Trash2 size={10} className="md:w-3 md:h-3" />
        </button>
      )}

      <div className="relative h-16 md:h-36 border-b border-gray-100">

        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-1 left-1 md:top-2 md:left-2 bg-white border border-gray-200 text-industrial-gray text-[6px] md:text-[8px] font-bold uppercase px-1 py-0.5 md:px-2 rounded shadow-sm">
          {product.brand}
        </div>
      </div>

      <div className="p-1 md:p-2.5">
        <h3 className="text-industrial-gray group-hover:text-industrial-accent font-black text-[9px] md:text-xs mb-0.5 md:mb-1.5 uppercase tracking-widest truncate transition-colors duration-150">
          {product.name}
        </h3>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between py-0.5 md:py-1.5 border-t border-gray-100">
          <div className="flex flex-row md:flex-col justify-between items-center md:items-start mb-0.5 md:mb-0">
            <span className="text-[7px] md:text-[8px] text-gray-400 font-black uppercase tracking-widest md:mb-0.5">Stock</span>
            <span className="text-industrial-gray font-bold text-[8px] md:text-[10px] uppercase">{product.stock || '500'}</span>
          </div>
          <div className="flex flex-row md:flex-col justify-between items-center md:items-end">
            <span className="text-[7px] md:text-[8px] text-gray-400 font-black uppercase tracking-widest md:mb-0.5">Price</span>
            <span className="text-industrial-accent font-black text-[9px] md:text-xs uppercase">₹{product.price || '0'}</span>
          </div>
        </div>


      </div>
    </div>
  );
};

export default ProductCard;
