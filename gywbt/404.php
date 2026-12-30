<?php
// Every address that does not exist lands here (see .htaccess): GoDaddy ignores ErrorDocument and shows bare text.
http_response_code(404);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
readfile(__DIR__ . '/404.html');
