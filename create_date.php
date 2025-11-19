<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

try {
    $date_value = $data['date_value'];
    $month_id = $data['month_id'];
    
    // Validate the date
    if (!strtotime($date_value)) {
        echo json_encode(['success' => false, 'message' => 'Invalid date']);
        exit;
    }
    
    // Check if date already exists for this month
    $stmt = $pdo->prepare("SELECT id FROM accounting_dates WHERE month_id = ? AND date_value = ?");
    $stmt->execute([$month_id, $date_value]);
    
    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => false, 'message' => 'Date already exists in this month']);
        exit;
    }
    
    $stmt = $pdo->prepare("INSERT INTO accounting_dates (month_id, date_value) VALUES (?, ?)");
    $stmt->execute([$month_id, $date_value]);
    
    echo json_encode(['success' => true, 'date_id' => $pdo->lastInsertId()]);
} catch(PDOException $e) {
    if ($e->getCode() == 23000) {
        echo json_encode(['success' => false, 'message' => 'Date already exists']);
    } else {
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}
?>