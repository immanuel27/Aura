document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Load Animations
    setTimeout(() => {
        const loadElements = document.querySelectorAll('.animate-on-load .reveal-up, .animate-on-load .reveal-scale');
        loadElements.forEach(el => {
            el.classList.add('in-view');
        });
    }, 100);

    // 2. Scroll Reveal Animations with Intersection Observer
    const revealOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.reveal-up:not(.animate-on-load .reveal-up), .reveal-scale:not(.animate-on-load .reveal-scale), .reveal-fade');
    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 3. Navbar Styling on Scroll (Dark/Light mode based on section)
    const navbar = document.querySelector('.navbar');
    const darkSections = document.querySelectorAll('.section-dark');
    
    const navOptions = {
        root: null,
        rootMargin: `-${navbar.offsetHeight}px 0px 0px 0px`,
        threshold: 0
    };

    // Calculate when a dark section is under the navbar
    window.addEventListener('scroll', () => {
        let isDark = false;
        const navRect = navbar.getBoundingClientRect();
        const navCenter = navRect.top + navRect.height / 2;

        darkSections.forEach(section => {
            const rect = section.getBoundingClientRect();
            // If the center of the navbar is within the dark section
            if (navCenter >= rect.top && navCenter <= rect.bottom) {
                isDark = true;
            }
        });

        if (isDark) {
            navbar.classList.add('dark-mode');
        } else {
            navbar.classList.remove('dark-mode');
        }
    });

    // 4. Scrollytelling for Built to Vanish (text steps only)
    const scrollSteps = document.querySelectorAll('.scroll-step');
    
    if (scrollSteps.length > 0) {
        const stepObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-active');
                } else {
                    entry.target.classList.remove('is-active');
                }
            });
        }, {
            root: null,
            rootMargin: '-30% 0px -30% 0px',
            threshold: 0
        });

        scrollSteps.forEach(step => stepObserver.observe(step));
    }

    // 5. Play Video on Scroll
    const scrollVideos = document.querySelectorAll('.scroll-video');
    if (scrollVideos.length > 0) {
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.play().catch(e => console.log("Video autoplay blocked", e));
                } else {
                    entry.target.pause();
                }
            });
        }, {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        });

        scrollVideos.forEach(video => videoObserver.observe(video));
    }
});
