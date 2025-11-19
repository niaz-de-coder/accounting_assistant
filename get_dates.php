<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$month_id = $_GET['month_id'] ?? null;

$stmt = $pdo->prepare("SELECT * FROM accounting_dates WHERE month_id = ? ORDER BY date_value");
$stmt->execute([$month_id]);
$dates = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'dates' => $dates]);
?>