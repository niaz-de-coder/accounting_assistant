<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

if (!isset($_SESSION['user_id']) || !isset($_SESSION['office_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

// Get office details
$stmt = $pdo->prepare("SELECT office_name, office_username FROM office_owner WHERE id = ?");
$stmt->execute([$_SESSION['office_id']]);
$office = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode([
    'success' => true,
    'user' => [
        'id' => $_SESSION['user_id'],
        'name' => $_SESSION['user_name'],
        'email' => $_SESSION['user_email']
    ],
    'office' => [
        'id' => $_SESSION['office_id'],
        'name' => $office['office_name'],
        'username' => $office['office_username'],
        'role' => $_SESSION['office_role'] ?? 'member'
    ]
]);
?>