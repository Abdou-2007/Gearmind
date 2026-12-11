<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
echo json_encode([
  'name' => 'GearMind',
  'creatorName' => 'Abdou',
  'creatorRole' => 'Student developer',
  'projectLabel' => 'GearMind automotive diagnostics school project',
  'contactEmail' => 'boudgabdelkader063@gmail.com'
], JSON_UNESCAPED_SLASHES);
