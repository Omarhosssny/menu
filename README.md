# Smart Menu System 🍽️

نظام إدارة منيو مطاعم أونلاين متكامل

## المميزات

### 👨‍🍳 لوحة تحكم صاحب المطعم
- ✅ تسجيل حساب جديد وتسجيل الدخول
- ✅ إدارة الأقسام (Categories)
- ✅ إدارة المنتجات مع الإضافات (Extras)
- ✅ إدارة الطلبات مع حالات متعددة
- ✅ التقارير والتحليلات

### 👤 واجهة العملاء
- ✅ عرض المطاعم المتاحة
- ✅ تصفح المنيو حسب الأقسام
- ✅ سلة المشتريات
- ✅ إتمام الطلب (داخل المطعم / استلام / توصيل)

## التقنيات المستخدمة

- **Frontend**: React + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Authentication**: JWT
- **Image Upload**: Multer (يمكن استخدام Cloudinary)

## التثبيت

### 1. تثبيت المتطلبات

```bash
npm run install-all
```

### 2. إعداد قاعدة البيانات

تأكد من تشغيل MongoDB على جهازك أو استخدم MongoDB Atlas

### 3. إعداد ملف البيئة

انسخ `server/.env.example` إلى `server/.env` واملأ البيانات:

```bash
cp server/.env.example server/.env
```

### 4. تشغيل المشروع

```bash
npm run dev
```

سيتم تشغيل:
- Backend على `http://localhost:5000`
- Frontend على `http://localhost:3000`

## البنية

```
smart-menu-system/
├── server/          # Backend (Express + MongoDB)
│   ├── models/      # Mongoose Models
│   ├── routes/      # API Routes
│   ├── middleware/  # Auth Middleware
│   └── utils/       # Utilities
└── client/          # Frontend (React + Tailwind)
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - تسجيل مطعم جديد
- `POST /api/auth/login` - تسجيل الدخول
- `GET /api/auth/me` - بيانات المطعم الحالي

### Categories
- `GET /api/categories` - جلب الأقسام
- `POST /api/categories` - إضافة قسم
- `PUT /api/categories/:id` - تحديث قسم
- `DELETE /api/categories/:id` - حذف قسم

### Menu Items
- `GET /api/menu-items` - جلب المنتجات
- `POST /api/menu-items` - إضافة منتج
- `PUT /api/menu-items/:id` - تحديث منتج
- `DELETE /api/menu-items/:id` - حذف منتج

### Orders
- `POST /api/orders` - إنشاء طلب جديد
- `GET /api/orders` - جلب الطلبات
- `PUT /api/orders/:id/status` - تحديث حالة الطلب

### Reports
- `GET /api/reports/summary` - ملخص الإحصائيات
- `GET /api/reports/top-items` - المنتجات الأكثر مبيعاً
- `GET /api/reports/sales-chart` - بيانات المبيعات للرسم البياني

## الترخيص

ISC
