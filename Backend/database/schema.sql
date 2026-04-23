-- PackMate Database Schema
-- Run this script on MySQL to create all tables (database: packmate)

-- Users table (for customer signup/login - keep structure if exists)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  mobile VARCHAR(15) NOT NULL,
  password VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin table (plain text login for admin panel)
CREATE TABLE IF NOT EXISTS admin (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  name VARCHAR(100) DEFAULT 'Admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin if not exists (email: admin@packmate.com, password: admin123)
INSERT IGNORE INTO admin (email, password, name) VALUES ('admin@packmate.com', 'admin123', 'Admin');

-- Companies (packing/moving companies - can be added by admin or self-register, approved by admin)
CREATE TABLE IF NOT EXISTS companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(100) NOT NULL DEFAULT '',
  phone VARCHAR(20) NOT NULL,
  location VARCHAR(200) NOT NULL,
  address TEXT,
  description TEXT,
  truck_types VARCHAR(255) DEFAULT 'small,medium,large',
  price_per_km DECIMAL(10,2) DEFAULT 0,
  approved TINYINT(1) DEFAULT 0 COMMENT '0=pending, 1=approved, 2=rejected',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings (user's booking with a company)
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  company_id INT NOT NULL,
  from_address TEXT NOT NULL,
  to_address TEXT NOT NULL,
  from_location VARCHAR(200),
  to_location VARCHAR(200),
  distance_km DECIMAL(10,2) DEFAULT 0,
  house_type VARCHAR(50) DEFAULT NULL COMMENT 'e.g. 1BHK, 2BHK, 3BHK, Villa, Office',
  truck_type VARCHAR(50) DEFAULT 'medium',
  estimated_boxes INT DEFAULT 0,
  estimated_cost DECIMAL(12,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'Pending' COMMENT 'Pending, Packing, Transit, Delivered',
  booking_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (company_id) REFERENCES companies(id)
);

-- Booking items (items in a booking - for estimation and list)
CREATE TABLE IF NOT EXISTS booking_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  item_type VARCHAR(100) NOT NULL COMMENT 'e.g. furniture, boxes, appliances',
  quantity INT DEFAULT 1,
  notes VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Payments (dummy success - store payment record)
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'success' COMMENT 'success, failed, pending',
  payment_method VARCHAR(50) DEFAULT 'card',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id)
);

-- Reviews (user reviews for company after delivery)
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  company_id INT NOT NULL,
  booking_id INT,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id)
);

-- Chat messages (simple chat per booking - no sockets, poll-based)
CREATE TABLE IF NOT EXISTS chat_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  sender_type VARCHAR(20) NOT NULL COMMENT 'user, company, admin',
  sender_id INT NOT NULL COMMENT 'user_id or company_id or admin_id',
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Indexes for common filters
CREATE INDEX idx_companies_location ON companies(location);
CREATE INDEX idx_companies_approved ON companies(approved);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_company ON bookings(company_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_chat_booking ON chat_messages(booking_id);

-- Migration: add password to companies if table already exists without it (run manually if needed)
-- ALTER TABLE companies ADD COLUMN password VARCHAR(100) NOT NULL DEFAULT '' AFTER email;
