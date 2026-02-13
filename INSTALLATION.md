# دليل التثبيت والتشغيل

## المتطلبات الأساسية

- Node.js (الإصدار 14 أو أحدث)
- MongoDB (محلي أو MongoDB Atlas)
- npm أو yarn

## خطوات التثبيت

### 1. تثبيت المتطلبات

```bash
# تثبيت جميع المتطلبات
npm run install-all
```

أو يدوياً:

```bash
# تثبيت متطلبات المشروع الرئيسي
npm install

# تثبيت متطلبات Backend
cd server
npm install

# تثبيت متطلبات Frontend
cd ../client
npm install
```

### 2. إعداد قاعدة البيانات

#### خيار 1: MongoDB محلي
تأكد من تشغيل MongoDB على جهازك:
```bash
# على Windows
net start MongoDB

# على macOS/Linux
sudo systemctl start mongod
```

#### خيار 2: MongoDB Atlas (موصى به للإنتاج)
1. أنشئ حساب على [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. أنشئ cluster جديد
3. احصل على connection string

### 3. إعداد ملف البيئة

انسخ ملف `.env.example` إلى `.env`:

```bash
cd server
cp .env.example .env
```

عدّل ملف `.env` وأضف بياناتك:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-menu
# أو استخدم MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-menu

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Cloudinary (اختياري - لرفع الصور)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### 4. إنشاء مجلد الرفع

```bash
cd server
mkdir uploads
```

### 5. تشغيل المشروع

#### تشغيل Backend و Frontend معاً:

```bash
npm run dev
```

#### أو تشغيل كل واحد على حدة:

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

### 6. الوصول للتطبيق

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Admin Panel**: http://localhost:3000/admin/login

## إنشاء حساب مطعم جديد

1. اذهب إلى `/admin/register`
2. املأ البيانات:
   - اسم المطعم
   - البريد الإلكتروني
   - رقم الهاتف
   - كلمة المرور
3. بعد التسجيل، ستنتقل تلقائياً إلى لوحة التحكم

## استخدام النظام

### للعملاء:
1. تصفح المطاعم المتاحة على الصفحة الرئيسية
2. اختر مطعم لعرض المنيو
3. أضف المنتجات للسلة
4. أكمل الطلب

### لأصحاب المطاعم:
1. سجل دخول إلى `/admin/login`
2. أضف الأقسام من "الأقسام"
3. أضف المنتجات من "المنتجات"
4. تابع الطلبات من "الطلبات"
5. راجع التقارير من "التقارير"

## استكشاف الأخطاء

### خطأ في الاتصال بقاعدة البيانات
- تأكد من تشغيل MongoDB
- تحقق من صحة `MONGODB_URI` في ملف `.env`

### خطأ في CORS
- تأكد من أن Backend يعمل على المنفذ 5000
- تأكد من أن Frontend يعمل على المنفذ 3000

### خطأ في رفع الصور
- تأكد من وجود مجلد `server/uploads`
- تحقق من صلاحيات الكتابة على المجلد

## النشر (Deployment)

### على Render / Railway / Vercel:

1. **Backend**:
   - ارفع مجلد `server`
   - أضف متغيرات البيئة
   - استخدم MongoDB Atlas

2. **Frontend**:
   - ارفع مجلد `client`
   - اضبط `REACT_APP_API_URL` في متغيرات البيئة
   - قم بالبناء: `npm run build`

## الدعم

للمساعدة، راجع ملف `README.md` أو افتح issue على GitHub.
