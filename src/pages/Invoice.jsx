import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, FileText } from 'lucide-react';

const Invoice = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-50 min-h-screen pb-20 pt-[72px]">
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">
        <button
          onClick={() => {
            navigate(-1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4 md:gap-8">
          <div>
            <div className="flex items-center gap-4 mb-2 md:mb-4">
              <FileText size={40} className="text-blue-600" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                RECEIPT
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              View and manage your receipts <br className="hidden md:block" />
              for the completed orders.
            </p>
          </div>
        </div>
        
        {/* Receipt content will go here */}
      </div>
    </div>
  );
};

export default Invoice;
