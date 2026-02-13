import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const restaurantId = location.state?.restaurantId || localStorage.getItem('restaurantId') || '';
  const [cart, setCart] = useState([]);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const savedCart = localStorage.getItem(`cart_${restaurantId}`);
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    } else {
      toast.error('السلة فارغة');
      navigate('/');
    }
  };

  const saveCart = (newCart) => {
    localStorage.setItem(`cart_${restaurantId}`, JSON.stringify(newCart));
    setCart(newCart);
  };

  const updateQuantity = (menuItemId, change) => {
    const updatedCart = cart.map((item) => {
      if (item.menuItemId === menuItemId) {
        const newQuantity = item.quantity + change;
        return { ...item, quantity: Math.max(1, newQuantity) };
      }
      return item;
    });
    saveCart(updatedCart);
  };

  const removeFromCart = (menuItemId) => {
    const updatedCart = cart.filter((item) => item.menuItemId !== menuItemId);
    saveCart(updatedCart);
    if (updatedCart.length === 0) {
      navigate('/');
    }
  };

  const total = cart.reduce((sum, item) => {
    const extrasTotal = item.extras.reduce((eSum, extra) => eSum + extra.price, 0);
    return sum + (item.price + extrasTotal) * item.quantity;
  }, 0);

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('السلة فارغة');
      return;
    }
    navigate('/checkout', { state: { cart, restaurantId } });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">سلة المشتريات</h1>

        {cart.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">السلة فارغة</p>
            <button
              onClick={() => navigate('/')}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              العودة للصفحة الرئيسية
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              {cart.map((item) => {
                const itemTotal = (item.price + item.extras.reduce((sum, e) => sum + e.price, 0)) * item.quantity;
                return (
                  <div
                    key={item.menuItemId}
                    className="border-b border-gray-200 pb-4 mb-4 last:border-0 last:mb-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {item.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-2">
                          {item.price} ر.س × {item.quantity}
                        </p>
                        {item.extras.length > 0 && (
                          <div className="text-sm text-gray-500 mb-2">
                            <span className="font-medium">إضافات:</span>
                            {item.extras.map((extra, idx) => (
                              <span key={idx} className="mr-2">
                                {extra.name} (+{extra.price} ر.س)
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="text-lg font-bold text-primary-600">
                          {itemTotal.toFixed(2)} ر.س
                        </p>
                      </div>
                      <div className="flex items-center gap-2 mr-4">
                        <button
                          onClick={() => updateQuantity(item.menuItemId, -1)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-lg hover:bg-gray-300"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-medium w-8 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.menuItemId, 1)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-lg hover:bg-gray-300"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.menuItemId)}
                          className="w-8 h-8 flex items-center justify-center bg-red-100 text-red-600 rounded-lg hover:bg-red-200 mr-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xl font-semibold text-gray-900">الإجمالي</span>
                <span className="text-2xl font-bold text-primary-600">
                  {total.toFixed(2)} ر.س
                </span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
              >
                <span>إتمام الطلب</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
