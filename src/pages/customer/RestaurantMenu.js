import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import api from '../../utils/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const RestaurantMenu = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    loadCart();
    localStorage.setItem('restaurantId', id);
  }, [id]);

  const fetchData = async () => {
    try {
      const [restaurantRes, categoriesRes, menuItemsRes] = await Promise.all([
        api.get(`/restaurants/${id}`),
        api.get(`/categories/public/${id}`),
        api.get(`/menu-items/public/${id}`),
      ]);

      setRestaurant(restaurantRes.data.restaurant);
      setCategories(categoriesRes.data.categories);
      setMenuItems(menuItemsRes.data.menuItems);
      
      if (categoriesRes.data.categories.length > 0) {
        setSelectedCategory(categoriesRes.data.categories[0]._id);
      }
    } catch (error) {
      toast.error('خطأ في جلب البيانات');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadCart = () => {
    const savedCart = localStorage.getItem(`cart_${id}`);
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const saveCart = (newCart) => {
    localStorage.setItem(`cart_${id}`, JSON.stringify(newCart));
    setCart(newCart);
  };

  const addToCart = (item) => {
    const existingItem = cart.find(
      (cartItem) => cartItem.menuItemId === item._id
    );

    if (existingItem) {
      const updatedCart = cart.map((cartItem) =>
        cartItem.menuItemId === item._id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      );
      saveCart(updatedCart);
    } else {
      saveCart([
        ...cart,
        {
          menuItemId: item._id,
          name: item.name,
          price: item.price,
          quantity: 1,
          extras: [],
        },
      ]);
    }
    toast.success('تمت الإضافة للسلة');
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
    saveCart(cart.filter((item) => item.menuItemId !== menuItemId));
    toast.success('تم الحذف من السلة');
  };

  const filteredItems = selectedCategory
    ? menuItems.filter((item) => item.category._id === selectedCategory)
    : menuItems;

  const cartTotal = cart.reduce((sum, item) => {
    const extrasTotal = item.extras.reduce((eSum, extra) => eSum + extra.price, 0);
    return sum + (item.price + extrasTotal) * item.quantity;
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-primary-600 hover:text-primary-700 font-medium">
              ← العودة
            </Link>
            <h1 className="text-xl font-bold text-gray-900">
              {restaurant?.name || 'المطعم'}
            </h1>
            <Link
              to="/cart"
              className="relative flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>السلة</span>
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Categories */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex gap-2 pb-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedCategory === null
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              الكل
            </button>
            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => setSelectedCategory(category._id)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category._id
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const cartItem = cart.find((c) => c.menuItemId === item._id);
            return (
              <div
                key={item._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative h-48 bg-gray-200">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-400 to-primary-600">
                      <span className="text-white text-4xl">🍽️</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                  )}
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xl font-bold text-primary-600">
                      {item.price} ر.س
                    </span>
                    {cartItem ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item._id, -1)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-lg hover:bg-gray-300"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-medium w-8 text-center">
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item._id, 1)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-lg hover:bg-gray-300"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="px-3 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 text-sm"
                        >
                          حذف
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(item)}
                        className="flex items-center gap-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>إضافة</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">لا توجد منتجات في هذا القسم</p>
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <Link
          to="/cart"
          className="fixed bottom-6 left-6 bg-primary-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-primary-700 transition-all flex items-center gap-2 z-20"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="font-medium">السلة ({cart.length})</span>
          <span className="font-bold">{cartTotal.toFixed(2)} ر.س</span>
        </Link>
      )}
    </div>
  );
};

export default RestaurantMenu;
