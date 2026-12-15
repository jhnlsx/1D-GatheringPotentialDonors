# BloodLink — GPBD PHP/MySQL application

Use the PHP application in this folder. The old root HTML files remain as design references.

## InfinityFree deployment
1. Create the MySQL database in the InfinityFree control panel.
2. Select that database in phpMyAdmin and import database/schema.sql. IMPORTANT: this schema drops and recreates the four application tables, so do not import it over records you need to keep.
3. Open config/database.php and replace YOUR_INFINITYFREE_MYSQL_PASSWORD with your database password. Never commit the real password to this public repository.
4. Upload the contents of this bloodlink folder into your hosting htdocs folder. If you upload the whole repository instead, visit yourdomain/bloodlink/.
5. Test donor registration, patient registration, login, donor availability, request submission, and admin review.

## First administrator
Register your own account normally, then run this once in phpMyAdmin, replacing the email: UPDATE users SET role='admin' WHERE email='your-admin-email@example.com'; Log out and log back in. Admin registration is intentionally not public.

## Local XAMPP
Set host/database/user/password in config/database.php for your local MySQL instance, import database/schema.sql, and open localhost/project-folder/bloodlink/.

## Features and limits
Donor and patient accounts, password hashing, role-restricted pages, CSRF tokens, prepared statements, donor availability, patient request tracking, public approved requests, admin donor/account/request management. This is an academic coordination tool, not a clinical decision system or certified blood bank. It does not medically screen donors, automatically match donors, guarantee compatibility, or guarantee supply. Confirm all arrangements with an authorized blood service. Use HTTPS and strong passwords in production.
