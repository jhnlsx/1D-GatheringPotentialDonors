<?php
declare(strict_types=1);
// Replace the password below privately before uploading. Never commit the real password.
$host='sql211.infinityfree.com';
$db='if0_43481325_gatheringpotentialdonors';
$user='if0_43481325';
$pass='YOUR_INFINITYFREE_MYSQL_PASSWORD';
$charset='utf8mb4';
$dsn="mysql:host={$host};dbname={$db};charset={$charset}";
$options=[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false];
try{$pdo=new PDO($dsn,$user,$pass,$options);}catch(PDOException $e){error_log('BloodLink DB: '.$e->getMessage());http_response_code(503);exit('Database connection failed. Check config/database.php and your InfinityFree database settings.');}
