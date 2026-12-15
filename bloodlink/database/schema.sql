-- Select the existing InfinityFree database in phpMyAdmin before importing.
-- Safe to import on an existing install: creates missing tables without dropping records.
SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS users(
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 full_name VARCHAR(120) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 role ENUM('donor','patient','admin') NOT NULL DEFAULT 'donor',
 status ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_users_role_status(role,status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS donor_profiles(
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 blood_type ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
 availability ENUM('available','unavailable','unknown') NOT NULL DEFAULT 'unknown',
 last_donation_date DATE NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_donor_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_donor_blood_availability(blood_type,availability)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS blood_requests(
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 requester_id BIGINT UNSIGNED NOT NULL,
 blood_type ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
 units_needed TINYINT UNSIGNED NOT NULL,
 city VARCHAR(100) NOT NULL,
 urgency ENUM('normal','urgent') NOT NULL DEFAULT 'normal',
 status ENUM('pending','approved','rejected','fulfilled') NOT NULL DEFAULT 'pending',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_request_user FOREIGN KEY(requester_id) REFERENCES users(id) ON DELETE RESTRICT,
 INDEX idx_request_status_date(status,created_at),
 INDEX idx_request_requester(requester_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS donation_records(
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 donor_user_id BIGINT UNSIGNED NOT NULL,
 donation_date DATE NOT NULL,
 collection_site VARCHAR(160) NULL,
 notes VARCHAR(500) NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_donation_donor FOREIGN KEY(donor_user_id) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_donation_donor_date(donor_user_id,donation_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Register your own account, then promote it once:
-- UPDATE users SET role='admin' WHERE email='your-admin-email@example.com';
