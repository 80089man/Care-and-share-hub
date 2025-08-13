<?php
session_start();
header('Content-Type: application/json');

require_once 'config.php';

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        $response['message'] = 'Invalid request data.';
    } else {
        $donationType = $input['type'] ?? '';
        $amount = floatval($input['amount'] ?? 0);
        
        if ($amount <= 0) {
            $response['message'] = 'Please provide a valid donation amount.';
        } else {
            try {
                $pdo->beginTransaction();
                
                $userId = $_SESSION['user_id'] ?? null;
                $charityId = null;
                
                if ($donationType === 'specific') {
                    $charityId = intval($input['charity_id'] ?? 0);
                    if ($charityId <= 0) {
                        throw new Exception('Please select a valid charity.');
                    }
                    
                    // Insert donation record
                    $stmt = $pdo->prepare("INSERT INTO donations (user_id, charity_id, amount, donation_type, status) VALUES (?, ?, ?, ?, 'completed')");
                    $stmt->execute([$userId, $charityId, $amount, $donationType]);
                    
                    // Update charity current amount
                    $stmt = $pdo->prepare("UPDATE charities SET current_amount = current_amount + ? WHERE id = ?");
                    $stmt->execute([$amount, $charityId]);
                    
                } elseif ($donationType === 'various') {
                    $method = $input['method'] ?? 'equal';
                    
                    // Get all charities
                    $stmt = $pdo->prepare("SELECT id FROM charities");
                    $stmt->execute();
                    $charities = $stmt->fetchAll(PDO::FETCH_COLUMN);
                    
                    if (empty($charities)) {
                        throw new Exception('No charities available for distribution.');
                    }
                    
                    if ($method === 'equal') {
                        $perCharity = $amount / count($charities);
                        foreach ($charities as $charityId) {
                            $stmt = $pdo->prepare("INSERT INTO donations (user_id, charity_id, amount, donation_type, status) VALUES (?, ?, ?, ?, 'completed')");
                            $stmt->execute([$userId, $charityId, $perCharity, $donationType]);
                            
                            $stmt = $pdo->prepare("UPDATE charities SET current_amount = current_amount + ? WHERE id = ?");
                            $stmt->execute([$perCharity, $charityId]);
                        }
                    } else {
                        // Random distribution
                        $remaining = $amount;
                        foreach ($charities as $index => $charityId) {
                            if ($index === count($charities) - 1) {
                                $charityAmount = $remaining;
                            } else {
                                $charityAmount = $remaining * (0.2 + (rand(0, 60) / 100)); // 20-80% of remaining
                                $remaining -= $charityAmount;
                            }
                            
                            $stmt = $pdo->prepare("INSERT INTO donations (user_id, charity_id, amount, donation_type, status) VALUES (?, ?, ?, ?, 'completed')");
                            $stmt->execute([$userId, $charityId, $charityAmount, $donationType]);
                            
                            $stmt = $pdo->prepare("UPDATE charities SET current_amount = current_amount + ? WHERE id = ?");
                            $stmt->execute([$charityAmount, $charityId]);
                        }
                    }
                } else {
                    throw new Exception('Invalid donation type.');
                }
                
                $pdo->commit();
                
                $response['success'] = true;
                $response['message'] = 'Donation processed successfully! Thank you for your contribution.';
                
            } catch (Exception $e) {
                $pdo->rollBack();
                $response['message'] = $e->getMessage();
            }
        }
    }
} else {
    $response['message'] = 'Invalid request method.';
}

echo json_encode($response);
?>
