import React, { useState, useEffect } from 'react';
import { Menu, X, PhoneCall, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.jpeg';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/', type: 'hybrid', hash: '#home' },
    { name: 'Categories', path: '/', type: 'hybrid', hash: '#categories', altPath: '/category', altHash: '#product-hero' },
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
    <nav className={`fixed w-full z-50 transition-all duration-500 bg-industrial-accent py-3 border-b border-industrial-accentDark shadow-lg`}>
      <div className="container mx-auto px-4 md:px-6 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center group cursor-pointer">
          <img 
            src={logo} 
            alt="Manoj Steels Logo" 
            className="h-10 w-auto object-contain transition-transform duration-500 group-hover:scale-110" 
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-10">
          {navLinks.map((link) => (
            <button 
              key={link.name} 
              onClick={() => handleNavClick(link)}
              className="text-[11px] font-black uppercase tracking-[0.2em] transition-all hover:text-white/70 text-white"
            >
              {link.name}
            </button>
          ))}
        </div>


        <button 
          className="lg:hidden text-white"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-industrial-accent border-b border-industrial-accentDark overflow-hidden shadow-xl"
          >
            <div className="flex flex-col p-8 gap-8">
              {navLinks.map((link) => (
                <button 
                  key={link.name} 
                  onClick={() => handleNavClick(link)}
                  className="text-left text-2xl font-display font-black text-white hover:text-white/70 transition-colors uppercase tracking-tight"
                >
                  {link.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
