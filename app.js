// Enhanced scroll animations and interactions
const elements = document.querySelectorAll('.card, .step, .enhanced-card, .enhanced-step, .enhanced-testimonial-card, .story-card');
const counters = document.querySelectorAll('.stat-number');
let countersStarted = false;
const scrollTopBtn = document.querySelector('.scroll-top');
const parallaxEls = document.querySelectorAll('.parallax-el');
const cursorTrail = document.querySelector('.cursor-trail');
const loadingScreen = document.getElementById('loadingScreen');

// Community Modal Functionality
const communityModal = document.getElementById('communityModal');
const communityModalClose = document.getElementById('communityModalClose');
const communityJoinBtn = document.querySelector('.community-join-btn');
const authTabs = document.querySelectorAll('.auth-tab');
const authForms = document.querySelectorAll('.auth-form');
const passwordToggles = document.querySelectorAll('.password-toggle');
const loginForm = document.querySelector('.login-form');
const signupForm = document.querySelector('.signup-form');

// Donation Modal Elements
const modalOverlay = document.getElementById("modalOverlay");
const modalBox = document.getElementById("modalBox");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");
const submitBtn = document.getElementById("submitDonationBtn");
let donationType = "";

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    initAnimations();
    setupDonationButtons();
    
    // Load initial donation stats if on charity page
    if (document.querySelector('.charity-stats-hero')) {
        loadInitialStats();
    }
});

// Function to check if user is logged in
function checkLoginStatus() {
    fetch('check_login.php')
        .then(response => response.json())
        .then(data => {
            if (data.loggedIn) {
                updateUserStatus(true, data.userName);
            }
        })
        .catch(error => console.error('Error checking login status:', error));
}

// Function to update UI based on login status
function updateUserStatus(isLoggedIn, userName = '') {
    const loginTab = document.querySelector('.auth-tab[data-tab="login"]');
    const signupTab = document.querySelector('.auth-tab[data-tab="signup"]');
    const userGreeting = document.createElement('div');
    
    if (isLoggedIn) {
        // Replace auth tabs with user greeting
        if (loginTab && signupTab) {
            const authTabsContainer = loginTab.parentNode;
            userGreeting.className = 'user-greeting';
            userGreeting.innerHTML = `
                <i class="fas fa-user-circle"></i>
                <span>Welcome, ${userName}</span>
                <button class="logout-btn">Logout</button>
            `;
            authTabsContainer.innerHTML = '';
            authTabsContainer.appendChild(userGreeting);
            
            // Add logout functionality
            const logoutBtn = userGreeting.querySelector('.logout-btn');
            logoutBtn.addEventListener('click', function() {
                fetch('logout.php')
                    .then(() => {
                        location.reload();
                    });
            });
        }
        
        // Update community join button
        if (communityJoinBtn) {
            communityJoinBtn.innerHTML = '<i class="fas fa-user-check"></i> My Account';
            communityJoinBtn.onclick = function(e) {
                e.preventDefault();
                window.location.href = 'account.php';
            };
        }
    }
}

// Setup donation buttons
function setupDonationButtons() {
    document.getElementById("specificDonationBtn")?.addEventListener("click", () => {
        openDonationModal("specific");
    });

    document.getElementById("variousDonationBtn")?.addEventListener("click", () => {
        openDonationModal("various");
    });

    // Setup charity card donate buttons
    document.querySelectorAll('.charity-donate-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const charityId = btn.getAttribute('data-charity-id');
            openDonationModal("specific", charityId);
        });
    });

    if (modalOverlay) {
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeDonationModal();
        });
    }

    if (submitBtn) {
        submitBtn.addEventListener("click", handleDonationSubmit);
    }
}

// Donation modal functions
function openDonationModal(type, charityId = null) {
    donationType = type;
    modalOverlay.style.display = "flex";
    setTimeout(() => modalBox.classList.add("show"), 10);

    if (type === "specific") {
        modalTitle.textContent = "Specific Donation";
        modalContent.innerHTML = `
            <label>Donation Amount (RM):</label>
            <input type="number" id="donationAmount" placeholder="Enter amount" min="1" step="0.01">

            <label>Choose Charity:</label>
            <select id="charityChoice">
                <option value="1">Medical Aid Foundation - Healthcare</option>
                <option value="2">Education First Initiative - Education</option>
                <option value="3">Shelter Hope Foundation - Housing</option>
                <option value="4">Green Future Alliance - Environment</option>
            </select>
        `;
        
        // Pre-select charity if provided
        if (charityId) {
            setTimeout(() => {
                const select = document.getElementById('charityChoice');
                if (select) select.value = charityId;
            }, 100);
        }
    } else if (type === "various") {
        modalTitle.textContent = "Various Donation";
        modalContent.innerHTML = `
            <label>Total Donation Amount (RM):</label>
            <input type="number" id="totalAmount" placeholder="Enter total amount" min="1" step="0.01">

            <label>Distribution Method:</label>
            <select id="distributionMethod">
                <option value="equal">Equal Distribution</option>
                <option value="random">Random Percentage</option>
            </select>
        `;
    }
}

function closeDonationModal() {
    modalBox.classList.remove("show");
    setTimeout(() => {
        modalOverlay.style.display = "none";
    }, 300);
}

function handleDonationSubmit() {
    if (donationType === "specific") {
        const amount = parseFloat(document.getElementById("donationAmount").value);
        const charityId = document.getElementById("charityChoice").value;
        
        if (!amount || amount <= 0) {
            showNotification("Please enter a valid donation amount.", "error");
            return;
        }

        // Process specific donation
        processDonation({
            type: "specific",
            amount: amount,
            charity_id: charityId
        });
    } 
    else if (donationType === "various") {
        const total = parseFloat(document.getElementById("totalAmount").value);
        const method = document.getElementById("distributionMethod").value;
        
        if (!total || total <= 0) {
            showNotification("Please enter a valid total amount.", "error");
            return;
        }

        // Process various donation
        processDonation({
            type: "various",
            amount: total,
            method: method
        });
    }
}

function processDonation(donationData) {
    // Show loading state
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    submitBtn.disabled = true;

    // Send donation data to server
    fetch('process_donation.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(donationData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(data.message || "Donation processed successfully!", "success");
            closeDonationModal();
            
            // Update donation stats if on charity page
            if (document.querySelector('.charity-stats')) {
                updateDonationStats();
            }
        } else {
            showNotification(data.message || "Donation failed. Please try again.", "error");
        }
    })
    .catch(error => {
        showNotification("An error occurred. Please try again later.", "error");
        console.error('Error:', error);
    })
    .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function loadInitialStats() {
    // Fetch initial stats from server
    fetch('get_donation_stats.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Update the hero stats display
                const statNumbers = document.querySelectorAll('.charity-stats-hero .stat-number');
                if (statNumbers.length >= 4) {
                    statNumbers[0].textContent = data.data.donors.toLocaleString();
                    statNumbers[1].textContent = `RM${(data.data.total / 1000).toFixed(0)}K`;
                    statNumbers[2].textContent = data.data.charities.toLocaleString();
                    statNumbers[3].textContent = '98'; // Transparency percentage
                }
                
                // Update charity progress bars
                data.data.charities_data.forEach(charity => {
                    const progressFill = document.querySelector(`[data-charity-id="${charity.id}"] .progress-fill`);
                    const progressText = document.querySelector(`[data-charity-id="${charity.id}"] .progress-text`);
                    if (progressFill && progressText) {
                        const percentage = charity.goal_amount > 0 ? (charity.current_amount / charity.goal_amount) * 100 : 0;
                        progressFill.style.width = `${Math.min(percentage, 100)}%`;
                        progressText.textContent = `${Math.round(percentage)}% of goal reached`;
                    }
                });
            }
        })
        .catch(error => console.error('Error loading initial stats:', error));
}

function updateDonationStats() {
    // Fetch updated stats from server
    fetch('get_donation_stats.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Update the stats display
                const totalElement = document.querySelector('.total-donations');
                const donorsElement = document.querySelector('.total-donors');
                const charitiesElement = document.querySelector('.total-charities');
                
                if (totalElement) totalElement.textContent = `RM${data.data.total.toLocaleString()}`;
                if (donorsElement) donorsElement.textContent = data.data.donors.toLocaleString();
                if (charitiesElement) charitiesElement.textContent = data.data.charities.toLocaleString();
                
                // Update charity progress bars
                data.data.charities_data.forEach(charity => {
                    const progressFill = document.querySelector(`[data-charity-id="${charity.id}"] .progress-fill`);
                    const progressText = document.querySelector(`[data-charity-id="${charity.id}"] .progress-text`);
                    if (progressFill && progressText) {
                        const percentage = charity.goal_amount > 0 ? (charity.current_amount / charity.goal_amount) * 100 : 0;
                        progressFill.style.width = `${Math.min(percentage, 100)}%`;
                        progressText.textContent = `${Math.round(percentage)}% of goal reached`;
                    }
                });
            }
        })
        .catch(error => console.error('Error updating stats:', error));
}

// Open modal when Join Now button is clicked
if (communityJoinBtn) {
    communityJoinBtn.addEventListener('click', function(e) {
        e.preventDefault();
        communityModal.classList.add('show');
        document.body.style.overflow = 'hidden';
    });
}

// Close modal
if (communityModalClose) {
    communityModalClose.addEventListener('click', function() {
        communityModal.classList.remove('show');
        document.body.style.overflow = 'auto';
    });
}

// Close modal when clicking outside
if (communityModal) {
    communityModal.addEventListener('click', function(e) {
        if (e.target === communityModal) {
            communityModal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    });
}

// Tab switching functionality
authTabs.forEach(tab => {
    tab.addEventListener('click', function() {
        const targetTab = this.getAttribute('data-tab');
        
        // Remove active class from all tabs and forms
        authTabs.forEach(t => t.classList.remove('active'));
        authForms.forEach(f => f.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding form
        this.classList.add('active');
        document.getElementById(targetTab + 'Form').classList.add('active');
    });
});

// Password toggle functionality
passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', function() {
        const input = this.previousElementSibling;
        const icon = this.querySelector('i');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    });
});

// Login Form Submission
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        const submitBtn = this.querySelector('.auth-submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Logging in...</span>';
        submitBtn.disabled = true;
        
        // AJAX call to login.php
        fetch('login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Close modal and update UI
                communityModal.classList.remove('show');
                document.body.style.overflow = 'auto';
                updateUserStatus(true, data.userName);
                
                // Show welcome message
                showNotification('Login successful! Welcome back.');
            } else {
                showNotification('Login failed: ' + data.message, 'error');
            }
        })
        .catch(error => {
            showNotification('An error occurred during login', 'error');
            console.error('Error:', error);
        })
        .finally(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    });
}

// Signup Form Submission
if (signupForm) {
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const firstName = document.getElementById('signupFirstName').value;
        const lastName = document.getElementById('signupLastName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;
        
        // Client-side validation
        if (password !== confirmPassword) {
            showNotification('Passwords do not match!', 'error');
            return;
        }
        
        if (!document.getElementById('agreeTerms').checked) {
            showNotification('You must agree to the terms and conditions', 'error');
            return;
        }
        
        const submitBtn = this.querySelector('.auth-submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Creating Account...</span>';
        submitBtn.disabled = true;
        
        // AJAX call to signup.php
        fetch('signup.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `firstName=${encodeURIComponent(firstName)}&lastName=${encodeURIComponent(lastName)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Close modal and update UI
                communityModal.classList.remove('show');
                document.body.style.overflow = 'auto';
                updateUserStatus(true, firstName + ' ' + lastName);
                
                // Show welcome message
                showNotification('Account created successfully! Welcome to our community.');
            } else {
                showNotification('Registration failed: ' + data.message, 'error');
            }
        })
        .catch(error => {
            showNotification('An error occurred during registration', 'error');
            console.error('Error:', error);
        })
        .finally(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    });
}

// Show notification message
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 5000);
}

// Social login buttons
const socialButtons = document.querySelectorAll('.social-btn');
socialButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const platform = this.classList.contains('google-btn') ? 'Google' : 'Facebook';
        showNotification(`${platform} login would be implemented here`);
    });
});

// Loading screen
window.addEventListener('load', () => {
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }, 1500);
});

// Cursor trail effect
document.addEventListener('mousemove', (e) => {
    if (cursorTrail) {
        cursorTrail.style.left = e.clientX + 'px';
        cursorTrail.style.top = e.clientY + 'px';
    }
});

// Enhanced reveal animation
function handleReveal() {
    elements.forEach(el => {
        const rect = el.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        
        if (rect.top < windowHeight - 100) {
            el.classList.add('visible');
            
            // Add staggered animation for cards
            if (el.classList.contains('enhanced-card')) {
                const index = Array.from(el.parentNode.children).indexOf(el);
                el.style.animationDelay = `${index * 0.1}s`;
            }
        }
    });
}

// Enhanced counter animation
function animateCounter(counterEl) {
    const target = parseInt(counterEl.getAttribute('data-target'), 10);
    const duration = 2000;
    const start = 0;
    const startTime = performance.now();

    function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const value = Math.floor(start + (target - start) * easeOutQuart);
        counterEl.textContent = value.toLocaleString();
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            counterEl.classList.add('counter-complete');
        }
    }

    requestAnimationFrame(update);
}

function maybeStartCounters() {
    if (countersStarted) return;
    const statsSection = document.querySelector('.hero-stats');
    if (statsSection && statsSection.getBoundingClientRect().top < window.innerHeight - 100) {
        counters.forEach((counter, index) => {
            setTimeout(() => animateCounter(counter), index * 200);
        });
        countersStarted = true;
    }
}

// Enhanced parallax effect
function handleParallax() {
    const scrollY = window.scrollY || window.pageYOffset;
    parallaxEls.forEach((el, idx) => {
        const depth = 6 + idx * 3;
        const yPos = scrollY / depth;
        const xPos = Math.sin(scrollY / 1000 + idx) * 20;
        el.style.transform = `translateY(${yPos}px) translateX(${xPos}px)`;
    });
}

// Enhanced scroll top button
function handleScrollTopButton() {
    if (!scrollTopBtn) return;
    const show = window.scrollY > 300;
    scrollTopBtn.classList.toggle('show', show);
}

// Floating elements animation
function animateFloatingElements() {
    const floatingElements = document.querySelectorAll('.float-icon');
    floatingElements.forEach((el, index) => {
        const delay = index * 0.5;
        const duration = 3 + index * 0.5;
        el.style.animation = `float ${duration}s ease-in-out infinite ${delay}s`;
    });
}

// Enhanced hover effects
function initHoverEffects() {
    const cards = document.querySelectorAll('.enhanced-card, .story-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Particle animation
function animateParticles() {
    const particles = document.querySelectorAll('.enhanced-particles span');
    particles.forEach((particle, index) => {
        const delay = index * 0.3;
        const duration = 8 + Math.random() * 4;
        particle.style.animation = `floatUp ${duration}s linear infinite ${delay}s`;
    });
}

// Initialize all animations
function initAnimations() {
    handleReveal();
    maybeStartCounters();
    handleParallax();
    handleScrollTopButton();
    animateFloatingElements();
    initHoverEffects();
    animateParticles();

    // Charity page animations
    if (document.querySelector('.charity-stats')) {
        animateStats();
    }
}

// Animate stats on charity page
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const finalValue = stat.textContent;
        const isCurrency = finalValue.includes('RM');
        const isPercentage = finalValue.includes('%');
        
        let startValue = 0;
        let endValue = parseInt(finalValue.replace(/[^\d]/g, ''));
        
        const duration = 2000;
        const increment = endValue / (duration / 16);
        let currentValue = startValue;
        
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= endValue) {
                currentValue = endValue;
                clearInterval(timer);
            }
            
            if (isCurrency) {
                stat.textContent = `RM ${Math.floor(currentValue).toLocaleString()}K`;
            } else if (isPercentage) {
                stat.textContent = `${Math.floor(currentValue)}%`;
            } else {
                stat.textContent = Math.floor(currentValue).toLocaleString();
            }
        }, 16);
    });
}

// Event listeners
window.addEventListener('scroll', () => {
    handleReveal();
    maybeStartCounters();
    handleParallax();
    handleScrollTopButton();
});

if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Add intersection observer for better performance
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Trigger stats animation when stats section is visible
            if (entry.target.classList.contains('charity-stats')) {
                setTimeout(animateStats, 300);
            }
        }
    });
}, observerOptions);

// Observe all reveal elements
document.querySelectorAll('.reveal-up').forEach(el => {
    observer.observe(el);
});

// Add smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});