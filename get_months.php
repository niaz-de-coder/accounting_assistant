<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$year_id = $_GET['year_id'] ?? null;

$stmt = $pdo->prepare("SELECT * FROM accounting_months WHERE year_id = ? ORDER BY month_number");
$stmt->execute([$year_id]);
$months = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'months' => $months]);
?>