(function () {
    const body = document.body;
    const header = document.getElementById('site-header');
    const preloader = document.getElementById('preloader');
    const menuToggle = document.getElementById('menu-toggle');
    const mainNav = document.getElementById('main-nav');
    const navLinks = mainNav ? mainNav.querySelectorAll('a[href^="#"]') : [];
    const backToTop = document.getElementById('back-to-top');
    const counters = document.querySelectorAll('.counter');
    const compareRange = document.getElementById('compare-range');
    const beforeLayer = document.getElementById('before-layer');
    const yearTarget = document.getElementById('year');
    const faqItems = document.querySelectorAll('.faq-item');

    const quoteModal = document.getElementById('quote-modal');
    const quoteModalClose = document.getElementById('quote-modal-close');
    const quoteSource = document.getElementById('quote-source');
    const quoteForm = document.getElementById('quote-form');
    const quoteName = document.getElementById('quote-name');
    const quotePhone = document.getElementById('quote-phone');
    const quoteService = document.getElementById('quote-service');
    const quoteArea = document.getElementById('quote-area');
    const quoteMessage = document.getElementById('quote-message');
    const estimatedCost = document.getElementById('estimated-cost');
    const quoteOpeners = document.querySelectorAll('.open-quote-modal');

    const draftKey = 'top_notch_quote_draft_v1';
    const baseRate = 60;
    let lastFocusedElement = null;

    if (yearTarget) {
        yearTarget.textContent = new Date().getFullYear();
    }

    const hidePreloader = () => {
        if (!preloader) {
            body.classList.remove('loading');
            return;
        }

        preloader.classList.add('hidden');
        body.classList.remove('loading');
    };

    window.addEventListener('load', () => {
        setTimeout(hidePreloader, 320);
    });

    if (document.readyState === 'complete') {
        hidePreloader();
    }

    const toggleMenu = () => {
        if (!menuToggle || !mainNav) return;

        const isOpen = mainNav.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        body.classList.toggle('menu-open', isOpen);

        const icon = menuToggle.querySelector('i');
        if (icon) {
            icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
        }
    };

    const closeMenu = () => {
        if (!menuToggle || !mainNav) return;
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        body.classList.remove('menu-open');
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars';
    };

    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMenu);
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            if (window.innerWidth < 900 && mainNav && mainNav.classList.contains('is-open')) {
                closeMenu();
            }
        });
    });

    document.addEventListener('click', (event) => {
        if (!mainNav || !menuToggle) return;
        if (window.innerWidth >= 900 || !mainNav.classList.contains('is-open')) return;
        const clickedInsideMenu = mainNav.contains(event.target);
        const clickedToggle = menuToggle.contains(event.target);
        if (!clickedInsideMenu && !clickedToggle) {
            closeMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth >= 900) {
            closeMenu();
        }
    });

    const sections = Array.from(document.querySelectorAll('main section[id]'));

    const setActiveNav = () => {
        const scrollY = window.scrollY + 120;

        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollY >= top && scrollY < top + height) {
                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    };

    const setHeaderState = () => {
        const hasScrolled = window.scrollY > 30;
        header?.classList.toggle('scrolled', hasScrolled);
        backToTop?.classList.toggle('visible', window.scrollY > 500);
    };

    window.addEventListener('scroll', () => {
        setHeaderState();
        setActiveNav();
    });

    setHeaderState();
    setActiveNav();

    backToTop?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const animateCounter = (counter) => {
        const target = Number(counter.dataset.target || 0);
        const suffix = counter.dataset.suffix || '';
        const duration = 1700;
        const start = performance.now();

        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.floor(eased * target);
            counter.textContent = `${value}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                counter.textContent = `${target}${suffix}`;
            }
        };

        requestAnimationFrame(tick);
    };

    if (counters.length) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.6 });

        counters.forEach((counter) => counterObserver.observe(counter));
    }

    if (compareRange && beforeLayer) {
        const updateCompare = () => {
            beforeLayer.style.width = `${compareRange.value}%`;
        };

        compareRange.addEventListener('input', updateCompare);
        updateCompare();
    }

    faqItems.forEach((item) => {
        const question = item.querySelector('.faq-question');
        if (!question) return;

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            faqItems.forEach((other) => {
                other.classList.remove('active');
                const btn = other.querySelector('.faq-question');
                btn?.setAttribute('aria-expanded', 'false');
            });

            if (!isActive) {
                item.classList.add('active');
                question.setAttribute('aria-expanded', 'true');
            }
        });
    });

    const formatKwacha = (amount) => {
        return `K${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)}`;
    };

    const updateEstimate = () => {
        if (!estimatedCost || !quoteArea) return;

        const area = Number(quoteArea.value || 0);
        const estimate = area > 0 ? area * baseRate : 0;
        estimatedCost.textContent = formatKwacha(estimate);
    };

    const saveDraft = () => {
        if (!quoteForm) return;

        const draft = {
            name: quoteName?.value || '',
            phone: quotePhone?.value || '',
            service: quoteService?.value || '',
            area: quoteArea?.value || '',
            message: quoteMessage?.value || ''
        };

        try {
            localStorage.setItem(draftKey, JSON.stringify(draft));
        } catch (_error) {
            // Ignore storage errors.
        }
    };

    const loadDraft = () => {
        if (!quoteForm) return;

        try {
            const raw = localStorage.getItem(draftKey);
            if (!raw) return;

            const draft = JSON.parse(raw);
            if (quoteName && draft.name) quoteName.value = draft.name;
            if (quotePhone && draft.phone) quotePhone.value = draft.phone;
            if (quoteService && draft.service) quoteService.value = draft.service;
            if (quoteArea && draft.area) quoteArea.value = draft.area;
            if (quoteMessage && draft.message) quoteMessage.value = draft.message;
            updateEstimate();
        } catch (_error) {
            // Ignore malformed draft data.
        }
    };

    const getFocusableElements = () => {
        if (!quoteModal) return [];
        return Array.from(quoteModal.querySelectorAll('button, [href], input, select, textarea')).filter((el) => !el.hasAttribute('disabled'));
    };

    const closeQuoteModal = () => {
        if (!quoteModal) return;

        quoteModal.classList.remove('open');
        quoteModal.setAttribute('aria-hidden', 'true');
        body.classList.remove('menu-open');

        if (lastFocusedElement) {
            lastFocusedElement.focus();
            lastFocusedElement = null;
        }
    };

    const openQuoteModal = (sourceText, serviceText) => {
        if (!quoteModal) return;

        quoteModal.classList.add('open');
        quoteModal.setAttribute('aria-hidden', 'false');
        body.classList.add('menu-open');

        if (quoteSource) {
            quoteSource.value = sourceText || 'Website Button';
        }

        if (serviceText && quoteService) {
            const optionExists = Array.from(quoteService.options).some((option) => option.value === serviceText);
            if (optionExists) quoteService.value = serviceText;
        }

        loadDraft();
        setTimeout(() => quoteName?.focus(), 50);
    };

    quoteOpeners.forEach((opener) => {
        opener.addEventListener('click', (event) => {
            event.preventDefault();

            lastFocusedElement = opener;
            const source = opener.getAttribute('data-source') || 'Website Button';
            const cardTitle = opener.closest('.service-card')?.querySelector('h3')?.textContent?.trim();
            openQuoteModal(source, cardTitle || '');
        });
    });

    quoteModalClose?.addEventListener('click', closeQuoteModal);

    quoteModal?.addEventListener('click', (event) => {
        const target = event.target;
        if (target instanceof HTMLElement && target.hasAttribute('data-close-modal')) {
            closeQuoteModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (!quoteModal || !quoteModal.classList.contains('open')) return;

        if (event.key === 'Escape') {
            closeQuoteModal();
        }

        if (event.key === 'Tab') {
            const focusable = getFocusableElements();
            if (!focusable.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    if (quoteArea) {
        quoteArea.addEventListener('input', () => {
            updateEstimate();
            saveDraft();
        });
    }

    [quoteName, quotePhone, quoteService, quoteMessage].forEach((field) => {
        field?.addEventListener('input', saveDraft);
    });

    quoteService?.addEventListener('change', saveDraft);

    quoteForm?.addEventListener('submit', () => {
        try {
            localStorage.removeItem(draftKey);
        } catch (_error) {
            // Ignore storage errors.
        }
    });

    loadDraft();
    updateEstimate();

    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 820,
            once: true,
            offset: 90,
            easing: 'ease-out-cubic'
        });
    }

    if (typeof Swiper !== 'undefined') {
        // eslint-disable-next-line no-unused-vars
        const testimonialSwiper = new Swiper('.testimonial-slider', {
            slidesPerView: 1,
            spaceBetween: 16,
            loop: true,
            autoplay: {
                delay: 4200,
                disableOnInteraction: false
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true
            },
            breakpoints: {
                720: {
                    slidesPerView: 2
                },
                1024: {
                    slidesPerView: 3
                }
            }
        });
    }

    if (typeof GLightbox !== 'undefined') {
        // eslint-disable-next-line no-unused-vars
        const lightbox = GLightbox({
            selector: '.glightbox',
            touchNavigation: true,
            loop: true,
            openEffect: 'zoom',
            closeEffect: 'fade'
        });
    }
})();
