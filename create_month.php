<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

try {
    $stmt = $pdo->prepare("INSERT INTO accounting_months (year_id, month_number, month_name) VALUES (?, ?, ?)");
    $stmt->execute([$data['year_id'], $data['month_number'], $data['month_name']]);
    
    echo json_encode(['success' => true, 'month_id' => $pdo->lastInsertId()]);
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>