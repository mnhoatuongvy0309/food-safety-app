-- ===== FOOD SAFETY MANAGEMENT SCHEMA (Supabase/PostgreSQL) =====

-- 1. Menu Templates (Thực đơn mẫu)
CREATE TABLE menu_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  template_name VARCHAR(50), -- "Mẫu 1" or "Mẫu 2"
  day_of_week INT CHECK (day_of_week BETWEEN 2 AND 6), -- 2=Thứ 2, 3=Thứ 3, ..., 6=Thứ 6
  meal_type VARCHAR(20), -- "Sáng", "Trưa", "Chiều"
  dishes JSONB, -- Array of {id, name, ingredients: [{name, unit, quantity}]}
  created_by UUID REFERENCES auth.users(id)
);

-- 2. Week Scheduler (Lịch trình 37 tuần học)
CREATE TABLE week_scheduler (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  week_number INT CHECK (week_number BETWEEN 1 AND 37),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  template_used VARCHAR(50), -- "Mẫu 1" or "Mẫu 2"
  school_year VARCHAR(20), -- "2025-2026"
  created_by UUID REFERENCES auth.users(id),
  CONSTRAINT unique_week_per_school_year UNIQUE (week_number, school_year)
);

-- 3. Daily Steps (Kết quả 4 bước hàng ngày)
CREATE TABLE daily_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  work_date DATE NOT NULL,
  week_number INT CHECK (week_number BETWEEN 1 AND 37),
  template_used VARCHAR(50),
  
  -- Bước 1: Nhập kho (Storage Input)
  step1_status VARCHAR(20), -- "pending", "completed"
  step1_data JSONB, -- {meal_type, dishes: [{id, name, quantity, unit, notes}]}
  step1_timestamp TIMESTAMP,
  
  -- Bước 2: Chế biến (Preparation)
  step2_status VARCHAR(20),
  step2_data JSONB, -- {meal_type, prep_time_start, prep_time_end, notes}
  step2_timestamp TIMESTAMP,
  
  -- Bước 3: Trước khi ăn (Before Serving)
  step3_status VARCHAR(20),
  step3_data JSONB, -- {meal_type, sensory_check: {color, smell, taste}, allowed_to_serve: boolean}
  step3_timestamp TIMESTAMP,
  
  -- Bước 4: Lưu & Hủy mẫu (Sample Storage)
  step4_status VARCHAR(20),
  step4_data JSONB, -- {meal_type, dishes: [{id, name, storage_location, storage_time}]}
  step4_timestamp TIMESTAMP,
  step4_expiry TIMESTAMP, -- 24h after step4_timestamp
  step4_disposed BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  children_count INT,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  school_id UUID
);

-- 4. Sample Disposal Log (Nhật ký hủy mẫu)
CREATE TABLE sample_disposal_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  daily_step_id UUID NOT NULL REFERENCES daily_steps(id) ON DELETE CASCADE,
  disposed_at TIMESTAMP NOT NULL,
  disposed_by UUID REFERENCES auth.users(id),
  notes TEXT
);

-- 5. Users / Schools (Người dùng & Trường)
CREATE TABLE schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  school_name VARCHAR(255) NOT NULL,
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  principal_name VARCHAR(100),
  nutritionist_name VARCHAR(100)
);

CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  school_id UUID NOT NULL REFERENCES schools(id),
  role VARCHAR(50), -- "admin", "nutritionist", "cook", "manager"
  created_at TIMESTAMP DEFAULT now()
);

-- ===== INDEXES FOR PERFORMANCE =====
CREATE INDEX idx_daily_steps_work_date ON daily_steps(work_date);
CREATE INDEX idx_daily_steps_step4_expiry ON daily_steps(step4_expiry) WHERE step4_disposed = FALSE;
CREATE INDEX idx_menu_templates_template ON menu_templates(template_name, day_of_week, meal_type);
CREATE INDEX idx_week_scheduler_week ON week_scheduler(week_number, school_year);

-- ===== SAMPLE DATA (Optional for Testing) =====
-- Uncomment below if you want sample data

/*
INSERT INTO schools (school_name, address, phone, email, principal_name, nutritionist_name)
VALUES (
  'Trường Tiểu học Nguyễn Phan Vinh',
  'Sơn Trà, Đà Nẵng, Vietnam',
  '02363123456',
  'contact@nguyenphanvinh.edu.vn',
  'Ông Trần Văn A',
  'Bà Lê Thị B'
);
*/

-- ===== POLICIES (RLS) =====
ALTER TABLE menu_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE week_scheduler ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE sample_disposal_log ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see data from their school
CREATE POLICY school_isolation ON daily_steps
  USING (school_id IN (
    SELECT school_id FROM user_roles WHERE user_id = auth.uid()
  ));
