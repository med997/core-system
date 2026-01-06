# 🗄️ Database Migration Commands

## 📋 Prisma Migration CLI Commands

### 1️⃣ إنشاء Migration جديد / Create New Migration

```bash
# إنشاء migration مع اسم وصفي
npx prisma migrate dev --name add_multi_tenancy_to_inventory

# أو بدون اسم (سيطلب منك إدخال الاسم)
npx prisma migrate dev
```

**ملاحظة:** هذا الأمر سيقوم بـ:
- ✅ إنشاء ملف migration جديد في `prisma/migrations/`
- ✅ تطبيق التغييرات على قاعدة البيانات
- ✅ تحديث Prisma Client تلقائياً

---

### 2️⃣ تطبيق Migrations على Production / Apply Migrations

```bash
# تطبيق جميع migrations المعلقة
npx prisma migrate deploy
```

**استخدم هذا في:**
- ✅ Production environment
- ✅ CI/CD pipelines
- ✅ عندما تريد تطبيق migrations فقط بدون إنشاء جديدة

---

### 3️⃣ إعادة تعيين قاعدة البيانات / Reset Database

```bash
# ⚠️ تحذير: هذا سيحذف جميع البيانات!
# Reset + Apply migrations + Seed
npx prisma migrate reset
```

**هذا الأمر سيقوم بـ:**
- ❌ حذف جميع البيانات
- ✅ تطبيق جميع migrations من جديد
- ✅ تشغيل seed script تلقائياً

---

### 4️⃣ إنشاء Migration بدون تطبيق / Create Migration Only

```bash
# إنشاء migration بدون تطبيقه (للمراجعة)
npx prisma migrate dev --create-only --name add_multi_tenancy_to_inventory
```

**استخدم هذا عندما:**
- ✅ تريد مراجعة SQL قبل التطبيق
- ✅ تريد تعديل migration يدوياً
- ✅ تريد تطبيق migration لاحقاً

---

### 5️⃣ تحديث Prisma Client / Generate Prisma Client

```bash
# تحديث Prisma Client بعد تغيير Schema
npx prisma generate
```

**استخدم هذا عندما:**
- ✅ قمت بتغيير `schema.prisma` مباشرة
- ✅ استخدمت `prisma db push` بدلاً من `migrate`
- ✅ بعد تطبيق migration جديد

---

### 6️⃣ Push Schema مباشرة (Development فقط) / Push Schema Directly

```bash
# ⚠️ للـ Development فقط - لا يستخدم في Production!
# يطبق التغييرات مباشرة بدون إنشاء migration
npx prisma db push
```

**استخدم هذا في:**
- ✅ Development environment
- ✅ Prototyping
- ✅ عندما تريد اختبار تغييرات سريعة

---

### 7️⃣ عرض حالة Migrations / Migration Status

```bash
# عرض حالة migrations
npx prisma migrate status
```

---

### 8️⃣ حل Conflicts في Migrations / Resolve Migration Conflicts

```bash
# حل conflicts في migrations
npx prisma migrate resolve --applied <migration_name>
# أو
npx prisma migrate resolve --rolled-back <migration_name>
```

---

## 🎯 السيناريو الموصى به / Recommended Workflow

### للتطوير / For Development:

```bash
# 1. تحديث schema.prisma
# 2. إنشاء وتطبيق migration
npx prisma migrate dev --name add_multi_tenancy_to_inventory

# 3. (اختياري) تشغيل seed
npx prisma db seed
```

### للإنتاج / For Production:

```bash
# 1. تأكد من أن schema.prisma محدث
# 2. تطبيق migrations فقط
npx prisma migrate deploy

# 3. تحديث Prisma Client
npx prisma generate
```

---

## 📝 مثال كامل / Complete Example

```bash
# 1. إنشاء migration للتغييرات الجديدة
npx prisma migrate dev --name add_multi_tenancy_to_inventory

# 2. إذا كان هناك أخطاء، يمكنك تعديل migration يدوياً
# ثم إعادة تطبيق:
npx prisma migrate deploy

# 3. تحديث Prisma Client
npx prisma generate

# 4. (اختياري) تشغيل seed لتحديث البيانات
npx prisma db seed
```

---

## ⚠️ تحذيرات مهمة / Important Warnings

1. **⚠️ احتفظ بنسخة احتياطية قبل Migration في Production**
2. **⚠️ راجع SQL قبل التطبيق في Production**
3. **⚠️ اختبر Migration في Development أولاً**
4. **⚠️ لا تستخدم `db push` في Production**

---

## 🔍 فحص Migration قبل التطبيق / Review Migration Before Apply

```bash
# 1. إنشاء migration بدون تطبيق
npx prisma migrate dev --create-only --name add_multi_tenancy_to_inventory

# 2. مراجعة ملف SQL في:
# prisma/migrations/YYYYMMDDHHMMSS_add_multi_tenancy_to_inventory/migration.sql

# 3. إذا كان كل شيء صحيح، قم بتطبيق:
npx prisma migrate deploy
```

---

## 📚 مراجع إضافية / Additional Resources

- [Prisma Migrate Docs](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma CLI Reference](https://www.prisma.io/docs/reference/api-reference/command-reference)

