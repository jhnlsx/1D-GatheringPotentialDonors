# BloodLink — GPBD PHP/MySQL application

The PHP application is in this folder. Older root-level HTML files are retained as design references.

## InfinityFree deployment
1. Create the MySQL database in the InfinityFree control panel.
2. Select the database in phpMyAdmin and import database/schema.sql. The schema creates missing tables without dropping existing records.
3. Open config/database.php and replace YOUR_INFINITYFREE_MYSQL_PASSWORD with your database password. Never commit the real password to this public repository.
4. Upload the contents of this bloodlink folder into your hosting htdocs folder. If uploading the entire repository, open yourdomain/bloodlink/.
5. Test donor registration, patient registration, login, donor availability, request submission, and admin review.

## First administrator
Register your own account normally, then run once in phpMyAdmin (replace the email): UPDATE users SET role='admin' WHERE email='your-admin-email@example.com'; Log out and log back in. Public admin registration is disabled.

## Local XAMPP
Change the connection values in config/database.php to your local MySQL settings, import database/schema.sql, then open localhost/project-folder/bloodlink/.

## Features and limits
Donor and patient registration, password hashing, role-restricted pages, CSRF-protected forms, prepared statements, donor availability, patient request tracking, public approved requests, and admin donor/account/request management. This is an academic coordination tool, not a clinical decision system or certified blood bank. It does not medically screen donors, automatically match donors, guarantee compatibility, or guarantee supply. Confirm arrangements with an authorized blood service. Use HTTPS and strong passwords before public deployment.
