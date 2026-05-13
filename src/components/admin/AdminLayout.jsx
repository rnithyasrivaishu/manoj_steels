import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import DashboardHome from './DashboardHome';
import ProductManagement from './ProductManagement';
import CategoryManagement from './CategoryManagement';

const AdminLayout = () => {
  return (
    <div className="flex bg-background min-h-screen">
      <AdminSidebar />
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/products" element={<ProductManagement />} />
          <Route path="/categories" element={<CategoryManagement />} />
          <Route path="/orders" element={<div>Order Management</div>} />
          <Route path="/analytics" element={<div>Analytics</div>} />
          <Route path="/inventory" element={<div>Inventory Management</div>} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminLayout;
