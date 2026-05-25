import React, { useEffect, useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

import Home from './pages/Home';
import Categories from './pages/Categories';
import CategoryDetail from './pages/CategoryDetail';
import ProductDetail from './pages/ProductDetail';
import Invoice from './pages/Invoice';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Token from './pages/Token';
import Orders from './pages/Orders';
import AdminTokens from './pages/AdminTokens';
import Inventory from './pages/Inventory';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UserProfile from './pages/UserProfile';
import Settings from './pages/Settings';
import AdminPanel from './pages/AdminPanel';
import ManageCustomers from './pages/ManageCustomers';
import ManageEmployees from './pages/ManageEmployees';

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

import { PRODUCTS } from './utils/mockData';

const App = () => {
  useEffect(() => {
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

  // Clear authentication on page refresh
  useEffect(() => {
    const handleUnload = () => {
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('userRole');
      localStorage.removeItem('currentUser');
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="flex flex-col min-h-screen">
      {!isAuthPage && <Navbar />}
      
      <main className="flex-grow bg-white">
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Protected Routes */}
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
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
          <Route path="/manage-customers" element={<ProtectedRoute><ManageCustomers /></ProtectedRoute>} />
          <Route path="/manage-employees" element={<ProtectedRoute><ManageEmployees /></ProtectedRoute>} />
          
          {/* Catch all route - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isAuthPage && <Footer />}
    </div>
  );
};

export default App;

