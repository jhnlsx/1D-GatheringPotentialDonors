CREATE DATABASE IF NOT EXISTS bloodlink_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bloodlink_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role ENUM('donor','user') NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  privacy_consent_at DATETIME NULL,
  status ENUM('active','suspended') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role_status (role, status),
  INDEX idx_users_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS administrators (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('active','suspended') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donors (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  date_of_birth DATE NULL,
  blood_type ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  address VARCHAR(255) NOT NULL,
  municipality VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL DEFAULT 'Occidental Mindoro',
  consent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_donors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_donors_blood_type (blood_type),
  INDEX idx_donors_location (municipality, province)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS patients (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  submitted_by_user_id BIGINT UNSIGNED NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  contact_number VARCHAR(30) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_patients_user FOREIGN KEY (submitted_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_patients_user (submitted_by_user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS blood_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  requester_user_id BIGINT UNSIGNED NOT NULL,
  patient_id BIGINT UNSIGNED NOT NULL,
  blood_type ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units_requested TINYINT UNSIGNED NOT NULL,
  hospital_name VARCHAR(180) NOT NULL,
  municipality VARCHAR(100) NOT NULL,
  urgency ENUM('routine','urgent','emergency') NOT NULL DEFAULT 'routine',
  notes TEXT NULL,
  status ENUM('pending','under_review','coordinating','fulfilled','rejected','cancelled') NOT NULL DEFAULT 'pending',
  reviewed_by_admin_id BIGINT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_requests_user FOREIGN KEY (requester_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_requests_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
  CONSTRAINT fk_requests_admin FOREIGN KEY (reviewed_by_admin_id) REFERENCES administrators(id) ON DELETE SET NULL,
  CONSTRAINT chk_request_units CHECK (units_requested BETWEEN 1 AND 20),
  INDEX idx_requests_status_created (status, created_at),
  INDEX idx_requests_blood_type (blood_type),
  INDEX idx_requests_user (requester_user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donor_availability (
  donor_id BIGINT UNSIGNED PRIMARY KEY,
  status ENUM('available','unavailable','temporarily_unavailable') NOT NULL DEFAULT 'unavailable',
  donor_note VARCHAR(255) NULL,
  last_confirmed_at DATETIME NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_availability_donor FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE,
  INDEX idx_availability_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donation_records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  donor_id BIGINT UNSIGNED NOT NULL,
  blood_request_id BIGINT UNSIGNED NULL,
  recorded_by_admin_id BIGINT UNSIGNED NOT NULL,
  donation_date DATE NOT NULL,
  units_collected TINYINT UNSIGNED NOT NULL DEFAULT 1,
  facility_name VARCHAR(180) NOT NULL,
  status ENUM('scheduled','completed','cancelled') NOT NULL DEFAULT 'scheduled',
  notes VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_donation_donor FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE RESTRICT,
  CONSTRAINT fk_donation_request FOREIGN KEY (blood_request_id) REFERENCES blood_requests(id) ON DELETE SET NULL,
  CONSTRAINT fk_donation_admin FOREIGN KEY (recorded_by_admin_id) REFERENCES administrators(id) ON DELETE RESTRICT,
  INDEX idx_donations_donor_date (donor_id, donation_date),
  INDEX idx_donations_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donor_schedule_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  donor_id BIGINT UNSIGNED NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_facility VARCHAR(180) NOT NULL,
  message VARCHAR(1000) NULL,
  status ENUM('pending','approved','declined','cancelled') NOT NULL DEFAULT 'pending',
  reviewed_by_admin_id BIGINT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_schedule_donor FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE RESTRICT,
  CONSTRAINT fk_schedule_admin FOREIGN KEY (reviewed_by_admin_id) REFERENCES administrators(id) ON DELETE SET NULL,
  INDEX idx_schedule_status_date (status, preferred_date),
  INDEX idx_schedule_donor_date (donor_id, preferred_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipient_type ENUM('user','admin') NOT NULL,
  recipient_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_recipient (recipient_type, recipient_id, is_read, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_type ENUM('user','admin','system') NOT NULL,
  actor_id BIGINT UNSIGNED NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(80) NULL,
  entity_id BIGINT UNSIGNED NULL,
  description VARCHAR(1000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_actor (actor_type, actor_id, created_at),
  INDEX idx_activity_entity (entity_type, entity_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  account_type ENUM('user','admin') NOT NULL,
  account_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_password_reset_account (account_type, account_id),
  INDEX idx_password_reset_expiry (expires_at)
) ENGINE=InnoDB;

-- No demo accounts or sample records are inserted.
-- Create the first administrator using php/tools/create_admin.php from the command line.
