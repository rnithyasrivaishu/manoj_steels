import toast from 'react-hot-toast';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, Phone, MapPin, Printer, Clock, FileText, LogOut, Wifi, WifiOff, RefreshCw, Check, Heart, ShieldCheck, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import logo1 from '../assets/logo.jpeg';
import logo2 from '../assets/anath.jpeg';
import gpayImage from '../assets/gpay.png';

const STORAGE_KEY = 'manoj_receipt_settings';
const SERVER_URL = 'https://refined-alone-causing.ngrok-free.dev/';

const getTodayDate = () => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

const defaultDetails = {
  shopName: 'MANOJ STEELS',
  contactNumber: '9994488447, 9364476444',
  businessAddress: '201, Sathy Aathani main road, TN palayam',
  dueDate: getTodayDate(),
  customerName: '',
  customerWhatsApp: '',
  balanceAmount: '',
  gpayNumber: '8124488447',
  gpayName: 'OFFICE ABMS'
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
  const [isSharing, setIsSharing] = useState(false);
  const [toast, setToast] = useState(null);
  const [gpayDataUrl, setGpayDataUrl] = useState(null);
  const [voucherType, setVoucherType] = useState('receipt');

  // Pre-convert gpay.png to base64 data URL on mount so html2canvas always gets a data URI
  React.useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const cvs = document.createElement('canvas');
        cvs.width = img.naturalWidth;
        cvs.height = img.naturalHeight;
        cvs.getContext('2d').drawImage(img, 0, 0);
        setGpayDataUrl(cvs.toDataURL('image/png'));
      } catch (e) {
        setGpayDataUrl(gpayImage);
      }
    };
    img.onerror = () => setGpayDataUrl(gpayImage);
    img.src = gpayImage;
  }, []);

  const [details, setDetails] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : null;
      if (parsed) {
        if (parsed.gpayNumber === '8124488447' && !parsed.gpayName) parsed.gpayName = 'OFFICE ABMS';
        if (parsed.gpayNumber === '7094488447' && !parsed.gpayName) parsed.gpayName = 'RAVI';
      }
      return parsed ? { ...defaultDetails, ...parsed, dueDate: getTodayDate() } : { ...defaultDetails };
    } catch {
      return defaultDetails;
    }
  });

  React.useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(details));
  }, [details]);


  const showToast = (message, color = 'emerald') => {
    setToast({ message, color });
    setTimeout(() => setToast(null), 5000);
  };

  // Helper: serialize one SVG → base64 data URI image
  const svgToDataUrl = (svgEl, w, h) => {
    // Copy all computed styles inline so they survive serialization
    const allEls = [svgEl, ...svgEl.querySelectorAll('*')];
    allEls.forEach(el => {
      try {
        const cs = window.getComputedStyle(el);
        const styleProps = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'color'];
        styleProps.forEach(prop => {
          const val = cs.getPropertyValue(prop);
          if (val && val !== 'initial' && val !== 'inherit') {
            el.style.setProperty(prop, val);
          }
        });
      } catch (e) { }
    });
    svgEl.setAttribute('width', w);
    svgEl.setAttribute('height', h);
    svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const serialized = new XMLSerializer().serializeToString(svgEl);
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(serialized)));
  };

  // Replace all SVGs in clone with <img> tags using sizes from the ORIGINAL element
  const fixSvgsInClone = async (originalEl, cloneEl) => {
    const origSvgs = Array.from(originalEl.querySelectorAll('svg'));
    const cloneSvgs = Array.from(cloneEl.querySelectorAll('svg'));

    const promises = origSvgs.map((origSvg, i) => new Promise(resolve => {
      try {
        const cloneSvg = cloneSvgs[i];
        if (!cloneSvg) return resolve();

        // Get real size from the LIVE original element
        const rect = origSvg.getBoundingClientRect();
        const w = Math.round(rect.width) || parseInt(origSvg.getAttribute('width')) || 16;
        const h = Math.round(rect.height) || parseInt(origSvg.getAttribute('height')) || 16;

        // Serialize clone SVG with computed styles from original
        cloneSvg.setAttribute('width', w);
        cloneSvg.setAttribute('height', h);
        cloneSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

        // Copy styles from original SVG children to clone SVG children
        const origChildren = [origSvg, ...origSvg.querySelectorAll('*')];
        const cloneChildren = [cloneSvg, ...cloneSvg.querySelectorAll('*')];
        origChildren.forEach((el, idx) => {
          const cloneChild = cloneChildren[idx];
          if (!cloneChild) return;
          try {
            const cs = window.getComputedStyle(el);
            ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity'].forEach(prop => {
              const val = cs.getPropertyValue(prop);
              if (val && val !== 'initial' && val !== 'inherit') {
                cloneChild.style.setProperty(prop, val);
              }
            });
          } catch (e) { }
        });

        const serialized = new XMLSerializer().serializeToString(cloneSvg);
        const encoded = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(serialized)));

        const img = document.createElement('img');
        img.src = encoded;
        img.style.cssText = `display:block;width:${w}px;height:${h}px;`;
        img.onload = () => {
          if (cloneSvg.parentNode) cloneSvg.parentNode.replaceChild(img, cloneSvg);
          resolve();
        };
        img.onerror = () => resolve();
      } catch (e) { resolve(); }
    }));

    await Promise.all(promises);
  };

  // Wait for all <img> tags inside a container to fully load
  const waitForImages = (container) => {
    const imgs = Array.from(container.querySelectorAll('img'));
    return Promise.all(imgs.map(img => {
      if (img.complete && img.naturalHeight !== 0) return Promise.resolve();
      return new Promise(res => { img.onload = res; img.onerror = res; });
    }));
  };

  // Pre-convert all <img> src to base64 data URLs so html2canvas can always render them
  const imgToDataUrls = (container) => {
    const imgs = Array.from(container.querySelectorAll('img'));
    return Promise.all(imgs.map(img => new Promise(resolve => {
      if (!img.src || img.src.startsWith('data:')) return resolve();
      const src = img.src;
      const tmpImg = new window.Image();
      // Removed crossOrigin='anonymous' to prevent local Vite dev server CORS failures
      tmpImg.onload = () => {
        try {
          const cvs = document.createElement('canvas');
          cvs.width = tmpImg.naturalWidth || 100;
          cvs.height = tmpImg.naturalHeight || 100;
          cvs.getContext('2d').drawImage(tmpImg, 0, 0);
          img.src = cvs.toDataURL('image/png');
        } catch (e) { }
        resolve();
      };
      tmpImg.onerror = () => resolve();
      tmpImg.src = src;
    })));
  };

  // Generate receipt image as canvas/blob
  const generateReceiptImageBlob = async () => {
    const captureEl = document.getElementById('receipt-capture');
    if (!captureEl) return null;

    const clone = captureEl.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.top = '-9999px';
    clone.style.left = '-9999px';
    clone.style.width = '400px';
    clone.style.zIndex = '-1';
    clone.style.pointerEvents = 'none';
    document.body.appendChild(clone);

    const bc = '#3b82f6';
    const clonePreview = clone.querySelector('#receipt-preview');
    const cloneMsgBox = clone.querySelector('#receipt-msg-box');

    // Completely remove border-radius in the clone to guarantee zero corner bleeding
    // The generated image will be a perfect rectangle with a solid blue border
    clone.style.backgroundColor = bc;
    clone.style.padding = '3px';
    clone.style.borderRadius = '0px';
    clone.style.boxSizing = 'border-box';
    clone.classList.remove('bg-transparent');

    if (clonePreview) {
      clonePreview.style.border = 'none';
      clonePreview.style.borderRadius = '0px';
      clonePreview.style.backgroundColor = '#ffffff';
    }
    if (cloneMsgBox) {
      cloneMsgBox.classList.remove('hidden');
      cloneMsgBox.style.display = 'block';
      cloneMsgBox.style.border = 'none';
      cloneMsgBox.style.borderRadius = '0px';
    }


    // Fix SVGs using sizes from the LIVE original element
    await fixSvgsInClone(captureEl, clone);
    // Pre-convert all images to data URLs (ensures html2canvas renders them)
    await imgToDataUrls(clone);
    // Wait for all images to be ready
    await waitForImages(clone);
    await new Promise(r => setTimeout(r, 200));

    const canvas = await html2canvas(clone, {
      scale: 2.5,
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      logging: false,
    });

    document.body.removeChild(clone);
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  };




  const handleSendWhatsApp = () => {
    if (!details.customerWhatsApp) {
      toast.error('No WhatsApp number provided');
      return;
    }

    const phone = details.customerWhatsApp.replace(/\D/g, '');
    const url = `https://wa.me/91${phone}`;

    setIsSharing(true);
    showToast('Generating receipt image...', 'blue');

    try {
      // 1. Call the async generator but DO NOT AWAIT IT. This returns a Promise.
      const blobPromise = generateReceiptImageBlob();

      // 2. Pass the Promise directly to the ClipboardItem (Modern Browser feature)
      // This allows us to initiate the copy synchronously before the image is even finished generating!
      const clipboardItem = new window.ClipboardItem({
        'image/png': blobPromise
      });

      navigator.clipboard.write([clipboardItem]).then(() => {
        showToast('✅ Receipt image copied! Please paste (Ctrl+V) in WhatsApp.', 'emerald');
        setIsSharing(false);
      }).catch(clipboardErr => {
        // Fallback to download if clipboard fails
        blobPromise.then(blob => {
          if (blob) {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `Receipt_${details.customerName || 'Customer'}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast('✅ Receipt downloaded! Please attach it in WhatsApp.', 'blue');
          }
          setIsSharing(false);
        });
      });

      // 3. IMMEDIATELY open WhatsApp in a new tab synchronously within the click handler!
      // This guarantees the browser's Popup Blocker will NEVER block it.
      // And because it's a new tab, the 404 manifest errors stay out of your main console.
      window.open(url, '_blank');

    } catch (err) {
      showToast('❌ Failed to initiate receipt share.', 'red');
      setIsSharing(false);
    }
  };

  const pickBestName = (obj) => {
    // Prefer proper name fields over short usernames
    return obj.name || obj.full_name || obj.fullname ||
      obj.employee_name || obj.customer_name ||
      obj.username || '';
  };

  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      const cu = JSON.parse(localStorage.getItem('currentUser') || '{}');
      let name = cu.name || cu.full_name || cu.fullname ||
        cu.employee_name || cu.customer_name || '';
      // Only fall back to username if no proper name found
      if (!name) {
        const phone = cu.phone || cu.mobile || '';
        const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const match = registered.find(u => (u.phone || u.mobile || '') === phone);
        if (match) name = match.name || match.full_name || match.fullname || '';
      }
      if (!name) name = cu.username || 'Staff';
      return { name };
    } catch { return { name: 'Staff' }; }
  });

  useEffect(() => {
    const fetchFreshName = async () => {
      try {
        const cu = JSON.parse(localStorage.getItem('currentUser') || '{}');
        const phone = cu.phone || cu.mobile || '';
        if (!phone) return;

        const rolesToTry = ['admin', 'employee', 'staff'];
        for (const role of rolesToTry) {
          const res = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/get-users/?role=${role}`, {
            headers: { 'ngrok-skip-browser-warning': 'true' }
          });
          if (res.ok) {
            const data = await res.json();
            const users = Array.isArray(data) ? data : (data.users || []);
            const match = users.find(u => (u.phone === phone || u.mobile === phone));
            if (match) {
              const freshName = match.name || match.full_name || match.fullname ||
                match.employee_name || match.customer_name;
              // Only use username as last resort (to avoid short nicknames)
              const fallbackName = match.username || '';
              const resolvedName = freshName || fallbackName;
              if (resolvedName) {
                setLoggedInUser({ name: resolvedName });
                // Cache it so next load is instant
                const updatedCu = { ...cu, name: resolvedName };
                localStorage.setItem('currentUser', JSON.stringify(updatedCu));
                return; // Stop searching once found
              }
            }
          }
        }
      } catch (e) {
        console.error("Failed to fetch fresh user name", e);
      }
    };
    fetchFreshName();
  }, []);

  const isAnanth = details.shopName === 'ANANTH BUILDING MATERIALS & SUPPLIERS' || details.shopName === 'ANANTH STEELS';
  const bgColor = 'bg-[#3b82f6]';
  const titleColor = 'text-blue-600';
  const gpayNum = details.gpayNumber || '8124488447';

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-20 pt-[72px]">
      {/* Header */}
      <div className="px-4 md:px-6 pt-6 pb-4 w-full print:hidden">
        <button
          onClick={() => {
            const userRole = localStorage.getItem('userRole');
            const adminViewMode = sessionStorage.getItem('adminViewMode');
            const isAdmin = userRole === 'Admin' && adminViewMode !== 'employee';
            navigate(isAdmin ? '/inventory' : '/');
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
                VOUCHER
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest">
              Manage and send voucher reminders to your customers.
            </p>
          </div>
        </div>

      </div>

      {/* Page Body */}
      <div className="max-w-6xl mx-auto px-4 pb-28">

        {/* Voucher Type Toggle - Centered at Top */}
        <div className="flex justify-center w-full mb-8 print:hidden">
          <div className="flex p-1.5 bg-slate-100 border border-slate-200 rounded-[14px] w-full max-w-md shadow-inner">
            <button
              onClick={() => setVoucherType('receipt')}
              className={`flex-1 py-3 px-6 text-[16px] font-bold rounded-[10px] transition-all ${voucherType === 'receipt' ? 'bg-white text-blue-600 shadow-sm border border-slate-200/60' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Receipt
            </button>
            <button
              onClick={() => setVoucherType('debit_balance')}
              className={`flex-1 py-3 px-6 text-[16px] font-bold rounded-[10px] transition-all ${voucherType === 'debit_balance' ? 'bg-white text-emerald-600 shadow-sm border border-slate-200/60' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Debit Balance
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">

          {/* LEFT: All Form Controls */}
          <div className="flex-1 w-full max-w-[600px] mx-auto lg:mx-0 flex flex-col gap-8 print:hidden">

            {/* 1. Customize Header Info */}
            <div>
              <h3 className="text-[#2563eb] font-bold text-[18px] mb-4">Customize Header Info</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-white border-2 border-blue-200 hover:border-blue-300 transition-colors p-5 rounded-2xl shadow-sm">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-gray-900">Business Name</label>
                  <select
                    value={details.shopName}
                    onChange={(e) => {
                      const shop = e.target.value;
                      if (shop === 'MANOJ STEELS') {
                        setDetails(prev => ({ ...prev, shopName: shop, businessAddress: '201, Sathy Aathani main road, TN palayam', contactNumber: '9994488447, 9364476444' }));
                      } else {
                        setDetails(prev => ({ ...prev, shopName: shop, businessAddress: '201, Sathy Aathani main road, TN palayam', contactNumber: '9600612632, 9364476444' }));
                      }
                    }}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="MANOJ STEELS">MANOJ STEELS</option>
                    <option value="ANANTH BUILDING MATERIALS & SUPPLIERS">ANANTH BUILDING MATERIALS & SUPPLIERS</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] font-bold text-gray-900">Contact Phone Number</label>
                  <input
                    type="text"
                    value={details.contactNumber}
                    onChange={(e) => setDetails({ ...details, contactNumber: e.target.value })}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-[14px] font-bold text-gray-900">Business Address</label>
                  <input
                    type="text"
                    value={details.businessAddress}
                    onChange={(e) => setDetails({ ...details, businessAddress: e.target.value })}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-[14px] font-bold text-gray-900">Payment Mode</label>
                  <select
                    value={
                      details.paymentMode === 'cash' ? 'cash' :
                        details.gpayNumber === '8124488447' && details.gpayName === 'OFFICE ABMS' ? 'option1' :
                          details.gpayNumber === '7094488447' && details.gpayName === 'RAVI' ? 'option2' : 'other'
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'cash') {
                        setDetails({ ...details, paymentMode: 'cash', gpayNumber: '', gpayName: '' });
                      } else if (val === 'option1') {
                        setDetails({ ...details, paymentMode: 'gpay', gpayNumber: '8124488447', gpayName: 'OFFICE ABMS' });
                      } else if (val === 'option2') {
                        setDetails({ ...details, paymentMode: 'gpay', gpayNumber: '7094488447', gpayName: 'RAVI' });
                      } else {
                        setDetails({ ...details, paymentMode: 'gpay', gpayNumber: '', gpayName: '' });
                      }
                    }}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="option1">GPay: 8124488447 - OFFICE ABMS</option>
                    <option value="option2">GPay: 7094488447 - RAVI</option>
                    <option value="cash">Cash</option>
                    <option value="other">Other GPay</option>
                  </select>
                </div>
                {details.paymentMode !== 'cash' &&
                  !(details.gpayNumber === '8124488447' && details.gpayName === 'OFFICE ABMS') &&
                  !(details.gpayNumber === '7094488447' && details.gpayName === 'RAVI') && (
                    <>
                      <div className="flex flex-col gap-1.5 sm:col-span-1">
                        <label className="text-[14px] font-bold text-gray-900">Custom GPay Number</label>
                        <input
                          type="text"
                          value={details.gpayNumber || ''}
                          onChange={(e) => setDetails({ ...details, gpayNumber: e.target.value })}
                          className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                          placeholder="Enter GPay Number"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 sm:col-span-1">
                        <label className="text-[14px] font-bold text-gray-900">Custom GPay Name</label>
                        <input
                          type="text"
                          value={details.gpayName || ''}
                          onChange={(e) => setDetails({ ...details, gpayName: e.target.value })}
                          className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                          placeholder="Enter GPay Name"
                        />
                      </div>
                    </>
                  )}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-[14px] font-bold text-gray-900">DD-MM-YYYY</label>
                  <p className="text-gray-500 text-[11px] mb-1">This date will appear on all receipts as the balance payment deadline.</p>
                  <input
                    type="date"
                    value={details.dueDate}
                    onChange={(e) => setDetails({ ...details, dueDate: e.target.value })}
                    className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* 2. Send Reminder Section */}
            <div>
              <h3 className="text-[#059669] font-bold text-[18px] mb-4">Send Reminder to Customer</h3>
              <div className="w-full border-l-4 border-[#10b981] bg-white p-5 md:p-6 rounded-r-2xl shadow-sm border-y border-r border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-white border-2 border-emerald-200 p-5 rounded-2xl shadow-sm mb-6">
                  <div className="flex flex-col">
                    <label className="block text-[14px] font-bold text-gray-900 mb-1.5">Customer Name</label>
                    <input
                      type="text"
                      value={details.customerName}
                      onChange={(e) => setDetails({ ...details, customerName: e.target.value })}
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
                        onChange={(e) => setDetails({ ...details, customerWhatsApp: e.target.value })}
                        className="flex-1 px-4 py-3.5 text-[15px] text-gray-800 outline-none w-full min-w-0"
                        placeholder="9876543210"
                      />
                    </div>
                    <p className="text-gray-500 text-[11px] mt-1.5">Enter 10-digit mobile number.</p>
                  </div>

                  <div className="flex flex-col sm:col-span-2">
                    <label className="block text-[14px] font-bold text-gray-900 mb-1.5">
                      {voucherType === 'debit_balance' ? 'Balance As On' : 'Receipt Payment'}
                    </label>
                    <input
                      type="number"
                      value={details.balanceAmount}
                      onChange={(e) => setDetails({ ...details, balanceAmount: e.target.value })}
                      className="w-full bg-[#f1f5f9] border border-[#e2e8f0] rounded-xl px-4 py-3.5 text-[15px] text-gray-800 outline-none focus:border-emerald-500 transition-colors"
                      placeholder="e.g. 30000"
                    />
                  </div>
                </div>

                {/* Send Button */}
                <button
                  onClick={handleSendWhatsApp}
                  className="w-full font-bold py-4 rounded-xl flex justify-center items-center gap-2 text-[16px] transition-colors shadow-sm bg-[#10b981] hover:bg-[#059669] text-white"
                >
                  <span className="flex items-center gap-2">📲 Send WhatsApp {voucherType === 'debit_balance' ? 'Reminder' : 'Receipt'}</span>
                </button>

                {/* Toast */}
                {toast && (
                  <div className={`mt-4 text-[13px] font-medium rounded-xl px-4 py-3 leading-relaxed shadow-sm border ${toast.color === 'emerald' ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : toast.color === 'red' ? 'bg-red-50 border-red-200 text-red-800'
                      : toast.color === 'yellow' ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
                        : 'bg-blue-50 border-blue-200 text-blue-800'
                    }`}>
                    {toast.message}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT: Live Receipt Preview */}
          <div className="w-full max-w-[400px] mx-auto lg:mx-0 lg:w-[400px] shrink-0 lg:self-start print:max-w-none print:w-full print:flex print:flex-col print:items-center">
            {/* Spacer to match left column h3 height */}
            <div className="hidden lg:block" style={{ height: '38px' }}></div>
            <div id="receipt-capture" className="w-full flex flex-col">
              {/* Receipt Part */}
              <div id="receipt-preview" className="bg-white rounded-[20px] relative flex flex-col shadow-[0_2px_16px_rgb(0,0,0,0.08)] border border-slate-100 overflow-hidden">
                <div className="p-6 pb-2">
                  {/* Logo */}
                  <div className="flex items-center justify-center w-full mb-4">
                    <img src={isAnanth ? logo2 : logo1} alt={details.shopName} className="h-[64px] w-auto object-contain" style={{ height: '64px', width: 'auto', objectFit: 'contain', display: 'block' }} />
                  </div>

                  {/* Dashed line */}
                  <div className="border-t-[1.5px] border-dashed border-slate-300 mb-4 opacity-70"></div>

                  {/* Location */}
                  <div className="mb-5 flex flex-col items-center gap-2" style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                      <span style={{ fontSize: '14px', lineHeight: '1', display: 'inline-block', verticalAlign: 'middle' }}>📍</span>
                      <span style={{ fontSize: '13.5px', fontWeight: '500', color: '#475569', verticalAlign: 'middle' }}>{details.businessAddress}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                      <span style={{ fontSize: '13px', lineHeight: '1', display: 'inline-block', verticalAlign: 'middle' }}>📞</span>
                      <span style={{ fontSize: '13.5px', fontWeight: '500', color: '#475569', verticalAlign: 'middle' }}>{details.contactNumber}</span>
                    </div>
                  </div>

                  {voucherType === 'debit_balance' && (
                    <>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '16px', padding: '8px 20px', margin: '0 auto 20px', width: 'max-content' }}>
                        {details.paymentMode === 'cash' ? (
                          <div style={{ fontSize: '14px', fontWeight: '700', color: '#1d4ed8', lineHeight: '1.4', textAlign: 'center' }}>via Cash</div>
                        ) : (
                          <div style={{ display: 'table', margin: '0 auto' }}>
                            <div style={{ display: 'table-cell', verticalAlign: 'middle', paddingRight: '5px', fontSize: '13px', fontWeight: '700', color: '#1e40af', whiteSpace: 'nowrap' }}>via</div>
                            <div style={{
                              display: 'table-cell',
                              verticalAlign: 'middle',
                              width: '65px',
                              height: '20px',
                              backgroundImage: `url(${gpayDataUrl || gpayImage})`,
                              backgroundSize: 'contain',
                              backgroundRepeat: 'no-repeat',
                              backgroundPosition: 'left center'
                            }} />
                          </div>
                        )}
                        {details.paymentMode !== 'cash' && details.gpayNumber && (
                          <div style={{ fontSize: '12px', fontWeight: '700', marginTop: '4px', color: '#1e40af', textAlign: 'center', lineHeight: '1.4', whiteSpace: 'nowrap' }}>
                            {details.gpayNumber}{details.gpayName ? ` - ${details.gpayName}` : ''}
                          </div>
                        )}
                      </div>
                      <div className="border-t-[1.5px] border-dashed border-slate-300 mb-4 opacity-70"></div>
                      <div className="flex flex-col items-center pb-2">
                        <div className="text-[#64748b] text-[13px] italic mb-2">
                          Goods once sold cannot be returned.
                        </div>
                        <div className="text-[#254ea3] font-bold tracking-wide whitespace-nowrap" style={{ fontSize: isAnanth ? '13px' : '15px' }}>
                          ~ {isAnanth ? 'ANANTH BUILDING MATERIALS & SUPPLIERS' : 'Manoj Steels'} ~
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {voucherType === 'receipt' ? (
                  <div className="px-6 pb-6">
                    {/* Clean Professional Heading */}
                    <div className="text-left font-extrabold text-[18px] text-[#0f172a] tracking-[0.15em] mb-5 px-1 border-b-2 border-slate-200 pb-2 inline-block">
                      RECEIPT
                    </div>

                    {/* Greeting & Body */}
                    <div className="mb-6 text-left px-1">
                      <div className="text-[16px] text-[#0f172a] mb-3">
                        Hello <span className="font-bold">{details.customerName || 'Customer'}</span> 👋
                      </div>
                      <div className="text-[14px] text-[#334155] leading-relaxed">
                        Thank you for your payment to <br />
                        <span className="font-bold text-[#0f172a]">{isAnanth ? 'M/S Ananth Building Material - TN Palayam' : 'M/S Manoj Steels - TN Palayam'}</span>.
                      </div>
                    </div>

                    {/* Professional Box with Payment Info Only */}
                    <div className="mb-4">
                      <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl p-6 flex flex-col items-center justify-center shadow-[0_2px_10px_rgb(0,0,0,0.03)] text-center w-full">

                        <div className="text-[#166534] text-[15px] font-medium leading-relaxed mb-3">
                          We have received your payment as of <span className="font-bold">{formatDate(details.dueDate)}</span><br />
                          <span className="font-extrabold text-[15px] tracking-wide" style={{ color: 'red' }}>Amount Received:</span> <span style={{ fontWeight: 900, color: 'red', fontSize: '22px', letterSpacing: '0.02em' }}>₹{Number(details.balanceAmount || 0).toLocaleString()}</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '16px', padding: '8px 20px', margin: '0 auto' }}>
                          {details.paymentMode === 'cash' ? (
                            <div style={{ fontSize: '14px', fontWeight: '700', color: '#1d4ed8', lineHeight: '1.4', textAlign: 'center' }}>via Cash</div>
                          ) : (
                            <div style={{ display: 'table', margin: '0 auto' }}>
                              <div style={{ display: 'table-cell', verticalAlign: 'middle', paddingRight: '5px', fontSize: '13px', fontWeight: '700', color: '#1e40af', whiteSpace: 'nowrap' }}>via</div>
                              <div style={{
                                display: 'table-cell',
                                verticalAlign: 'middle',
                                width: '65px',
                                height: '20px',
                                backgroundImage: `url(${gpayDataUrl || gpayImage})`,
                                backgroundSize: 'contain',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'left center'
                              }} />
                            </div>
                          )}
                          {details.paymentMode !== 'cash' && details.gpayNumber && (
                            <div style={{ fontSize: '12px', fontWeight: '700', marginTop: '4px', color: '#1e40af', textAlign: 'center', lineHeight: '1.4', whiteSpace: 'nowrap' }}>
                              {details.gpayNumber}{details.gpayName ? ` - ${details.gpayName}` : ''}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Sent By */}
                    {/* Sent By - single line */}
                    <div style={{
                      textAlign: 'center',
                      fontSize: '12.5px',
                      color: '#64748b',
                      fontWeight: '600',
                      marginBottom: '14px',
                      marginTop: '4px',
                      letterSpacing: '0.03em'
                    }}>
                      Sent by&nbsp;
                      <span style={{
                        fontWeight: '900',
                        color: '#1e3a8a',
                        fontSize: '13.5px',
                        textTransform: 'capitalize'
                      }}>{loggedInUser.name}</span>
                    </div>

                    {/* Thank you message outside the box */}
                    <div className="text-center text-black font-bold text-[15.5px] mb-5 tracking-wide">
                      Thank you for your support 🙏
                    </div>

                    {/* Dashed line */}
                    <div className="border-t-[1.5px] border-dashed border-slate-300 mb-4 opacity-70"></div>

                    {/* Final Disclaimer & Brand */}
                    <div className="flex flex-col items-center pb-2">
                      <div className="text-[#64748b] text-[13px] italic mb-2">
                        Goods once sold cannot be returned.
                      </div>
                      <div className="text-[#254ea3] font-bold tracking-wide whitespace-nowrap" style={{ fontSize: isAnanth ? '13px' : '15px' }}>
                        ~ {isAnanth ? 'ANANTH BUILDING MATERIALS & SUPPLIERS' : 'Manoj Steels'} ~
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 pt-5 bg-[#dcfce7]">
                    <div className="text-left font-extrabold text-[16px] text-[#166534] tracking-wide mb-5 px-1 border-b-[1.5px] border-emerald-300/60 pb-2 inline-flex items-center gap-2">
                      🔔 Payment Reminder 🔔
                    </div>
                    <div className="mb-5 text-left px-1">
                      <div className="text-[16px] text-[#064e3b] mb-3">
                        Hello <span className="font-bold">{details.customerName || 'Customer'}</span> 👋
                      </div>
                      <div className="text-[14.5px] text-[#064e3b] leading-relaxed">
                        This is a gentle reminder regarding your pending payment with us.
                      </div>
                    </div>
                    <div className="mb-5">
                      <div className="bg-[#bbf7d0] border border-[#86efac] rounded-2xl p-5 flex flex-col items-center justify-center shadow-sm text-center w-full">
                        <div className="text-[#166534] text-[13px] font-extrabold leading-relaxed mb-2 tracking-wide uppercase">
                          💰 BALANCE AS ON {formatDate(details.dueDate).toUpperCase()}
                        </div>
                        <div style={{ fontWeight: 900, color: '#dc2626', fontSize: '28px', letterSpacing: '0.02em', marginTop: '-2px' }}>
                          ₹{Number(details.balanceAmount || 0).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-[14.5px] text-[#064e3b] leading-relaxed text-left px-1 mb-6">
                      Kindly make the payment at your earliest convenience to avoid any delays.
                    </div>
                    <div className="border-t-[1.5px] border-dashed border-emerald-300/60 mb-5 opacity-70"></div>
                    <div className="text-center text-[#064e3b] font-bold text-[15.5px] mb-2 tracking-wide">
                      Thank you for your support 🙏
                    </div>
                  </div>
                )}
              </div>
            </div>


          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
