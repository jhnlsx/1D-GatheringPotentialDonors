# GPBD PHP + MySQL setup (XAMPP)

## Requirements
- XAMPP with Apache, MySQL/MariaDB, and PHP 8.1+
- VS Code and a browser

## Local installation
1. Copy the repository folder into `C:\\xampp\\htdocs\\`.
2. Start Apache and MySQL in XAMPP.
3. Open `http://localhost/phpmyadmin`.
4. Import `bloodlink/database/schema.sql`.
5. Then run `bloodlink/database/002_profile_and_audit_fields.sql` once in phpMyAdmin's SQL tab. This adds profile and audit columns required by the patient profile and admin workflows. Back up an existing database first; do not run the migration twice.
6. Check `bloodlink/config/database.php`. Default XAMPP values: host `127.0.0.1`, database `bloodlink`, user `root`, blank password. Change them to match your local MySQL setup.
7. Open `http://localhost/1D-GatheringPotentialDonors/bloodlink/` (change the folder name to the actual folder inside htdocs).
8. Register patient and donor test accounts.
9. To create the first administrator, register an account normally, then run this SQL with your own email:
   `UPDATE users SET role='admin' WHERE email='your-admin-email@example.com';`
   Log out and sign in again. There is intentionally no public admin registration.

## PHP pages
- `register.php`, `login.php`, `logout.php`, `dashboard.php`
- Patient: `patient/profile.php`, `patient/create-request.php`, `patient/requests.php`, `patient/settings.php`
- Donor: `donor/profile.php`, `donor/history.php`
- Admin: `admin/dashboard.php`, `admin/users.php`, `admin/donors.php`, `admin/requests.php`

## Important
The root-level `.html` login, registration, and dashboards are still prototype pages and are not connected to this PHP app. PHP cannot execute when an HTML file is opened directly. Use the `bloodlink/` PHP routes above for database testing. The existing PHP module has not yet been connected to the original GPBD dashboard layouts.

Before public deployment, configure unique database credentials, HTTPS, backups, and a private admin account. Never commit production passwords to GitHub. This system is a coordination prototype, not a medical eligibility or emergency-response service.
