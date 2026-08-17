import React, { useState, useEffect } from 'react';
import { Menu, X, LayoutGrid, ShieldCheck, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.jpeg';

const adminNavLinks = [
  { name: 'Home', path: '/' },
  { name: 'Orders', path: '/orders' },
  { name: 'Tokens', path: '/admin-tokens' },
  { name: 'Inventory', path: '/inventory' },
  { name: 'Voucher', path: '/admin-panel' },
  { name: 'Attendance', path: '/attendance' },
  { name: 'Fuel Report', path: '/fuel-report' },
  { name: 'Settings', path: '/settings' },
];

const employeeNavLinks = [
  { name: 'Home', path: '/', type: 'hybrid', hash: '#home' },
  { name: 'Categories', path: '/categories' },
  { name: 'Cart', path: '/cart' },
  { name: 'Token', path: '/token' },
  { name: 'Attendance', path: '/attendance' },
  { name: 'Fuel', path: '/fuel' },
  { name: 'Voucher', path: '/admin-panel' },
  { name: 'Profile', path: '/profile' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const userRole = localStorage.getItem('userRole');
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const isAdmin = userRole === 'Admin';

  // Admin can switch between Admin view and Employee view
  const [adminViewMode, setAdminViewMode] = useState(() => {
    return sessionStorage.getItem('adminViewMode') || 'admin';
  });

  const toggleAdminView = () => {
    const next = adminViewMode === 'admin' ? 'employee' : 'admin';
    setAdminViewMode(next);
    sessionStorage.setItem('adminViewMode', next);
    setIsOpen(false);
    navigate('/');
  };

  let navLinks = [];
  if (isAuthenticated) {
    if (isAdmin) {
      navLinks = adminViewMode === 'employee' ? employeeNavLinks : adminNavLinks;
    } else {
      navLinks = [
        { name: 'Home', path: '/', type: 'hybrid', hash: '#home' },
        { name: 'Categories', path: '/categories' },
        { name: 'Cart', path: '/cart' },
        { name: 'Token', path: '/token' },
      ];
      const isEmployee = [
        'employee', 'Employee', 'staff', 'Staff', 'STAFF', 'EMPLOYEE'
      ].includes(userRole);
      if (isEmployee) {
        navLinks.push({ name: 'Attendance', path: '/attendance' });
        navLinks.push({ name: 'Fuel', path: '/fuel' });
        navLinks.push({ name: 'Voucher', path: '/admin-panel' });
      }
      navLinks.push({ name: 'Profile', path: '/profile' });
    }
  } else {
    navLinks = [
      { name: 'Home', path: '/', type: 'hybrid', hash: '#home' },
    ];
  }

  const handleNavClick = (link) => {
    setIsOpen(false);

    const scrollToSection = (id) => {
      const sectionId = id.replace('#', '');
      const element = document.getElementById(sectionId);
      if (element) {
        const offset = 60;
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({ top: elementPosition - offset, behavior: 'smooth' });
      }
    };

    if (link.type === 'hybrid') {
      const isOnPrimaryPath = location.pathname === link.path;
      const isOnAltPath = link.altPath && location.pathname.startsWith(link.altPath);
      if (isOnPrimaryPath) {
        scrollToSection(link.hash);
      } else if (isOnAltPath) {
        scrollToSection(link.altHash);
      } else {
        navigate(link.path);
        setTimeout(() => scrollToSection(link.hash), 300);
      }
    } else {
      navigate(link.path);
    }
  };

  if (location.pathname === '/login') return null;

  return (
    <nav className="fixed w-full z-50 transition-all duration-500 bg-white py-3 border-b border-slate-100 shadow-sm">
      <div className="w-full px-4 md:px-8 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center group cursor-pointer">
          <img
            src={logo}
            alt="Manoj Steels Logo"
            title="MANOJ STEELS"
            className="h-10 w-auto object-contain transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <button
                key={link.name}
                onClick={() => handleNavClick(link)}
                className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all pb-1 border-b-2 ${
                  isActive
                    ? 'text-blue-600 border-blue-600'
                    : 'text-industrial-accent border-transparent hover:text-industrial-accent/70'
                }`}
              >
                {link.name}
              </button>
            );
          })}

          {/* Admin View Toggle (One-way to Employee) */}
          {isAdmin && adminViewMode === 'admin' && (
            <button
              onClick={toggleAdminView}
              title="Switch to Employee Panel"
              className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-50 border-2 border-blue-400 text-blue-700 hover:bg-blue-100 hover:scale-110 transition-all shadow-sm group"
            >
              <ChevronRight size={18} strokeWidth={3} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}

          {!isAuthenticated && (
            <Link
              to="/login"
              className="bg-blue-600 text-white font-bold text-[12px] px-6 py-2 rounded-full hover:bg-blue-700 transition-colors uppercase tracking-widest shadow-sm"
            >
              Login
            </Link>
          )}
        </div>

        <button
          className="lg:hidden text-industrial-accent"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-[60] lg:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="absolute top-full right-4 mt-2 w-64 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-2xl z-[70] lg:hidden overflow-hidden"
            >
              <div className="flex flex-col p-2">
                {/* Admin Switch Banner (mobile) - One way */}
                {isAdmin && adminViewMode === 'admin' && (
                  <button
                    onClick={toggleAdminView}
                    className="w-full flex items-center justify-between px-5 py-3 text-[11px] font-black uppercase tracking-widest rounded-xl mb-1 transition-all border-2 bg-blue-50 border-blue-300 text-blue-700 group"
                  >
                    <span className="flex items-center gap-2"><LayoutGrid size={14} /> Employee Panel</span>
                    <ChevronRight size={16} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                )}

                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <button
                      key={link.name}
                      onClick={() => handleNavClick(link)}
                      className={`w-full text-left px-6 py-4 text-sm font-black transition-all uppercase tracking-widest border-b border-slate-100 last:border-b-0 flex items-center justify-between group ${
                        isActive ? 'text-blue-600 bg-blue-50/50' : 'text-industrial-accent/90 hover:bg-industrial-accent/5'
                      }`}
                    >
                      <span>{link.name}</span>
                      <div className={`w-1.5 h-1.5 rounded-full transition-transform ${
                        isActive ? 'bg-blue-600 scale-100' : 'bg-industrial-accent scale-0 group-hover:scale-100'
                      }`} />
                    </button>
                  );
                })}
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-left px-6 py-4 text-sm font-black transition-all uppercase tracking-widest text-blue-600 hover:bg-blue-50"
                  >
                    Login
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
