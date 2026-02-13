import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import api from '../../utils/api';
import Loading from '../../components/common/Loading';
import { getUser } from '../../utils/auth';
import { Package, ShoppingBag, DollarSign, TrendingUp, Image as ImageIcon, MapPin, Phone } from 'lucide-react';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const userData = getUser();
      setUser(userData);

      const response = await api.get('/reports/summary?period=today');
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestaurantImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file);
      const res = await api.post('/upload/image', formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const imageUrl = res.data.url;
      await handleSaveProfile({ image: imageUrl });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveProfile = async (updates) => {
    try {
      setSavingProfile(true);
      const res = await api.put('/restaurants/me', updates);
      const updated = res.data.restaurant;
      setUser((prev) => (prev ? { ...prev, ...updated } : updated));
    } catch (error) {
      console.error('Error updating restaurant', error);
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <AdminSidebar />
        <div className="flex-1 mr-64 p-8 flex items-center justify-center">
          <Loading size="lg" />
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'الطلبات اليوم',
      value: summary?.totalOrders || 0,
      icon: ShoppingBag,
      color: 'bg-blue-500',
    },
    {
      label: 'الإيرادات اليوم',
      value: `${(summary?.totalRevenue || 0).toFixed(2)} ر.س`,
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      label: 'متوسط قيمة الطلب',
      value: `${(summary?.averageOrderValue || 0).toFixed(2)} ر.س`,
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
    {
      label: 'الطلبات الجديدة',
      value: summary?.statusCounts?.new || 0,
      icon: Package,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="flex">
      <AdminSidebar />
      <div className="flex-1 mr-64 p-8">
        <div className="mb-8 grid grid-cols-1 lg:grid-cols-[2fr,1.2fr] gap-6 items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              مرحباً، {user?.name}
            </h1>
            <p className="text-gray-600">نظرة عامة على نشاطك اليوم</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-8 h-8 text-gray-400" />
              )}
              <label className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleRestaurantImageUpload}
                />
                <ImageIcon className="w-4 h-4 text-primary-600" />
              </label>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{user?.name}</p>
              <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-600">
                {user?.address && (
                  <span className="inline-flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-full">
                    <MapPin className="w-3 h-3" />
                    {user.address}
                  </span>
                )}
                {user?.phone && (
                  <span className="inline-flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-full">
                    <Phone className="w-3 h-3" />
                    {user.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-gray-600 text-sm">{stat.label}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">حالات الطلبات</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {summary?.statusCounts?.new || 0}
              </div>
              <div className="text-sm text-gray-600 mt-1">جديد</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {summary?.statusCounts?.preparing || 0}
              </div>
              <div className="text-sm text-gray-600 mt-1">جاري التحضير</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {summary?.statusCounts?.ready || 0}
              </div>
              <div className="text-sm text-gray-600 mt-1">جاهز</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {summary?.statusCounts?.delivered || 0}
              </div>
              <div className="text-sm text-gray-600 mt-1">تم التسليم</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
