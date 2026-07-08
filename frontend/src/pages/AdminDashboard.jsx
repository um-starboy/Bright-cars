import { useState } from 'react';
import { LogOut, Car, Mail, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AdminCars from '../components/admin/AdminCars.jsx';
import AdminInquiries from '../components/admin/AdminInquiries.jsx';
import AdminSellSubmissions from '../components/admin/AdminSellSubmissions.jsx';

const tabs = [
  { id: 'cars', label: 'Cars', icon: Car },
  { id: 'inquiries', label: 'Inquiries', icon: Mail },
  { id: 'sell', label: 'Sell Requests', icon: Tag },
];

export default function AdminDashboard() {
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('cars');

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-neutral-500 text-sm">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-obsidian-600 text-neutral-300 text-sm hover:border-red-500 hover:text-red-400 transition-colors"
        >
          <LogOut size={15} /> Log Out
        </button>
      </div>

      <div className="flex gap-2 mb-8 border-b border-obsidian-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-gold-500 text-gold-500'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'cars' && <AdminCars />}
      {activeTab === 'inquiries' && <AdminInquiries />}
      {activeTab === 'sell' && <AdminSellSubmissions />}
    </div>
  );
}
