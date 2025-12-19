# قاعدة البيانات - توصيل وهران
# Database Setup - Tawsil Oran (SQLite)

## المتطلبات | Prerequisites

- Node.js 18+
- better-sqlite3 (سيتم تثبيته تلقائياً)

## التثبيت | Installation

### الخطوة 1: تثبيت المكتبة | Step 1: Install Package

```bash
npm install better-sqlite3
```

### الخطوة 2: إنشاء قاعدة البيانات | Step 2: Initialize Database

```bash
npm run db:init
```

أو يدوياً:
```bash
sqlite3 database/tawsil_oran.db < database/schema.sql
```

## هيكل الجداول | Table Structure

### جدول المستخدمين | Users Table
| العمود | النوع | الوصف |
|--------|------|-------|
| id | TEXT (UUID) | المعرف الفريد |
| full_name | TEXT | الاسم الكامل |
| phone | TEXT | رقم الهاتف (+213...) |
| role | TEXT | الدور (customer/driver/admin) |
| password_hash | TEXT | كلمة المرور المشفرة |
| is_online | INTEGER | حالة السائق (1=متصل/0=غير متصل) |
| current_lat/lng | REAL | موقع السائق الحالي |

### جدول الطلبات | Orders Table
| العمود | النوع | الوصف |
|--------|------|-------|
| id | TEXT (UUID) | معرف الطلب |
| customer_id | TEXT | معرف الزبون |
| driver_id | TEXT | معرف السائق (فارغ حتى القبول) |
| service_type | TEXT | نوع الخدمة (groceries/package/custom) |
| pickup_lat/lng | REAL | موقع الاستلام |
| dropoff_lat/lng | REAL | موقع التوصيل |
| price_dzd | INTEGER | السعر بالدينار الجزائري |
| status | TEXT | حالة الطلب |

## القيم المسموحة | Allowed Values

```
-- أدوار المستخدمين | User Roles
role: 'customer', 'driver', 'admin'

-- حالات الطلب | Order Status
status: 'pending', 'accepted', 'picked_up', 'delivered', 'cancelled'

-- أنواع الخدمات | Service Types
service_type: 'groceries', 'package', 'custom'
```

## استعلامات مفيدة | Useful Queries

```sql
-- عرض جميع السائقين المتصلين
SELECT * FROM users WHERE role = 'driver' AND is_online = 1;

-- عرض الطلبات المعلقة
SELECT * FROM orders WHERE status = 'pending';

-- عرض طلبات زبون معين
SELECT * FROM orders WHERE customer_id = 'uuid-here';

-- إحصائيات الطلبات
SELECT status, COUNT(*) as count FROM orders GROUP BY status;

-- أحدث 10 طلبات
SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;
```

## ملفات قاعدة البيانات | Database Files

```
database/
├── schema.sql          # سكيما قاعدة البيانات
├── tawsil_oran.db      # ملف قاعدة البيانات (يتم إنشاؤه)
├── README.md           # هذا الملف
└── db.js               # ملف الاتصال بقاعدة البيانات
```

## ملاحظات | Notes

⚠️ **هام:**
- SQLite مناسب للتطوير والمشاريع الصغيرة
- لا تحتاج لتثبيت خادم قاعدة بيانات منفصل
- ملف قاعدة البيانات (.db) يجب إضافته إلى .gitignore
- استخدم bcrypt لتشفير كلمات المرور
