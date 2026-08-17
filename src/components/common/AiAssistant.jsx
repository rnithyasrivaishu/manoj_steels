import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, User, Minimize2 } from 'lucide-react';
import logo from '../../assets/logo.jpeg';

const FAQ_RESPONSES = {
  // Greetings
  greetings: {
    patterns: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'hai'],
    response: "Hello! Welcome to Manoj Steels! I'm your AI assistant. How can I help you today?\n\nYou can ask me about:\n• Our products and pricing\n• Delivery and orders\n• Brands we carry\n• How to place an order"
  },
  // Products
  products: {
    patterns: ['product', 'material', 'sell', 'available', 'stock', 'item'],
    response: "We offer a wide range of premium construction materials:\n\n🏗️ **TMT Bars** — IS certified steel bars for strong structures\n🧱 **Cement** — UltraTech, Ramco, Chettinad & more\n🪨 **Aggregates** — M Sand, P Sand, Blue Metal, GSB\n💧 **Ready Mix Concrete** — For large projects\n🪵 **Kadapa Stone** — For flooring & exterior\n🧱 **Building Blocks** — Hollow & fly ash bricks\n\nVisit our website to explore all categories!"
  },
  // TMT bars
  tmt: {
    patterns: ['tmt', 'steel bar', 'bar', 'rod', 'rebar', 'iron rod'],
    response: "We carry **top TMT bar brands**:\n\n• JSW Neo Steel\n• MS Life 600+\n• Agni 550D\n• A7 Star TMT\n• SPA TMT\n• Chamb 512\n\n✅ All bars are IS 1786 certified\n✅ Earthquake resistant\n✅ Available in 8mm–32mm sizes\n\nCall us or sign in to place an order!"
  },
  // Cement
  cement: {
    patterns: ['cement', 'concrete', 'jolly', 'ultratech', 'ramco', 'chettinad', 'dalmia', 'acc'],
    response: "We stock **premium cement brands**:\n\n🏆 **UltraTech** — Super, Composite, PPC\n🏆 **Ramco** — Supergrade, HBC\n🏆 **Chettinad** — Max Crete, Super Grade\n🏆 **Dalmia** — DSP, RCF, Insta Pro\n🏆 **ACC** — PPC, Concrete Plus\n\nBulk order discounts available! Contact us for pricing."
  },
  // Price
  price: {
    patterns: ['price', 'cost', 'rate', 'how much', 'charge', 'rupee', 'rs', 'amount'],
    response: "For the latest prices, please:\n\n1. Sign In to your account to see live pricing\n2. Call us directly for bulk order quotes\n3. Add items to cart to check current rates\n\nPrices vary based on quantity and delivery location. Bulk discounts are available for large orders!"
  },
  // Delivery
  delivery: {
    patterns: ['deliver', 'shipping', 'transport', 'dispatch', 'reach', 'location', 'area', 'pincode'],
    response: "We offer **delivery across Tamil Nadu** 🚚\n\n📍 **Coverage** — Pan Tamil Nadu\n⏱️ **Delivery Time** — 1–3 business days\n🏗️ **Site Delivery** — Directly to your construction site\n📦 **Bulk Orders** — Special logistics arranged\n\nEnter your pincode on the location popup to check availability in your area!"
  },
  // Order
  order: {
    patterns: ['order', 'buy', 'purchase', 'cart', 'checkout', 'how to order', 'booking'],
    response: "Placing an order is easy! 🛒\n\n**Step 1** — Sign In or Register\n**Step 2** — Browse categories & select products\n**Step 3** — Add to cart & choose quantity\n**Step 4** — Proceed to checkout\n**Step 5** — Confirm your delivery address\n\n✅ You'll get a **token number** for order tracking!\n\nNeed help? Call us directly."
  },
  // Contact
  contact: {
    patterns: ['contact', 'phone', 'call', 'number', 'reach', 'support', 'help', 'address'],
    response: "You can reach us through:\n\n📞 **Phone** — Available on our website header\n🌐 **Website** — manojsteels.com\n📍 **Location** — Tamil Nadu\n\n⏰ **Business Hours** — Mon–Sat, 9 AM to 6 PM\n\nOur team is always ready to assist you with any queries!"
  },
  // Thanks
  thanks: {
    patterns: ['thank', 'thanks', 'ok', 'okay', 'got it', 'noted', 'great', 'perfect', 'super'],
    response: "You're welcome! 😊 Is there anything else I can help you with?\n\nFeel free to ask about our products, pricing, or delivery anytime!"
  },
  // Bye
  bye: {
    patterns: ['bye', 'goodbye', 'see you', 'exit', 'close', 'nothing', 'no thanks'],
    response: "Thank you for visiting **Manoj Steels**! 🙏\n\nHave a great day and happy building! 🏗️\n\nFeel free to come back anytime if you need assistance."
  },
};

const getResponse = (input) => {
  const lower = input.toLowerCase().trim();
  for (const key of Object.keys(FAQ_RESPONSES)) {
    const { patterns, response } = FAQ_RESPONSES[key];
    if (patterns.some((p) => lower.includes(p))) {
      return response;
    }
  }
  return "I'm not sure about that, but I'm here to help! 🤔\n\nYou can ask me about:\n• **Products** — TMT bars, cement, aggregates\n• **Pricing** — Current rates & bulk discounts\n• **Delivery** — Coverage & timelines\n• **Orders** — How to place & track\n• **Contact** — Reach our team\n\nOr type **'hi'** to start over!";
};

const formatMessage = (text) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
};

const AiAssistant = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: "Hello! 👋 I'm **Manoj Steels AI Assistant**.\n\nHow can I help you today? Ask me about our products, pricing, delivery, or how to place an order!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg = {
      id: Date.now(),
      from: 'user',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const botMsg = {
        id: Date.now() + 1,
        from: 'bot',
        text: getResponse(trimmed),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, botMsg]);
      setTyping(false);
    }, 900);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickReplies = ['Products', 'Pricing', 'Delivery', 'Order', 'Contact'];

  return (
    <>
      {/* Floating Robot Button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-[9998] w-[72px] h-[72px] rounded-full bg-gradient-to-br from-[#1e3a8a] via-[#2563eb] to-[#6366f1] shadow-2xl shadow-blue-500/50 flex items-center justify-center cursor-pointer"
            style={{ border: '3px solid rgba(255,255,255,0.2)' }}
          >
            {/* Outer pulse rings */}
            <span className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20" />
            <span className="absolute inset-[-6px] rounded-full border-2 border-blue-400/30 animate-pulse" />

            {/* Robot SVG */}
            <motion.svg
              width="38"
              height="38"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Antenna */}
              <line x1="32" y1="4" x2="32" y2="13" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round" />
              <motion.circle
                cx="32" cy="3"
                r="3"
                fill="#60a5fa"
                animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />

              {/* Head */}
              <rect x="14" y="13" width="36" height="26" rx="8" fill="#1e40af" />
              <rect x="16" y="15" width="32" height="22" rx="6" fill="#2563eb" />

              {/* Eyes */}
              <motion.rect
                x="20" y="21"
                width="9" height="9" rx="3"
                fill="#38bdf8"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0 }}
              />
              <motion.rect
                x="35" y="21"
                width="9" height="9" rx="3"
                fill="#38bdf8"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0.3 }}
              />
              {/* Eye shine */}
              <rect x="22" y="23" width="3" height="2" rx="1" fill="white" opacity="0.7" />
              <rect x="37" y="23" width="3" height="2" rx="1" fill="white" opacity="0.7" />

              {/* Mouth */}
              <rect x="24" y="33" width="16" height="3" rx="1.5" fill="#93c5fd" opacity="0.8" />

              {/* Body */}
              <rect x="18" y="41" width="28" height="16" rx="6" fill="#1e40af" />
              <rect x="20" y="43" width="24" height="12" rx="4" fill="#2563eb" />

              {/* Chest panel */}
              <motion.rect
                x="25" y="46"
                width="6" height="6" rx="2"
                fill="#34d399"
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <rect x="33" y="46" width="6" height="6" rx="2" fill="#60a5fa" />

              {/* Arms */}
              <rect x="6" y="42" width="10" height="5" rx="2.5" fill="#1e40af" />
              <rect x="48" y="42" width="10" height="5" rx="2.5" fill="#1e40af" />
            </motion.svg>

            {/* AI badge */}
            <span className="absolute -top-1 -right-1 bg-green-400 text-[9px] font-black text-white px-1.5 py-0.5 rounded-full shadow-lg border border-white leading-none">
              AI
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.92 }}
            transition={{ type: 'spring', damping: 22, stiffness: 260 }}
            className="fixed bottom-6 right-6 z-[9998] w-[360px] max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            style={{ height: '520px' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-4 py-3 flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/40">
                  <img src={logo} alt="Bot" className="w-full h-full object-cover" />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
              </div>
              <div className="flex-1">
                <p className="text-white font-bold text-sm leading-tight">Manoj Steels AI</p>
                <p className="text-blue-200 text-[11px]">Online · Typically replies instantly</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors">
                  <Minimize2 size={15} className="text-white" />
                </button>
                <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors">
                  <X size={15} className="text-white" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-2 ${msg.from === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar */}
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1 ${msg.from === 'bot' ? 'bg-blue-600' : 'bg-gray-300'}`}>
                    {msg.from === 'bot'
                      ? <Bot size={14} className="text-white" />
                      : <User size={14} className="text-gray-600" />
                    }
                  </div>
                  <div className={`max-w-[78%] ${msg.from === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-0.5`}>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                        msg.from === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-sm'
                          : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-sm'
                      }`}
                      dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                    />
                    <span className="text-[10px] text-gray-400 px-1">{msg.time}</span>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {typing && (
                <div className="flex gap-2 items-end">
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                    <Bot size={14} className="text-white" />
                  </div>
                  <div className="bg-white border border-gray-100 shadow-sm px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-2 h-2 bg-blue-400 rounded-full"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Replies */}
            <div className="px-4 py-2 flex gap-2 overflow-x-auto scrollbar-hide border-t border-gray-100 bg-white">
              {quickReplies.map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setInput(q);
                    setTimeout(() => {
                      const userMsg = { id: Date.now(), from: 'user', text: q, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
                      setMessages((prev) => [...prev, userMsg]);
                      setInput('');
                      setTyping(true);
                      setTimeout(() => {
                        setMessages((prev) => [...prev, { id: Date.now() + 1, from: 'bot', text: getResponse(q), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
                        setTyping(false);
                      }, 900);
                    }, 0);
                  }}
                  className="shrink-0 text-[11px] font-semibold text-blue-600 border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded-full px-3 py-1 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-gray-100 bg-white flex gap-2 items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Type a message..."
                className="flex-1 bg-gray-100 rounded-2xl px-4 py-2.5 text-sm text-gray-800 outline-none focus:bg-gray-50 focus:ring-2 focus:ring-blue-200 transition-all"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all active:scale-95 shrink-0"
              >
                <Send size={16} className="text-white" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AiAssistant;
