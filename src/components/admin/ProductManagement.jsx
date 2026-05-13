import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Filter, MoreVertical, Edit2, Trash2, ExternalLink } from 'lucide-react';
import { PRODUCTS } from '../../utils/mockData';

const ProductManagement = () => {
  const [products, setProducts] = useState(PRODUCTS);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-industrial-gray mb-2">Products Management</h1>
          <p className="text-gray-500">Manage your inventory, prices, and stock levels.</p>
        </div>
        <button className="px-6 py-3 bg-industrial-accent text-white font-bold rounded-xl flex items-center gap-2 hover:bg-industrial-accentDark transition-all shadow-lg shadow-industrial-accent/20">
          <Plus size={20} />
          Add New Product
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-4 p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
        <div className="flex-1 min-w-[300px] relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by product name, brand, or SKU..." 
            className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-12 pr-4 py-3 text-sm text-industrial-gray focus:border-industrial-accent outline-none transition-all"
          />
        </div>
        <button className="px-4 py-3 bg-white border border-gray-100 rounded-xl text-gray-500 flex items-center gap-2 hover:border-industrial-accent hover:text-industrial-accent transition-all">
          <Filter size={18} />
          Filters
        </button>
        <select className="px-4 py-3 bg-white border border-gray-100 rounded-xl text-gray-500 outline-none hover:border-industrial-accent transition-all">
          <option>All Categories</option>
          <option>Cement</option>
          <option>Steel</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Product</th>
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Category</th>
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Price</th>
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Stock</th>
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                        <img src={product.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="text-industrial-gray font-bold">{product.name}</div>
                        <div className="text-gray-400 text-xs">Brand: {product.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="px-3 py-1 bg-white/5 rounded-full text-xs text-gray-400 font-bold uppercase tracking-tighter">
                      {product.category}
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="text-industrial-gray font-bold">₹{product.price}</div>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col gap-1">
                      <div className="text-industrial-gray font-bold">{product.stock} Units</div>
                      <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="bg-industrial-accent h-full" style={{ width: '65%' }} />
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="flex items-center gap-2 text-green-500 text-xs font-bold uppercase">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      In Stock
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="flex justify-end gap-2">
                      <button className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-industrial-accent hover:text-white transition-all">
                        <Edit2 size={16} />
                      </button>
                      <button className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-red-500/20 hover:text-red-500 transition-all">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">Showing 1 to 10 of 520 products</p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-white/5 rounded-lg text-gray-400 text-sm hover:bg-white/10 disabled:opacity-50" disabled>Previous</button>
            <button className="px-4 py-2 bg-industrial-accent text-industrial-black font-bold rounded-lg text-sm">1</button>
            <button className="px-4 py-2 bg-white/5 rounded-lg text-gray-400 text-sm hover:bg-white/10">2</button>
            <button className="px-4 py-2 bg-white/5 rounded-lg text-gray-400 text-sm hover:bg-white/10">3</button>
            <button className="px-4 py-2 bg-white/5 rounded-lg text-gray-400 text-sm hover:bg-white/10">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;
