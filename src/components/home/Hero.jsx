import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import hero1 from '../../assets/hero1.png';

const Hero = () => {
  return (
    <section id="home" className="relative min-h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Part with Single Static Image */}
      <div className="relative h-[65vh] md:h-[75vh] w-full overflow-hidden flex items-center justify-center pt-32 bg-slate-900">

        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/25 z-10" /> {/* Dark Overlay */}
          <img 
            src={hero1} 
            alt="Premium Steel Solutions" 
            className="w-full h-full object-cover"
          />

        </div>


        <div className="container mx-auto px-4 md:px-6 relative z-20 text-center">
          <div>
            <div className="flex justify-center mb-6">
              <span className="px-6 py-2 text-[10px] font-black tracking-[0.4em] text-white uppercase bg-white/10 border border-white/20 rounded-full backdrop-blur-md">
                Industry Excellence Redefined
              </span>
            </div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-display font-extrabold text-white leading-[1.1] mb-6 tracking-wide uppercase drop-shadow-2xl"
              style={{
                textShadow: "-2px -2px 0 #3b82f6, 2px -2px 0 #3b82f6, -2px 2px 0 #3b82f6, 2px 2px 0 #3b82f6, 0px 2px 0 #3b82f6, 2px 0px 0 #3b82f6, 0px -2px 0 #3b82f6, -2px 0px 0 #3b82f6, 0px 0px 20px rgba(59, 130, 246, 0.4)"
              }}
            >
              Build your<br />dream home with us
            </motion.h1>
          </div>
        </div>
      </div>

      {/* Bottom Part with White Background */}
      <div className="flex-1 container mx-auto px-4 md:px-6 relative z-20 pt-8 pb-20 flex flex-col items-center justify-start text-center">
        <div className="max-w-4xl">
          <p className="text-blue-600 text-lg md:text-2xl mb-4 max-w-3xl mx-auto leading-relaxed font-light">
            Providing premium industrial-grade steel and structural solutions for the most ambitious architectural projects worldwide.
          </p>
        </div>
      </div>

      {/* Simple Scroll Indicator */}
      <div 
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-20 cursor-pointer"
        onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
      >
        <span className="text-[10px] font-black text-industrial-accent uppercase tracking-[0.5em]">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="text-industrial-accent"
        >
          <ChevronDown size={24} strokeWidth={3} />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;

