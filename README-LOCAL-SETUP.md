# BloodLink — Local Development Setup

This repository is being upgraded from a static HTML prototype into a PHP/MySQL application. The original main branch is preserved; development is happening in upgrade/bloodlink-functional-portals.

## Requirements

- XAMPP with Apache, PHP 8.1+ and MySQL/MariaDB
- Visual Studio Code
- Google Chrome or another modern browser

## Local setup

1. Download or clone this repository into C:\xampp\htdocs\bloodlink.
2. Start Apache and MySQL in the XAMPP Control Panel.
3. Open phpMyAdmin at http://localhost/phpmyadmin.
4. Import database/bloodlink.sql.
5. Check php/config/database.php. The defaults match a standard local XAMPP installation (root with an empty password). Change them if your MySQL setup uses a password.
6. Create the first administrator from a terminal:

   cd C:\xampp\htdocs\bloodlink
   C:\xampp\php\php.exe php\tools\create_admin.php

   The command asks for the administrator's name, email, and password. There are no built-in administrator credentials.

7. Open the application through Apache at http://localhost/bloodlink/. Do not open HTML files using file://.

## Important

- GitHub Pages only serves static files; it does not execute PHP or connect to MySQL. Use XAMPP locally or a PHP/MySQL web host for the live application.
- Never commit real passwords, database credentials, private patient details, or donor medical information.
- Donor matching is a coordination aid only. Blood compatibility, eligibility, screening, and collection decisions must be made by qualified medical personnel.
- Before public deployment, configure HTTPS, database credentials through hosting environment settings, reliable email delivery for password resets, backups, and a privacy notice/consent process.
- This repository does not include sample user accounts or fabricated donor/request records.
