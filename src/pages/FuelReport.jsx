import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Fuel, Truck, Droplets, IndianRupee, CheckCircle, CreditCard, Wallet, FileText, ArrowRight, Calendar, Pencil, Trash2, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const formatDate = (dateStr) => {
  if (!dateStr) return '--  --  --';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}-${month}-${d.getFullYear()}`;
};

const FuelReport = () => {
  const navigate = useNavigate();

  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Use current month as default
  const [monthStr, setMonthStr] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [summary, setSummary] = useState({ total_amount: 0, paid: 0, balance: 0 });
  const [paymentInput, setPaymentInput] = useState('');
  const [warningMessage, setWarningMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [editLog, setEditLog] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isEditSaving, setIsEditSaving] = useState(false);
  const [deleteConfirmLog, setDeleteConfirmLog] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLogsAndSummary = async () => {
    try {
      setIsLoading(true);
      // Fetch logs
      const resLogs = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/fuel/', {
        headers: { 'ngrok-skip-browser-warning': '1' }
      });
      if (resLogs.ok) {
        const data = await resLogs.json();
        let logsArray = [];
        if (Array.isArray(data)) logsArray = data;
        else if (data && typeof data === 'object') {
          logsArray = data.data || data.logs || data.fuelLogs || data.fuelEntries || Object.values(data).find(v => Array.isArray(v)) || [];
        }
        setLogs(logsArray);
      }

      // Fetch summary
      const resSum = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/fuel/monthly-summary/?month=${monthStr}`, {
        headers: { 'ngrok-skip-browser-warning': '1' }
      });
      if (resSum.ok) {
        const sumData = await resSum.json();
        setSummary(sumData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchLogsAndSummary(); }, [monthStr]);

  const handlePayment = async () => {
    const val = parseFloat(paymentInput);
    if (isNaN(val)) return;

    if (val > currentBalance) {
      setWarningMessage('Amount cannot exceed the balance amount!');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/fuel/payment/', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': '1'
        },
        body: JSON.stringify({
          month: monthStr,
          paid_amount: val
        })
      });

      if (res.ok) {
        const data = await res.json();
        // The backend returns updated summary!
        setSummary({
          total_amount: data.total_amount || 0,
          paid: data.paid || 0,
          balance: data.balance || 0
        });
        setPaymentInput('');
        setWarningMessage('');
        setConfirmed(true);
        setTimeout(() => setConfirmed(false), 2500);
      }
    } catch (err) {
      console.error("Payment error", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEnterKey = (e) => {
    if (e.key === 'Enter') {
      handlePayment();
    }
  };

  const openEdit = (log) => {
    setEditLog(log);
    setEditForm({
      date: log.date || '',
      truckNo: log.truckNo || log.vehicle || '',
      fuelPrice: log.fuelPrice || log.dieselPrice || log.pricePerLitre || '',
      liters: log.liters || log.litres || '',
      amount: log.amount || log.cost || '',
      employeeName: log.employeeName || log.userName || ''
    });
  };

  const handleEditSave = async () => {
    if (!editLog) return;
    const id = editLog._id || editLog.id;
    setIsEditSaving(true);
    try {
      const res = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/fuel-detail/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
        body: JSON.stringify({
          id,
          date: editForm.date,
          truckNo: editForm.truckNo,
          fuelPrice: parseFloat(editForm.fuelPrice) || 0,
          liters: parseFloat(editForm.liters) || 0,
          amount: parseFloat(editForm.amount) || 0,
          employeeName: editForm.employeeName
        })
      });
      if (res.ok) {
        setEditLog(null);
        fetchLogsAndSummary();
      } else {
        const errText = await res.text();
        console.error('Edit failed:', res.status, errText);
      }
    } catch (err) {
      console.error('Edit error', err);
    } finally {
      setIsEditSaving(false);
    }
  };

  const handleDelete = async (log) => {
    const id = log._id || log.id;
    setIsDeleting(true);
    try {
      const res = await fetch(`https://refined-alone-causing.ngrok-free.dev/inventory/fuel-detail/`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setDeleteConfirmLog(null);
        fetchLogsAndSummary();
      } else {
        const errText = await res.text();
        console.error('Delete failed:', res.status, errText);
      }
    } catch (err) {
      console.error('Delete error', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    if (!log.date) return false;
    return log.date.startsWith(monthStr);
  });

  const totalLitres = filteredLogs.reduce((s, l) => s + (l.liters || l.litres || 0), 0);

  // Calculate dynamically
  const calculatedTotalCost = filteredLogs.reduce((s, l) => s + Number(l.amount || l.cost || 0), 0);
  const currentPaid = summary.paid || 0;
  const currentBalance = Math.max(0, calculatedTotalCost - currentPaid);

  // Derive preview balance dynamically
  const parsedInput = parseFloat(paymentInput);
  const previewBalance = !isNaN(parsedInput) ? currentBalance - parsedInput : null;
  const isDeduction = parsedInput < 0;

  return (
    <div className="min-h-screen bg-white pt-[80px] pb-20">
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

        {/* Header with Month Picker */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Fuel size={32} className="text-blue-600 hidden md:block" />
            <div>
              <h1 className="text-[24px] font-display font-extrabold text-blue-600 leading-none tracking-tight">FUEL REPORT</h1>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">Complete fuel consumption & billing report</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 shadow-sm">
            <Calendar size={16} className="text-slate-500" />
            <input
              type="month"
              value={monthStr}
              onChange={(e) => setMonthStr(e.target.value)}
              className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer"
            />
          </div>
        </div>

        <div className="mb-5 h-px bg-slate-200" />

        {/* ── Top Stats Row ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {/* Total Litres */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Droplets size={16} className="sm:w-[18px] sm:h-[18px]" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Total Litres</p>
              <p className="text-[18px] sm:text-[22px] font-black text-slate-800 leading-none">{totalLitres.toFixed(1)}<span className="text-xs sm:text-sm font-bold text-slate-400 ml-1">L</span></p>
            </div>
          </div>

          {/* Total Cost */}
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0">
              <IndianRupee size={16} className="sm:w-[18px] sm:h-[18px]" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Total Cost</p>
              <p className="text-[18px] sm:text-[22px] font-black text-slate-800 leading-none">
                ₹{calculatedTotalCost.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Paid */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Wallet size={16} className="sm:w-[18px] sm:h-[18px]" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Paid</p>
              <p className="text-[18px] sm:text-[22px] font-black text-emerald-700 leading-none">
                ₹{currentPaid.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Balance */}
          <div className={`border rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 ${currentBalance < 0 ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg text-white flex items-center justify-center shrink-0 ${currentBalance < 0 ? 'bg-red-500' : 'bg-slate-500'}`}>
              <FileText size={16} className="sm:w-[18px] sm:h-[18px]" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Balance</p>
              <p className={`text-[18px] sm:text-[22px] font-black leading-none ${currentBalance < 0 ? 'text-red-700' : 'text-slate-800'}`}>
                ₹{currentBalance.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* ── Bill Payment / Deduction Row ── */}
        <div className="bg-white border-2 border-indigo-100 rounded-2xl p-4 mb-6 shadow-sm flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <h3 className="text-sm font-black text-indigo-900 uppercase tracking-widest mb-1 flex items-center gap-2">
              <CreditCard size={14} className="text-indigo-500" />
              Bill Payment / Deduction
            </h3>
            <p className="text-[11px] text-slate-500 font-bold">
              Enter amount to pay (or negative amount to deduct). Press Enter or click Bill.
            </p>
            {warningMessage && <p className="text-[11px] text-red-500 font-bold mt-1">{warningMessage}</p>}
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {/* Input Box */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-slate-400 font-bold">₹</span>
              </div>
              <input
                type="number"
                placeholder="Enter amount..."
                value={paymentInput}
                onChange={e => {
                  const val = parseFloat(e.target.value);
                  if (!isNaN(val) && val > currentBalance) {
                    setWarningMessage('Amount cannot exceed the balance amount!');
                    return;
                  }
                  setWarningMessage('');
                  setPaymentInput(e.target.value);
                }}
                onKeyDown={handleEnterKey}
                className="w-full md:w-64 bg-indigo-50/50 border-2 border-indigo-100 rounded-xl py-2.5 pl-8 pr-4 outline-none focus:border-indigo-400 focus:bg-white transition-all text-slate-800 font-bold placeholder:font-normal placeholder:text-slate-400"
              />
            </div>

            <button
              onClick={handlePayment}
              disabled={isSubmitting || isNaN(parsedInput)}
              className={`h-11 px-6 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${confirmed
                ? 'bg-emerald-500 text-white'
                : !isNaN(parsedInput)
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
            >
              {confirmed ? (
                <><CheckCircle size={16} /> DONE</>
              ) : isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><CreditCard size={16} /> BILL</>
              )}
            </button>
          </div>
        </div>

        {/* Live Preview Bar */}
        <AnimatePresence>
          {previewBalance !== null && !confirmed && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className={`mb-6 border-l-4 rounded-r-xl px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2 shadow-sm ${isDeduction ? 'bg-orange-50 border-orange-500' : 'bg-emerald-50 border-emerald-500'
                }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className={isDeduction ? 'text-orange-700' : 'text-emerald-700'}>
                  {isDeduction ? 'Deducting' : 'Paying'}: ₹{Math.abs(parsedInput).toLocaleString('en-IN')}
                </span>
                <ArrowRight size={14} className="text-slate-400" />
                <span className="text-slate-600">New Balance:</span>
                <span className={`font-black ${previewBalance < 0 ? 'text-red-600' : 'text-slate-800'}`}>
                  ₹{previewBalance.toLocaleString('en-IN')}
                </span>
              </div>
              <span className={`text-[10px] font-black uppercase tracking-widest ${isDeduction ? 'text-orange-500' : 'text-emerald-500'}`}>
                {isDeduction ? 'Press Bill to Deduct' : 'Press Bill to Pay'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* All Fuel Records Table (Keep existing rendering) */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-blue-400">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Fuel size={64} className="mb-5 opacity-20" />
            <p className="text-xl font-black text-gray-400 tracking-tight">No fuel records for {monthStr}</p>
            <p className="text-sm text-gray-400 mt-2">Entries added by employees in this month will appear here</p>
          </div>
        ) : (
          <div className="bg-white rounded-[24px] border-2 border-blue-200 overflow-hidden shadow-lg mx-0 md:mx-6 lg:mx-12 xl:mx-16 mb-8">
            {/* Table Header */}
            <div className="px-6 py-5 bg-white border-b border-slate-100 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Fuel size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">ALL FUEL RECORDS</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Detailed log of transactions</p>
              </div>
              <span className="ml-auto bg-blue-50 text-blue-700 font-bold text-xs px-3 py-1.5 rounded-lg">{filteredLogs.length} records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {['Employee Name', 'Date', 'Truck No', 'Price / L', 'Litres', 'Amount (₹)', 'Actions'].map(h => (
                      <th key={h} className="px-6 py-4 text-[11px] font-black text-slate-700 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log, i) => (
                    <motion.tr
                      key={log._id || log.id || i}
                      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors"
                    >
                      {/* Employee Name */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                            {(log.employeeName || log.userName || 'E').charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-slate-800 text-sm whitespace-nowrap">{log.employeeName || log.userName || 'Unknown'}</span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4">
                        <span className="font-bold text-slate-600 text-sm whitespace-nowrap">{formatDate(log.date)}</span>
                      </td>

                      {/* Truck No */}
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 font-black text-slate-700 text-xs whitespace-nowrap uppercase tracking-wide">
                          <Truck size={14} className="text-slate-400" />
                          {(log.truckNo || log.vehicle || '-').replace(/\s/g, '')}
                        </span>
                      </td>

                      {/* Price/L */}
                      <td className="px-6 py-4">
                        <span className="font-bold text-slate-600 text-sm whitespace-nowrap">
                          ₹{Number(log.fuelPrice || log.dieselPrice || log.pricePerLitre || 0).toFixed(2)}
                        </span>
                      </td>

                      {/* Litres */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 font-black text-xs px-3 py-1.5 rounded-lg whitespace-nowrap">
                          <Droplets size={12} /> {Number(log.liters || log.litres || 0).toFixed(2)} L
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-800 font-black text-xs px-3 py-1.5 rounded-lg whitespace-nowrap">
                          ₹{Number(log.amount || log.cost || 0).toLocaleString('en-IN')}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(log)}
                            title="Edit"
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmLog(log)}
                            title="Delete"
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── Edit Modal ── */}
      <AnimatePresence>
        {editLog && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="bg-white w-full max-w-md rounded-[24px] shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-5 flex justify-between items-center">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Pencil size={16} /> Edit Fuel Record
                </h2>
                <button onClick={() => setEditLog(null)} className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 grid grid-cols-2 gap-4">
                {/* Date */}
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Date</label>
                  <input
                    type="date" value={editForm.date}
                    onChange={e => setEditForm({ ...editForm, date: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                {/* Employee Name */}
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Employee Name</label>
                  <input
                    type="text" value={editForm.employeeName}
                    onChange={e => setEditForm({ ...editForm, employeeName: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 transition-colors"
                    placeholder="Employee Name"
                  />
                </div>
                {/* Truck No */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Truck No</label>
                  <input
                    type="text" value={editForm.truckNo}
                    onChange={e => setEditForm({ ...editForm, truckNo: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 transition-colors"
                    placeholder="TN XX ..."
                  />
                </div>
                {/* Price/L */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Price / L (₹)</label>
                  <input
                    type="number" value={editForm.fuelPrice}
                    onChange={e => setEditForm({ ...editForm, fuelPrice: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 transition-colors"
                    placeholder="0.00"
                  />
                </div>
                {/* Litres */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Litres</label>
                  <input
                    type="number" value={editForm.liters}
                    onChange={e => setEditForm({ ...editForm, liters: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 transition-colors"
                    placeholder="0.00"
                  />
                </div>
                {/* Amount */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Amount (₹)</label>
                  <input
                    type="number" value={editForm.amount}
                    onChange={e => setEditForm({ ...editForm, amount: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 transition-colors"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 pb-6 flex gap-3">
                <button onClick={() => setEditLog(null)} className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors text-sm">
                  Cancel
                </button>
                <button
                  onClick={handleEditSave}
                  disabled={isEditSaving}
                  className="flex-[2] py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-black transition-colors shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 text-sm"
                >
                  {isEditSaving ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Delete Confirmation Modal ── */}
      <AnimatePresence>
        {deleteConfirmLog && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="bg-white w-full max-w-[340px] rounded-[24px] shadow-2xl p-6 text-center"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-lg font-black text-slate-800 mb-1 tracking-tight">Delete Record?</h3>
              <p className="text-xs font-medium text-slate-500 mb-1">
                <span className="font-bold text-slate-700">{deleteConfirmLog.employeeName || deleteConfirmLog.userName || 'Unknown'}</span> · {formatDate(deleteConfirmLog.date)}
              </p>
              <p className="text-xs text-slate-400 mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirmLog(null)} className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors">
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmLog)}
                  disabled={isDeleting}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold transition-colors shadow-lg shadow-red-500/30 flex items-center justify-center gap-2"
                >
                  {isDeleting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Trash2 size={15} /> Delete</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FuelReport;
