import React from 'react';
import { Instagram, Mail, MapPin, Phone, ArrowUpRight, ShieldCheck, Truck, Award, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.jpeg';
import appMockup from '../../assets/app_mockup.png';
import scroll1 from '../../assets/scroll 1.png';
import scroll2 from '../../assets/scroll 2.png';
import scroll3 from '../../assets/scroll 3.png';
import scroll4 from '../../assets/scroll 4.png';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const whyUs = [
    { icon: <Award size={15} color="#60a5fa" />, title: '35+ Years Trust', desc: 'Serving builders & contractors since 1990' },
    { icon: <Headphones size={15} color="#60a5fa" />, title: '24/7 Support', desc: 'Always available for your queries' },
  ];

  return (
    <div className="flex flex-col">
      {/* Brand Logo Marquee Strip */}
      <div className="w-full bg-white border-t border-b border-gray-100 overflow-hidden" style={{ paddingTop: '10px', paddingBottom: '10px' }}>
        <style>{`
          @keyframes marquee-scroll {
            0%   { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .logo-marquee-track {
            display: flex;
            width: max-content;
            animation: marquee-scroll 18s linear infinite;
          }
          .logo-marquee-track:hover {
            animation-play-state: paused;
          }
        `}</style>
        <div className="logo-marquee-track">
          {[scroll1, scroll2, scroll3, scroll4, scroll1, scroll2, scroll3, scroll4].map((logo, i) => (
            <div
              key={i}
              className="flex items-center justify-center mx-10 md:mx-16"
              style={{ minWidth: '160px' }}
            >
              <img
                src={logo}
                alt={`Brand logo ${(i % 4) + 1}`}
                style={{
                  height: 'clamp(60px, 8vw, 110px)',
                  width: 'auto',
                  maxWidth: '220px',
                  objectFit: 'contain',
                  filter: 'grayscale(20%)',
                  transition: 'filter 0.3s ease, transform 0.3s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.filter = 'grayscale(0%)'; e.currentTarget.style.transform = 'scale(1.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.filter = 'grayscale(20%)'; e.currentTarget.style.transform = 'scale(1)'; }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* App Download Banner */}
      <div className="w-full bg-white py-12 px-6 lg:px-20 border-t border-gray-100">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
          {/* Left Side: Phones Mockup */}
          <div className="flex-1 flex justify-center relative">
            <img 
              src={appMockup} 
              alt="Manoj Steels App Mockup" 
              className="max-w-[300px] md:max-w-[380px] w-full h-auto drop-shadow-2xl hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Right Side: Content */}
          <div className="flex-1 flex flex-col gap-4 text-center md:text-left">
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#1E1E1E]">Get Manoj Steels App</h2>
            <p className="text-gray-600 text-lg md:text-xl font-medium max-w-md mx-auto md:mx-0">
              Search for products, manage orders and connect with us on the go!
            </p>

            {/* Input & Button */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4 max-w-md mx-auto md:mx-0">
              <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden flex-1 bg-white focus-within:border-[#1565C0] transition-colors">
                <span className="px-4 py-3 bg-gray-50 text-gray-700 font-bold border-r-2 border-gray-200">+91</span>
                <input 
                  type="text" 
                  placeholder="Enter Mobile Number" 
                  className="w-full px-4 py-3 outline-none text-gray-800 font-semibold placeholder:text-gray-400 placeholder:font-medium"
                />
              </div>
              <button className="bg-[#1565C0] hover:bg-[#1a3a8f] text-white font-extrabold px-8 py-3 rounded-lg transition-colors whitespace-nowrap shadow-lg shadow-blue-500/30">
                SEND ME THE LINK
              </button>
            </div>

            <p className="text-gray-400 font-medium mt-2 text-sm">
              We will send you a link, open it on your phone to download the App
            </p>

            {/* Play Store Badge */}
            <div className="mt-4 flex justify-center md:justify-start">
              <a href="#" className="inline-block transition-transform hover:scale-105 active:scale-95">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" 
                  alt="Get it on Google Play" 
                  className="h-[50px]"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

    <footer
      id="support"
      style={{
        background: 'linear-gradient(135deg, #0d2257 0%, #1565C0 60%, #1a3a8f 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative glows */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{
          position: 'absolute', top: '-80px', right: '-80px',
          width: '300px', height: '300px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', left: '10%',
          width: '250px', height: '250px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(96,165,250,0.06) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
        }} />
      </div>

      <div style={{ position: 'relative', width: '100%', maxWidth: '1300px', margin: '0 auto', boxSizing: 'border-box', padding: '44px 32px 24px' }}>

        {/* ── 4-Column Grid ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1.2fr 1.2fr 0.8fr',
          gap: '24px',
          marginBottom: '32px',
          alignItems: 'start',
          width: '100%',
        }}
          className="footer-grid"
        >

          {/* ── Col 1: About / Brand ── */}
          <div>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', marginBottom: '14px' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: '#fff', padding: '3px', flexShrink: 0,
                boxShadow: '0 4px 16px rgba(0,0,0,0.22)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
              }}>
                <img src={logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 900, fontSize: '17px', color: '#fff', lineHeight: 1.1 }}>
                  MANOJ STEELS
                </div>
                <div style={{ fontSize: '9px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.28em', textTransform: 'uppercase', marginTop: '3px' }}>
                  Industry Leaders
                </div>
              </div>
            </Link>

            <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, margin: '0 0 16px', fontWeight: 400 }}>
              Premium-grade building materials for infrastructure across Tamil Nadu. Trusted by builders since 1990.
            </p>

            <a
              href="https://www.instagram.com/ananthcements?igsh=MTg2dW9tZXFudm03NQ=="
              target="_blank" rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '7px',
                background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.13)',
                borderRadius: '10px', padding: '7px 14px',
                fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.7)',
                textDecoration: 'none', transition: 'all 0.2s',
              }}
              onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; e.currentTarget.style.color = '#fff'; }}
              onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
            >
              <Instagram size={14} /> Instagram <ArrowUpRight size={12} style={{ opacity: 0.55 }} />
            </a>
          </div>

          {/* ── Col 2: Headquarters ── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <div style={{ width: '3px', height: '16px', borderRadius: '2px', background: '#60a5fa' }} />
              <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.22em', textTransform: 'uppercase' }}>
                Headquarters
              </span>
            </div>

            <div style={{ display: 'flex', gap: '11px', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
                background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <MapPin size={14} color="#60a5fa" />
              </div>
              <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.58)', lineHeight: 1.8, margin: 0, fontWeight: 500 }}>
                201, Sathy Aathani Main Road,<br />
                T N Palayam,<br />
                Gobi — 638506
              </p>
            </div>

            <div style={{ display: 'flex', gap: '11px', alignItems: 'center' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
                background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Mail size={14} color="#60a5fa" />
              </div>
              <a href="mailto:abms@gmail.com"
                style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.62)', fontWeight: 600, textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={e => e.currentTarget.style.color = '#fff'}
                onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.62)'}
              >
                mailtoabms@gmail.com
              </a>
            </div>
          </div>

          {/* ── Col 3: Contact Directory ── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <div style={{ width: '3px', height: '16px', borderRadius: '2px', background: '#60a5fa' }} />
              <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.22em', textTransform: 'uppercase' }}>
                Contact
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { label: 'Office Desk', numbers: ['70944 88447', '81244 88447', '04285 - 299055'] },
                { label: 'Ananthan', numbers: ['93454 76444', '96006 12632'] },
                { label: 'Manoj Kumar', numbers: ['93644 76444', '99944 88447'] },
              ].map(({ label, numbers }) => (
                <div key={label} style={{ display: 'flex', gap: '11px', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
                    background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px',
                  }}>
                    <Phone size={14} color="#60a5fa" />
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'rgba(255,255,255,0.88)', marginBottom: '3px' }}>
                      {label}
                    </div>
                    {numbers.map(num => (
                      <a key={num} href={`tel:${num.replace(/[\s-]/g, '')}`}
                        style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.52)', fontWeight: 500, textDecoration: 'none', lineHeight: 1.7, transition: 'color 0.2s' }}
                        onMouseOver={e => e.currentTarget.style.color = '#60a5fa'}
                        onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.52)'}
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Col 4: Business Hours ── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <div style={{ width: '3px', height: '16px', borderRadius: '2px', background: '#60a5fa' }} />
              <span style={{ fontSize: '10px', fontWeight: 800, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.22em', textTransform: 'uppercase' }}>
                Why Choose Us
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {whyUs.map(({ icon, title, desc }) => (
                <div key={title} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0,
                    background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.22)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {icon}
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: 'rgba(255,255,255,0.9)', marginBottom: '2px', lineHeight: 1.3 }}>{title}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', fontWeight: 400, lineHeight: 1.5 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ── Bottom Bar ── */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.09)',
          paddingTop: '18px',
          display: 'flex', flexWrap: 'wrap',
          alignItems: 'center', justifyContent: 'space-between', gap: '10px',
        }}>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>
            © {currentYear}{' '}
            <span style={{ color: 'rgba(255,255,255,0.55)', fontWeight: 700 }}>Manoj Steels</span>
            . All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Link to="/privacy-policy"
              style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontWeight: 600, textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={e => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}
              onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
            >
              Privacy Policy
            </Link>
            <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'inline-block' }} />
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>Terms of Service</span>
          </div>
        </div>

      </div>

      {/* Responsive grid override */}
      <style>{`
        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 540px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
    </div>
  );
};

export default Footer;
