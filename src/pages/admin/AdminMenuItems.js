import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import api from '../../utils/api';
import Loading from '../../components/common/Loading';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, X } from 'lucide-react';

const AdminMenuItems = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    price: '',
    category: '',
    isAvailable: true,
    extras: [],
  });
  const [newExtra, setNewExtra] = useState({ name: '', price: '' });
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [itemsRes, categoriesRes] = await Promise.all([
        api.get('/menu-items'),
        api.get('/categories'),
      ]);
      setMenuItems(itemsRes.data.menuItems);
      setCategories(categoriesRes.data.categories);
    } catch (error) {
      toast.error('خطأ في جلب البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        nameEn: item.nameEn || '',
        description: item.description || '',
        price: item.price,
        category: item.category._id || item.category,
        isAvailable: item.isAvailable,
        extras: item.extras || [],
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        nameEn: '',
        description: '',
        price: '',
        category: categories[0]?._id || '',
        isAvailable: true,
        extras: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setNewExtra({ name: '', price: '' });
  };

  const handleAddExtra = () => {
    if (newExtra.name && newExtra.price) {
      setFormData({
        ...formData,
        extras: [...formData.extras, { name: newExtra.name, price: parseFloat(newExtra.price) }],
      });
      setNewExtra({ name: '', price: '' });
    }
  };

  const handleRemoveExtra = (index) => {
    setFormData({
      ...formData,
      extras: formData.extras.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
      };

      if (editingItem) {
        await api.put(`/menu-items/${editingItem._id}`, data);
        toast.success('تم تحديث المنتج بنجاح');
      } else {
        await api.post('/menu-items', data);
        toast.success('تم إضافة المنتج بنجاح');
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في الحفظ');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file);
      const res = await api.post('/upload/image', formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFormData((prev) => ({ ...prev, image: res.data.url }));
      toast.success('تم رفع صورة المنتج');
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل رفع الصورة');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;

    try {
      await api.delete(`/menu-items/${id}`);
      toast.success('تم حذف المنتج بنجاح');
      fetchData();
    } catch (error) {
      toast.error('خطأ في حذف المنتج');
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

  return (
    <div className="flex">
      <AdminSidebar />
      <div className="flex-1 mr-64 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">إدارة المنتجات</h1>
          <Button onClick={() => handleOpenModal()}>
            <Plus className="w-5 h-5 ml-2" />
            إضافة منتج جديد
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              لا توجد منتجات. ابدأ بإضافة منتج جديد.
            </div>
          ) : (
            menuItems.map((item) => (
              <div key={item._id} className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="h-48 bg-gray-200">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-400 to-primary-600">
                      <span className="text-white text-4xl">🍽️</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{item.category?.name}</p>
                  <p className="text-xl font-bold text-primary-600 mb-4">{item.price} ر.س</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="flex-1 px-3 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 flex items-center justify-center gap-1"
                    >
                      <Edit className="w-4 h-4" />
                      تعديل
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-2">
                    <span
                      className={`inline-block px-2 py-1 rounded text-xs ${
                        item.isAvailable
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.isAvailable ? 'متاح' : 'غير متاح'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingItem ? 'تعديل المنتج' : 'إضافة منتج جديد'}
          size="lg"
        >
          <form onSubmit={handleSubmit}>
            <Input
              label="اسم المنتج"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="اسم المنتج (إنجليزي) - اختياري"
              name="nameEn"
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
            />
            <Input
              label="الوصف"
              name="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                صورة المنتج
              </label>
              {formData.image && (
                <div className="mb-3">
                  <img
                    src={formData.image}
                    alt="صورة المنتج"
                    className="w-full h-40 object-cover rounded-lg border border-gray-200"
                  />
                </div>
              )}
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="text-sm text-gray-700"
                />
                {uploadingImage && <span className="text-xs text-gray-500">جاري الرفع...</span>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="السعر"
                name="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  القسم
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">اختر القسم</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">متاح</span>
              </label>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الإضافات (Extras)
              </label>
              <div className="flex gap-2 mb-2">
                <Input
                  name="extraName"
                  value={newExtra.name}
                  onChange={(e) => setNewExtra({ ...newExtra, name: e.target.value })}
                  placeholder="اسم الإضافة"
                  className="mb-0"
                />
                <Input
                  name="extraPrice"
                  type="number"
                  step="0.01"
                  value={newExtra.price}
                  onChange={(e) => setNewExtra({ ...newExtra, price: e.target.value })}
                  placeholder="السعر"
                  className="mb-0"
                />
                <Button type="button" onClick={handleAddExtra} size="sm">
                  إضافة
                </Button>
              </div>
              <div className="space-y-2">
                {formData.extras.map((extra, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 p-2 rounded-lg"
                  >
                    <span>
                      {extra.name} - {extra.price} ر.س
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExtra(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button type="submit" className="flex-1">
                {editingItem ? 'تحديث' : 'إضافة'}
              </Button>
              <Button type="button" variant="secondary" onClick={handleCloseModal} className="flex-1">
                إلغاء
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default AdminMenuItems;
