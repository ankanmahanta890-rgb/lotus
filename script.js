document.addEventListener('DOMContentLoaded', () => {

    // --- Set current year in footer ---
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // --- Mobile Menu Toggle ---
    const menuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelectorAll('#mobile-menu .nav-link');

    if (menuButton && mobileMenu) {
        menuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            const isExpanded = !mobileMenu.classList.contains('hidden');
            menuButton.setAttribute('aria-expanded', isExpanded);
            menuButton.innerHTML = isExpanded ? '&times;' : '☰';
        });
    }

    // Close menu when a nav link is clicked (for single-page app behavior)
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenu) {
                mobileMenu.classList.add('hidden');
                menuButton.setAttribute('aria-expanded', 'false');
                menuButton.innerHTML = '☰';
            }
        });
    });

    // --- Simple Contact Form Handler ---
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            formStatus.textContent = 'Thank you for your message! We will get back to you soon.';
            setTimeout(() => {
                formStatus.textContent = '';
            }, 5000); // Clear message after 5 seconds
            contactForm.reset();
        });
    }

    // --- Header Scroll Effect ---
    const header = document.querySelector('header.site-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    // --- Scroll Animations ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, { threshold: 0.1 }); // Trigger when 10% of the element is visible

    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });

    // --- PWA Install Prompt (mobile-only popup) ---
    let deferredPrompt = null;
    const installPrompt = document.getElementById('install-prompt');
    const installButton = document.getElementById('install-button');
    const dismissButton = document.getElementById('dismiss-button');

    function isSmallScreen() {
        return window.matchMedia('(max-width: 900px)').matches;
    }

    // Only show custom prompt if not installed and on a small screen
    if (!window.matchMedia('(display-mode: standalone)').matches && installPrompt) {
        window.addEventListener('beforeinstallprompt', (e) => {
            // Prevent automatic mini-infobar
            e.preventDefault();
            deferredPrompt = e;
            // Only show our custom prompt on small screens
            if (isSmallScreen()) {
                installPrompt.setAttribute('aria-hidden', 'false');
            }
        });

        // Reevaluate when resizing
        window.addEventListener('resize', () => {
            if (!isSmallScreen()) {
                installPrompt.setAttribute('aria-hidden', 'true');
            } else if (deferredPrompt) {
                // If we have a prompt and resize back to small, show it
                installPrompt.setAttribute('aria-hidden', 'false');
            }
        });

    } else {
        console.log('App is already installed or install prompt element not found.');
    }

    // If the app is installed, hide the prompt
    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        if (installPrompt) {
            installPrompt.setAttribute('aria-hidden', 'true');
        }
    });

    if (installButton) {
        installButton.addEventListener('click', async () => {
            if (!deferredPrompt) return;
            deferredPrompt.prompt();
            // We can't know the choice, so we hide the prompt anyway
            if (installPrompt) {
                installPrompt.setAttribute('aria-hidden', 'true');
            }
            // userChoice is no longer available in most browsers, 
            // but we'll wait for the prompt to close
            deferredPrompt = null;
        });
    }

    if (dismissButton) {
        dismissButton.addEventListener('click', () => {
            if (installPrompt) {
                installPrompt.setAttribute('aria-hidden', 'true');
            }
        });
    }

    // --- Service Worker registration ---
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').then(reg => {
                console.log('Service worker registered:', reg.scope);
            }).catch(err => console.warn('SW registration failed:', err));
        });
    }

});