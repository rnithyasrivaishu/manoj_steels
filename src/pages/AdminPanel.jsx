import React, { useState } from 'react';
import { ChevronLeft, Phone, MapPin, CreditCard, AlertTriangle, Save, Eye, CheckCircle, Share2, Printer, X, Download, MessageCircle, Paperclip, Clock, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import logo1 from '../assets/logo.jpeg';
import logo2 from '../assets/anath.jpeg';
import gpayImage from '../assets/gpay.png';

const STORAGE_KEY = 'manoj_receipt_settings';

const defaultDetails = {
  shopName: 'MANOJ STEELS',
  contactNumber: '9994488447, 9364476444',
  businessAddress: '201, Sathy Aathani main road, TN palayam',
  dueDate: '',
  customerName: '',
  customerWhatsApp: '',
  balanceAmount: ''
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const options = { day: '2-digit', month: 'short', year: 'numeric' };
  return date.toLocaleDateString('en-GB', options).replace(/ /g, '-');
};

const AdminPanel = () => {
  const navigate = useNavigate();
  const [whatsappMessage, setWhatsappMessage] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [details, setDetails] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...defaultDetails, ...JSON.parse(stored) } : defaultDetails;
    } catch {
      return defaultDetails;
    }
  });

  React.useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(details));
  }, [details]);

  const handleWhatsAppShare = async () => {
    if (!details.customerWhatsApp) {
      alert("Please enter the customer's WhatsApp Number first.");
      return;
    }
    
    const msg = `${String.fromCodePoint(0x1F514)} *Payment Reminder* ${String.fromCodePoint(0x1F514)}\n\nHello *${details.customerName || 'Customer'}* ${String.fromCodePoint(0x1F44B)}\n\nThis is a gentle reminder regarding your pending payment.\n\n${String.fromCodePoint(0x1F4B0)} *Balance Due Amount:*\n${String.fromCodePoint(0x20B9)}*${Number(details.balanceAmount || 0).toLocaleString()}*\n${String.fromCodePoint(0x1F4C6)} *Due Date:* ${formatDate(details.dueDate)}\n\nKindly make the payment at your earliest convenience to avoid delays.\n\n${String.fromCodePoint(0x1F4F2)} *Google Pay:* *8124488447*\n\nThank you for your support ${String.fromCodePoint(0x1F64F)}\n\n__________________________________\n${String.fromCodePoint(0x1F3E2)} *${details.shopName}*`;
    setWhatsappMessage(msg);

    const captureEl = document.getElementById('receipt-capture');
    const previewEl = document.getElementById('receipt-preview');
    const msgBoxEl = document.getElementById('receipt-msg-box');
    if (!captureEl || !previewEl || !msgBoxEl) return;
    
    setIsSharing(true);
    
    // Temporarily unhide the message block and attach it to the receipt for capture
    msgBoxEl.classList.remove('hidden');
    previewEl.classList.remove('rounded-[28px]');
    previewEl.classList.add('rounded-t-[28px]', 'border-b-0');
    
    // Give the browser a moment to apply styles
    await new Promise(r => setTimeout(r, 100));

    try {
      const canvas = await html2canvas(captureEl, { scale: 2, useCORS: true, backgroundColor: null });
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsSharing(false);
          return;
        }
        try {
          const file = new File([blob], `Receipt_${details.customerName || 'Customer'}.png`, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: 'Receipt',
              text: msg,
            });
          } else {
            // Fallback for browsers that do not support Web Share API with files
            const link = document.createElement('a');
            link.download = `Receipt_${details.customerName || 'Customer'}.png`;
            link.href = URL.createObjectURL(blob);
            link.click();
            
            const url = `https://wa.me/91${details.customerWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
            window.open(url, '_blank');
          }
        } catch (err) {
          console.error('Error sharing receipt:', err);
          // Fallback if sharing fails
          if (err.name !== 'AbortError') {
            const url = `https://wa.me/91${details.customerWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
            window.open(url, '_blank');
          }
        } finally {
          // Restore UI
          msgBoxEl.classList.add('hidden');
          previewEl.classList.add('rounded-[28px]');
          previewEl.classList.remove('rounded-t-[28px]', 'border-b-0');
          setIsSharing(false);
        }
      }, 'image/png');
    } catch (err) {
      console.error('Failed to generate receipt image:', err);
      alert('Something went wrong while generating the receipt image.');
      // Restore UI on error
      msgBoxEl.classList.add('hidden');
      previewEl.classList.add('rounded-[28px]');
      previewEl.classList.remove('rounded-t-[28px]', 'border-b-0');
      setIsSharing(false);
    }
  };

  const isAnanth = details.shopName === 'ANANTH STEELS';
  const borderColor = isAnanth ? 'border-blue-500' : 'border-blue-500';
  const titleColor = isAnanth ? 'text-blue-600' : 'text-blue-600';
  const gpayNum = '8124488447';

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-20 pt-[72px]">
      {/* ── Admin Panel Header ── */}
      <div className="px-4 md:px-6 pt-6 pb-4 w-full print:hidden">
        <button
          onClick={() => {
            navigate('/inventory');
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
              Manage and send receipt reminders <br className="hidden md:block" />
              to your customers.
            </p>
          </div>
        </div>

        {/* ── Horizontal Divider ── */}
        <div className="mt-5 mb-6 h-px bg-slate-200" />
      </div>

      {/* ── Page Body ── */}
      <div className="max-w-5xl mx-auto px-4 pb-28">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── LEFT: Customize Details Form ── */}
          <div className="flex-1 min-w-0 print:hidden space-y-5">
            <div className="print:hidden">
              <h3 className="text-[#2563eb] font-bold text-[18px] mb-5">Customize Header Info</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-white border-2 border-blue-200 hover:border-blue-300 transition-colors p-5 rounded-2xl shadow-sm">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-gray-900">Business Name</label>
                  <select 
                    name="shopName"
                    value={details.shopName}
                    onChange={(e) => {
                      const shop = e.target.value;
                      if (shop === 'MANOJ STEELS') {
                        setDetails(prev => ({ ...prev, shopName: shop, businessAddress: '201, Sathy Aathani main road, TN palayam', contactNumber: '9994488447, 9364476444' }));
                      } else if (shop === 'ANANTH STEELS') {
                        setDetails(prev => ({ ...prev, shopName: shop, businessAddress: '201, Sathy Aathani main road, TN palayam', contactNumber: '9600612632, 9364476444' }));
                      }
                    }}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="MANOJ STEELS">MANOJ STEELS</option>
                    <option value="ANANTH STEELS">ANANTH STEELS</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-gray-900">Contact Phone Number</label>
                  <input 
                    type="text"
                    name="contactNumber"
                    value={details.contactNumber}
                    onChange={(e) => setDetails({...details, contactNumber: e.target.value})}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-[14px] font-bold text-gray-900">Business Address</label>
                  <input 
                    type="text"
                    name="businessAddress"
                    value={details.businessAddress}
                    onChange={(e) => setDetails({...details, businessAddress: e.target.value})}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="bg-[#fffbeb] border border-[#fcd34d] rounded-xl p-5 sm:col-span-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock size={18} className="text-[#d97706]" strokeWidth={2.5} />
                    <span className="text-[#d97706] font-bold text-[15px]">Balance Amount Due Date</span>
                  </div>
                  <p className="text-[#b45309] text-[12px] mb-4 leading-tight">This date will appear on all receipts as the balance payment deadline.</p>
                  <input 
                    type="date"
                    name="dueDate"
                    value={details.dueDate}
                    onChange={(e) => setDetails({...details, dueDate: e.target.value})}
                    className="w-full bg-white border border-[#fcd34d] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Live Receipt Preview ── */}
          <div className="w-full lg:w-[400px] shrink-0 print:w-full print:flex print:flex-col print:items-center">

            <div id="receipt-capture" className="w-full flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-[28px] overflow-hidden bg-transparent print:shadow-none print:max-w-[400px] print:mx-auto print:mt-10">
              
              {/* Receipt Part */}
              <div id="receipt-preview" className={`bg-white border-[3px] ${borderColor} rounded-[28px] p-7 relative`}>
                {/* Logo */}
                <div className="flex items-center justify-center w-full mb-4">
                  <img src={isAnanth ? logo2 : logo1} alt={details.shopName || "Shop Logo"} className="h-16 w-auto object-contain" />
                </div>

                <div className="border-t-[1.5px] border-dashed border-slate-300 mb-5 opacity-70"></div>

                {/* Details */}
                <div className="space-y-2.5 mb-6 px-1 flex flex-col items-center text-center">
                  {details.businessAddress && (
                    <div className="flex items-center justify-center gap-2 text-slate-700">
                      <MapPin size={16} className="text-red-600 shrink-0 fill-red-600" />
                      <span className="text-[14.5px] font-medium text-slate-600">{details.businessAddress}</span>
                    </div>
                  )}
                  {details.contactNumber && (
                    <div className="flex items-center justify-center gap-2 text-slate-700">
                      <Phone size={16} className="text-slate-700 shrink-0 fill-slate-700" />
                      <span className="text-[14.5px] font-medium text-slate-600">{details.contactNumber}</span>
                    </div>
                  )}
                </div>

                {/* GPay Box */}
                <div className="flex justify-center mb-6">
                  <div className="bg-slate-100 rounded-xl px-4 py-2.5 flex items-center gap-3">
                    <img src={gpayImage} alt="GPay" className="h-[22px] w-auto object-contain" />
                    <span className="text-slate-900 font-black text-[18px] tracking-wide">{gpayNum}</span>
                  </div>
                </div>

                <div className="border-t-[1.5px] border-dashed border-slate-300 mb-4 opacity-70"></div>

                {/* Footer */}
                <div className="text-center text-slate-500 text-[13px] italic mb-3">
                  Goods once sold cannot be returned.
                </div>
                <div className={`text-center font-bold text-[15px] ${titleColor}`}>
                  ~ {isAnanth ? 'Ananth Cement and Steels' : 'Manoj Steels'} ~
                </div>
              </div>

              {/* Embedded WhatsApp Message Part */}
              <div id="receipt-msg-box" className={`hidden bg-[#dcf8c6] border-x-[3px] border-b-[3px] ${borderColor} rounded-b-[28px] p-6 text-left text-[15px] text-gray-900 font-medium leading-[1.6]`}>
                <div className="font-bold text-[16px] mb-4 flex items-center gap-2">
                  <span>🔔</span> Payment Reminder <span>🔔</span>
                </div>
                
                <p className="mb-4">Hello <span className="font-bold">{details.customerName || 'Customer'}</span> 👋</p>
                
                <p className="mb-4">This is a gentle reminder regarding your pending payment.</p>
                
                <div className="mb-4">
                  <div className="flex items-center gap-1 font-bold"><span>💰</span> Balance Due Amount:</div>
                  <div className="font-bold text-[#059669] text-[16px]">₹{Number(details.balanceAmount || 0).toLocaleString()}</div>
                  <div className="flex items-center gap-1 font-bold mt-1"><span>📆</span> Due Date: <span className="font-normal">{formatDate(details.dueDate)}</span></div>
                </div>
                
                <p className="mb-4">Kindly make the payment at your earliest convenience to avoid delays.</p>
                
                <div className="mb-5 flex items-center gap-1 font-bold">
                  <span>📲</span> Google Pay: <span className="text-[#059669]">{gpayNum}</span>
                </div>
                
                <p className="mb-4">Thank you for your support 🙏</p>
                
                <div className="border-t-[1.5px] border-solid border-gray-400 pt-3 flex items-center gap-2 font-bold uppercase">
                  <span>🏢</span> {details.shopName}
                </div>
              </div>

            </div>

            {/* Print Icon */}
            <div className="flex justify-center mt-4 print:hidden">
              <button onClick={() => window.print()} title="Print Receipt"
                className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-700 transition-colors">
                <Printer size={22} />
                <span className="text-[11px] font-medium">Print</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Bottom Section: Send Reminder to Customer ── */}
        <div className="flex justify-center print:hidden mt-10">
          <div className="w-full max-w-[600px] border-l-4 border-[#10b981] bg-white p-6 md:p-8 rounded-r-2xl shadow-sm border-y border-r border-slate-200">
            <h3 className="text-[#059669] font-bold text-[18px] mb-5">Send Reminder to Customer</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-white border-2 border-emerald-200 hover:border-emerald-300 transition-colors p-5 rounded-2xl shadow-sm mb-6">
              <div className="flex flex-col">
                <label className="block text-[14px] font-bold text-gray-900 mb-1.5">Customer Name</label>
                <input 
                  type="text"
                  value={details.customerName}
                  onChange={(e) => setDetails({...details, customerName: e.target.value})}
                  className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-emerald-500 transition-colors" 
                  placeholder="e.g. Ramesh Kumar" 
                />
              </div>

              <div className="flex flex-col">
                <label className="block text-[14px] font-bold text-gray-900 mb-1.5">Customer WhatsApp Number</label>
                <div className="flex bg-white border border-[#e2e8f0] rounded-xl overflow-hidden focus-within:border-emerald-500 transition-colors">
                  <div className="bg-[#f1f5f9] px-4 py-3.5 border-r border-[#e2e8f0] flex items-center gap-2 font-bold text-gray-800">
                    <img src="https://flagcdn.com/w20/in.png" alt="IN" className="w-[22px] rounded-sm" />
                    +91
                  </div>
                  <input 
                    type="tel"
                    value={details.customerWhatsApp}
                    onChange={(e) => setDetails({...details, customerWhatsApp: e.target.value})}
                    className="flex-1 px-4 py-3.5 text-[15px] text-gray-800 outline-none w-full min-w-0" 
                    placeholder="9876543210" 
                  />
                </div>
                <p className="text-gray-500 text-[11px] mt-1.5">Enter 10-digit mobile number.</p>
              </div>

              <div className="flex flex-col sm:col-span-2">
                <label className="block text-[14px] font-bold text-gray-900 mb-1.5">Balance Amount Due (₹)</label>
                <input 
                  type="number"
                  value={details.balanceAmount}
                  onChange={(e) => setDetails({...details, balanceAmount: e.target.value})}
                  className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-emerald-500 transition-colors" 
                  placeholder="e.g. 30000" 
                />
              </div>
            </div>

            <button 
              onClick={handleWhatsAppShare}
              disabled={isSharing}
              className="w-full bg-[#10b981] hover:bg-[#059669] disabled:opacity-70 disabled:cursor-wait text-white font-bold py-4 rounded-xl flex justify-center items-center gap-2 text-[16px] transition-colors shadow-sm"
            >
              {isSharing ? 'Generating Receipt...' : 'Send WhatsApp Reminder'}
            </button>

          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminPanel;
