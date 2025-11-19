<?php
// config.php
$host = 'localhost';
$dbname = 'accounting_assistant';
$username = 'root'; // Change to your phpMyAdmin username
$password = '';     // Change to your phpMyAdmin password

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>