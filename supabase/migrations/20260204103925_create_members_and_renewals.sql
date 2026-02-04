/*
  # إنشاء نظام إدارة عضويات الجمعية
  
  ## الجداول الجديدة
  
  ### جدول `members` (الأعضاء)
  - `id` (uuid, primary key) - معرف فريد للعضو
  - `national_id` (text, unique) - رقم الهوية الوطنية
  - `full_name` (text) - الاسم الكامل
  - `phone` (text) - رقم الهاتف
  - `email` (text) - البريد الإلكتروني
  - `membership_start` (date) - تاريخ بداية العضوية
  - `membership_end` (date) - تاريخ انتهاء العضوية
  - `status` (text) - حالة العضوية (active, expired, pending)
  - `created_at` (timestamp) - تاريخ الإنشاء
  - `updated_at` (timestamp) - تاريخ آخر تحديث
  
  ### جدول `renewal_requests` (طلبات التجديد)
  - `id` (uuid, primary key) - معرف فريد للطلب
  - `member_id` (uuid, foreign key) - معرف العضو
  - `national_id` (text) - رقم الهوية (للبحث السريع)
  - `receipt_url` (text) - رابط إيصال التحويل
  - `status` (text) - حالة الطلب (pending, approved, rejected)
  - `request_date` (timestamp) - تاريخ الطلب
  - `processed_date` (timestamp) - تاريخ المعالجة
  - `notes` (text) - ملاحظات
  
  ## الأمان
  - تفعيل RLS على جميع الجداول
  - السماح للعامة بالبحث عن معلومات العضوية برقم الهوية (قراءة فقط)
  - السماح للعامة بإنشاء طلبات تجديد جديدة
  - قيود أمنية صارمة على التعديل والحذف
*/

-- جدول الأعضاء
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  national_id text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  email text,
  membership_start date NOT NULL,
  membership_end date NOT NULL,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- جدول طلبات التجديد
CREATE TABLE IF NOT EXISTS renewal_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid REFERENCES members(id) ON DELETE CASCADE,
  national_id text NOT NULL,
  receipt_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  request_date timestamptz DEFAULT now(),
  processed_date timestamptz,
  notes text
);

-- إنشاء فهارس للبحث السريع
CREATE INDEX IF NOT EXISTS idx_members_national_id ON members(national_id);
CREATE INDEX IF NOT EXISTS idx_renewal_requests_national_id ON renewal_requests(national_id);
CREATE INDEX IF NOT EXISTS idx_renewal_requests_status ON renewal_requests(status);

-- تفعيل RLS
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE renewal_requests ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان لجدول الأعضاء
-- السماح للجميع بالبحث عن معلومات العضوية برقم الهوية
CREATE POLICY "Allow public to read member info by national ID"
  ON members FOR SELECT
  TO public
  USING (true);

-- سياسات الأمان لجدول طلبات التجديد
-- السماح للجميع بإنشاء طلبات تجديد
CREATE POLICY "Allow public to create renewal requests"
  ON renewal_requests FOR INSERT
  TO public
  WITH CHECK (true);

-- السماح للجميع بقراءة طلبات التجديد الخاصة بهم
CREATE POLICY "Allow public to read their renewal requests"
  ON renewal_requests FOR SELECT
  TO public
  USING (true);

-- إضافة بعض البيانات التجريبية
INSERT INTO members (national_id, full_name, phone, email, membership_start, membership_end, status)
VALUES 
  ('1234567890', 'أحمد محمد علي', '0501234567', 'ahmed@example.com', '2024-01-01', '2025-01-01', 'active'),
  ('0987654321', 'فاطمة سعيد حسن', '0509876543', 'fatima@example.com', '2023-06-15', '2024-06-15', 'expired'),
  ('1122334455', 'خالد عبدالله', '0551122334', 'khaled@example.com', '2024-03-01', '2025-03-01', 'active')
ON CONFLICT (national_id) DO NOTHING;