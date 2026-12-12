# Potential Blood Donor Gathering System

## Important
This project now has a PHP/MySQL starting foundation. It is not a complete production blood-service platform yet. Do not use it to make medical eligibility decisions or to replace emergency services.

## Requirements
- PHP 8.1+ with PDO MySQL enabled
- MySQL or MariaDB
- Apache (XAMPP is suitable for local development)

GitHub Pages and opening PHP files directly in Chrome will not execute PHP. Run this project through Apache.

## Local XAMPP setup
1. Copy the repository folder into `C:\xampp\htdocs\1D-GatheringPotentialDonors`.
2. Start Apache and MySQL in XAMPP.
3. Open phpMyAdmin at `http://localhost/phpmyadmin`.
4. Import `database/schema.sql`.
5. Open `includes/db.php` and set DB host, database name, username, and password for your machine.
6. Visit `http://localhost/1D-GatheringPotentialDonors/`.
7. Register a donor or requester account, then sign in.

## Administrator account
Public registration deliberately does not offer an administrator role. Register an account using the normal registration form, then run this SQL in phpMyAdmin for the authorized administrator email:
`UPDATE users SET role='admin' WHERE email='authorized-admin@example.com';`

## Security notes
Passwords are stored using PHP `password_hash()` and checked using `password_verify()`. SQL uses prepared statements. Sessions are regenerated after successful authentication. Before public deployment, configure HTTPS, secure cookie settings, CSRF protection, rate limiting, backups, privacy notice/consent, and an authorized administrator account. Never commit production database credentials or real donor/patient data to GitHub.

## Current implementation scope
Implemented foundation: public landing page, donor/requester registration, secure sign-in, sign-out, role-aware account dashboard, profile view, and SQL schema. Blood request workflows, donor availability, verification, notifications, audit logs, and complete admin management still need to be built and tested before real-world use.
