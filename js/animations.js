// Intersection Observer for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    // Elements to animate
    const animateElements = document.querySelectorAll('.animate-on-scroll');
    
    // Create observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, {
        threshold: 0.1 // Trigger when 10% of the element is visible
    });
    
    // Observe all elements with animation classes
    animateElements.forEach(element => {
        observer.observe(element);
    });
});
