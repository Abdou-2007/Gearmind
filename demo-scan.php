<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$profiles = [
  'healthy' => ['health' => 96, 'rpm' => 742, 'speed' => 0, 'coolant' => 88, 'voltage' => 12.6, 'milOn' => false, 'codes' => []],
  'maintenance' => ['health' => 78, 'rpm' => 756, 'speed' => 0, 'coolant' => 91, 'voltage' => 12.3, 'milOn' => true, 'codes' => [['code' => 'P0420', 'severity' => 'medium']]],
  'urgent' => ['health' => 48, 'rpm' => 811, 'speed' => 0, 'coolant' => 96, 'voltage' => 11.9, 'milOn' => true, 'codes' => [['code' => 'P0300', 'severity' => 'high'], ['code' => 'P0171', 'severity' => 'medium']]]
];
$profile = $_GET['profile'] ?? 'healthy';
echo json_encode($profiles[$profile] ?? $profiles['healthy'], JSON_UNESCAPED_SLASHES);
