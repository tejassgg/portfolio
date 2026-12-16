document.addEventListener('DOMContentLoaded', () => {
    initIntroCurtain();
    initThemeToggle();
    initCustomCursor();
    initAccordion();
    initScrollReveal();
    initScrollSpy();
    initFormInteractions();
    initProjectPreviewModal();
    initLiveTelemetry();
    initCountUpStats();
    initTechMarquee();
    initGridDataCanvas();
    initCardTiltAndMagnetic();
    initResumeCompileButton();
});

/* ==========================================================================
   Custom Follow Cursor (Lerp) & Background Glow Tracking
   ========================================================================== */
function initCustomCursor() {
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');

    if (!cursorDot || !cursorRing) return;

    // Reset styles to use translate3d
    cursorDot.style.left = '0px';
    cursorDot.style.top = '0px';
    cursorRing.style.left = '0px';
    cursorRing.style.top = '0px';

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;

    // Smooth factor (0.1 = slower/smoother, 1.0 = instant)
    const lerpDot = 0.25;
    const lerpRing = 0.12;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Dynamic CSS variables for body background glow
        document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
        document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    });

    // Custom Cursor Loop
    function updateCursor() {
        // Linear Interpolation
        dotX += (mouseX - dotX) * lerpDot;
        dotY += (mouseY - dotY) * lerpDot;
        ringX += (mouseX - ringX) * lerpRing;
        ringY += (mouseY - ringY) * lerpRing;

        cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

        requestAnimationFrame(updateCursor);
    }

    requestAnimationFrame(updateCursor);

    // Hover Listeners
    const setupHoverListeners = () => {
        // Link hovers
        const linkElements = document.querySelectorAll('a, button, .social-btn, .accordion-header, .nav-link, .submit-btn, .skill-card');
        linkElements.forEach(el => {
            if (el.dataset.cursorLinkBound) return;
            el.dataset.cursorLinkBound = 'true';
            el.addEventListener('mouseenter', () => document.body.classList.add('hovering-link'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovering-link'));
        });

        // Project hovers
        const projectCards = document.querySelectorAll('.cursor-hover-project');
        projectCards.forEach(card => {
            if (card.dataset.cursorProjectBound) return;
            card.dataset.cursorProjectBound = 'true';
            card.addEventListener('mouseenter', () => {
                document.body.classList.add('hovering-project');
                if (card.classList.contains('has-live-preview')) {
                    document.body.classList.add('hovering-preview-project');
                }
            });
            card.addEventListener('mouseleave', () => {
                document.body.classList.remove('hovering-project');
                document.body.classList.remove('hovering-preview-project');
            });
        });

        // Hide custom cursor when inside the live preview stage so native iframe cursor works seamlessly
        const previewStage = document.getElementById('preview-modal-stage');
        if (previewStage && !previewStage.dataset.cursorBound) {
            previewStage.dataset.cursorBound = 'true';
            previewStage.addEventListener('mouseenter', () => document.body.classList.add('in-iframe-stage'));
            previewStage.addEventListener('mouseleave', () => document.body.classList.remove('in-iframe-stage'));
        }
    };

    setupHoverListeners();

    // Re-bind hover listeners if DOM updates
    const observer = new MutationObserver(setupHoverListeners);
    observer.observe(document.body, { childList: true, subtree: true });
}

/* ==========================================================================
   Accordion Toggle
   ========================================================================== */
function initAccordion() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        const roleEl = header.querySelector('.exp-role');
        const roleText = roleEl ? roleEl.textContent.trim() : '';
        const isPermanentOpen = roleText.includes('IT Applications Developer') || roleText === 'Software Engineer';

        if (isPermanentOpen) {
            // Force active class on load
            const item = header.parentElement;
            if (item) {
                item.classList.add('active');
            }

            // On click, prevent closing (always keep active)
            header.addEventListener('click', () => {
                const item = header.parentElement;
                if (item && !item.classList.contains('active')) {
                    item.classList.add('active');
                }
            });
        } else {
            // Standard toggle behavior for other experience cards
            header.addEventListener('click', () => {
                const item = header.parentElement;
                if (item) {
                    item.classList.toggle('active');
                }
            });
        }
    });
}

/* ==========================================================================
   Scroll Reveal Entrance Animations (IntersectionObserver)
   ========================================================================== */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Stop observing once revealed
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });
}

/* ==========================================================================
   ScrollSpy Navbar Highlights
   ========================================================================== */
function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 180;
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
}

/* ==========================================================================
   Form Floating Label Focus Highlights & AJAX Formspree Submission
   ========================================================================== */
function initFormInteractions() {
    const formInputs = document.querySelectorAll('.form-input');

    formInputs.forEach(input => {
        // Toggle subject/border lines
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
        });
    });

    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('contact-submit-btn');
    const submitText = document.getElementById('submit-btn-text');
    const submitIcon = document.getElementById('submit-btn-icon');
    const statusEl = document.getElementById('form-status');

    if (!contactForm || !submitBtn) return;

    let resetTimerId = null;

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearTimeout(resetTimerId);

        // Set button to "Sending..." state
        submitBtn.disabled = true;
        if (submitText) submitText.textContent = 'Sending...';
        if (submitIcon) {
            submitIcon.className = 'bx bx-loader-alt animate-spin text-[17px]';
        }
        if (statusEl) {
            statusEl.className = 'hidden text-[13px] font-medium leading-[1.4]';
            statusEl.textContent = '';
        }

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                contactForm.reset();
                if (submitText) submitText.textContent = 'Message Sent';
                if (submitIcon) {
                    submitIcon.className = 'bx bx-check text-[18px]';
                }
                if (statusEl) {
                    statusEl.textContent = "Thanks for reaching out! I'll get back to you soon.";
                    statusEl.className = 'text-[13px] font-medium leading-[1.4] text-[#22c55e]';
                }

                resetTimerId = setTimeout(() => {
                    submitBtn.disabled = false;
                    if (submitText) submitText.textContent = 'Send Message';
                    if (submitIcon) {
                        submitIcon.className = 'bx bx-send text-[16px] transition-transform duration-200 ease-out group-hover:translate-x-1';
                    }
                }, 3500);
            } else {
                const data = await response.json().catch(() => null);
                const errMsg = data && data.errors
                    ? data.errors.map(err => err.message).join(', ')
                    : 'Something went wrong. Please try again.';

                submitBtn.disabled = false;
                if (submitText) submitText.textContent = 'Send Message';
                if (submitIcon) {
                    submitIcon.className = 'bx bx-send text-[16px] transition-transform duration-200 ease-out group-hover:translate-x-1';
                }
                if (statusEl) {
                    statusEl.textContent = errMsg;
                    statusEl.className = 'text-[13px] font-medium leading-[1.4] text-[#ef4444]';
                }
            }
        } catch (err) {
            submitBtn.disabled = false;
            if (submitText) submitText.textContent = 'Send Message';
            if (submitIcon) {
                submitIcon.className = 'bx bx-send text-[16px] transition-transform duration-200 ease-out group-hover:translate-x-1';
            }
            if (statusEl) {
                statusEl.textContent = 'Network error. Please try again or email me directly.';
                statusEl.className = 'text-[13px] font-medium leading-[1.4] text-[#ef4444]';
            }
        }
    });
}

/* ==========================================================================
   Dark/Light Theme Toggle
   ========================================================================== */
function initThemeToggle() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    const themeIcon = themeToggleBtn.querySelector('i');

    // Function to update the icon based on current theme
    function updateThemeIcon(theme) {
        if (!themeIcon) return;
        if (theme === 'dark') {
            themeIcon.className = 'bx bx-sun';
            themeToggleBtn.setAttribute('title', 'Switch to Light Mode');
            themeToggleBtn.setAttribute('aria-label', 'Switch to Light Mode');
        } else {
            themeIcon.className = 'bx bx-moon';
            themeToggleBtn.setAttribute('title', 'Switch to Dark Mode');
            themeToggleBtn.setAttribute('aria-label', 'Switch to Dark Mode');
        }
    }

    // Get current theme from <html> (which was set by inline script in head)
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    updateThemeIcon(currentTheme);

    // Toggle event listener
    themeToggleBtn.addEventListener('click', () => {
        const activeTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = activeTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('portfolio-theme', newTheme);
        updateThemeIcon(newTheme);
    });
}

/* ==========================================================================
   Interactive Live Website Preview Modal
   ========================================================================== */
function initProjectPreviewModal() {
    const modal = document.getElementById('project-preview-modal');
    if (!modal) return;

    const backdrop = document.getElementById('preview-modal-backdrop');
    const closeBtn = document.getElementById('preview-close-btn');
    const dotClose = document.getElementById('preview-dot-close');
    const dotReset = document.getElementById('preview-dot-reset');
    const dotOpen = document.getElementById('preview-dot-open');
    const reloadBtn = document.getElementById('preview-reload-btn');
    const titleEl = document.getElementById('preview-modal-title');
    const urlTextEl = document.getElementById('preview-modal-url');
    const protocolIcon = document.getElementById('preview-protocol-icon');
    const externalLink = document.getElementById('preview-external-link');
    const stage = document.getElementById('preview-modal-stage');
    const viewportFrame = document.getElementById('preview-viewport-frame');
    const iframe = document.getElementById('preview-iframe');
    const loadingOverlay = document.getElementById('preview-loading');
    const loadingBg = document.getElementById('preview-loading-bg');
    const loadingUrl = document.getElementById('preview-loading-url');
    const fallbackOverlay = document.getElementById('preview-fallback');
    const fallbackImg = document.getElementById('preview-fallback-img');
    const fallbackBtn = document.getElementById('preview-fallback-btn');
    const deviceBtns = modal.querySelectorAll('.device-btn');

    let activeUrl = '';
    let loadTimeoutId = null;
    let closeCleanupTimeoutId = null;

    function setDeviceViewport(device) {
        deviceBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.device === device);
        });
        if (viewportFrame) {
            viewportFrame.setAttribute('data-viewport', device);
        }
        if (stage) {
            stage.classList.toggle('framed-device', device !== 'desktop');
        }
    }

    function loadUrlIntoFrame(url, previewImg) {
        if (!iframe) return;
        clearTimeout(loadTimeoutId);

        const isHttpsPage = window.location.protocol === 'https:';
        const isHttpTarget = url.startsWith('http://');

        if (loadingBg && previewImg) {
            loadingBg.src = previewImg;
        }
        if (fallbackImg && previewImg) {
            fallbackImg.src = previewImg;
        }
        if (loadingUrl) {
            loadingUrl.textContent = url;
        }

        // Browsers block mixed-content HTTP iframes inside HTTPS pages
        if (isHttpsPage && isHttpTarget) {
            loadingOverlay.classList.add('hidden');
            fallbackOverlay.hidden = false;
            iframe.src = 'about:blank';
            return;
        }

        fallbackOverlay.hidden = true;
        loadingOverlay.classList.remove('hidden');
        iframe.src = url;

        // Fallback timer so loading overlay doesn't hang if a third-party tracker delays window.onload
        loadTimeoutId = setTimeout(() => {
            loadingOverlay.classList.add('hidden');
        }, 4500);
    }

    if (iframe) {
        iframe.addEventListener('load', () => {
            if (!activeUrl || iframe.src === 'about:blank') return;
            clearTimeout(loadTimeoutId);
            loadingOverlay.classList.add('hidden');
        });
    }

    window.openProjectPreview = function (cardEl) {
        if (!cardEl) return;
        const url = cardEl.getAttribute('data-preview-url');
        if (!url) return;

        const title = cardEl.getAttribute('data-preview-title') || 'Live Preview';
        const img = cardEl.getAttribute('data-preview-img') || '';

        clearTimeout(closeCleanupTimeoutId);
        activeUrl = url;

        if (titleEl) titleEl.textContent = title;
        if (urlTextEl) urlTextEl.textContent = url;
        if (externalLink) externalLink.href = url;
        if (fallbackBtn) fallbackBtn.href = url;

        if (protocolIcon) {
            const isSecure = url.startsWith('https://');
            protocolIcon.className = isSecure
                ? 'bx bx-lock-alt preview-protocol-icon'
                : 'bx bx-globe preview-protocol-icon insecure';
        }

        setDeviceViewport('desktop');
        loadUrlIntoFrame(url, img);

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('preview-modal-open');
        document.body.classList.remove('hovering-project', 'hovering-preview-project');
    };

    window.closeProjectPreview = function () {
        if (!modal.classList.contains('active')) return;
        clearTimeout(loadTimeoutId);
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('preview-modal-open', 'in-iframe-stage');

        closeCleanupTimeoutId = setTimeout(() => {
            activeUrl = '';
            if (iframe) iframe.src = 'about:blank';
        }, 350);
    };

    // Device size buttons
    deviceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setDeviceViewport(btn.dataset.device || 'desktop');
        });
    });

    // Reload button
    if (reloadBtn) {
        reloadBtn.addEventListener('click', () => {
            if (!activeUrl) return;
            const currentImg = loadingBg ? loadingBg.getAttribute('src') : '';
            if (iframe) iframe.src = 'about:blank';
            setTimeout(() => loadUrlIntoFrame(activeUrl, currentImg), 40);
        });
    }

    // Window traffic-light dots & close controls
    if (closeBtn) closeBtn.addEventListener('click', window.closeProjectPreview);
    if (backdrop) backdrop.addEventListener('click', window.closeProjectPreview);
    if (dotClose) dotClose.addEventListener('click', window.closeProjectPreview);
    if (dotReset) dotReset.addEventListener('click', () => setDeviceViewport('desktop'));
    if (dotOpen) {
        dotOpen.addEventListener('click', () => {
            if (activeUrl) window.open(activeUrl, '_blank', 'noopener,noreferrer');
        });
    }

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            window.closeProjectPreview();
        }
    });
}

/* ==========================================================================
   Page Intro Curtain (Automatic Vertical Staggered Lift)
   ========================================================================== */
function initIntroCurtain() {
    const curtains = document.querySelectorAll('.intro-curtain');
    if (!curtains.length) return;

    let isLifting = false;

    const triggerLift = () => {
        if (isLifting) return;
        isLifting = true;
        curtains.forEach(curtain => curtain.classList.add('curtain-lifting'));

        setTimeout(() => {
            curtains.forEach(curtain => curtain.classList.add('curtain-done'));
        }, 1150);
    };

    // Automatically lift after brief intro animation (~1.25s)
    setTimeout(triggerLift, 1250);

    // Allow clicking anywhere on the curtain to lift early
    curtains.forEach(curtain => curtain.addEventListener('click', triggerLift));
}

/* ==========================================================================
   1. Live System Telemetry (Real-Time Clocks, Section Index & Scroll Depth)
   ========================================================================== */
function initLiveTelemetry() {
    const hudClockPst = document.getElementById('telemetry-clock-pst');
    const heroClockPst = document.getElementById('hero-clock-pst');
    const heroClockIst = document.getElementById('hero-clock-ist');
    const sectionLabelEl = document.getElementById('telemetry-section');
    const scrollPctEl = document.getElementById('telemetry-scroll-pct');
    const progressBarEl = document.getElementById('telemetry-progress-bar');

    const pstFormatterWithSec = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    const pstFormatterShort = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    const istFormatterShort = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    function updateClocks() {
        const now = new Date();
        if (hudClockPst) hudClockPst.textContent = pstFormatterWithSec.format(now);
        if (heroClockPst) heroClockPst.textContent = pstFormatterShort.format(now);
        if (heroClockIst) heroClockIst.textContent = istFormatterShort.format(now);
    }

    updateClocks();
    setInterval(updateClocks, 1000);

    const sectionMeta = [
        { id: 'Home', label: '01 / HOME' },
        { id: 'Education', label: '02 / EDUCATION' },
        { id: 'Experiences', label: '03 / EXPERIENCE' },
        { id: 'Tools', label: '04 / SKILLS' },
        { id: 'Projects', label: '05 / PROJECTS' },
        { id: 'Contact', label: '06 / CONTACT' }
    ];

    function updateScrollTelemetry() {
        const scrollTop = window.scrollY || window.pageYOffset;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)));

        if (scrollPctEl) scrollPctEl.textContent = `${String(pct).padStart(2, '0')}%`;
        if (progressBarEl) progressBarEl.style.width = `${pct}%`;

        if (sectionLabelEl) {
            let activeLabel = sectionMeta[0].label;
            for (const item of sectionMeta) {
                const el = document.getElementById(item.id);
                if (el && scrollTop >= el.offsetTop - 220) {
                    activeLabel = item.label;
                }
            }
            if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 24) {
                activeLabel = sectionMeta[sectionMeta.length - 1].label;
            }
            sectionLabelEl.textContent = activeLabel;
        }
    }

    updateScrollTelemetry();
    window.addEventListener('scroll', updateScrollTelemetry, { passive: true });
    window.addEventListener('resize', updateScrollTelemetry, { passive: true });
}

/* ==========================================================================
   2. Animated Count-Up Hero Stats & SVG Sparkline Reveal
   ========================================================================== */
function initCountUpStats() {
    const statsGrid = document.getElementById('hero-stats-grid');
    if (!statsGrid) return;

    const statNumbers = statsGrid.querySelectorAll('[data-count-target]');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        statsGrid.classList.add('sparkline-active');
        return;
    }

    let hasAnimated = false;

    const runCountUp = () => {
        if (hasAnimated) return;
        hasAnimated = true;
        statsGrid.classList.add('sparkline-active');

        const duration = 1250;
        const startTime = performance.now();

        function tick(now) {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / duration);
            // Ease-out quart
            const eased = 1 - Math.pow(1 - progress, 4);

            statNumbers.forEach(el => {
                const target = parseInt(el.dataset.countTarget, 10) || 0;
                const suffix = el.dataset.countSuffix || '';
                const current = Math.round(eased * target);
                el.textContent = `${current}${suffix}`;
            });

            if (progress < 1) {
                requestAnimationFrame(tick);
            }
        }

        requestAnimationFrame(tick);
    };

    // Wait slightly so the count-up plays visibly as the intro curtain lifts
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const curtain = document.getElementById('intro-curtain');
                const curtainStillCovering = curtain && !curtain.classList.contains('curtain-done');
                const delay = curtainStillCovering ? 1350 : 120;
                setTimeout(runCountUp, delay);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.25 });

    observer.observe(statsGrid);
}

/* ==========================================================================
   3. Velocity-Reactive Dual-Row Tech Stack Marquee
   ========================================================================== */
function initTechMarquee() {
    const container = document.getElementById('tech-marquee');
    if (!container) return;

    const tracks = Array.from(container.querySelectorAll('.marquee-track'));
    if (!tracks.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const trackStates = tracks.map(track => {
        // Clone original children once so we can loop seamlessly at half-width
        const originals = Array.from(track.children);
        originals.forEach(node => {
            const clone = node.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            track.appendChild(clone);
        });

        const baseDir = parseFloat(track.dataset.marqueeDir) || -1;
        const baseSpeed = parseFloat(track.dataset.marqueeSpeed) || 0.5;

        return {
            el: track,
            baseDir,
            baseSpeed,
            offset: baseDir > 0 ? -(track.scrollWidth / 2) : 0,
            halfWidth: track.scrollWidth / 2
        };
    });

    let isHovered = false;
    let hoverFactor = 1;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    container.addEventListener('mouseenter', () => { isHovered = true; });
    container.addEventListener('mouseleave', () => { isHovered = false; });

    window.addEventListener('scroll', () => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY;
        lastScrollY = currentY;
        // Clamp velocity impulse so fast wheel scrolls stay silky smooth
        scrollVelocity = Math.max(-18, Math.min(18, scrollVelocity + delta * 0.14));
    }, { passive: true });

    window.addEventListener('resize', () => {
        trackStates.forEach(s => {
            s.halfWidth = s.el.scrollWidth / 2;
        });
    }, { passive: true });

    let isVisible = true;
    const visObserver = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
    }, { rootMargin: '120px' });
    visObserver.observe(container);

    function animateMarquee() {
        if (isVisible) {
            // Smoothly damp hover slow-down (0.12x speed on hover, 1x normally)
            const targetHover = isHovered ? 0.12 : 1;
            hoverFactor += (targetHover - hoverFactor) * 0.08;

            // Smoothly decay scroll velocity back to 0
            scrollVelocity *= 0.92;
            if (Math.abs(scrollVelocity) < 0.01) scrollVelocity = 0;

            trackStates.forEach(state => {
                if (!state.halfWidth) {
                    state.halfWidth = state.el.scrollWidth / 2;
                    if (!state.halfWidth) return;
                }

                // Scrolling down boosts natural drift; scrolling up reverses direction
                const velocityBoost = scrollVelocity * 0.22 * state.baseDir;
                const step = (state.baseSpeed * state.baseDir + velocityBoost) * hoverFactor;
                state.offset += step;

                // Seamless wrap around [-halfWidth, 0]
                if (state.offset <= -state.halfWidth) {
                    state.offset += state.halfWidth;
                } else if (state.offset >= 0) {
                    state.offset -= state.halfWidth;
                }

                state.el.style.transform = `translate3d(${state.offset.toFixed(2)}px, 0, 0)`;
            });
        }
        requestAnimationFrame(animateMarquee);
    }

    requestAnimationFrame(animateMarquee);
}

/* ==========================================================================
   4. Interactive Architectural Grid & Data-Stream Canvas (Desktop)
   ========================================================================== */
function initGridDataCanvas() {
    const canvas = document.getElementById('grid-canvas');
    if (!canvas) return;

    const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const GRID = 60;
    const PACKET_COUNT = 14;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouseX = -9999;
    let mouseY = -9999;

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
        mouseX = -9999;
        mouseY = -9999;
    });

    function createPacket() {
        const horizontal = Math.random() > 0.45;
        const dir = Math.random() > 0.5 ? 1 : -1;
        const cols = Math.max(1, Math.ceil(width / GRID));
        const rows = Math.max(1, Math.ceil(height / GRID));

        return {
            horizontal,
            dir,
            lineIdx: horizontal
                ? Math.floor(Math.random() * rows)
                : Math.floor(Math.random() * cols),
            pos: horizontal
                ? Math.random() * width
                : Math.random() * height,
            speed: 0.7 + Math.random() * 1.15,
            length: 48 + Math.random() * 68,
            alpha: 0.28 + Math.random() * 0.35
        };
    }

    const packets = Array.from({ length: PACKET_COUNT }, createPacket);

    function draw() {
        // Pause rendering on narrow screens where canvas is hidden
        if (width <= 1040 || document.hidden) {
            requestAnimationFrame(draw);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        const themeScale = isLight ? 0.72 : 1;

        // Align canvas lines with the 60px centered body architectural grid
        const originX = (width / 2) % GRID;
        const scrollShiftY = window.scrollY % GRID;
        const originY = (((height / 2) - scrollShiftY) % GRID + GRID) % GRID;

        // 1. Cursor-proximity grid intersection illumination
        if (mouseX > -500 && mouseY > -500) {
            const radius = 210;
            const startCol = Math.floor((mouseX - radius - originX) / GRID);
            const endCol = Math.ceil((mouseX + radius - originX) / GRID);
            const startRow = Math.floor((mouseY - radius - originY) / GRID);
            const endRow = Math.ceil((mouseY + radius - originY) / GRID);

            for (let c = startCol; c <= endCol; c++) {
                const gx = originX + c * GRID;
                for (let r = startRow; r <= endRow; r++) {
                    const gy = originY + r * GRID;
                    const dist = Math.hypot(gx - mouseX, gy - mouseY);
                    if (dist < radius) {
                        const intensity = Math.pow(1 - dist / radius, 2) * 0.55 * themeScale;
                        ctx.strokeStyle = `rgba(255, 115, 20, ${intensity.toFixed(3)})`;
                        ctx.lineWidth = 1;
                        const arm = 4.5;
                        ctx.beginPath();
                        ctx.moveTo(gx - arm, gy);
                        ctx.lineTo(gx + arm, gy);
                        ctx.moveTo(gx, gy - arm);
                        ctx.lineTo(gx, gy + arm);
                        ctx.stroke();

                        ctx.fillStyle = `rgba(255, 183, 0, ${(intensity * 1.15).toFixed(3)})`;
                        ctx.beginPath();
                        ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
        }

        // 2. Traveling data packets along grid tracks
        packets.forEach((p, idx) => {
            p.pos += p.speed * p.dir;

            if (p.horizontal) {
                const y = originY + p.lineIdx * GRID;
                const headX = p.pos;
                const tailX = p.pos - p.length * p.dir;

                const grad = ctx.createLinearGradient(tailX, y, headX, y);
                grad.addColorStop(0, 'rgba(255, 94, 0, 0)');
                grad.addColorStop(0.7, `rgba(255, 94, 0, ${(p.alpha * 0.65 * themeScale).toFixed(3)})`);
                grad.addColorStop(1, `rgba(255, 183, 0, ${(p.alpha * themeScale).toFixed(3)})`);

                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(tailX, y);
                ctx.lineTo(headX, y);
                ctx.stroke();

                // Luminous leading head node
                ctx.fillStyle = `rgba(255, 183, 0, ${(p.alpha * 1.2 * themeScale).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(headX, y, 1.8, 0, Math.PI * 2);
                ctx.fill();

                if ((p.dir > 0 && tailX > width + 20) || (p.dir < 0 && tailX < -20)) {
                    packets[idx] = createPacket();
                    packets[idx].pos = packets[idx].dir > 0 ? -10 : (packets[idx].horizontal ? width + 10 : height + 10);
                }
            } else {
                const x = originX + p.lineIdx * GRID;
                const headY = p.pos;
                const tailY = p.pos - p.length * p.dir;

                const grad = ctx.createLinearGradient(x, tailY, x, headY);
                grad.addColorStop(0, 'rgba(255, 94, 0, 0)');
                grad.addColorStop(0.7, `rgba(255, 94, 0, ${(p.alpha * 0.65 * themeScale).toFixed(3)})`);
                grad.addColorStop(1, `rgba(255, 183, 0, ${(p.alpha * themeScale).toFixed(3)})`);

                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(x, tailY);
                ctx.lineTo(x, headY);
                ctx.stroke();

                ctx.fillStyle = `rgba(255, 183, 0, ${(p.alpha * 1.2 * themeScale).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(x, headY, 1.8, 0, Math.PI * 2);
                ctx.fill();

                if ((p.dir > 0 && tailY > height + 20) || (p.dir < 0 && tailY < -20)) {
                    packets[idx] = createPacket();
                    packets[idx].pos = packets[idx].dir > 0 ? -10 : (packets[idx].horizontal ? width + 10 : height + 10);
                }
            }
        });

        requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
}

/* ==========================================================================
   5. 3D Magnetic Tilt, Specular Spotlight & Magnetic Controls (Desktop)
   ========================================================================== */
function initCardTiltAndMagnetic() {
    const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || prefersReducedMotion) return;

    // 3D Tilt + Specular Spotlight on Education & Project Bento Cards
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach(card => {
        const isProject = card.classList.contains('project-card-modern');
        const maxTilt = isProject ? 3.2 : 4.5;

        card.addEventListener('mousemove', (e) => {
            if (window.innerWidth <= 1040) return;
            const rect = card.getBoundingClientRect();
            const relX = e.clientX - rect.left;
            const relY = e.clientY - rect.top;
            const px = (relX / rect.width) - 0.5;
            const py = (relY / rect.height) - 0.5;

            const rotateY = px * maxTilt * 2;
            const rotateX = -py * maxTilt * 2;

            card.style.setProperty('--spot-x', `${relX}px`);
            card.style.setProperty('--spot-y', `${relY}px`);
            card.style.setProperty('--spot-opacity', '1');
            card.style.transition = 'transform 0.14s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.3s, box-shadow 0.3s, opacity 0.4s';
            card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.setProperty('--spot-opacity', '0');
            card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.3s, box-shadow 0.3s, opacity 0.4s';
            card.style.transform = '';
        });
    });

    // Subtle Magnetic Pull on Vertical Navbar Icons, Social Buttons & Resume CTA
    const magneticTargets = document.querySelectorAll('.nav-island .nav-link, .social-btn, .resume-button');
    magneticTargets.forEach(el => {
        const strength = el.classList.contains('resume-button') ? 0.16 : 0.28;
        const maxShift = el.classList.contains('resume-button') ? 6 : 5;

        el.addEventListener('mousemove', (e) => {
            if (window.innerWidth <= 1040) return;
            const rect = el.getBoundingClientRect();
            const dx = Math.max(-maxShift, Math.min(maxShift, (e.clientX - (rect.left + rect.width / 2)) * strength));
            const dy = Math.max(-maxShift, Math.min(maxShift, (e.clientY - (rect.top + rect.height / 2)) * strength));
            el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
        });
    });
}

/* ==========================================================================
   6. Terminal "Compile & Download" Sequence for Download CV Button
   ========================================================================== */
function initResumeCompileButton() {
    const btn = document.getElementById('resume-download-btn');
    const defaultView = document.getElementById('resume-btn-default');
    const terminalView = document.getElementById('resume-btn-terminal');
    const termPrefix = document.getElementById('resume-term-prefix');
    const termText = document.getElementById('resume-term-text');
    const termCursor = document.getElementById('resume-term-cursor');
    const progressBar = document.getElementById('resume-term-progress');

    if (!btn || !defaultView || !terminalView || !termText || !progressBar) return;

    let isRunning = false;

    const triggerDownload = (href) => {
        const tempLink = document.createElement('a');
        tempLink.href = href;
        tempLink.setAttribute('download', 'Tejas-Gumgaonkar-Resume.pdf');
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        tempLink.click();
        document.body.removeChild(tempLink);
    };

    btn.addEventListener('click', (e) => {
        // Respect modifier clicks (open in new tab natively)
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) return;

        e.preventDefault();
        if (isRunning) return;
        isRunning = true;

        const resumeHref = btn.getAttribute('href') || './Tejas-Gumgaonkar-Resume.pdf';

        // Switch button into terminal compile mode
        btn.classList.add('is-compiling');
        btn.classList.remove('is-compiled');
        defaultView.classList.add('hidden');
        terminalView.classList.remove('hidden');
        terminalView.classList.add('inline-flex');
        if (termPrefix) {
            termPrefix.textContent = '>';
            termPrefix.className = 'text-accent font-bold';
        }
        if (termCursor) termCursor.classList.remove('hidden');

        // Step 1: Fetching
        termText.textContent = 'fetching resume.pdf...';
        progressBar.style.transitionDuration = '480ms';
        progressBar.style.background = '';
        progressBar.style.width = '0%';
        requestAnimationFrame(() => {
            progressBar.style.width = '34%';
        });

        // Step 2: Compiling experience
        setTimeout(() => {
            termText.textContent = 'compiling 3+ yrs exp...';
            progressBar.style.width = '74%';
        }, 520);

        // Step 3: Build succeeded + start download
        setTimeout(() => {
            btn.classList.remove('is-compiling');
            btn.classList.add('is-compiled');
            termText.textContent = 'build succeeded';
            if (termPrefix) {
                termPrefix.textContent = '✓';
                termPrefix.className = 'text-[#22c55e] font-bold';
            }
            if (termCursor) termCursor.classList.add('hidden');
            progressBar.style.width = '100%';
            progressBar.style.background = '#22c55e';

            triggerDownload(resumeHref);
        }, 1080);

        // Step 4: Reset back to default CTA state
        setTimeout(() => {
            btn.classList.remove('is-compiling', 'is-compiled');
            terminalView.classList.add('hidden');
            terminalView.classList.remove('inline-flex');
            defaultView.classList.remove('hidden');
            progressBar.style.transitionDuration = '0ms';
            progressBar.style.width = '0%';
            progressBar.style.background = '';
            isRunning = false;
        }, 3100);
    });
}