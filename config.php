<?php
// Database configuration
$host = 'localhost';
$dbname = 'care_share_hub';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

// Create tables if they don't exist
function createTables($pdo) {
    // Users table
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    // Charities table
    $pdo->exec("CREATE TABLE IF NOT EXISTS charities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        category VARCHAR(50),
        goal_amount DECIMAL(10,2) DEFAULT 0,
        current_amount DECIMAL(10,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    // Donations table
    $pdo->exec("CREATE TABLE IF NOT EXISTS donations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        charity_id INT,
        amount DECIMAL(10,2) NOT NULL,
        donation_type ENUM('specific', 'various') NOT NULL,
        status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (charity_id) REFERENCES charities(id) ON DELETE SET NULL
    )");

    // Insert default charities if they don't exist
    $charities = [
        ['Medical Aid Foundation', 'Providing essential medical care and supplies to underserved communities.', 'Healthcare', 100000],
        ['Education First Initiative', 'Building schools and providing educational resources to children in rural areas.', 'Education', 75000],
        ['Shelter Hope Foundation', 'Creating safe housing solutions for families in need.', 'Housing', 120000],
        ['Green Future Alliance', 'Environmental conservation and sustainable development projects.', 'Environment', 80000]
    ];

    $stmt = $pdo->prepare("INSERT IGNORE INTO charities (name, description, category, goal_amount) VALUES (?, ?, ?, ?)");
    foreach ($charities as $charity) {
        $stmt->execute($charity);
    }
}

// Initialize tables
createTables($pdo);
?>
