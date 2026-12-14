# GPBD PHP + MySQL setup (XAMPP)

## Requirements
- XAMPP with Apache, MySQL/MariaDB, and PHP 8.1 or later
- A browser and VS Code

## Install locally
1. Copy the repository folder into `C:\\xampp\\htdocs\\`.
2. Start Apache and MySQL in the XAMPP Control Panel.
3. Open phpMyAdmin at `http://localhost/phpmyadmin`.
4. Import `bloodlink/database/schema.sql`. It creates the `bloodlink` database and its tables.
5. Check `bloodlink/config/database.php`. Default XAMPP settings are host `127.0.0.1`, database `bloodlink`, user `root`, and an empty password. Change these if your local MySQL credentials differ.
6. Open `http://localhost/1D-GatheringPotentialDonors/bloodlink/` (adjust the folder name to the actual folder in htdocs).
7. Register a patient and a donor account and test logging in with each.
8. To create the first administrator, register an account normally, then run this in phpMyAdmin's SQL tab, replacing the email:
   `UPDATE users SET role='admin' WHERE email='your-admin-email@example.com';`
   Log out and log in again. Never add a public admin registration option.

## Main PHP routes
- `register.php`: donor/patient registration
- `login.php` and `logout.php`: session authentication
- `dashboard.php`: role-aware dashboard
- `patient/create-request.php`, `patient/requests.php`, `patient/settings.php`
- `donor/profile.php`, `donor/history.php`
- `admin/dashboard.php`, `admin/users.php`, `admin/donors.php`, `admin/requests.php`

## Important integration note
The older root-level `login.html`, `register.html`, and static dashboard HTML pages are still prototype pages. The PHP app under `bloodlink/` is the database-backed version. Use the PHP routes above for database testing; opening an `.html` file directly will not run PHP or authenticate against MySQL.

Before public deployment, configure strong database credentials, HTTPS, backups, and a private admin account. Do not upload production database passwords to GitHub.
