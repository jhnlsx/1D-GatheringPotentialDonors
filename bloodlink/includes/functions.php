<?php
declare(strict_types=1);
function e(?string $v):string{return htmlspecialchars($v??'',ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function url(string $p=''):string{return APP_BASE_URL.'/'.ltrim($p,'/');}
function redirect(string $p):never{header('Location: '.$p);exit;}
function dashboard_url(array $u):string{return match($u['role']??''){'admin'=>url('admin/dashboard.php'),'donor'=>url('donor/profile.php'),'patient'=>url('patient/requests.php'),default=>url('login.php')};}
function csrf_token():string{if(empty($_SESSION['csrf_token']))$_SESSION['csrf_token']=bin2hex(random_bytes(32));return $_SESSION['csrf_token'];}
function verify_csrf():void{$s=$_POST['csrf_token']??'';if(!is_string($s)||!hash_equals(csrf_token(),$s)){http_response_code(419);exit('Your session expired. Refresh the page and try again.');}}
function current_user():?array{return $_SESSION['user']??null;}
function require_login():array{$u=current_user();if(!$u)redirect(url('login.php'));return $u;}
function require_role(string ...$roles):array{$u=require_login();if(!in_array($u['role'],$roles,true)){http_response_code(403);exit('You do not have permission to access this page.');}return $u;}
function flash(string $k,?string $m=null):?string{if($m!==null){$_SESSION['flash'][$k]=$m;return null;}$v=$_SESSION['flash'][$k]??null;unset($_SESSION['flash'][$k]);return $v;}
function blood_types():array{return ['A+','A-','B+','B-','AB+','AB-','O+','O-'];}
