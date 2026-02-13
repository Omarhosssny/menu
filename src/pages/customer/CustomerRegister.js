import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import { setAuthToken, setUser } from '../../utils/auth';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';

const CustomerRegister = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/auth/customer/register', formData);
      const { token, user } = response.data;

      setAuthToken(token);
      setUser(user);

      toast.success('تم التسجيل بنجاح');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في التسجيل');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-orange-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white/90 backdrop-blur rounded-3xl shadow-card p-8 border border-ink-100">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <UserPlus className="w-12 h-12 text-primary-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-ink-900 mb-2">إنشاء حساب جديد</h1>
          <p className="text-ink-600">سجل حسابك وابدأ الطلب</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            label="الاسم الكامل"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="أدخل اسمك الكامل"
            required
          />

          <Input
            label="البريد الإلكتروني"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="example@email.com"
            required
          />

          <Input
            label="رقم الهاتف"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="05xxxxxxxx"
            required
          />

          <Input
            label="العنوان (اختياري)"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="عنوانك للتواصل"
          />

          <Input
            label="كلمة المرور"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="6 أحرف على الأقل"
            required
          />

          <Button type="submit" disabled={loading} className="w-full mb-4">
            {loading ? <Loading size="sm" /> : 'تسجيل'}
          </Button>

          <div className="text-center space-y-3">
            <p className="text-ink-600">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="text-primary-700 hover:text-primary-800 font-bold">
                تسجيل الدخول
              </Link>
            </p>
            <div className="border-t border-ink-100 pt-3">
              <p className="text-sm text-ink-500 mb-2">صاحب مطعم؟</p>
              <Link 
                to="/admin/register" 
                className="inline-block px-4 py-2 bg-ink-100 text-ink-800 rounded-xl hover:bg-ink-200 font-bold transition-colors"
              >
                تسجيل مطعم جديد
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerRegister;
