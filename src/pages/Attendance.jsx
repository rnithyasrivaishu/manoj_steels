import React, { useState, useEffect } from 'react';
import { Calendar, User, Briefcase, Clock, IndianRupee, Save, CheckCircle, XCircle, ChevronLeft, UserPlus, X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
const Attendance = () => {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [successPopup, setSuccessPopup] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentDate, setCurrentDate] = useState('');
  const [apiEmployees, setApiEmployees] = useState([]);
  const [selectedDesignation, setSelectedDesignation] = useState('ALL');
  const [sessionFilter, setSessionFilter] = useState('Morning');
  const adminViewMode = sessionStorage.getItem('adminViewMode') || 'admin';
  const baseRole = localStorage.getItem('userRole') || 'employee';
  const userRole = (baseRole === 'Admin' && adminViewMode === 'employee') ? 'employee' : baseRole;
  const API_BASE = 'https://refined-alone-causing.ngrok-free.dev/';
  const API_HEADERS = { 'ngrok-skip-browser-warning': 'true', 'Content-Type': 'application/json' };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2000);
  };
  // Live date updating
  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      const formattedDate = now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
      setCurrentDate(`Today: ${formattedDate}`);
    };
    updateDate();
    // Update every minute to ensure day changes correctly
    const interval = setInterval(updateDate, 60000);
    return () => clearInterval(interval);
  }, []);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    apiStaffId: '',
    name: '',
    phone: '',
    joiningDate: '',
    designation: '',
  });
  const [apiAttendanceRecords, setApiAttendanceRecords] = useState([]);
  // Fetch employees and attendance from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const empRes = await fetch(`${API_BASE}/inventory/get-users/`, {
          headers: API_HEADERS
        });
        const empData = await empRes.json();
        setApiEmployees(empData);

        // Map backend API employees to profiles directly! No local storage used.
        const backendProfiles = empData
          .filter(u => u.role === 'employee' || u.role === 'staff')
          .map(u => ({
            id: `api_${u.id}`,
            employeeId: u.id,
            name: u.name,
            phone: u.phone,
            designation: u.role === 'employee' ? 'Employee' : 'Staff',
            joiningDate: u.created_at ? u.created_at.split('T')[0] : '',
            isApiEmployee: true,
          }));
        const savedStr = localStorage.getItem('hr_employees');
        let localProfiles = [];
        if (savedStr) localProfiles = JSON.parse(savedStr);

        let mergedProfiles = [...localProfiles];

        backendProfiles.forEach(bp => {
          if (!mergedProfiles.find(p => p.employeeId === bp.employeeId || p.id === bp.id)) {
            mergedProfiles.push(bp);
          }
        });
        setProfiles(mergedProfiles);
        const attRes = await fetch(`${API_BASE}/inventory/attendance/`, {
          headers: API_HEADERS
        });
        const attData = await attRes.json();
        setApiAttendanceRecords(attData);

      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 10000); // 10 seconds auto-refresh
    return () => clearInterval(interval);
  }, [updateTrigger]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formData.designation) {
      showToast('Please select a designation.', 'error');
      return;
    }
    if (formData.apiStaffId === 'custom' && !formData.name) {
      showToast('Please enter a custom staff name.', 'error');
      return;
    }
    if (!formData.apiStaffId) {
      showToast('Please select a staff member.', 'error');
      return;
    }
    setIsSaving(true);
    try {
      if (formData.apiStaffId !== 'custom') {
        const emp = apiEmployees.find(e => String(e.id) === String(formData.apiStaffId));
        const profileEntry = {
          id: `api_${formData.apiStaffId}`,
          backendId: parseInt(formData.apiStaffId),
          name: emp ? emp.name : formData.name,
          phone: emp ? emp.phone : formData.phone,
          designation: formData.designation,
          joiningDate: formData.joiningDate,
          isApiEmployee: true,
          employeeId: parseInt(formData.apiStaffId),
        };

        const savedStr = localStorage.getItem('hr_employees');
        let localProfiles = savedStr ? JSON.parse(savedStr) : [];
        const existingIndex = localProfiles.findIndex(p => p.id === profileEntry.id);
        if (existingIndex >= 0) {
          localProfiles[existingIndex] = profileEntry;
        } else {
          localProfiles.push(profileEntry);
        }
        localStorage.setItem('hr_employees', JSON.stringify(localProfiles));
      } else {
        const payload = {
          temporary_staff: { staff_name: formData.name, phone: formData.phone || "0000000000" },
          date: new Date().toISOString().split('T')[0]
        };

        const attendanceRes = await fetch(`${API_BASE}/inventory/attendance/`, {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify(payload)
        });

        if (!attendanceRes.ok) throw new Error('Failed to create custom staff in backend.');

        const responseData = await attendanceRes.json();
        const tempId = Date.now().toString();

        const profileEntry = {
          id: `temp_${tempId}`,
          backendId: responseData.data ? responseData.data.temporary_staff : null,
          name: formData.name,
          phone: formData.phone || "0000000000",
          designation: formData.designation,
          joiningDate: formData.joiningDate,
          isApiEmployee: false,
          employeeId: responseData.data ? responseData.data.temporary_staff : null,
          isCustom: true
        };
        const savedStr = localStorage.getItem('hr_employees');
        let localProfiles = savedStr ? JSON.parse(savedStr) : [];
        const updated = [...localProfiles, profileEntry];
        localStorage.setItem('hr_employees', JSON.stringify(updated));
      }

      // Force refresh data from backend and local storage to ensure perfect sync
      setUpdateTrigger(prev => prev + 1);

      setSuccessPopup(true);
      setShowModal(false);
      setFormData({ date: new Date().toISOString().split('T')[0], apiStaffId: '', name: '', phone: '', joiningDate: '', designation: '' });
    } catch (err) {
      showToast(err.message || 'Failed to create profile. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAll = async () => {
    const today = new Date().toISOString().split('T')[0];
    const markedProfiles = profiles.filter(p => getStatus(p.id) !== null);
    if (markedProfiles.length === 0) {
      showToast('No attendance marked yet. Please mark Present or Absent first.', 'error');
      return;
    }
    setIsSaving(true);
    let successCount = 0;
    let errorCount = 0;
    for (const p of markedProfiles) {
      const status = getStatus(p.id);
      if (!status) continue;
      const attendance = JSON.parse(localStorage.getItem('hr_attendance') || '[]');
      const existingIndex = attendance.findIndex(
        a => a.empId === p.id && a.date === today && (a.session === sessionFilter || (!a.session && sessionFilter === 'Morning'))
      );
      if (existingIndex >= 0) {
        attendance[existingIndex].status = status;
        attendance[existingIndex].session = sessionFilter;
      } else {
        const dateObj = new Date(today);
        attendance.push({
          id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
          empId: p.id,
          date: today,
          month: dateObj.toLocaleString('default', { month: 'long' }),
          year: dateObj.getFullYear().toString(),
          status,
          session: sessionFilter
        });
      }
      localStorage.setItem('hr_attendance', JSON.stringify(attendance));
      localStorage.setItem('hr_attendance', JSON.stringify(attendance));

      let backendEmpId = null;
      if (p.employeeId) backendEmpId = p.employeeId;
      else if (p.id.startsWith('api_')) backendEmpId = parseInt(p.id.split('_')[1]);
      else {
        const match = apiEmployees.find(e => e.name === p.name && e.role === 'employee');
        if (match) backendEmpId = match.id;
      }

      try {
        let payload = {
          date: today,
          status: status.toLowerCase(),
          session: sessionFilter.toLowerCase()
        };
        if (backendEmpId) payload.employee = backendEmpId;
        else payload.temporary_staff = { staff_name: p.name, phone: p.phone || "0000000000" };

        await fetch(`${API_BASE}/inventory/attendance/`, {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error(`Failed to sync attendance for ${p.id}:`, err);
      }
      successCount++;
    }
    setIsSaving(false);
    setUpdateTrigger(prev => prev + 1);
    if (errorCount > 0 && successCount === 0) {
      showToast(`Failed to save attendance for ${errorCount} employee(s).`, 'error');
    } else if (errorCount > 0) {
      showToast(`Saved ${successCount} attendance(s). ${errorCount} failed.`, 'error');
    } else {
      showToast(`✅ Attendance saved successfully for ${successCount} employee(s)!`);
    }
  };

  const getStatus = (empId) => {
    const today = new Date().toISOString().split('T')[0];
    const profile = profiles.find(p => p.id === empId);
    if (!profile) return null;
    const backendEmpId = profile.employeeId;

    // Check directly in apiAttendanceRecords
    const record = apiAttendanceRecords.find(a =>
      a.employee === backendEmpId &&
      a.date === today &&
      (a.session === sessionFilter.toLowerCase() || (!a.session && sessionFilter === 'Morning'))
    );
    if (record) {
      return record.status.charAt(0).toUpperCase() + record.status.slice(1);
    }
    return null;
  };

  const handleMarkStatus = async (empId, newStatus) => {
    const today = new Date().toISOString().split('T')[0];
    const profile = profiles.find(p => p.id === empId);
    if (!profile) return;
    const backendEmpId = profile.employeeId;

    // Find the record in the backend API data directly
    let existingRecord;
    if (backendEmpId) {
      existingRecord = apiAttendanceRecords.find(a => a.employee === backendEmpId && a.date === today && (a.session === sessionFilter.toLowerCase() || (!a.session && sessionFilter === 'Morning')));
    } else {
      existingRecord = apiAttendanceRecords.find(a => a.temporary_staff && a.staff_name === profile.name && a.phone === profile.phone && a.date === today && (a.session === sessionFilter.toLowerCase() || (!a.session && sessionFilter === 'Morning')));
    }

    const isDeleting = existingRecord && existingRecord.status.toLowerCase() === newStatus.toLowerCase();

    setIsSaving(true);
    try {
      if (isDeleting) {
        await fetch(`${API_BASE}/inventory/attendance/delete/`, {
          method: 'DELETE',
          headers: API_HEADERS,
          body: JSON.stringify({ id: existingRecord.id })
        });
      } else {
        let payload = {
          date: today,
          status: newStatus.toLowerCase(),
          session: sessionFilter.toLowerCase()
        };
        if (backendEmpId) payload.employee = backendEmpId;
        else payload.temporary_staff = { staff_name: profile.name, phone: profile.phone || "0000000000" };

        await fetch(`${API_BASE}/inventory/attendance/`, {
          method: 'POST',
          headers: API_HEADERS,
          body: JSON.stringify(payload)
        });
      }
      setUpdateTrigger(prev => prev + 1); // Trigger fetchData to refresh the screen completely from backend
    } catch (err) {
      console.error('Failed to sync attendance:', err);
      showToast('Failed to sync attendance', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAllPresent = async () => {
    if (profiles.length === 0) return;
    setIsSaving(true);
    const today = new Date().toISOString().split('T')[0];

    let errorCount = 0;
    for (const p of profiles) {
      if (getStatus(p.id) !== 'Present') {
        try {
          await fetch(`${API_BASE}/inventory/attendance/`, {
            method: 'POST',
            headers: API_HEADERS,
            body: JSON.stringify({
              employee: p.employeeId,
              date: today,
              status: 'present',
              session: sessionFilter.toLowerCase()
            })
          });
        } catch (err) {
          errorCount++;
        }
      }
    }
    setUpdateTrigger(prev => prev + 1); // trigger refetch
    setIsSaving(false);
    if (errorCount > 0) showToast(`Failed for ${errorCount}`, 'error');
    else showToast('All marked present!');
  };

  const updateMonthlySummary = (empId, dateStr) => {
    // This is optional if relying on backend reports, 
    // but kept if UI still uses local summary.
  };

  const handleDeleteProfile = (id) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async (id) => {
    setDeleteConfirm(null);
    const profile = profiles.find(p => p.id === id);
    if (!profile) return;

    // Now perform the backend deletion
    const backendEmpId = profile.employeeId;
    if (backendEmpId) {
      try {
        let endpoint = `${API_BASE}/inventory/attendance/delete/`;
        let payload = { id: backendEmpId, employee_id: backendEmpId, user_id: backendEmpId };

        if (profile.designation && profile.designation.toLowerCase() === 'staff') {
          payload = { id: backendEmpId, user_id: backendEmpId };
        } else if (profile.isCustom) {
          payload = { id: backendEmpId, temporary_staff_id: backendEmpId };
        }

        const delRes = await fetch(endpoint, {
          method: 'DELETE',
          headers: API_HEADERS,
          body: JSON.stringify(payload)
        });

        if (!delRes.ok && delRes.status !== 404) {
          throw new Error('Server returned ' + delRes.status);
        }
      } catch (err) {
        console.error('Delete API Error:', err);
      }
    }

    // Also remove from local storage
    const saved = JSON.parse(localStorage.getItem('hr_employees') || '[]');
    const updated = saved.filter(p => p.id !== id);
    localStorage.setItem('hr_employees', JSON.stringify(updated));

    showToast('Profile deleted successfully.');
    setUpdateTrigger(prev => prev + 1); // Refresh the UI
  };

  const handleAdminPrint = async () => {
    if (!adminViewEmployee || isPrinting) return;
    setIsPrinting(true);
    try {
      const ESC = '\x1b';
      const GS = '\x1d';
      const INIT = ESC + '@';
      const BOLD_ON = ESC + 'E' + '\x01';
      const BOLD_OFF = ESC + 'E' + '\x00';
      const CENTER = ESC + 'a' + '\x01';
      const LEFT = ESC + 'a' + '\x00';
      const CUT = GS + 'V' + '\x41' + '\x00';
      let text = INIT;
      text += CENTER + BOLD_ON + "MANOJ STEELS\n" + BOLD_OFF;
      text += "ATTENDANCE REPORT\n";
      text += "------------------------------------------------\n";
      text += LEFT;
      text += `Employee: ${adminViewEmployee.name}\n`;
      text += `Month: ${adminMonth} ${adminYear}\n`;
      text += "------------------------------------------------\n";
      const monthIndex = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(adminMonth);
      const yearNum = parseInt(adminYear);
      const daysInMonth = new Date(yearNum, monthIndex + 1, 0).getDate();
      const today = new Date();
      let pCount = 0;
      let aCount = 0;
      text += "Date       Morning      Afternoon\n";
      text += "------------------------------------------------\n";
      for (let d = 1; d <= daysInMonth; d++) {
        const dateObj = new Date(yearNum, monthIndex, d);
        if (dateObj > today) break;
        if (adminViewEmployee.joiningDate) {
          const jDate = new Date(adminViewEmployee.joiningDate);
          jDate.setHours(0, 0, 0, 0);
          if (dateObj < jDate) continue;
        }
        const dateStr = `${yearNum}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const displayDate = `${String(d).padStart(2, '0')}-${String(monthIndex + 1).padStart(2, '0')}`;
        const records = adminAttendance.filter(a => a.empId === adminViewEmployee.id && a.date === dateStr);
        const morningRecord = records.find(r => r.session === 'Morning' || r.session?.toLowerCase() === 'morning' || !r.session);
        const afternoonRecord = records.find(r => r.session === 'Afternoon' || r.session?.toLowerCase() === 'afternoon');
        const mStatus = morningRecord ? morningRecord.status : '-';
        const aStatus = afternoonRecord ? afternoonRecord.status : '-';
        if (mStatus === 'Present' || aStatus === 'Present') pCount++;
        else if (mStatus === 'Absent' || aStatus === 'Absent') aCount++;
        const mStr = (mStatus === 'Present' ? 'Present' : mStatus === 'Absent' ? 'Absent' : '-').padEnd(12);
        const aStr = (aStatus === 'Present' ? 'Present' : aStatus === 'Absent' ? 'Absent' : '-');
        text += `${displayDate.padEnd(10)} ${mStr} ${aStr}\n`;
      }
      text += "------------------------------------------------\n";
      text += BOLD_ON + `Total Present : ${pCount}\n` + BOLD_OFF;
      text += BOLD_ON + `Total Absent  : ${aCount}\n` + BOLD_OFF;
      text += "------------------------------------------------\n";
      text += CENTER + "\nGenerated by Manoj Steels Admin\n\n\n\n";
      text += CUT;
      await fetch('http://192.168.1.87:9100/', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        mode: 'no-cors',
        body: text,
      });
      showToast('Report sent to printer successfully!');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error('Direct print error:', error);
      showToast('Printer error. Please check WiFi connection.', 'error');
    } finally {
      setIsPrinting(false);
    }
  };
  const filteredProfiles = selectedDesignation === 'ALL' ? profiles : profiles.filter(p => p.designation === selectedDesignation);
  const [adminViewEmployee, setAdminViewEmployee] = useState(null);
  const [adminMonth, setAdminMonth] = useState(new Date().toLocaleString('default', { month: 'long' }));
  const [adminYear, setAdminYear] = useState(new Date().getFullYear().toString());
  // Admin sees the EXACT SAME employee list as the employee panel (from hr_employees localStorage)
  // They will NOT see users from the API unless the employee explicitly created a profile for them.
  const adminEmployees = userRole === 'Admin' ? [...profiles] : [];
  const adminSummaries = userRole === 'Admin' ? JSON.parse(localStorage.getItem('hr_monthly_summary') || '[]') : [];
  // Attendance: merge local (from employee panel markings) + backend API records
  const localAdminAtt = JSON.parse(localStorage.getItem('hr_attendance') || '[]');
  const mappedApiAtt = apiAttendanceRecords.map(r => ({
    empId: r.employee ? `api_${r.employee}` : `custom_${r.staff_name}_${r.phone}`,
    date: r.date,
    status: r.status ? (r.status.charAt(0).toUpperCase() + r.status.slice(1)) : 'Present',
    session: r.session || 'Morning'
  }));
  // Combine: prefer local records (employee-panel markings) over API duplicates

  const adminAttendance = (() => {
    const combined = [...localAdminAtt];
    mappedApiAtt.forEach(apiRec => {
      const alreadyExists = combined.find(
        l => l.empId === apiRec.empId && l.date === apiRec.date && l.session === apiRec.session
      );
      if (!alreadyExists) combined.push(apiRec);
    });
    // Deduplicate the combined list to fix duplicate records from API for same day/session
    const uniqueCombined = [];
    combined.forEach(rec => {
      const exists = uniqueCombined.find(u => u.empId === rec.empId && u.date === rec.date && u.session === rec.session);
      if (!exists) uniqueCombined.push(rec);
    });
    return uniqueCombined;
  })();

  return (
    <div className="min-h-screen bg-white pt-[80px] pb-20">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold tracking-wide ${toast.type === 'error'
              ? 'bg-red-600 text-white shadow-red-500/30'
              : 'bg-green-600 text-white shadow-green-500/30'
              }`}
          >
            {toast.type === 'error'
              ? <XCircle size={18} />
              : <CheckCircle size={18} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="container mx-auto px-4 md:px-6">
        {/* Top bar with Back Button */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              if (adminViewEmployee) {
                setAdminViewEmployee(null);
              } else {
                navigate(userRole === 'Admin' ? '/admin-panel' : '/token');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
              <ChevronLeft size={16} strokeWidth={4} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.3em]">
              BACK
            </span>
          </button>
          {/* Date badge — hidden on mobile, shown on md+ */}
          <div className="hidden sm:flex bg-slate-100 text-slate-700 px-4 py-2 rounded-xl font-bold text-sm tracking-wide border border-slate-200 items-center gap-2 shadow-sm">
            <Clock size={16} className="text-blue-600" />
            {currentDate}
          </div>
        </div>
        {/* Header & Create Button */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-3 md:gap-8">
          <div>
            <div className="flex items-center gap-4 mb-1 md:mb-4">
              <Calendar size={40} className="text-blue-600 hidden md:block" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                ATTENDANCE
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              {adminViewEmployee
                ? `Detailed daily attendance for ${adminMonth} ${adminYear}`
                : (userRole === 'Admin' ? 'Monthly summary overview for all employees.' : 'Manage daily attendance for all employees and track their working hours.')}
            </p>
            {/* Date badge — shown on mobile only, below description */}
            <div className="mt-3 sm:hidden flex bg-slate-100 text-slate-700 px-3 py-2 rounded-xl font-bold text-xs tracking-wide border border-slate-200 items-center gap-2 shadow-sm w-fit">
              <Clock size={14} className="text-blue-600" />
              {currentDate}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {userRole !== 'Admin' && (
              <>
                <button
                  onClick={handleSaveAllPresent}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl px-5 py-2.5 flex items-center gap-2 shadow-md transition-colors text-sm"
                >
                  <CheckCircle size={18} /> Save All Present
                </button>
                <button
                  onClick={() => setShowModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 py-2.5 flex items-center gap-2 shadow-md transition-colors text-sm"
                >
                  <UserPlus size={18} /> Create Profile
                </button>
              </>
            )}
          </div>
        </div>
        <div className="mb-6 h-px bg-slate-200" />
        {userRole === 'Admin' ? (
          <div className="max-w-7xl w-full mx-auto pb-10 flex flex-col gap-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Left Side: Employees List */}
              <div className="w-full md:w-1/4 bg-white rounded-2xl shadow-sm border-2 border-blue-200 overflow-hidden h-fit flex flex-col">
                <div className="p-5 bg-gradient-to-r from-slate-50 to-white border-b-2 border-blue-200 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <User size={16} strokeWidth={3} />
                  </div>
                  <h3 className="font-black text-slate-800 uppercase tracking-widest text-[13px]">Employees Name</h3>
                </div>
                <div className="flex flex-col p-3 gap-2 max-h-[500px] overflow-y-auto">
                  {adminEmployees.map(emp => {
                    const isSelected = adminViewEmployee?.id === emp.id;
                    return (
                      <button
                        key={emp.id}
                        onClick={() => setAdminViewEmployee(emp)}
                        className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all group ${isSelected
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                          : 'bg-transparent text-slate-700 hover:bg-slate-100'
                          }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[14px] shrink-0 transition-colors ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700'
                          }`}>
                          {emp.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-bold truncate transition-colors text-[14px] ${isSelected ? 'text-white' : 'text-slate-800 group-hover:text-blue-700'}`}>
                            {emp.name}
                          </p>
                          <p className={`text-[10px] font-bold uppercase mt-0.5 tracking-widest truncate ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}>
                            {emp.designation}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                  {adminEmployees.length === 0 && (
                    <div className="p-8 text-center text-slate-400 font-medium">No employees added yet.</div>
                  )}
                </div>
              </div>
              {/* Right Side: Employee Monthly Summary Table - Date Wise */}
              <div className="w-full md:w-3/4 bg-white rounded-2xl shadow-sm border-2 border-blue-200 overflow-hidden h-fit">
                <div className="p-6 bg-slate-50 border-b-2 border-blue-200 flex justify-between items-center flex-wrap gap-4">
                  <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Monthly Summary Report</h3>
                  <div className="flex gap-2 items-center">
                    {adminViewEmployee && (
                      <button
                        onClick={handleAdminPrint}
                        disabled={isPrinting}
                        className={`bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${isPrinting ? 'opacity-70 cursor-not-allowed' : 'active:scale-90'}`}
                      >
                        {isPrinting ? (
                          <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Printing...</>
                        ) : (
                          <>🖨️ Print</>
                        )}
                      </button>
                    )}
                    <select
                      value={adminMonth} onChange={e => setAdminMonth(e.target.value)}
                      className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-blue-500 transition-colors shadow-sm"
                    >
                      {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <select
                      value={adminYear} onChange={e => setAdminYear(e.target.value)}
                      className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-blue-500 transition-colors shadow-sm"
                    >
                      {[2024, 2025, 2026, 2027].map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b-2 border-blue-200 sticky top-0 z-10">
                      <tr>
                        <th className="px-5 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">#</th>
                        <th className="px-5 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Date</th>
                        <th className="px-5 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Day</th>
                        <th className="px-5 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Employee Name</th>
                        <th className="px-5 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">Designation</th>
                        <th className="px-5 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminViewEmployee ? (() => {
                        const monthIndex = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(adminMonth);
                        const yearNum = parseInt(adminYear);
                        const daysInMonth = new Date(yearNum, monthIndex + 1, 0).getDate();
                        const today = new Date();
                        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                        let presentCount = 0;
                        let absentCount = 0;
                        const rows = [];
                        for (let d = 1; d <= daysInMonth; d++) {
                          const dateObj = new Date(yearNum, monthIndex, d);
                          // Don't show future dates
                          if (dateObj > today) break;
                          if (adminViewEmployee.joiningDate) {
                            const jDate = new Date(adminViewEmployee.joiningDate);
                            jDate.setHours(0, 0, 0, 0);
                            if (dateObj < jDate) continue;
                          }
                          const dateStr = `${yearNum}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                          const displayDate = `${String(d).padStart(2, '0')}-${String(monthIndex + 1).padStart(2, '0')}-${yearNum}`;
                          const dayName = dayNames[dateObj.getDay()];
                          const isSunday = dateObj.getDay() === 0;
                          const records = adminAttendance.filter(a => a.empId === adminViewEmployee.id && a.date === dateStr);
                          const morningRecord = records.find(r => r.session === 'Morning' || r.session?.toLowerCase() === 'morning' || !r.session);
                          const afternoonRecord = records.find(r => r.session === 'Afternoon' || r.session?.toLowerCase() === 'afternoon');
                          const mStatus = morningRecord ? morningRecord.status : null;
                          const aStatus = afternoonRecord ? afternoonRecord.status : null;
                          if (mStatus === 'Present' || aStatus === 'Present') presentCount++;
                          else if (mStatus === 'Absent' || aStatus === 'Absent') absentCount++;
                          rows.push(
                            <tr key={dateStr} className={`border-b border-slate-100 transition-colors ${isSunday ? 'bg-blue-50/40' : 'hover:bg-slate-50'}`}>
                              <td className="px-5 py-3 text-xs font-bold text-slate-400">{d}</td>
                              <td className="px-5 py-3 text-sm font-bold text-slate-700">{displayDate}</td>
                              <td className={`px-5 py-3 text-xs font-black uppercase tracking-widest ${isSunday ? 'text-blue-500' : 'text-slate-500'}`}>{dayName}</td>
                              <td className="px-5 py-3 font-bold text-slate-800 text-sm">{adminViewEmployee.name}</td>
                              <td className="px-5 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest">{adminViewEmployee.designation}</td>
                              <td className="px-5 py-2 text-center">
                                <div className="flex flex-col gap-1 items-center">
                                  {/* Morning */}
                                  <div className="flex items-center gap-1.5 justify-end w-32">
                                    <span className="text-[10px] font-black text-slate-400 w-4 tracking-wider">M:</span>
                                    {mStatus === 'Present' ? (
                                      <span className="flex-1 inline-flex justify-center items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-green-100 text-green-700 border border-green-200">✓ Present</span>
                                    ) : mStatus === 'Absent' ? (
                                      <span className="flex-1 inline-flex justify-center items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-100 text-red-600 border border-red-200">✗ Absent</span>
                                    ) : (
                                      <span className="flex-1 inline-flex justify-center items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-400 border border-slate-200">— No Record</span>
                                    )}
                                  </div>
                                  {/* Afternoon */}
                                  <div className="flex items-center gap-1.5 justify-end w-32">
                                    <span className="text-[10px] font-black text-slate-400 w-4 tracking-wider">A:</span>
                                    {aStatus === 'Present' ? (
                                      <span className="flex-1 inline-flex justify-center items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-green-100 text-green-700 border border-green-200">✓ Present</span>
                                    ) : aStatus === 'Absent' ? (
                                      <span className="flex-1 inline-flex justify-center items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-100 text-red-600 border border-red-200">✗ Absent</span>
                                    ) : (
                                      <span className="flex-1 inline-flex justify-center items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-400 border border-slate-200">— No Record</span>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        }
                        return (
                          <>
                            {rows}
                            {/* Summary Footer Row */}
                            <tr className="bg-blue-600 text-white sticky bottom-0">
                              <td colSpan="4" className="px-5 py-4 font-black text-sm uppercase tracking-widest">Total Summary — {adminMonth} {adminYear}</td>
                              <td className="px-5 py-4 text-center">
                                <span className="inline-block bg-green-400 text-white text-xs font-black px-3 py-1 rounded-full">{presentCount} Present</span>
                              </td>
                              <td className="px-5 py-4 text-center">
                                <span className="inline-block bg-red-400 text-white text-xs font-black px-3 py-1 rounded-full">{absentCount} Absent</span>
                              </td>
                            </tr>
                          </>
                        );
                      })() : (
                        <tr>
                          <td colSpan="6" className="px-6 py-12 text-center">
                            <div className="flex flex-col items-center justify-center text-slate-400">
                              <User size={40} className="mb-3 opacity-20" />
                              <p className="font-bold text-sm tracking-wide">Please select an employee from the left to view date-wise report</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>{/* end inner flex row */}
          </div>
        ) : (
          <div className="max-w-4xl w-full mx-auto">
            {/* Designation Tabs */}
            <div className="flex gap-2 p-2 mb-6 overflow-x-auto custom-scrollbar bg-slate-50/50 rounded-2xl border border-slate-100 items-center md:justify-center">
              {['ALL', 'DRIVER', 'MANAGER', 'SUPERVISOR', 'ACCOUNTS', 'NORTH INDIANS'].map(role => {
                const isSelected = selectedDesignation === role;
                return (
                  <button
                    key={role}
                    onClick={() => setSelectedDesignation(role)}
                    style={{
                      flexShrink: 0, display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '8px 24px', borderRadius: '30px',
                      background: isSelected ? '#2563eb' : '#fff',
                      border: `1.5px solid ${isSelected ? '#2563eb' : '#e2e8f0'}`,
                      color: isSelected ? '#fff' : '#475569',
                      fontWeight: 700, fontSize: '14px', cursor: 'pointer',
                      transition: 'all 0.2s',
                      boxShadow: isSelected ? '0 4px 12px rgba(37,99,235,0.25)' : '0 2px 4px rgba(0,0,0,0.02)'
                    }}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
            {/* Session Toggle */}
            <div className="flex justify-center mb-6">
              <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 border border-slate-200">
                <button
                  onClick={() => setSessionFilter('Morning')}
                  className={`px-8 py-2.5 rounded-xl font-bold text-sm transition-all ${sessionFilter === 'Morning' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  ☀️ Morning
                </button>
                <button
                  onClick={() => setSessionFilter('Afternoon')}
                  className={`px-8 py-2.5 rounded-xl font-bold text-sm transition-all ${sessionFilter === 'Afternoon' ? 'bg-white text-orange-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  🌤️ Afternoon
                </button>
              </div>
            </div>
            {/* Profiles List */}
            {filteredProfiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Briefcase size={56} className="mb-4 opacity-40" />
                <p className="text-lg font-bold text-gray-500 text-center">
                  No {selectedDesignation} profiles found.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProfiles.map(p => {
                  const todayStr = new Date().toISOString().split('T')[0];
                  let canMark = true;
                  if (p.joiningDate) {
                    const jDate = new Date(p.joiningDate);
                    jDate.setHours(0, 0, 0, 0);
                    const tDate = new Date(todayStr);
                    tDate.setHours(0, 0, 0, 0);
                    if (tDate < jDate) canMark = false;
                  }
                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-lg transition-all duration-300 group overflow-hidden flex flex-col"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center p-4 gap-4">
                        {/* Top Section: Avatar + Info + Mobile Actions */}
                        <div className="flex items-center gap-4 flex-1">
                          {/* Avatar */}
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0 font-black text-xl shadow-inner group-hover:scale-105 transition-transform duration-300">
                            {p.name ? p.name.charAt(0).toUpperCase() : <User size={20} />}
                          </div>
                          {/* Name + Designation */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-black text-slate-800 text-[16px] tracking-tight uppercase truncate group-hover:text-blue-600 transition-colors">
                              {p.name}
                            </h3>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] flex items-center gap-1.5 mt-1">
                              <Briefcase size={12} className="text-blue-400" /> {p.designation || '—'}
                            </p>
                          </div>
                          {/* Mobile Delete Button */}
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteProfile(p.id); }}
                            className="sm:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all shrink-0"
                            title="Delete Profile"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        {/* Divider for Desktop */}
                        <div className="hidden sm:block w-px h-10 bg-slate-100 shrink-0" />
                        {/* Attendance Buttons Container */}
                        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          {userRole !== 'Admin' && (
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                              <button
                                onClick={() => handleMarkStatus(p.id, 'Present')}
                                className={`flex-1 sm:flex-none flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-[13px] transition-all border-2 ${getStatus(p.id) === 'Present'
                                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/30 transform scale-[1.02]'
                                  : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400 hover:text-emerald-500 hover:bg-emerald-50'
                                  }`}
                              >
                                <CheckCircle size={16} className={getStatus(p.id) === 'Present' ? 'text-white' : 'text-emerald-500'} /> Present
                              </button>
                              <button
                                onClick={() => handleMarkStatus(p.id, 'Absent')}
                                className={`flex-1 sm:flex-none flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-[13px] transition-all border-2 ${getStatus(p.id) === 'Absent'
                                  ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/30 transform scale-[1.02]'
                                  : 'bg-white text-slate-500 border-slate-200 hover:border-rose-400 hover:text-rose-500 hover:bg-rose-50'
                                  }`}
                              >
                                <XCircle size={16} className={getStatus(p.id) === 'Absent' ? 'text-white' : 'text-rose-500'} /> Absent
                              </button>
                            </div>
                          )}
                          {/* Desktop Delete Button */}
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteProfile(p.id); }}
                            className="hidden sm:flex shrink-0 w-10 h-10 items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-400 hover:bg-red-500 hover:border-red-500 hover:text-white transition-all hover:shadow-md hover:shadow-red-500/20 ml-2"
                            title="Delete Profile"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {/* Create Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 overflow-y-auto"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="bg-white w-full max-w-md rounded-[20px] sm:rounded-[24px] shadow-2xl overflow-hidden my-2 sm:my-8"
              >
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-4 py-3 sm:px-6 sm:py-5 flex justify-between items-center">
                  <h2 className="text-base sm:text-xl font-bold text-white flex items-center gap-2">
                    <UserPlus size={18} className="sm:w-5 sm:h-5" /> New Profile
                  </h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X size={18} className="sm:w-5 sm:h-5" />
                  </button>
                </div>
                <form onSubmit={handleSaveProfile} className="p-3 sm:p-6 space-y-2 sm:space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
                    {/* Date */}
                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="text-[10px] sm:text-[12px] font-bold text-slate-500 uppercase tracking-wide">Date</label>
                      <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus-within:border-blue-500 transition-colors">
                        <Calendar size={14} className="text-blue-500 mr-2 sm:mr-3 shrink-0 sm:w-4 sm:h-4" />
                        <input
                          type="date" required
                          className="w-full bg-transparent outline-none text-slate-800 font-medium text-xs sm:text-sm"
                          value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })}
                        />
                      </div>
                    </div>
                    {/* Staff Name Dropdown */}
                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="text-[10px] sm:text-[12px] font-bold text-slate-500 uppercase tracking-wide">Staff Name</label>
                      <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus-within:border-blue-500 transition-colors">
                        <User size={14} className="text-blue-500 mr-2 sm:mr-3 shrink-0 sm:w-4 sm:h-4" />
                        <select
                          required
                          className="w-full bg-transparent outline-none text-slate-800 font-medium text-xs sm:text-sm appearance-none"
                          value={formData.apiStaffId}
                          onChange={e => {
                            const val = e.target.value;
                            if (val === 'custom') {
                              setFormData({ ...formData, apiStaffId: 'custom', name: '', phone: '' });
                            } else {
                              const selectedEmp = apiEmployees.find(emp => String(emp.id) === val);
                              if (selectedEmp) {
                                setFormData({ ...formData, apiStaffId: val, name: selectedEmp.name, phone: selectedEmp.phone || '' });
                              }
                            }
                          }}
                        >
                          <option value="" disabled>Select Staff Name</option>
                          {apiEmployees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.name}</option>
                          ))}
                          <option value="custom">Others</option>
                        </select>
                      </div>
                    </div>
                    {/* Custom Staff Name Input (shown only if 'Others' is selected) */}
                    {formData.apiStaffId === 'custom' && (
                      <div className="space-y-1 sm:space-y-1.5 sm:col-span-2">
                        <label className="text-[10px] sm:text-[12px] font-bold text-slate-500 uppercase tracking-wide">Enter Custom Name</label>
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus-within:border-blue-500 transition-colors">
                          <User size={14} className="text-blue-500 mr-2 sm:mr-3 shrink-0 sm:w-4 sm:h-4" />
                          <input
                            type="text" required placeholder="Enter name"
                            className="w-full bg-transparent outline-none text-slate-800 font-medium text-xs sm:text-sm"
                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                          />
                        </div>
                      </div>
                    )}
                    {/* Phone Number */}
                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="text-[10px] sm:text-[12px] font-bold text-slate-500 uppercase tracking-wide">Phone Number</label>
                      <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus-within:border-blue-500 transition-colors">
                        <User size={14} className="text-blue-500 mr-2 sm:mr-3 shrink-0 sm:w-4 sm:h-4" />
                        <input
                          type="text" required placeholder="Phone Number"
                          className="w-full bg-transparent outline-none text-slate-800 font-medium text-xs sm:text-sm"
                          value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    {/* Joining Date */}
                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="text-[10px] sm:text-[12px] font-bold text-slate-500 uppercase tracking-wide">Joining Date</label>
                      <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus-within:border-blue-500 transition-colors">
                        <Calendar size={14} className="text-blue-500 mr-2 sm:mr-3 shrink-0 sm:w-4 sm:h-4" />
                        <input
                          type="date"
                          className="w-full bg-transparent outline-none text-slate-800 font-medium text-xs sm:text-sm"
                          value={formData.joiningDate} onChange={e => setFormData({ ...formData, joiningDate: e.target.value })}
                        />
                      </div>
                    </div>
                    {/* Designation */}
                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="text-[10px] sm:text-[12px] font-bold text-slate-500 uppercase tracking-wide">Designation</label>
                      <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:px-4 sm:py-3 focus-within:border-blue-500 transition-colors">
                        <Briefcase size={14} className="text-blue-500 mr-2 sm:mr-3 shrink-0 sm:w-4 sm:h-4" />
                        <select
                          required
                          className="w-full bg-transparent outline-none text-slate-800 font-medium text-xs sm:text-sm appearance-none"
                          value={formData.designation} onChange={e => setFormData({ ...formData, designation: e.target.value })}
                        >
                          <option value="" disabled>Select Role</option>
                          <option value="DRIVER">DRIVER</option>
                          <option value="MANAGER">MANAGER</option>
                          <option value="SUPERVISOR">SUPERVISOR</option>
                          <option value="ACCOUNTS">ACCOUNTS</option>
                          <option value="NORTH INDIANS">NORTH INDIANS</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 sm:pt-4 flex gap-2 sm:gap-3">
                    <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl h-[38px] sm:h-[50px] transition-colors uppercase tracking-widest text-[10px] sm:text-xs">
                      Cancel
                    </button>
                    <button type="submit" disabled={isSaving} className="flex-[2] h-[38px] sm:h-[50px] bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98] text-[10px] sm:text-xs">
                      {isSaving ? (
                        <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                      ) : (
                        <><Save size={14} className="sm:w-4 sm:h-4" /> Create Profile</>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Success Popup */}
        <AnimatePresence>
          {successPopup && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="bg-white w-full max-w-[320px] sm:max-w-sm rounded-[24px] shadow-2xl p-6 text-center"
              >
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-2 tracking-tight">Successfully Created</h3>
                <p className="text-xs sm:text-sm font-medium text-slate-500 mb-6">The employee profile has been added successfully.</p>
                <button onClick={() => setSuccessPopup(false)} className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors shadow-lg shadow-blue-500/30">
                  Awesome!
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Delete Confirmation Popup */}
        <AnimatePresence>
          {deleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="bg-white w-full max-w-[320px] sm:max-w-sm rounded-[24px] shadow-2xl p-6 text-center"
              >
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 size={32} />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-2 tracking-tight">Delete Profile?</h3>
                <p className="text-xs sm:text-sm font-medium text-slate-500 mb-6">Are you sure you want to delete this profile? This action cannot be undone.</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors">
                    Cancel
                  </button>
                  <button onClick={() => confirmDelete(deleteConfirm)} className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-colors shadow-lg shadow-red-500/30">
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
export default Attendance;
