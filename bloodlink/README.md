# BloodLink — Clean PHP/MySQL application

This is the clean rebuild workspace. The previous root-level files are retained as a backup/reference; the new application lives in this folder.

## Requirements
- PHP 8.1+
- MySQL 8+
- Apache (XAMPP is suitable for local development)

## Setup
1. Copy the repository into your web server document root.
2. Create a MySQL database named `bloodlink`.
3. Import `database/schema.sql`.
4. Update `config/database.php` with your local database credentials.
5. Open `/1D-GatheringPotentialDonors/bloodlink/` in your browser.

## Roles
- Donor: registration, profile, availability and donation history.
- Patient/requester: submit and track blood requests.
- Admin: review donors, requests and user accounts.

## Important
This is a student project foundation, not a certified clinical or blood-bank system. Do not use it to make medical eligibility decisions. Real deployment requires HTTPS, secure hosting, backups, privacy review, and authorization by the relevant blood service. Donor personal information must never be exposed publicly.
