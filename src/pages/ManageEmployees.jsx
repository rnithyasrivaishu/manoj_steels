import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, UserPlus, Users, Trash2, Shield, Phone, MapPin, Lock, Eye, EyeOff, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ManageEmployees = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    fullname: '',
    mobile: '',
    address: '',
    password: ''
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await fetch('https://api.codingboss.in/inventory/get-employees/', {
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      // Support both array and { employees: [] } shapes
      setUsers(Array.isArray(data) ? data : (data.employees || data.results || []));
    } catch (err) {
      console.error('Failed to load employees:', err);
      alert('Failed to load employees. Please check your connection.');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!formData.fullname || !formData.mobile || !formData.address || !formData.password) {
      alert('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('https://api.codingboss.in/inventory/signup/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          name: formData.fullname.trim(),
          full_name: formData.fullname.trim(),
          // Sending phone under all common field names to match whatever the backend expects
          phone: formData.mobile.trim(),
          mobile: formData.mobile.trim(),
          mobile_number: formData.mobile.trim(),
          phone_number: formData.mobile.trim(),
          address: formData.address.trim(),
          password: formData.password.trim(),
          role: 'employee',
          username: formData.mobile.trim(), // some Django backends use phone as username
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        // If it's a Django validation error, it's usually an object with field names as keys.
        // Try to format it nicely.
        let errorMessage = `Server error: ${response.status}`;
        if (err.detail) {
           errorMessage = err.detail;
        } else if (err.message) {
           errorMessage = err.message;
        } else if (Object.keys(err).length > 0) {
           // Parse field-level errors
           errorMessage = Object.entries(err)
             .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(' ') : errors}`)
             .join('\n');
        }
        throw new Error(errorMessage);
      }
      alert('Employee created successfully!');
      setFormData({ fullname: '', mobile: '', address: '', password: '' });
      setShowAddModal(false);
      loadUsers();
    } catch (err) {
      console.error('Create Employee Error:', err);
      alert(err.message || 'Failed to create employee. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (employeeId) => {
    if (!employeeId) {
      alert('Error: Cannot delete employee. ID is missing.');
      return;
    }

    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        // Since appending the ID to the URL returned 404, the backend route is exactly '/inventory/delete-employee/'.
        // We will send the ID in the JSON body using POST (which is standard for custom action endpoints in Django).
        const response = await fetch(`https://api.codingboss.in/inventory/delete-employee/`, {
          method: 'POST', // Try POST since action endpoints often don't support DELETE
          headers: {
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            id: employeeId,
            employee_id: employeeId,
            user_id: employeeId 
          })
        });

        // If POST returns 405 Method Not Allowed, fallback to DELETE with body
        let finalResponse = response;
        if (response.status === 405) {
          finalResponse = await fetch(`https://api.codingboss.in/inventory/delete-employee/`, {
            method: 'DELETE',
            headers: {
              'ngrok-skip-browser-warning': 'true',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: employeeId, employee_id: employeeId })
          });
        }

        if (!finalResponse.ok) {
          const err = await finalResponse.json().catch(() => ({}));
          throw new Error(err.message || err.detail || err.error || `Server error: ${finalResponse.status}`);
        }

        // Remove from local list immediately for responsive UI
        setUsers(prev => prev.filter(u => (u.id || u.employee_id || u.pk) !== employeeId));
        alert('Employee deleted successfully.');

      } catch (err) {
        console.error('Delete Employee Error:', err);
        alert(err.message || 'Failed to delete employee. Please try again.');
        // Reload users in case of failure to keep UI in sync with backend
        loadUsers();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 pt-[72px]">
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">
        <button
          onClick={() => {
            navigate('/manage-customers');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 text-blue-600 hover:text-blue-800 transition-colors mb-6 group"
        >
          <div className="w-8 h-8 rounded-lg bg-white border-2 border-blue-600/20 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
            <ChevronLeft size={16} strokeWidth={4} />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.3em]">BACK</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-start justify-between mb-4 gap-4 md:gap-8">
          <div>
            <div className="flex items-center gap-4 mb-2 md:mb-4">
              <Shield size={40} className="text-blue-600" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                EMPLOYEES
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Manage your employees and team accounts <br className="hidden md:block" />
              to keep your store up to date.
            </p>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap md:justify-end mt-4 md:mt-0">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 py-2.5 flex items-center gap-2 shadow-md transition-colors"
            >
              <UserPlus size={18} /> Add Employee
            </button>
          </div>
        </div>
        
        <div className="mt-5 mb-6 h-px bg-slate-200" />
      </div>

      <div className="max-w-4xl mx-auto px-4 w-full">
        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Shield size={56} className="mb-4 opacity-40" />
            <p className="text-lg font-bold text-gray-500">No employees found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {users.map((u, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-sm border-2 border-blue-200 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4 sm:px-6 py-4 sm:py-5 hover:shadow-md hover:border-blue-300 transition-all group mt-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full sm:w-auto">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0 bg-blue-50 border-2 border-blue-100 text-blue-600 shadow-sm group-hover:bg-blue-100 transition-colors">
                      <Shield size={24} className="sm:hidden" />
                      <Shield size={28} className="hidden sm:block" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-extrabold text-slate-800 text-[18px] sm:text-[20px] mb-1 leading-tight group-hover:text-blue-600 transition-colors truncate">{u.name || u.fullname || u.username || 'No Name'}</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-blue-50 text-blue-700 text-[11px] sm:text-[12px] font-bold px-2 sm:px-2.5 py-1 rounded-md flex items-center gap-1.5 shrink-0">
                          <Phone size={12} /> {u.mobile_number || u.mobile || u.phone || 'N/A'}
                        </span>
                        <span className="bg-green-50 text-green-700 text-[11px] sm:text-[12px] font-bold px-2 sm:px-2.5 py-1 rounded-md flex items-center gap-1.5 shrink-0 max-w-[200px] truncate">
                          <MapPin size={12} className="shrink-0" /> <span className="truncate">{u.address || u.business_address || 'N/A'}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end w-full sm:w-auto border-t sm:border-0 border-gray-100 pt-3 sm:pt-0 mt-1 sm:mt-0">
                  <button 
                    onClick={() => handleDelete(u.id || u.employee_id || u.pk)}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 p-3 sm:p-3.5 text-red-500 hover:text-white bg-red-50 hover:bg-red-500 rounded-xl transition-colors shadow-sm"
                    title="Delete Employee"
                  >
                    <Trash2 size={18} />
                    <span className="sm:hidden font-bold text-sm">Delete Employee</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>


      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-md rounded-[24px] shadow-2xl overflow-hidden my-8"
            >
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-5 flex justify-between items-center">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <UserPlus size={20} /> Create Employee
                </h2>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="p-6">
                <form onSubmit={handleAddUser} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Full Name</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <Shield size={18} className="text-blue-500 mr-3" />
                      <input 
                        type="text" 
                        required
                        placeholder="Employee Name"
                        className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-medium placeholder-gray-400"
                        value={formData.fullname}
                        onChange={(e) => setFormData({...formData, fullname: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Mobile Number</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <Phone size={18} className="text-blue-500 mr-3" />
                      <input 
                        type="tel" 
                        required
                        placeholder="Mobile Number"
                        className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-medium placeholder-gray-400"
                        value={formData.mobile}
                        onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Address</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <MapPin size={18} className="text-blue-500 mr-3" />
                      <input 
                        type="text" 
                        required
                        placeholder="Address"
                        className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-medium placeholder-gray-400"
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Assign Password</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus-within:border-blue-500 focus-within:bg-white transition-colors">
                      <Lock size={18} className="text-blue-500 mr-3" />
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required
                        placeholder="Password"
                        className="w-full bg-transparent outline-none text-gray-800 text-[15px] font-medium placeholder-gray-400"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-gray-400 hover:text-gray-600 ml-2 focus:outline-none"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <button 
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl h-[48px] transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold rounded-xl h-[48px] shadow-lg shadow-blue-500/30 transition-all active:scale-95"
                    >
                      {loading ? 'Creating...' : 'Create Employee'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageEmployees;
