import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Fuel, Plus, Trash2, X, CheckCircle, Calendar, Truck, Droplets, IndianRupee, FileText, User, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FUEL_KEY = 'hr_fuel_logs';

const TRUCK_OPTIONS = [
  'TN 36 P 0132',
  'TN 36 V 1270',
  'TN 22 BJ 2799',
  'TN 42 E 1408',
  'OTHERS',
];

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}-${month}-${d.getFullYear()}`;
};

const FuelPage = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const userName = currentUser?.name || 'Employee';

  const getEmptyForm = () => ({
    employeeName: userName,
    truck: '',
    customTruck: '',
    date: new Date().toISOString().split('T')[0],
    dieselPrice: '',
    amount: '',
    litres: '',
  });

  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState(getEmptyForm());

  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/fuel/', {
        headers: {
          'ngrok-skip-browser-warning': '69420'
        }
      });
      if (res.ok) {
        const data = await res.json();
        console.log("Fuel API Response:", data);
        // Find the array in the response
        let logsArray = [];
        if (Array.isArray(data)) {
          logsArray = data;
        } else if (data && typeof data === 'object') {
          logsArray = data.data || data.logs || data.fuelLogs || data.fuelEntries || Object.values(data).find(v => Array.isArray(v)) || [];
        }
        console.log("Extracted Logs Array:", logsArray);
        setLogs(logsArray);
      } else {
        console.error('Failed to fetch logs');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Only show logs that belong to the logged-in employee
  const myLogs = logs.filter(log => {
    const logName = String(log.employeeName || log.userName || '').toLowerCase().trim();
    const currentName = String(userName).toLowerCase().trim();
    return logName === currentName;
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  // Auto-calculate litres = amount / dieselPrice
  const handleFormChange = (field, value) => {
    const updated = { ...form, [field]: value };
    const price = parseFloat(field === 'dieselPrice' ? value : form.dieselPrice) || 0;
    const amt = parseFloat(field === 'amount' ? value : form.amount) || 0;
    if (price > 0 && amt > 0) {
      updated.litres = (amt / price).toFixed(2);
    } else {
      updated.litres = '';
    }
    setForm(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const truckNo = form.truck === 'OTHERS' ? form.customTruck.trim() : form.truck;
    if (!truckNo || !form.date || !form.dieselPrice || !form.amount) {
      showToast('Please fill all required fields.', 'error');
      return;
    }
    const dieselPrice = parseFloat(form.dieselPrice);
    const amount = parseFloat(form.amount);
    const litres = dieselPrice > 0 ? parseFloat((amount / dieselPrice).toFixed(2)) : 0;

    const newLog = {
      employeeName: form.employeeName,
      truckNo: truckNo,
      date: form.date,
      fuelPrice: dieselPrice,
      amount: amount,
      liters: litres
    };

    try {
      const res = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/fuel/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': '69420'
        },
        body: JSON.stringify(newLog)
      });
      if (res.ok) {
        setShowModal(false);
        setForm(getEmptyForm());
        showToast('Fuel log added successfully!');
        fetchLogs();
      } else {
        showToast('Failed to add fuel log.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error adding fuel log.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/fuel/${id}`, {
        method: 'DELETE',
        headers: {
          'ngrok-skip-browser-warning': '69420'
        }
      });
      if (res.ok) {
        showToast('Entry deleted.', 'error');
        fetchLogs();
      } else {
        showToast('Failed to delete entry.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error deleting entry.', 'error');
    }
  };

  const totalLitres = myLogs.reduce((s, l) => s + (l.litres || 0), 0);
  const totalAmount = myLogs.reduce((s, l) => s + (l.amount || l.cost || 0), 0);

  return (
    <div className="min-h-screen bg-white pt-[80px] pb-20">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: '-50%', x: '-50%' }} animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%' }} exit={{ opacity: 0, scale: 0.8, y: '-50%', x: '-50%' }}
            className={`fixed top-1/2 left-1/2 z-[100] flex flex-col items-center justify-center gap-3 px-8 py-6 rounded-3xl shadow-2xl font-black text-center text-white min-w-[280px] ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-600'}`}
          >
            <CheckCircle size={36} className={toast.type === 'error' ? 'text-white' : 'text-emerald-100'} />
            <span className="text-lg tracking-wide leading-tight">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-4 md:px-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => { navigate('/attendance'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors group">
            <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
              <ChevronLeft size={16} strokeWidth={4} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
          </button>
        </div>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <Fuel size={40} className="text-blue-600 hidden md:block" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">FUEL LOG</h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest">
              Track daily vehicle fuel consumption and expenses.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6 py-3 flex items-center gap-2 shadow-md transition-colors self-start md:self-auto"
          >
            <Plus size={20} /> Add Fuel Entry
          </button>
        </div>

        <div className="mb-6 h-px bg-slate-200" />

        {/* Logs Table */}
        {myLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Fuel size={64} className="mb-5 opacity-20" />
            <p className="text-xl font-black text-gray-400 tracking-tight">No fuel entries yet</p>
            <p className="text-sm text-gray-400 mt-2">Click "Add Fuel Entry" to get started</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 border-blue-200 overflow-hidden shadow-sm max-w-5xl mx-auto">
            <div className="p-5 bg-gradient-to-r from-slate-50 to-white border-b-2 border-blue-200 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <Fuel size={15} strokeWidth={3} />
              </div>
              <h3 className="font-black text-slate-800 uppercase tracking-widest text-[13px]">Fuel Records</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b-2 border-blue-200">
                  <tr>
                    {['Employee Name', 'Date', 'Truck No.', 'Diesel Price/L', 'Amount (₹)', 'Litres'].map(h => (
                      <th key={h} className="px-5 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {myLogs.map((log, i) => (
                    <motion.tr
                      key={log._id || log.id || i}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="border-b border-slate-100 last:border-0 hover:bg-blue-50/40 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-[12px] flex items-center justify-center shrink-0">
                            {(log.employeeName || log.userName || 'U').charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-slate-800 text-sm whitespace-nowrap">{log.employeeName || log.userName || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="flex items-center gap-1.5 font-bold text-slate-700 text-sm whitespace-nowrap">
                          <Calendar size={14} className="text-blue-400" /> {formatDate(log.date)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="flex items-center gap-1.5 font-bold text-slate-700 text-sm whitespace-nowrap">
                          <Truck size={14} className="text-slate-400" /> {log.truckNo || log.vehicle || '-'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-700 text-sm whitespace-nowrap">
                          ₹{Number(log.fuelPrice || log.dieselPrice || log.pricePerLitre || 0).toFixed(2)}/L
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 font-black text-sm px-3 py-1 rounded-full whitespace-nowrap">
                          ₹{Number(log.amount || log.cost || 0).toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 font-black text-sm px-3 py-1 rounded-full whitespace-nowrap">
                          <Droplets size={13} /> {Number(log.liters || log.litres || 0).toFixed(2)} L
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Entry Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ y: 40, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 40, scale: 0.96, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 300 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden my-2 sm:my-4"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-500 p-4 sm:p-6 flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Fuel size={18} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-white font-black text-base sm:text-lg tracking-tight">ADD FUEL ENTRY</h2>
                    <p className="text-blue-200 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest">Fill in the details below</p>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="w-8 h-8 sm:w-9 sm:h-9 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-colors">
                  <X size={16} className="text-white" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-3 sm:space-y-4">

                {/* Employee Name */}
                <div>
                  <label className="text-[11px] sm:text-[12px] font-black text-slate-600 uppercase tracking-widest mb-1 sm:mb-1.5 block">Employee Name *</label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 focus-within:border-blue-500 rounded-xl px-3 py-2 sm:px-4 sm:py-3 transition-colors">
                    <User size={16} className="text-slate-400 shrink-0" />
                    <input
                      type="text" required value={form.employeeName}
                      onChange={e => handleFormChange('employeeName', e.target.value)}
                      placeholder="Enter employee name"
                      className="flex-1 bg-transparent outline-none font-bold text-slate-800 text-sm placeholder:font-normal placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="text-[11px] sm:text-[12px] font-black text-slate-600 uppercase tracking-widest mb-1 sm:mb-1.5 block">Date *</label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 focus-within:border-blue-500 rounded-xl px-3 py-2 sm:px-4 sm:py-3 transition-colors">
                    <Calendar size={16} className="text-slate-400 shrink-0" />
                    <input
                      type="date" required value={form.date}
                      onChange={e => handleFormChange('date', e.target.value)}
                      className="flex-1 bg-transparent outline-none font-bold text-slate-800 text-sm"
                    />
                  </div>
                </div>

                {/* Truck Number Dropdown */}
                <div>
                  <label className="text-[11px] sm:text-[12px] font-black text-slate-600 uppercase tracking-widest mb-1 sm:mb-1.5 block">Truck Number *</label>
                  <div className="relative">
                    <Truck size={16} className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10" />
                    <select
                      required value={form.truck}
                      onChange={e => setForm({ ...form, truck: e.target.value, customTruck: '' })}
                      className="w-full appearance-none bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl pl-9 sm:pl-10 pr-10 py-2 sm:py-3 font-bold text-slate-800 text-sm outline-none transition-colors"
                    >
                      <option value="" disabled>Select truck number</option>
                      {TRUCK_OPTIONS.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>

                  {/* Manual entry when OTHERS selected */}
                  {form.truck === 'OTHERS' && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                      className="mt-2"
                    >
                      <div className="flex items-center gap-2 bg-amber-50 border border-amber-400 focus-within:border-amber-500 rounded-xl px-3 py-2 sm:px-4 sm:py-3 transition-colors">
                        <Truck size={16} className="text-amber-500 shrink-0" />
                        <input
                          type="text" required value={form.customTruck}
                          onChange={e => setForm({ ...form, customTruck: e.target.value })}
                          placeholder="Enter truck number manually..."
                          className="flex-1 bg-transparent outline-none font-bold text-slate-800 text-sm placeholder:font-normal placeholder:text-slate-400"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Diesel Price Per Litre */}
                <div>
                  <label className="text-[11px] sm:text-[12px] font-black text-slate-600 uppercase tracking-widest mb-1 sm:mb-1.5 block">Diesel Price Per Litre (₹) *</label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 focus-within:border-orange-500 rounded-xl px-3 py-2 sm:px-4 sm:py-3 transition-colors">
                    <IndianRupee size={16} className="text-orange-500 shrink-0" />
                    <input
                      type="number" required min="0" step="0.01" value={form.dieselPrice}
                      onChange={e => handleFormChange('dieselPrice', e.target.value)}
                      placeholder="e.g. 102.50"
                      className="flex-1 bg-transparent outline-none font-bold text-slate-800 text-sm placeholder:font-normal placeholder:text-slate-400"
                    />
                    <span className="text-[11px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">/ L</span>
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="text-[11px] sm:text-[12px] font-black text-slate-600 uppercase tracking-widest mb-1 sm:mb-1.5 block">Amount (₹) *</label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 focus-within:border-blue-500 rounded-xl px-3 py-2 sm:px-4 sm:py-3 transition-colors">
                    <IndianRupee size={16} className="text-blue-500 shrink-0" />
                    <input
                      type="number" required min="0" step="1" value={form.amount}
                      onChange={e => handleFormChange('amount', e.target.value)}
                      placeholder="Total money spent on fuel"
                      className="flex-1 bg-transparent outline-none font-bold text-slate-800 text-sm placeholder:font-normal placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Litres — Auto Calculated */}
                <div>
                  <label className="text-[11px] sm:text-[12px] font-black text-slate-600 uppercase tracking-widest mb-1 sm:mb-1.5 block">
                    Litres — Auto Calculated
                  </label>
                  <div className={`flex items-center gap-2 rounded-xl px-3 py-2 sm:px-4 sm:py-3 border transition-all ${form.litres ? 'bg-green-50 border-green-400' : 'bg-slate-50 border-slate-200'}`}>
                    <Droplets size={16} className={form.litres ? 'text-green-600 shrink-0' : 'text-slate-400 shrink-0'} />
                    <span className={`flex-1 font-black text-base sm:text-lg ${form.litres ? 'text-green-700' : 'text-slate-400'}`}>
                      {form.litres ? `${form.litres} L` : 'Enter Amount & Price/L'}
                    </span>
                    {form.litres && form.amount && form.dieselPrice && (
                      <span className="text-[10px] sm:text-[11px] text-green-600 font-bold bg-green-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                        ₹{form.amount} ÷ ₹{form.dieselPrice}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 sm:gap-3 pt-2">
                  <button type="button" onClick={() => { setShowModal(false); setForm(getEmptyForm()); }}
                    className="flex-1 py-2.5 sm:py-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs sm:text-sm hover:bg-slate-50 transition-colors">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 py-2.5 sm:py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-md shadow-blue-600/20">
                    <Plus size={16} className="sm:w-[18px] sm:h-[18px]" /> Add Entry
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FuelPage;
