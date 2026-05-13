import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Printer, Search, ChevronLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpeg';
import invoiceProfileImg from '../assets/invoice-profile.jpg';

const Invoice = () => {
  const [activeInvoice, setActiveInvoice] = useState(null);
  const navigate = useNavigate();

  const mockInvoices = [
    { id: 'INV-2024-001', date: 'May 12, 2024', amount: '₹1,24,500', status: 'Paid', client: 'Building Co.' },
    { id: 'INV-2024-002', date: 'May 10, 2024', amount: '₹85,000', status: 'Pending', client: 'L&T Projects' },
    { id: 'INV-2024-003', date: 'May 05, 2024', amount: '₹2,10,000', status: 'Paid', client: 'Metro Rail Corp' },
    { id: 'INV-2024-004', date: 'Apr 28, 2024', amount: '₹45,200', status: 'Overdue', client: 'City Developers' },
  ];

  useEffect(() => {
    if (!activeInvoice) setActiveInvoice(mockInvoices[0]);
    
    // Force scroll to top on page load for professional entry
    window.scrollTo(0, 0);
  }, []);

  const handleDownloadPDF = () => {
    const element = document.getElementById('invoice-capture');
    if (!element) return;

    const opt = {
      margin:       10,
      filename:     `${activeInvoice.id}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        backgroundColor: '#ffffff', 
        useCORS: true,
        letterRendering: true,
        scrollX: 0,
        scrollY: 0
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    window.html2pdf().from(element).set(opt).save();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        handleDownloadPDF();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeInvoice]);

  const handleBackToCategories = (e) => {
    e.preventDefault();
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById('categories');
      if (element) {
        const offset = 60;
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - offset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 300);
  };

  const handleBackToHome = (e) => {
    e.preventDefault();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-background min-h-screen pt-28 pb-10">
      <div className="container mx-auto px-4 md:px-6">
        {/* Breadcrumbs */}
        <nav id="billing-center" className="flex items-center gap-2 text-xs text-gray-400 mb-6 print:hidden scroll-mt-24">
          <button onClick={handleBackToHome} className="hover:text-industrial-accent transition-colors">Home</button>
          <span className="text-gray-300">/</span>
          <button onClick={handleBackToCategories} className="hover:text-industrial-accent transition-colors">Categories</button>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-medium">Invoice</span>
        </nav>

        {/* Professional Header - Side by Side Layout */}
        <div className="flex flex-col md:flex-row gap-8 items-start mb-16 print:hidden">
          <div className="w-full md:w-48 h-48 shrink-0 rounded-2xl overflow-hidden border border-industrial-accent/10 shadow-2xl">
            <img 
              src={invoiceProfileImg} 
              alt="Invoice Profile" 
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex-1 pt-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl font-display font-black text-industrial-gray mb-4 tracking-tight uppercase leading-none">
                BILLING <span className="text-industrial-accent">CENTER</span>
              </h1>
              <p className="text-gray-600 text-lg leading-relaxed mb-6 max-w-3xl">
                Manage your industrial accounts, download professional PDF invoices, and track payment histories with our secure billing infrastructure.
              </p>
              
              <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-gray-400">
                <span className="flex items-center gap-2 px-3 py-1 bg-green-500/10 text-green-600 rounded-full border border-green-500/10">
                  Secure Server 256-bit
                </span>
                <span className="flex items-center gap-2 px-3 py-1 bg-industrial-accent/10 text-industrial-accent rounded-full border border-industrial-accent/10">
                  Verified Ledger
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* History List - Left Side */}
          <div className="lg:col-span-4 space-y-3 print:hidden">
            <div className="relative mb-6">
              <input 
                type="text" 
                placeholder="Find Record..." 
                className="w-full bg-white border border-gray-100 rounded-2xl px-12 py-3.5 text-industrial-gray text-[10px] outline-none focus:border-industrial-accent transition-all uppercase tracking-widest shadow-xl"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            </div>

            <div className="max-h-[550px] overflow-y-auto pr-2 custom-scrollbar space-y-3">
              {mockInvoices.map((inv, i) => (
                <motion.div
                  key={inv.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setActiveInvoice(inv)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all duration-500 relative overflow-hidden group shadow-xl ${activeInvoice?.id === inv.id ? 'bg-industrial-accent border-industrial-accent text-white shadow-industrial-accent/20' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}`}
                >
                  <div className="flex justify-between items-start mb-3 relative z-10">
                    <span className={`text-[9px] font-black uppercase tracking-widest ${activeInvoice?.id === inv.id ? 'text-white' : 'text-industrial-red'}`}>{inv.id}</span>
                    <div className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${inv.status === 'Paid' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                      {inv.status}
                    </div>
                  </div>
                  <div className="flex justify-between items-end relative z-10">
                    <div>
                      <h4 className={`text-sm font-black truncate max-w-[140px] uppercase tracking-tight ${activeInvoice?.id === inv.id ? 'text-white' : 'text-industrial-gray'}`}>{inv.client}</h4>
                      <p className={`text-[9px] font-bold ${activeInvoice?.id === inv.id ? 'text-white/80' : 'text-gray-400'}`}>{inv.date}</p>
                    </div>
                    <div className={`text-xl font-display font-black tracking-tighter ${activeInvoice?.id === inv.id ? 'text-white' : 'text-industrial-gray'}`}>{inv.amount}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Centered Invoice Preview */}
          <div className="lg:col-span-8 flex justify-center print:col-span-12">
            {activeInvoice && (
              <motion.div
                key={activeInvoice.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl space-y-6"
              >
                <div id="invoice-capture" style={{fontFamily: 'Inter, sans-serif'}} className="bg-white overflow-hidden text-black w-full border border-slate-200 invoice-print-container">
                  {/* Header */}
                  <div className="px-8 py-5 bg-industrial-accent flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <img 
                        src={logo} 
                        alt="Logo" 
                        className="w-9 h-9 object-contain rounded-lg rotate-3" 
                      />
                      <div className="flex flex-col leading-none">
                        <span className="font-black text-lg tracking-tight uppercase text-white">Manoj Steels</span>
                        <span className="text-white/70 text-[8px] font-bold tracking-[0.3em] uppercase">Infrastructure Division</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[7px] font-bold text-gray-500 uppercase tracking-widest">Invoice No.</div>
                      <div className="text-lg font-black tracking-tight text-white">{activeInvoice.id}</div>
                    </div>
                  </div>

                  {/* Info Row */}
                  <div className="px-8 py-5 grid grid-cols-2 gap-8 border-b border-gray-100">
                    <div>
                      <p className="text-[7px] font-black text-[#1565C0] uppercase tracking-[0.3em] mb-1">Billed To</p>
                      <p className="font-black text-sm text-[#1E1E1E] uppercase">{activeInvoice.client}</p>
                      <p className="text-[#1F2937] text-[9px] mt-1 leading-tight">45 Industrial Plaza, South Wing<br />Mumbai 400021, Maharashtra</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[7px] font-black text-[#1565C0] uppercase tracking-[0.3em] mb-1">Invoice Date</p>
                      <p className="font-black text-sm text-[#1E1E1E]">{activeInvoice.date}</p>
                      <div className="mt-3">
                        <span className={`text-[9px] font-bold uppercase px-4 py-1.5 rounded-full ${activeInvoice.status === 'Paid' ? 'bg-[#E6F9F1] text-[#00A86B]' : 'bg-[#FFF4ED] text-[#FF8C00]'}`}>
                          {activeInvoice.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Items Table */}
                  <div className="px-8 pt-4 pb-2">
                    <table className="w-full text-left" style={{fontSize: '10px'}}>
                      <thead>
                        <tr className="border-b-2 border-gray-100">
                          <th className="pb-2 font-black uppercase tracking-widest text-gray-400">Description</th>
                          <th className="pb-2 text-center font-black uppercase tracking-widest text-gray-400">Qty</th>
                          <th className="pb-2 text-right font-black uppercase tracking-widest text-gray-400">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-50">
                          <td className="py-3 font-bold text-[#1E1E1E]">UltraTech S53 Grade Cement</td>
                          <td className="py-3 text-center text-[#64748B]">250 Bags</td>
                          <td className="py-3 text-right font-black text-[#1E1E1E]">₹1,12,500.00</td>
                        </tr>
                        <tr className="border-b border-gray-50">
                          <td className="py-3 font-bold text-[#1E1E1E]">Priority Site Logistics</td>
                          <td className="py-3 text-center text-[#64748B]">1 Lot</td>
                          <td className="py-3 text-right font-black text-[#1E1E1E]">₹12,000.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="px-8 py-4 flex justify-end">
                    <div className="w-52 space-y-2">
                      <div className="flex justify-between text-[9px] text-[#64748B] font-bold">
                        <span>Subtotal</span>
                        <span className="text-[#1E1E1E]">₹1,24,500.00</span>
                      </div>
                      <div className="flex justify-between text-[9px] text-[#64748B] font-bold">
                        <span>Tax (GST 18%)</span>
                        <span className="text-[#1E1E1E]">Inclusive</span>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t-2 border-[#1565C0]">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#1E1E1E]">Grand Total</span>
                        <span className="text-3xl font-black text-[#1E1E1E] tracking-tighter">₹{activeInvoice.amount.replace('₹', '')}</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Styled Centered Actions */}
                <div className="w-full p-6 bg-white border border-gray-100 rounded-[32px] flex justify-center gap-6 shadow-xl">
                  <button 
                    onClick={handleDownloadPDF}
                    className="flex-1 flex items-center justify-center gap-3 py-4 bg-industrial-accent text-white font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-industrial-accentDark transition-all duration-500 shadow-sm active:scale-95"
                  >
                    <Download size={18} /> Download PDF
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="flex-1 flex items-center justify-center gap-3 py-4 bg-white border border-gray-100 text-industrial-accent font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-gray-50 transition-all duration-500 active:scale-95 shadow-sm"
                  >
                    <Printer size={18} /> Print Record
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1F2937; border-radius: 10px; }
        
        @media print {
          body * { visibility: hidden; }
          #invoice-capture, #invoice-capture * { visibility: visible; -webkit-print-color-adjust: exact; }
          #invoice-capture { 
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            border: none;
            background: white !important;
          }
          .print\\:hidden { display: none !important; }
        }
      `}} />
    </div>
  );
};

export default Invoice;
