import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../utils/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, restaurantId: stateRestaurantId } = location.state || {};
  const restaurantId = stateRestaurantId || localStorage.getItem('restaurantId') || '';
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    orderType: 'dine-in',
    deliveryAddress: '',
  });

  useEffect(() => {
    if (!cart || cart.length === 0) {
      toast.error('السلة فارغة');
      navigate('/');
    }
  }, [cart, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customerName || !formData.customerPhone) {
      toast.error('يرجى إدخال الاسم ورقم الهاتف');
      return;
    }

    if (formData.orderType === 'delivery' && !formData.deliveryAddress) {
      toast.error('يرجى إدخال عنوان التوصيل');
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        restaurant: restaurantId,
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        orderType: formData.orderType,
        deliveryAddress: formData.deliveryAddress,
        items: cart.map((item) => ({
          menuItemId: item.menuItemId,
          name: item.name,
          quantity: item.quantity,
          extras: item.extras || [],
        })),
      };

      const response = await api.post('/orders', orderData);

      // Clear cart
      localStorage.removeItem(`cart_${restaurantId}`);

      toast.success('تم إرسال الطلب بنجاح!');
      navigate('/', { state: { orderSuccess: true } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في إرسال الطلب');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const total = cart
    ? cart.reduce((sum, item) => {
        const extrasTotal = item.extras.reduce((eSum, extra) => eSum + extra.price, 0);
        return sum + (item.price + extrasTotal) * item.quantity;
      }, 0)
    : 0;

  const deliveryFee = formData.orderType === 'delivery' ? 10 : 0;
  const finalTotal = total + deliveryFee;

  if (!cart) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">إتمام الطلب</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 mb-6">
          <Input
            label="الاسم الكامل"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            placeholder="أدخل اسمك الكامل"
            required
          />

          <Input
            label="رقم الهاتف"
            name="customerPhone"
            type="tel"
            value={formData.customerPhone}
            onChange={handleChange}
            placeholder="05xxxxxxxx"
            required
          />

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              نوع الطلب <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              <label className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="orderType"
                  value="dine-in"
                  checked={formData.orderType === 'dine-in'}
                  onChange={handleChange}
                  className="ml-2"
                />
                <span>داخل المطعم</span>
              </label>
              <label className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="orderType"
                  value="pickup"
                  checked={formData.orderType === 'pickup'}
                  onChange={handleChange}
                  className="ml-2"
                />
                <span>استلام من الفرع</span>
              </label>
              <label className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="orderType"
                  value="delivery"
                  checked={formData.orderType === 'delivery'}
                  onChange={handleChange}
                  className="ml-2"
                />
                <span>توصيل</span>
              </label>
            </div>
          </div>

          {formData.orderType === 'delivery' && (
            <Input
              label="عنوان التوصيل"
              name="deliveryAddress"
              value={formData.deliveryAddress}
              onChange={handleChange}
              placeholder="أدخل العنوان الكامل"
              required={formData.orderType === 'delivery'}
            />
          )}

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">المجموع</span>
              <span className="font-medium">{total.toFixed(2)} ر.س</span>
            </div>
            {deliveryFee > 0 && (
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">رسوم التوصيل</span>
                <span className="font-medium">{deliveryFee.toFixed(2)} ر.س</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="text-lg font-bold text-gray-900">الإجمالي</span>
              <span className="text-xl font-bold text-primary-600">
                {finalTotal.toFixed(2)} ر.س
              </span>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <Loading size="sm" /> : 'تأكيد الطلب'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
