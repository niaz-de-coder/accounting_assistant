<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$office_id = $_GET['office_id'] ?? null;

if (!$office_id) {
    echo json_encode(['success' => false, 'message' => 'Office ID required']);
    exit;
}

$stmt = $pdo->prepare("SELECT * FROM accounting_years WHERE office_id = ? ORDER BY year_amount DESC");
$stmt->execute([$office_id]);
$years = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'years' => $years]);
?>