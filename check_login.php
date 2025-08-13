<?php
session_start();
header('Content-Type: application/json');

$response = [
    'loggedIn' => false,
    'userName' => ''
];

if (isset($_SESSION['user_id']) && isset($_SESSION['user_name'])) {
    $response['loggedIn'] = true;
    $response['userName'] = $_SESSION['user_name'];
}

echo json_encode($response);
?>
