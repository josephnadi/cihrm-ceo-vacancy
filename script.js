/**
 * CIHRM Ghana CEO Vacancy Website
 * Interactive JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initHeaderScroll();
    initSmoothScroll();
    initScrollReveal();
    initCountdown();
});

/**
 * Header scroll effect
 * Adds shadow and reduces padding on scroll
 */
function initHeaderScroll() {
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    function updateHeader() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.08)';
            header.style.background = 'rgba(255, 255, 255, 0.99)';
        } else {
            header.style.boxShadow = 'none';
            header.style.background = 'rgba(255, 255, 255, 0.98)';
        }
        
        lastScroll = currentScroll;
    }
    
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
}

/**
 * Smooth scroll for anchor links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Scroll reveal animations
 * Elements fade in and slide up as they enter viewport
 */
function initScrollReveal() {
    const revealElements = document.querySelectorAll(`
        .section-header,
        .detail-card,
        .about-content,
        .step,
        .stat-item,
        .cta-card
    `);
    
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered delay for multiple elements
                setTimeout(() => {
                    entry.target.classList.add('revealed');
                }, index % 3 * 100);
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    revealElements.forEach(el => {
        el.classList.add('reveal-element');
        observer.observe(el);
    });
    
    // Add CSS for reveal animation
    const style = document.createElement('style');
    style.textContent = `
        .reveal-element {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }
        
        .reveal-element.revealed {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(style);
}

/**
 * Application deadline countdown
 * Displays days remaining until deadline
 */
function initCountdown() {
    // Deadline: 25th August, 2026
    const deadline = new Date('2026-08-25T23:59:59').getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = deadline - now;
        
        if (distance > 0) {
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            
            // Update any countdown displays on the page
            const countdownElements = document.querySelectorAll('.countdown-days');
            countdownElements.forEach(el => {
                el.textContent = days;
            });
        }
    }
    
    updateCountdown();
    // Update every hour
    setInterval(updateCountdown, 3600000);
}

/**
 * Copy email to clipboard functionality
 */
document.querySelectorAll('.email-cta').forEach(emailLink => {
    emailLink.addEventListener('click', function(e) {
        // Let the default mailto: behavior work
        // But also show a subtle feedback
        const email = this.querySelector('.email-address').textContent;
        
        // Create a temporary tooltip
        const tooltip = document.createElement('span');
        tooltip.textContent = 'Opening email client...';
        tooltip.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--primary-green);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 0.9rem;
            z-index: 10000;
            animation: fadeInUp 0.3s ease;
        `;
        document.body.appendChild(tooltip);
        
        setTimeout(() => {
            tooltip.remove();
        }, 2500);
    });
});

// Add fade animation keyframes
const fadeStyle = document.createElement('style');
fadeStyle.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
`;
document.head.appendChild(fadeStyle);

// Performance: Disable complex animations on touch devices
if (window.matchMedia('(pointer: coarse)').matches) {
    document.body.classList.add('touch-device');
}
