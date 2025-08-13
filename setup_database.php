<?php
// Database setup script for Care & Share Hub
// Run this file once to set up your database

echo "<h2>Care & Share Hub Database Setup</h2>";

// Database configuration
$host = 'localhost';
$username = 'root';
$password = '';

try {
    // Create database if it doesn't exist
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $pdo->exec("CREATE DATABASE IF NOT EXISTS care_share_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "<p>✅ Database 'care_share_hub' created successfully or already exists.</p>";
    
    // Connect to the specific database
    $pdo = new PDO("mysql:host=$host;dbname=care_share_hub;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create tables
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    echo "<p>✅ Users table created successfully.</p>";
    
    $pdo->exec("CREATE TABLE IF NOT EXISTS charities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        category VARCHAR(50),
        goal_amount DECIMAL(10,2) DEFAULT 0,
        current_amount DECIMAL(10,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");
    echo "<p>✅ Charities table created successfully.</p>";
    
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
    echo "<p>✅ Donations table created successfully.</p>";
    
    // Insert default charities
    $charities = [
        ['Medical Aid Foundation', 'Providing essential medical care and supplies to underserved communities. Focus on maternal health and child nutrition programs.', 'Healthcare', 100000],
        ['Education First Initiative', 'Building schools and providing educational resources to children in rural areas. Empowering communities through knowledge.', 'Education', 75000],
        ['Shelter Hope Foundation', 'Creating safe housing solutions for families in need. Emergency shelters and long-term housing programs for vulnerable communities.', 'Housing', 120000],
        ['Green Future Alliance', 'Environmental conservation and sustainable development projects. Protecting our planet for future generations through innovative solutions.', 'Environment', 80000]
    ];
    
    $stmt = $pdo->prepare("INSERT IGNORE INTO charities (name, description, category, goal_amount) VALUES (?, ?, ?, ?)");
    foreach ($charities as $charity) {
        $stmt->execute($charity);
    }
    echo "<p>✅ Default charities inserted successfully.</p>";
    
    echo "<h3>🎉 Database setup completed successfully!</h3>";
    echo "<p>Your Care & Share Hub is now ready to use. You can:</p>";
    echo "<ul>";
    echo "<li>Register new users</li>";
    echo "<li>Process donations</li>";
    echo "<li>Track donation statistics</li>";
    echo "<li>View charity progress</li>";
    echo "</ul>";
    
} catch(PDOException $e) {
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
    echo "<p>Please make sure:</p>";
    echo "<ul>";
    echo "<li>XAMPP is running</li>";
    echo "<li>MySQL service is started</li>";
    echo "<li>Database credentials are correct</li>";
    echo "</ul>";
}
?>
