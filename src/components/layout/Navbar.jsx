import React, { useState, useEffect } from 'react';
import { Menu, X, PhoneCall, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.jpeg';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/', type: 'hybrid', hash: '#home' },
    { name: 'Categories', path: '/categories' },
    { name: 'Invoice', path: '/invoice' },
  ];

  const handleNavClick = (link) => {
    setIsOpen(false);
    
    // Smooth scroll to top/section logic
    const scrollToSection = (id) => {
      const sectionId = id.replace('#', '');
      const element = document.getElementById(sectionId);
      
      if (element) {
        const offset = 60; // Adjusted for sleek navbar height
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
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
        // Wait for page transition then scroll
        setTimeout(() => scrollToSection(link.hash), 300);
      }
    } else {
      navigate(link.path);
    }
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 bg-white py-3 border-b border-slate-100 shadow-sm`}>
      <div className="container mx-auto px-4 md:px-6 flex justify-between items-center">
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
        <div className="hidden lg:flex items-center gap-10">
          {navLinks.map((link) => (
            <button 
              key={link.name} 
              onClick={() => handleNavClick(link)}
              className="text-[11px] font-black uppercase tracking-[0.2em] transition-all hover:text-industrial-accent/70 text-industrial-accent"
            >
              {link.name}
            </button>
          ))}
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
            {/* Transparent Backdrop to close on click outside */}
            <div 
              className="fixed inset-0 z-[60] lg:hidden" 
              onClick={() => setIsOpen(false)}
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute top-full right-4 mt-2 w-64 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-2xl z-[70] lg:hidden overflow-hidden"
            >
              <div className="flex flex-col p-2">
                {navLinks.map((link, idx) => (
                  <button 
                    key={link.name} 
                    onClick={() => handleNavClick(link)}
                    className="w-full text-left px-6 py-4 text-sm font-black text-industrial-accent/90 hover:bg-industrial-accent/5 transition-all uppercase tracking-widest border-b border-slate-100 last:border-b-0 flex items-center justify-between group"
                  >
                    <span>{link.name}</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-industrial-accent scale-0 group-hover:scale-100 transition-transform" />
                  </button>
                ))}
                
              </div>
            </motion.div>

          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
