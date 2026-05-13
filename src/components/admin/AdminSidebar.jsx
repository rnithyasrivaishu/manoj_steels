import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Layers, Shield, ShoppingCart, BarChart3, Settings, LogOut } from 'lucide-react';
import logo from '../../assets/logo.jpeg';

const AdminSidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { name: 'Products', icon: Package, path: '/admin/products' },
    { name: 'Categories', icon: Layers, path: '/admin/categories' },
    { name: 'Orders', icon: ShoppingCart, path: '/admin/orders' },
    { name: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
    { name: 'Inventory', icon: Shield, path: '/admin/inventory' },
  ];

  return (
    <aside className="w-64 bg-industrial-dark border-r border-white/5 h-screen sticky top-0 flex flex-col">
      <div className="p-8 border-b border-white/5">
        <Link to="/" className="flex items-center gap-3">
          <img 
            src={logo} 
            alt="Logo" 
            className="w-8 h-8 object-contain rounded-lg shadow-lg shadow-industrial-accent/20" 
          />
          <span className="text-industrial-gray font-display font-bold text-lg tracking-tighter">ADMIN</span>
        </Link>
      </div>

      <nav className="flex-1 p-6 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-bold transition-all ${location.pathname === item.path ? 'bg-industrial-accent text-white shadow-lg shadow-industrial-accent/20' : 'text-gray-500 hover:text-industrial-accent hover:bg-industrial-accent/5'}`}
          >
            <item.icon size={20} />
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="p-6 border-t border-white/5 space-y-2">
        <button className="flex items-center gap-4 px-4 py-3 w-full rounded-xl text-sm font-bold text-gray-500 hover:text-industrial-accent hover:bg-industrial-accent/5 transition-all">
          <Settings size={20} />
          Settings
        </button>
        <button className="flex items-center gap-4 px-4 py-3 w-full rounded-xl text-sm font-bold text-red-500 hover:bg-red-500/10 transition-all">
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
