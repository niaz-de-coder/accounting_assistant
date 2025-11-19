<?php
// create_office.php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $office_name = trim($data['office_name']);
    $office_username = trim($data['office_username']);
    $office_email = trim($data['office_email']);
    $office_password = $data['office_password'];
    $owner_user_id = $_SESSION['user_id'];
    
    // Validate inputs
    if (empty($office_name) || empty($office_username) || empty($office_email) || empty($office_password)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        exit;
    }
    
    if (!filter_var($office_email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Invalid email format']);
        exit;
    }
    
    // Check if office username already exists
    $stmt = $pdo->prepare("SELECT id FROM office_owner WHERE office_username = ?");
    $stmt->execute([$office_username]);
    
    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => false, 'message' => 'Office username already exists']);
        exit;
    }
    
    // Hash password
    $hashedPassword = password_hash($office_password, PASSWORD_DEFAULT);
    
    // Insert office
    try {
        $stmt = $pdo->prepare("INSERT INTO office_owner (office_name, office_username, office_email, office_password, owner_user_id) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$office_name, $office_username, $office_email, $hashedPassword, $owner_user_id]);
        
        $office_id = $pdo->lastInsertId();
        
        // Automatically add creator as member
        $stmt = $pdo->prepare("INSERT INTO office_members (user_id, office_id) VALUES (?, ?)");
        $stmt->execute([$owner_user_id, $office_id]);
        
        $_SESSION['office_id'] = $office_id;
        $_SESSION['office_name'] = $office_name;
        $_SESSION['office_role'] = 'owner';
        
        echo json_encode([
            'success' => true, 
            'message' => 'Office created successfully',
            'office_id' => $office_id,
            'office_name' => $office_name
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Failed to create office: ' . $e->getMessage()]);
    }
}
?>