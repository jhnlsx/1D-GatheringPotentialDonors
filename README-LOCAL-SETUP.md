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


## Password reset email configuration

The password reset pages use a one-time random token stored as a SHA-256 hash in MySQL. The actual link is sent only through PHP's configured mail transport.

For a live host, set these environment variables in the hosting control panel:

- APP_URL: the public base URL of this installation, without a trailing slash (for example, https://your-domain.example).
- MAIL_FROM: a sender email address on a domain you control.

The server's PHP mail transport must also be configured and permitted by the host. Standard XAMPP installations do not automatically send email; configure a trusted SMTP/sendmail transport before testing password recovery. Reset tokens are not displayed in the browser or written to public pages.

## Security and deployment checklist

- Use HTTPS on the live domain.
- Set a unique, strong MySQL password and a database user limited to this application's database.
- Set DB_HOST, DB_NAME, DB_USER, DB_PASS, APP_URL, and MAIL_FROM in the hosting environment.
- Keep database exports, account credentials, and private donor/patient data out of Git.
- Review donor consent, privacy notices, retention, and authorized access before entering real information.
- BloodLink's potential donor lookup is only a coordination aid. It does not determine blood compatibility or medical eligibility.

  
## Automated donor reminder task

The application can create in-app reminders for scheduled donations due within the next three days. The donor portal also checks for reminders when it loads donation history.

For reminders to be created even when donors are not logged in, schedule the CLI task to run daily.

**Windows Task Scheduler / XAMPP**

Program: C:\xampp\php\php.exe

Arguments: C:\xampp\htdocs\bloodlink\php\tasks\process_donor_reminders.php

Set the task to run once daily. On a Linux host, use the hosting control panel's cron feature if available:

php /path/to/bloodlink/php/tasks/process_donor_reminders.php

The task only creates in-app notifications; it does not send SMS or email reminders.
