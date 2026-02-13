import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { removeAuth, getUser } from '../../utils/auth';
import {
  LayoutDashboard,
  FolderOpen,
  UtensilsCrossed,
  ShoppingBag,
  BarChart3,
  LogOut,
  Home,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminSidebar = () => {
  const location = useLocation();
  const user = getUser();

  const handleLogout = () => {
    removeAuth();
    toast.success('تم تسجيل الخروج');
    window.location.href = '/admin/login';
  };

  const menuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'لوحة التحكم' },
    { path: '/admin/categories', icon: FolderOpen, label: 'الأقسام' },
    { path: '/admin/menu-items', icon: UtensilsCrossed, label: 'المنتجات' },
    { path: '/admin/orders', icon: ShoppingBag, label: 'الطلبات' },
    { path: '/admin/reports', icon: BarChart3, label: 'التقارير' },
  ];

  return (
    <div className="w-64 bg-white shadow-lg h-screen fixed right-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">Smart Menu</h2>
        <p className="text-sm text-gray-600">لوحة التحكم</p>
        {user && (
          <p className="text-xs text-gray-500 mt-1">{user.name}</p>
        )}
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors mb-2"
        >
          <Home className="w-5 h-5" />
          <span className="font-medium">الموقع الرئيسي</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
