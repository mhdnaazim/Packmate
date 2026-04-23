-- Run this if your bookings table was created before house_type was added
-- (Skip if you get "Duplicate column" error.)
ALTER TABLE bookings ADD COLUMN house_type VARCHAR(50) DEFAULT NULL COMMENT 'e.g. 1BHK, 2BHK, Villa, Office';
