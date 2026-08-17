import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, PhoneOff, Phone, ShieldCheck, Mic } from 'lucide-react';

const AVATAR_URL =
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80&fit=crop&crop=face';

const getTamilResponse = (input) => {
  const lower = input.toLowerCase();
  if (lower.includes('சிமெண்ட்') || lower.includes('cement')) {
    return 'எங்களிடம் அல்ட்ராடெக், ராம்கோ, செட்டிநாடு போன்ற சிறந்த சிமெண்ட் வகைகள் உள்ளன.';
  }
  if (lower.includes('கம்பி') || lower.includes('tmt') || lower.includes('steel')) {
    return 'எங்களிடம் ஜே.எஸ்.டபிள்யூ, அக்னி, எம்.எஸ் லைப் போன்ற தரமான டி.எம்.டி கம்பிகள் உள்ளன.';
  }
  if (lower.includes('விலை') || lower.includes('price') || lower.includes('cost')) {
    return 'பொருட்களின் தற்போதைய விலையை அறிய, எங்கள் இணையதளத்தில் பொருட்களை பார்க்கவும் அல்லது எங்களை தொடர்பு கொள்ளவும்.';
  }
  if (lower.includes('டெலிவரி') || lower.includes('delivery')) {
    return 'நாங்கள் தமிழ்நாடு முழுவதும் விரைவான டெலிவரி செய்கிறோம்.';
  }
  return 'மனோஜ் ஸ்டீல்ஸ் கட்டுமானப் பொருட்களுக்கான சிறந்த ஆன்லைன் தளம். தரமான பொருட்கள் சரியான விலையில் கிடைக்கும்.';
};

const SupportCallPopup = () => {
  const [callState, setCallState] = useState('hidden'); // hidden, incoming, connecting, minimized

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    if (!isAuthenticated) {
      const t = setTimeout(() => setCallState('incoming'), 700);
      return () => clearTimeout(t);
    } else {
      const shown = sessionStorage.getItem('callPopupShown');
      if (!shown) {
        const t = setTimeout(() => {
          setCallState('incoming');
          sessionStorage.setItem('callPopupShown', 'true');
        }, 700);
        return () => clearTimeout(t);
      } else {
        setCallState('minimized');
      }
    }
  }, []);

  const handleDecline = () => {
    setCallState('minimized');
  };

  const handleAccept = () => {
    setCallState('connecting');

    const speakTamil = (text, onEnd) => {
      if (!('speechSynthesis' in window)) return;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ta-IN';
      utterance.rate = 0.9;
      if (onEnd) utterance.onend = onEnd;
      window.speechSynthesis.speak(utterance);
    };

    const listenTamil = (onResult) => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setCallState('minimized');
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.lang = 'ta-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        onResult(event.results[0][0].transcript);
      };

      recognition.onerror = () => {
        speakTamil('மன்னிக்கவும், எனக்கு சரியாக கேட்கவில்லை.', () => setCallState('minimized'));
      };

      recognition.start();
    };

    setTimeout(() => {
      speakTamil('வணக்கம், நான் எம்.எஸ் ஹெல்ப்பர் பேசுகிறேன். மனோஜ் ஸ்டீல்ஸ்க்கு உங்களை வரவேற்கிறோம். நீங்கள் என்ன தேடுகிறீர்கள்?', () => {
        listenTamil((transcript) => {
          const response = getTamilResponse(transcript);
          speakTamil(response, () => {
            setCallState('minimized');
          });
        });
      });
    }, 500);
  };

  return (
    <>
      <AnimatePresence>
        {(callState === 'incoming' || callState === 'connecting') && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.88 }}
            transition={{ type: 'spring', damping: 22, stiffness: 250 }}
            className="fixed bottom-28 right-5 z-[10000] w-[280px] rounded-[32px] overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="relative bg-[#01206D] px-6 pt-6 pb-16">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={AVATAR_URL} alt="Support" className="w-10 h-10 rounded-full object-cover border-2 border-white/30" />
                  <div>
                    <p className="text-white font-bold text-[14px] leading-tight">Talk to MS Helper</p>
                    <p className="text-blue-200 text-[11px]">Support</p>
                  </div>
                </div>
                <button
                  onClick={handleDecline}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <X size={16} className="text-white" />
                </button>
              </div>

              {/* Big avatar */}
              <div className="absolute left-1/2 -translate-x-1/2 -bottom-14 z-10">
                <motion.div
                  animate={callState === 'incoming' ? { boxShadow: ['0 0 0 0px rgba(1,32,109,0.4)', '0 0 0 16px rgba(1,32,109,0)', '0 0 0 0px rgba(1,32,109,0)'] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-28 h-28 rounded-full border-4 border-white overflow-hidden"
                >
                  <img src={AVATAR_URL} alt="MS Helper" className="w-full h-full object-cover" />
                </motion.div>
              </div>
            </div>

            {/* Body */}
            <div className="bg-white pt-16 pb-8 px-6 flex flex-col items-center gap-3">
              <div className="flex items-center gap-2">
                <p className="text-[#1E1E1E] font-extrabold text-[22px]">MS Helper</p>
                <ShieldCheck size={20} className="text-[#01206D]" fill="#dbeafe" />
              </div>
              <p className="text-gray-400 text-[13px] font-semibold -mt-2">Manoj Steels</p>

              {/* Status tag */}
              <div className={`flex items-center gap-1.5 ${callState === 'connecting' ? 'bg-orange-50 border-orange-200' : 'bg-blue-50 border-[#01206D]/20'} border rounded-full px-4 py-1.5 mt-2`}>
                {callState === 'incoming' && <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />}
                <span className={`${callState === 'connecting' ? 'text-orange-500' : 'text-[#01206D]'} font-bold text-[11px] uppercase tracking-widest`}>
                  {callState === 'incoming' ? 'Incoming Call' : 'Connecting...'}
                </span>
              </div>

              {/* Dots */}
              <div className="flex gap-2 my-2 min-h-[16px]">
                {callState === 'incoming' && [0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="w-2.5 h-2.5 rounded-full bg-[#01206D]"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.22 }}
                  />
                ))}
              </div>

              {/* Buttons */}
              {callState === 'incoming' && (
                <div className="flex items-center justify-center gap-10 mt-3">
                  <div className="flex flex-col items-center gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={handleDecline}
                      className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-200"
                    >
                      <PhoneOff size={24} className="text-white" />
                    </motion.button>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Decline</span>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      animate={{ scale: [1, 1.06, 1] }}
                      transition={{ duration: 1.1, repeat: Infinity }}
                      onClick={handleAccept}
                      className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-200"
                    >
                      <Phone size={24} className="text-white" />
                    </motion.button>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Accept</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Minimized Mic Button */}
      <AnimatePresence>
        {callState === 'minimized' && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="fixed bottom-6 right-28 z-[10000] flex flex-col items-center gap-1.5"
          >
            {/* Mic Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCallState('incoming')}
              className="w-14 h-14 rounded-full bg-[#01206D] flex items-center justify-center shadow-xl shadow-blue-500/40 border-2 border-white"
            >
              <Mic size={24} className="text-white" />
            </motion.button>
            
            {/* Text Below */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/90 px-3 py-1 rounded-full shadow-md border border-gray-100"
            >
              <span className="text-gray-800 font-bold text-[11px] whitespace-nowrap">Talk to <span className="text-[#01206D]">MS Helper</span></span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SupportCallPopup;
