import React, { useEffect, useState, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// Layout (always needed — keep eager)
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import WelcomePopup from './components/common/WelcomePopup';
import AiAssistant from './components/common/AiAssistant';

// Lazy load all pages for code splitting (huge speed boost)
const Home           = lazy(() => import('./pages/Home'));
const Categories     = lazy(() => import('./pages/Categories'));
const CategoryDetail = lazy(() => import('./pages/CategoryDetail'));
const ProductDetail  = lazy(() => import('./pages/ProductDetail'));
const Invoice        = lazy(() => import('./pages/Invoice'));
const Cart           = lazy(() => import('./pages/Cart'));
const Checkout       = lazy(() => import('./pages/Checkout'));
const Token          = lazy(() => import('./pages/Token'));
const Orders         = lazy(() => import('./pages/Orders'));
const AdminTokens    = lazy(() => import('./pages/AdminTokens'));
const Inventory      = lazy(() => import('./pages/Inventory'));
const Login          = lazy(() => import('./pages/Login'));
const Signup         = lazy(() => import('./pages/Signup'));
const UserProfile    = lazy(() => import('./pages/UserProfile'));
const Settings       = lazy(() => import('./pages/Settings'));
const AdminPanel     = lazy(() => import('./pages/AdminPanel'));
const Attendance     = lazy(() => import('./pages/Attendance'));
const Fuel           = lazy(() => import('./pages/Fuel'));
const FuelReport     = lazy(() => import('./pages/FuelReport'));
const PrivacyPolicy       = lazy(() => import('./pages/PrivacyPolicy'));
const CementsBrands       = lazy(() => import('./pages/CementsBrands'));
const TileFixBrands       = lazy(() => import('./pages/TileFixBrands'));
const TmtBrands           = lazy(() => import('./pages/TmtBrands'));
const ReadyMixConcreteBrands = lazy(() => import('./pages/ReadyMixConcreteBrands'));
const BlueMetalsBrands    = lazy(() => import('./pages/BlueMetalsBrands'));
const BuildingBlocksBrands = lazy(() => import('./pages/BuildingBlocksBrands'));
const KadapaStoneBrands   = lazy(() => import('./pages/KadapaStoneBrands'));
const CementProductsBrands = lazy(() => import('./pages/CementProductsBrands'));


// Protected Route wrapper — reads localStorage once on mount
const ProtectedRoute = ({ children }) => {
  // Lazy initializer: reads localStorage only once when component mounts
  const [isAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('isAuthenticated') === 'true';
    } catch {
      return false;
    }
  });

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

import { Toaster } from 'react-hot-toast';
import { PRODUCTS } from './utils/mockData';

const App = () => {
  useEffect(() => {
    // Seed default admin if none exists
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    if (!users.find(u => u.role === 'Admin')) {
      users.push({
        name: 'Admin',
        mobile: '1234567890',
        phone: '1234567890',
        password: 'admin',
        role: 'Admin'
      });
      localStorage.setItem('registeredUsers', JSON.stringify(users));
    }

    const saved = localStorage.getItem('manoj_products');
    if (saved) {
      try {
        let parsed = JSON.parse(saved);
        let updated = false;
        parsed = parsed.map(p => {
          const mockProd = PRODUCTS.find(mp => mp.id === p.id);
          if (mockProd && p.image !== mockProd.image) {
            updated = true;
            return { ...p, image: mockProd.image };
          }
          return p;
        });
        if (updated) localStorage.setItem('manoj_products', JSON.stringify(parsed));
      } catch (e) {}
    }
  }, []);
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';


  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="flex flex-col min-h-screen">
      <Toaster position="top-center" toastOptions={{ duration: 2000 }} />
      {location.pathname === '/' && <WelcomePopup />}
      <AiAssistant />
      {!isAuthPage && <Navbar />}
      
      <main className="flex-grow bg-white">
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-slate-500 text-sm font-medium">Loading...</span>
            </div>
          </div>
        }>
          <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Home />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/cements-brands" element={<CementsBrands />} />
          <Route path="/tile-fix-brands" element={<TileFixBrands />} />
          <Route path="/tmt-brands" element={<TmtBrands />} />
          <Route path="/ready-mix-concrete-brands" element={<ReadyMixConcreteBrands />} />
          <Route path="/blue-metals-brands" element={<BlueMetalsBrands />} />
          <Route path="/building-blocks-brands" element={<BuildingBlocksBrands />} />
          <Route path="/kadapa-stone-brands" element={<KadapaStoneBrands />} />
          <Route path="/cement-products-brands" element={<CementProductsBrands />} />
          
          {/* Protected Routes */}
          <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
          <Route path="/category/:id" element={<ProtectedRoute><CategoryDetail /></ProtectedRoute>} />
          <Route path="/product/:productId" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />
          <Route path="/invoice" element={<ProtectedRoute><Invoice /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/token" element={<ProtectedRoute><Token /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/admin-tokens" element={<ProtectedRoute><AdminTokens /></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path="/admin-panel" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
          <Route path="/fuel" element={<ProtectedRoute><Fuel /></ProtectedRoute>} />
          <Route path="/fuel-report" element={<ProtectedRoute><FuelReport /></ProtectedRoute>} />

          
          {/* Catch all route - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {!isAuthPage && <Footer />}
    </div>
  );
};

export default App;

