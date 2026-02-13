import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Loading from '../../components/common/Loading';
import { UtensilsCrossed, Star, User, LogOut } from 'lucide-react';
import { getUser, removeAuth, isAuthenticated } from '../../utils/auth';

const HomePage = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchRestaurants();
    const currentUser = getUser();
    setUser(currentUser);
  }, []);

  const handleLogout = () => {
    removeAuth();
    setUser(null);
    window.location.reload();
  };

  const fetchRestaurants = async () => {
    try {
      const response = await api.get('/restaurants');
      setRestaurants(response.data.restaurants);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-orange-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur border-b border-ink-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-extrabold text-ink-900">Smart Menu System</h1>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-ink-700">
                    <User className="w-5 h-5" />
                    <span className="font-medium">{user.name}</span>
                  </div>
                  {user.type === 'restaurant' && (
                    <Link
                      to="/admin/dashboard"
                      className="px-3 py-2 rounded-xl bg-primary-50 text-primary-700 hover:bg-primary-100 font-semibold transition-colors"
                    >
                      لوحة التحكم
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl text-red-700 hover:bg-red-50 font-semibold transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 font-semibold transition-colors shadow-sm hover:shadow"
                  >
                    تسجيل الدخول / تسجيل
                  </Link>
                  <Link
                    to="/admin/login"
                    className="px-4 py-2 bg-ink-100 text-ink-800 rounded-xl hover:bg-ink-200 font-semibold transition-colors"
                  >
                    صاحب مطعم؟
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!user && (
          <div className="relative overflow-hidden rounded-3xl p-8 mb-8 text-white text-center shadow-card">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-orange-500 to-amber-500" />
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,white,transparent_45%),radial-gradient(circle_at_70%_80%,white,transparent_40%)]" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-extrabold mb-3">مرحباً بك في Smart Menu System</h2>
              <p className="text-base md:text-lg mb-6 opacity-95">
              اختر نوع حسابك للبدء
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/register"
                  className="px-7 py-4 bg-white text-ink-900 rounded-2xl font-extrabold hover:bg-white/95 transition-all shadow-soft hover:shadow-card"
                >
                  👤 أنا عميل - أريد الطلب
                </Link>
                <Link
                  to="/admin/register"
                  className="px-7 py-4 bg-white/15 backdrop-blur text-white border border-white/40 rounded-2xl font-extrabold hover:bg-white/20 transition-all"
                >
                  🍽️ أنا صاحب مطعم - إدارة المنيو
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-white/90">
                <span>لديك حساب بالفعل؟</span>
                <Link to="/login" className="underline font-semibold hover:opacity-90">
                  تسجيل الدخول كعميل
                </Link>
                <span>أو</span>
                <Link to="/admin/login" className="underline font-semibold hover:opacity-90">
                  تسجيل دخول المطعم
                </Link>
              </div>
            </div>
          </div>
        )}
        
        <div className="text-center mb-8">
          <h2 className="text-4xl font-extrabold text-ink-900 mb-2">
            اختر مطعمك المفضل
          </h2>
          <p className="text-ink-600 text-lg">
            تصفح المنيو واطلب ما تشتهي
          </p>
        </div>

        {restaurants.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">لا توجد مطاعم متاحة حالياً</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((restaurant) => (
              <Link
                key={restaurant._id}
                to={`/restaurant/${restaurant._id}`}
                className="group bg-white rounded-2xl shadow-card overflow-hidden hover:shadow-soft transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="relative h-48 bg-gray-200">
                  {restaurant.image ? (
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-500 to-amber-500">
                      <UtensilsCrossed className="w-16 h-16 text-white opacity-50" />
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-extrabold text-ink-900 mb-2">
                    {restaurant.name}
                  </h3>
                  {restaurant.rating > 0 && (
                    <div className="flex items-center gap-1 text-primary-600">
                      <Star className="w-5 h-5 fill-current" />
                      <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
                    </div>
                  )}
                  {restaurant.address && (
                    <p className="text-ink-600 text-sm mt-2">{restaurant.address}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default HomePage;
