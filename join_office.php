<?php
// join_office.php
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
    
    $username = trim($data['username']);
    $password = $data['password'];
    $user_id = $_SESSION['user_id'];
    
    if (empty($username) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Username and password are required']);
        exit;
    }
    
    // Get office from database (check both username and email)
    $stmt = $pdo->prepare("SELECT * FROM office_owner WHERE office_username = ? OR office_email = ?");
    $stmt->execute([$username, $username]);
    $office = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($office && password_verify($password, $office['office_password'])) {
        // Check if user is already a member
        $stmt = $pdo->prepare("SELECT * FROM office_members WHERE user_id = ? AND office_id = ?");
        $stmt->execute([$user_id, $office['id']]);
        
        if ($stmt->rowCount() > 0) {
            // Already a member, just log them in
            $_SESSION['office_id'] = $office['id'];
            $_SESSION['office_name'] = $office['office_name'];
            $_SESSION['office_role'] = ($office['owner_user_id'] == $user_id) ? 'owner' : 'member';
            
            echo json_encode([
                'success' => true,
                'message' => 'Welcome back!',
                'office_name' => $office['office_name']
            ]);
        } else {
            // Add as new member
            try {
                $stmt = $pdo->prepare("INSERT INTO office_members (user_id, office_id) VALUES (?, ?)");
                $stmt->execute([$user_id, $office['id']]);
                
                $_SESSION['office_id'] = $office['id'];
                $_SESSION['office_name'] = $office['office_name'];
                $_SESSION['office_role'] = 'member';
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Successfully joined office',
                    'office_name' => $office['office_name']
                ]);
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => 'Failed to join office']);
            }
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid office credentials']);
    }
}
?>