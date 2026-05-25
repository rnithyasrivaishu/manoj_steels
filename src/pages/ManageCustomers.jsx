import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, UserPlus, Users, Trash2, User, Phone, MapPin, Lock, Eye, EyeOff, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ManageCustomers = () => {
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
      const response = await fetch('https://api.codingboss.in/inventory/get-customers/', {
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setUsers(Array.isArray(data) ? data : (data.customers || data.results || []));
    } catch (err) {
      console.error('Failed to load customers:', err);
      alert('Failed to load customers. Please check your connection.');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!formData.fullname || !formData.mobile || !formData.address || !formData.password) {
      alert("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('https://api.codingboss.in/inventory/party-customers/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          name: formData.fullname.trim(),
          full_name: formData.fullname.trim(),
          customer_name: formData.fullname.trim(), // Added field based on backend schema
          
          // Sending phone under all common field names
          phone: formData.mobile.trim(),
          mobile: formData.mobile.trim(),
          mobile_number: formData.mobile.trim(),
          phone_number: formData.mobile.trim(),
          customer_phone: formData.mobile.trim(), // Added field based on backend schema
          
          address: formData.address.trim(),
          password: formData.password.trim(),
          role: 'customer',
          username: formData.mobile.trim(), 
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        let errorMessage = `Server error: ${response.status}`;
        if (err.detail) {
           errorMessage = err.detail;
        } else if (err.message) {
           errorMessage = err.message;
        } else if (Object.keys(err).length > 0) {
           errorMessage = Object.entries(err)
             .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(' ') : errors}`)
             .join('\n');
        }
        throw new Error(errorMessage);
      }
      
      alert("Customer created successfully!");
      setFormData({ fullname: '', mobile: '', address: '', password: '' });
      setShowAddModal(false);
      loadUsers();
    } catch (err) {
      console.error('Create Customer Error:', err);
      alert(err.message || 'Failed to create customer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (customerId, phone) => {
    if (!customerId && !phone) {
      alert('Error: Cannot delete customer. ID or Phone is missing.');
      return;
    }

    if (window.confirm("Are you sure you want to delete this customer?")) {
      try {
        const response = await fetch(`https://api.codingboss.in/inventory/delete-customer/`, {
          method: 'POST',
          headers: {
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            id: customerId,
            customer_id: customerId,
            user_id: customerId,
            phone: phone,
            mobile: phone
          })
        });

        let finalResponse = response;
        if (response.status === 405) {
          finalResponse = await fetch(`https://api.codingboss.in/inventory/delete-customer/`, {
            method: 'DELETE',
            headers: {
              'ngrok-skip-browser-warning': 'true',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
              id: customerId, 
              customer_id: customerId,
              phone: phone,
              mobile: phone
            })
          });
        }

        if (!finalResponse.ok) {
          const err = await finalResponse.json().catch(() => ({}));
          throw new Error(err.message || err.detail || err.error || `Server error: ${finalResponse.status}`);
        }

        alert('Customer deleted successfully.');
        loadUsers();

      } catch (err) {
        console.error('Delete Customer Error:', err);
        alert(err.message || 'Failed to delete customer. Please try again.');
        loadUsers();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 pt-[72px]">
      <div className="px-4 md:px-6 pt-6 pb-4 w-full">
        <button
          onClick={() => {
            navigate('/admin-panel');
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
              <Users size={40} className="text-blue-600" />
              <h1 className="text-[28px] font-display font-extrabold text-blue-600 leading-none tracking-tight">
                CUSTOMERS
              </h1>
            </div>
            <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest text-justify md:text-left">
              Manage your customers and user accounts <br className="hidden md:block" />
              to keep your store up to date.
            </p>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap md:justify-end mt-4 md:mt-0">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 py-2.5 flex items-center gap-2 shadow-md transition-colors"
            >
              <UserPlus size={18} /> Add Customer
            </button>
          </div>
        </div>
        
        <div className="mt-5 mb-6 h-px bg-slate-200" />
      </div>

      <div className="max-w-4xl mx-auto px-4 w-full">
        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Users size={56} className="mb-4 opacity-40" />
            <p className="text-lg font-bold text-gray-500">No customers found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {users.map((u, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-sm border-2 border-blue-200 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4 sm:px-6 py-4 sm:py-5 hover:shadow-md hover:border-blue-300 transition-all group mt-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full sm:w-auto">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0 bg-blue-50 border-2 border-blue-100 text-blue-600 shadow-sm group-hover:bg-blue-100 transition-colors">
                      <User size={24} className="sm:hidden" />
                      <User size={28} className="hidden sm:block" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-extrabold text-slate-800 text-[18px] sm:text-[20px] mb-1 leading-tight group-hover:text-blue-600 transition-colors truncate">{u.customer_name || u.name || u.fullname || u.username || 'No Name'}</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-blue-50 text-blue-700 text-[11px] sm:text-[12px] font-bold px-2 sm:px-2.5 py-1 rounded-md flex items-center gap-1.5 shrink-0">
                          <Phone size={12} /> {u.customer_phone || u.mobile_number || u.mobile || u.phone || 'N/A'}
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
                    onClick={() => handleDelete(u.id || u.customer_id || u.pk, u.mobile || u.phone || u.customer_phone || u.mobile_number)}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 p-3 sm:p-3.5 text-red-500 hover:text-white bg-red-50 hover:bg-red-500 rounded-xl transition-colors shadow-sm"
                    title="Delete Customer"
                  >
                    <Trash2 size={18} />
                    <span className="sm:hidden font-bold text-sm">Delete Customer</span>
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
                  <UserPlus size={20} /> Create Customer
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
                      <User size={18} className="text-blue-500 mr-3" />
                      <input 
                        type="text" 
                        required
                        placeholder="Customer Name"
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
                    <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Business Address</label>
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
                      {loading ? 'Creating...' : 'Create Customer'}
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

export default ManageCustomers;

