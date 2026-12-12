CREATE DATABASE IF NOT EXISTS blood_donor_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE blood_donor_system;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('donor','requester','admin') NOT NULL DEFAULT 'donor',
  status ENUM('active','pending','suspended') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role_status (role,status)
) ENGINE=InnoDB;

-- Create the first administrator manually after registration:
-- UPDATE users SET role='admin' WHERE email='your-authorized-admin@email.com';
-- Do not expose public administrator registration.
CREATE TABLE IF NOT EXISTS blood_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  requester_id BIGINT UNSIGNED NOT NULL,
  patient_name VARCHAR(120) NOT NULL,
  blood_type ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units TINYINT UNSIGNED NOT NULL,
  facility VARCHAR(180) NOT NULL,
  contact VARCHAR(30) NOT NULL,
  needed_date DATE NOT NULL,
  urgency ENUM('Normal','Urgent','Emergency') NOT NULL DEFAULT 'Normal',
  status ENUM('pending','reviewing','fulfilled','closed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_blood_requests_requester FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_blood_requests_status_date (status,needed_date),
  INDEX idx_blood_requests_requester (requester_id)
) ENGINE=InnoDB;
