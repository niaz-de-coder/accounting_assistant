<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$office_id = $data['office_id'];
$year_amount = $data['year_amount'];

try {
    $stmt = $pdo->prepare("INSERT INTO accounting_years (office_id, year_amount) VALUES (?, ?)");
    $stmt->execute([$office_id, $year_amount]);
    
    echo json_encode(['success' => true, 'year_id' => $pdo->lastInsertId()]);
} catch(PDOException $e) {
    if ($e->getCode() == 23000) {
        echo json_encode(['success' => false, 'message' => 'Year already exists']);
    } else {
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}
?>