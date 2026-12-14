-- Run this once AFTER importing schema.sql if your database was created from the earlier GPBD schema.
USE bloodlink;
ALTER TABLE users
  ADD COLUMN birthdate DATE NULL AFTER status,
  ADD COLUMN gender ENUM('Male','Female','Other','Prefer not to say') NULL AFTER birthdate,
  ADD COLUMN address VARCHAR(255) NULL AFTER gender,
  ADD COLUMN profile_picture VARCHAR(255) NULL AFTER address;
ALTER TABLE blood_requests
  ADD COLUMN reviewed_by BIGINT UNSIGNED NULL,
  ADD COLUMN reviewed_at DATETIME NULL;
ALTER TABLE blood_requests
  ADD CONSTRAINT fk_request_reviewer FOREIGN KEY(reviewed_by) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE donation_records
  ADD COLUMN created_by BIGINT UNSIGNED NULL,
  ADD CONSTRAINT fk_donation_admin FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL;
