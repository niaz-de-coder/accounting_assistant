<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$year_id = $data['year_id'];

try {
    $stmt = $pdo->prepare("DELETE FROM accounting_years WHERE id = ?");
    $stmt->execute([$year_id]);
    
    echo json_encode(['success' => true]);
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>