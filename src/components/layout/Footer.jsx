import React from 'react';
import { Instagram, Youtube, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.jpeg';

const Footer = () => {
  return (
    <footer id="support" className="bg-industrial-accent pt-10 pb-6 border-t border-industrial-accentDark">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-6">
          {/* Brand Info */}
          <div className="lg:col-span-6 space-y-4">
            <Link to="/" className="flex items-center gap-3 group">
              <img 
                src={logo} 
                alt="Logo" 
                className="w-10 h-10 object-contain rounded-xl shadow-lg shadow-industrial-accent/10" 
              />
              <div className="flex flex-col leading-none">
                <span className="text-white font-display font-black text-xl tracking-tighter">MANOJ STEELS</span>
                <span className="text-white/70 text-[9px] font-black tracking-[0.3em] uppercase">Industry Leaders</span>
              </div>
            </Link>
            <p className="text-white/80 text-sm font-light leading-relaxed max-w-md">
              The benchmark for industrial structural integrity. Sourcing and delivering premium grade building materials for global infrastructure.
            </p>
          </div>

          {/* Global Contact */}
          <div className="lg:col-span-6">
            <h4 className="text-white text-[9px] font-black uppercase tracking-[0.4em] mb-6">Headquarters</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0">
                  <MapPin size={16} />
                </div>
                <p className="text-white/80 text-xs leading-relaxed">
                  201, Sakthi Athani Main Road,<br />
                  T.N. Palayam, GOBI 638506
                </p>
              </li>
              <li className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0">
                  <Phone size={16} />
                </div>
                <span className="text-white font-bold tracking-tight text-sm">+91 99944 88447, 93644 76444</span>
              </li>
              <li className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0">
                  <Mail size={16} />
                </div>
                <span className="text-white font-bold tracking-tight text-sm">manojsteels.tnp@gmail.com</span>
              </li>
              <li className="flex items-center gap-4">
                <a 
                  href="https://www.instagram.com/ananthcements?igsh=MTg2dW9tZXFudm03NQ=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 group-hover:bg-white group-hover:text-industrial-accent transition-all duration-300">
                    <Instagram size={16} />
                  </div>
                  <span className="text-white font-bold tracking-tight text-sm">Instagram</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-white/20 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[9px] text-white/60 font-black uppercase tracking-[0.2em] text-center md:text-left">
            © {new Date().getFullYear()} MANOJ STEELS / INFRASTRUCTURE DIVISION / ALL RIGHTS RESERVED
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
