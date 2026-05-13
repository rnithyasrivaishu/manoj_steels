import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const Hero = () => {
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-background">
      {/* Background Decorative Element */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-industrial-accent/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-4 md:px-6 relative z-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <div className="flex justify-center mb-8">
              <span className="px-5 py-2 text-[10px] font-black tracking-[0.4em] text-industrial-accent uppercase bg-industrial-accent/10 border border-industrial-accent/30 rounded-full backdrop-blur-sm">
                Industry Excellence Redefined
              </span>
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold text-industrial-gray leading-[0.85] mb-16 tracking-tighter uppercase">
              Build your <br />
              <span className="text-industrial-accent">dream home with us</span>
            </h1>
            
            <p className="text-gray-500 text-lg md:text-2xl mb-12 max-w-3xl mx-auto leading-relaxed font-light">
              Providing premium industrial-grade steel and structural solutions for the most ambitious architectural projects worldwide.
            </p>

          </motion.div>
        </div>
      </div>

      {/* Simple Scroll Indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-20 cursor-pointer"
        onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
      >
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.5em] rotate-0">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="text-industrial-accent"
        >
          <ChevronDown size={20} strokeWidth={3} />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
