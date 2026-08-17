import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import steelBg from '../../assets/final bg steels.png';
import ultraTechBg from '../../assets/ultra tech bg.png';
import soilBg from '../../assets/soil bg.jpeg';
import cementProductsBg from '../../assets/cement products.png';
import blockAndBricksBg from '../../assets/blcok and bricks .png';
import cementssssBg from '../../assets/cementssss.png';


const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.25 } },
};
const lineVariant = {
  hidden: { opacity: 0, y: 55, skewY: 3 },
  show:   { opacity: 1, y: 0,  skewY: 0, transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] } },
};

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const slides = [
    { 
      type: 'image', 
      src: steelBg,
      badge: 'Explore Product',
      heading: ['Superior', 'TMT Bars', 'For Safety'],
      desc: 'High-quality TMT bars designed to give your structures maximum earthquake resistance and exceptional durability.',
      align: 'left'
    },
    {
      type: 'image',
      src: ultraTechBg,
      badge: 'Ultra Tech',
      heading: ['The Engineers', 'Choice'],
      desc: 'Premium quality cement for unmatched strength and durability.',
      align: 'right'
    },
    {
      type: 'image',
      src: soilBg,
      badge: 'Quality Materials',
      heading: ['Premium', 'Soil & Sand', 'Supplies'],
      desc: 'High-grade soil and aggregate materials for all your construction needs.',
      align: 'left'
    },
    {
      type: 'image',
      src: cementProductsBg,
      badge: 'Cement Products',
      heading: ['Premium', 'Cement', 'Products'],
      desc: 'Wide range of top-quality cement products for every construction requirement — from foundations to finishing.',
      align: 'right'
    },
    {
      type: 'image',
      src: blockAndBricksBg,
      badge: 'Building Blocks',
      heading: ['Strong', 'Blocks & Bricks'],
      desc: 'High-quality building blocks and bricks for robust and durable construction.',
      align: 'left'
    },
    {
      type: 'image',
      src: cementssssBg,
      badge: 'Cements',
      heading: ['Top', 'Quality', 'Cements'],
      desc: 'The best quality cements for all your construction and building needs.',
      align: 'center'
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (isHovered) return;
    const timer = setTimeout(() => {
      nextSlide();
    }, 3500);
    return () => clearTimeout(timer);
  }, [currentSlide, isHovered]);

  const slideVariants = {
    enter: { x: '100%' },
    center: { x: 0 },
    exit: { x: '-100%' }
  };

  const getAlignClasses = (align) => {
    switch (align) {
      case 'center': return 'items-center text-center mx-auto';
      case 'right': return 'items-end text-right ml-auto';
      case 'left':
      default: return 'items-start text-left mr-auto';
    }
  };

  const getFlexJustify = (align) => {
    switch (align) {
      case 'center': return 'justify-center';
      case 'right': return 'justify-end';
      case 'left':
      default: return 'justify-start';
    }
  };

  return (
    <>
    <section
      id="home"
      className="relative w-full bg-white overflow-hidden mt-[65px]"
      style={{ height: 'clamp(250px, 42vw, 520px)' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Images Container */}
      <div className="absolute inset-0 w-full h-full">
        <AnimatePresence initial={false}>
          <motion.img
            key={currentSlide}
            src={slides[currentSlide].src}
            alt={`Slide ${currentSlide}`}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-fill"
          />
        </AnimatePresence>
      </div>

      {/* Navigation Arrows */}
      <div className="absolute inset-0 z-20 flex items-center justify-between px-4 sm:px-8 pointer-events-none">
        <button 
          onClick={prevSlide}
          className="pointer-events-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 text-white flex items-center justify-center transition-all hover:scale-105"
        >
          <ChevronLeft size={24} strokeWidth={1.5} />
        </button>
        <button 
          onClick={nextSlide}
          className="pointer-events-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 text-white flex items-center justify-center transition-all hover:scale-105"
        >
          <ChevronRight size={24} strokeWidth={1.5} />
        </button>
      </div>




    </section>

      {/* Scroll Indicator (Replaces the space previously taken by the marquee) */}
      <div className="w-full flex flex-col items-center justify-center py-8 bg-white border-b border-gray-50">
        <span className="text-[9px] font-extrabold tracking-[0.4em] text-[#8fa3b0] mb-2 uppercase ml-1">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown size={20} className="text-[#3b82f6] stroke-[3]" />
        </motion.div>
      </div>
    </>
  );
};

export default Hero;
