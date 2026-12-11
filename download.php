<?php
declare(strict_types=1);
$apk = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'downloads' . DIRECTORY_SEPARATOR . 'GearMind.apk';
if (!is_file($apk)) {
  http_response_code(404);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'The Android APK has not been published yet.';
  exit;
}
header('Content-Type: application/vnd.android.package-archive');
header('Content-Disposition: attachment; filename="GearMind.apk"');
header('Content-Length: ' . filesize($apk));
readfile($apk);
