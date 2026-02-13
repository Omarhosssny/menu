# دليل التشغيل السريع 🚀

## الخطوات السريعة لتشغيل المشروع:

### 1. تأكد من تشغيل MongoDB
```powershell
# تحقق من حالة MongoDB
# إذا لم يكن مثبت، يمكنك استخدام MongoDB Atlas مجاناً من:
# https://www.mongodb.com/cloud/atlas
```

### 2. تشغيل المشروع
```powershell
npm run dev
```

هذا الأمر سيشغل:
- ✅ Backend على http://localhost:5000
- ✅ Frontend على http://localhost:3000

### 3. الوصول للتطبيق

**للعملاء:**
- 🌐 http://localhost:3000

**لأصحاب المطاعم:**
- 🔐 http://localhost:3000/admin/login
- 📝 http://localhost:3000/admin/register (لتسجيل مطعم جديد)

## ملاحظات مهمة:

1. **إذا لم يكن MongoDB يعمل:**
   - استخدم MongoDB Atlas (مجاني)
   - غيّر `MONGODB_URI` في `server/.env`

2. **إذا واجهت مشاكل:**
   - تأكد من تثبيت Node.js
   - تأكد من تثبيت جميع المتطلبات (`npm run install-all`)
   - تحقق من أن المنافذ 3000 و 5000 متاحة

3. **لإيقاف المشروع:**
   - اضغط `Ctrl + C` في Terminal

## أول خطوة بعد التشغيل:

1. اذهب إلى `/admin/register`
2. سجّل مطعم جديد
3. ابدأ بإضافة الأقسام والمنتجات!
