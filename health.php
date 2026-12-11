<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
echo json_encode(['status' => 'ok', 'service' => 'GearMind PHP/XAMPP API', 'time' => gmdate('c')], JSON_UNESCAPED_SLASHES);
