<?php
header('Content-Type: application/json');

require_once 'config.php';

$response = ['success' => false, 'data' => []];

try {
    // Get total donations
    $stmt = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) as total FROM donations WHERE status = 'completed'");
    $stmt->execute();
    $totalDonations = $stmt->fetchColumn();
    
    // Get total donors
    $stmt = $pdo->prepare("SELECT COUNT(DISTINCT user_id) as donors FROM donations WHERE status = 'completed' AND user_id IS NOT NULL");
    $stmt->execute();
    $totalDonors = $stmt->fetchColumn();
    
    // Get total charities
    $stmt = $pdo->prepare("SELECT COUNT(*) as charities FROM charities");
    $stmt->execute();
    $totalCharities = $stmt->fetchColumn();
    
    // Get charity progress data
    $stmt = $pdo->prepare("SELECT id, name, current_amount, goal_amount FROM charities");
    $stmt->execute();
    $charities = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $response['success'] = true;
    $response['data'] = [
        'total' => $totalDonations,
        'donors' => $totalDonors,
        'charities' => $totalCharities,
        'charities_data' => $charities
    ];
    
} catch (PDOException $e) {
    $response['message'] = 'Database error occurred.';
}

echo json_encode($response);
?>
