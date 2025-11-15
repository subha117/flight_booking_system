// Page Transitions and Navigation
document.addEventListener('DOMContentLoaded', function() {
    initializePageTransitions();
    initializeNavigation();
});

function initializePageTransitions() {
    // Add page transition classes
    const body = document.body;
    
    // Page enter animation
    body.classList.add('page-enter');
    
    setTimeout(() => {
        body.classList.add('page-enter-active');
    }, 10);
    
    // Handle internal link clicks
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a[href^="/"]');
        if (link && !link.hasAttribute('data-no-transition')) {
            e.preventDefault();
            
            // Add exit animation
            body.classList.add('page-exit');
            body.classList.add('page-exit-active');
            
            // Navigate after animation
            setTimeout(() => {
                window.location.href = link.href;
            }, 300);
        }
    });
}

function initializeNavigation() {
    // Smooth scroll for anchor links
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
    
    // Active navigation highlighting
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
}

// Utility functions for page transitions
function fadeIn(element, duration = 300) {
    element.style.opacity = '0';
    element.style.display = 'block';
    
    let start = performance.now();
    
    function animate(time) {
        let elapsed = time - start;
        let progress = Math.min(elapsed / duration, 1);
        
        element.style.opacity = progress;
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    requestAnimationFrame(animate);
}

function fadeOut(element, duration = 300) {
    let start = performance.now();
    
    function animate(time) {
        let elapsed = time - start;
        let progress = Math.min(elapsed / duration, 1);
        
        element.style.opacity = 1 - progress;
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            element.style.display = 'none';
        }
    }
    
    requestAnimationFrame(animate);
}

// Export functions for use in other scripts
window.fadeIn = fadeIn;
window.fadeOut = fadeOut;
