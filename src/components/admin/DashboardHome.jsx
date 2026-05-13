import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, ShoppingBag, CreditCard, ArrowUpRight, ArrowDownRight, Package } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const data = [
  { name: 'Jan', sales: 4000, orders: 240 },
  { name: 'Feb', sales: 3000, orders: 198 },
  { name: 'Mar', sales: 2000, orders: 150 },
  { name: 'Apr', sales: 2780, orders: 190 },
  { name: 'May', sales: 1890, orders: 120 },
  { name: 'Jun', sales: 2390, orders: 170 },
  { name: 'Jul', sales: 3490, orders: 250 },
];

const DashboardHome = () => {
  const stats = [
    { label: 'Total Sales', value: '₹12,45,000', icon: CreditCard, trend: '+12.5%', isUp: true },
    { label: 'Active Orders', value: '45', icon: ShoppingBag, trend: '+5.2%', isUp: true },
    { label: 'Total Products', value: '520', icon: Package, trend: '-2.1%', isUp: false },
    { label: 'Total Clients', value: '1,240', icon: Users, trend: '+8.4%', isUp: true },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-display font-extrabold text-industrial-gray mb-2">Welcome Back, Admin</h1>
        <p className="text-gray-500">Here's what's happening with Manoj Steels today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-industrial-dark border border-white/5 rounded-2xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl bg-industrial-accent/10 flex items-center justify-center text-industrial-accent">
                <stat.icon size={24} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${stat.isUp ? 'text-green-500' : 'text-red-500'}`}>
                {stat.trend}
                {stat.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              </div>
            </div>
            <h3 className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-1">{stat.label}</h3>
            <div className="text-2xl font-display font-extrabold text-industrial-gray">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 p-8 bg-industrial-dark border border-white/5 rounded-3xl">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-industrial-gray font-bold text-xl">Sales Analytics</h3>
            <select className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-600 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="name" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#f59e0b' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-8 bg-industrial-dark border border-white/5 rounded-3xl">
          <h3 className="text-industrial-gray font-bold text-xl mb-10">Recent Activity</h3>
          <div className="space-y-8">
            {[
              { type: 'order', text: 'New order #54321 placed', time: '2 mins ago', color: 'bg-blue-500' },
              { type: 'stock', text: 'UltraTech Cement low stock', time: '15 mins ago', color: 'bg-red-500' },
              { type: 'user', text: 'New dealer registered', time: '1 hour ago', color: 'bg-green-500' },
              { type: 'order', text: 'Order #54310 delivered', time: '3 hours ago', color: 'bg-industrial-accent' },
            ].map((activity, i) => (
              <div key={i} className="flex gap-4">
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${activity.color}`} />
                <div>
                  <p className="text-industrial-gray text-sm font-bold">{activity.text}</p>
                  <p className="text-gray-500 text-xs">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-12 py-4 bg-industrial-accent/5 text-industrial-accent font-bold rounded-xl hover:bg-industrial-accent/10 transition-all">
            View All Activity
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
