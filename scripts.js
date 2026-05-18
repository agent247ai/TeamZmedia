/* =====================================================
   TeamZmedia - Elite Digital Agency
   Interactive JavaScript
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ----- Utility Functions -----

  const lerp = (start, end, factor) => start + (end - start) * factor;

  const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  const isTouchDevice = () => (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );

  let isMobile = isTouchDevice() || window.innerWidth < 1024;

  // ----- Loading Screen -----

  const loadingScreen = document.getElementById('loading-screen');

  if (loadingScreen) {
    let loadingDismissed = false;

    const dismissLoading = () => {
      if (loadingDismissed) return;
      loadingDismissed = true;
      loadingScreen.classList.add('fade-out');
      setTimeout(() => {
        loadingScreen.style.display = 'none';
      }, 600);
    };

    // Dismiss on window load (actual asset loading)
    window.addEventListener('load', dismissLoading);

    // Fallback: dismiss after 3s in case load event already fired
    setTimeout(dismissLoading, 3000);

    // Allow click to dismiss
    loadingScreen.addEventListener('click', dismissLoading);

    // Allow Escape to dismiss
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !loadingDismissed) {
        dismissLoading();
      }
    });
  }

  // ----- Custom Cursor -----

  const cursor = document.querySelector('.custom-cursor');

  if (cursor && !isMobile) {
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let rafId = null;

    const updateCursor = () => {
      cursorX = lerp(cursorX, mouseX, 0.15);
      cursorY = lerp(cursorY, mouseY, 0.15);
      cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
      rafId = requestAnimationFrame(updateCursor);
    };

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }, { passive: true });

    rafId = requestAnimationFrame(updateCursor);

    const interactiveSelectors = 'a, button, .btn, .service-card, .portfolio-item, .testimonial-card, input, select, textarea';
    const interactiveElements = document.querySelectorAll(interactiveSelectors);

    interactiveElements.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('cursor-hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('cursor-hover');
      });
    });

    // Hide cursor when it leaves the window
    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursor.style.opacity = '1';
    });
  } else if (cursor) {
    cursor.style.display = 'none';
  }

  // ----- Header Scroll Behavior -----

  const header = document.getElementById('header');
  let lastScrollY = 0;
  let ticking = false;

  const handleHeaderScroll = () => {
    const scrollY = window.scrollY;

    if (scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    lastScrollY = scrollY;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(handleHeaderScroll);
      ticking = true;
    }
  }, { passive: true });

  // ----- Mobile Navigation -----

  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (mobileToggle && navLinks) {
    const toggleMenu = () => {
      const isOpen = navLinks.classList.contains('active');

      if (isOpen) {
        navLinks.classList.remove('active');
        mobileToggle.classList.remove('active');
        document.body.style.overflow = '';
        mobileToggle.focus();
      } else {
        navLinks.classList.add('active');
        mobileToggle.classList.add('active');
        document.body.style.overflow = 'hidden';
        // Move focus into the nav
        const firstLink = navLinks.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    };

    mobileToggle.addEventListener('click', toggleMenu);

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        mobileToggle.classList.remove('active');
        document.body.style.overflow = '';
        mobileToggle.focus();
      }
    });

    // Focus trap within mobile nav when open
    navLinks.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !navLinks.classList.contains('active')) return;

      const focusableElements = navLinks.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
      if (focusableElements.length === 0) return;

      const firstEl = focusableElements[0];
      const lastEl = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      } else {
        if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    });

    // Close menu on link click
    const navAnchors = navLinks.querySelectorAll('a');
    navAnchors.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileToggle.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (
        navLinks.classList.contains('active') &&
        !navLinks.contains(e.target) &&
        !mobileToggle.contains(e.target)
      ) {
        navLinks.classList.remove('active');
        mobileToggle.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // ----- Scroll-Triggered Animations (IntersectionObserver) -----

  const animatedElements = document.querySelectorAll('[data-animate]');

  if (animatedElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.getAttribute('data-delay');

          if (delay) {
            el.style.transitionDelay = `${delay}ms`;
          }

          el.classList.add('visible');
          revealObserver.unobserve(el);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach((el) => {
      // Add the base animation class
      const animationType = el.getAttribute('data-animate');
      if (animationType === 'fade-up') {
        el.classList.add('animate-in');
      } else if (animationType === 'scale') {
        el.classList.add('animate-scale');
      } else if (animationType === 'fade') {
        el.classList.add('animate-fade');
      } else {
        el.classList.add('animate-in');
      }

      revealObserver.observe(el);
    });
  }

  // ----- Magnetic Button Effect -----

  const magneticButtons = document.querySelectorAll('.btn');

  if (!isMobile && magneticButtons.length > 0) {
    magneticButtons.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        btn.style.translate = `${x * 0.15}px ${y * 0.15}px`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.translate = '';
        btn.style.scale = '';
      });
    });
  }

  // ----- Parallax Effects -----

  const floatingShapes = document.querySelectorAll('.floating-shape');
  const gradientOrbs = document.querySelectorAll('.gradient-orb');
  let parallaxTicking = false;

  const updateParallax = () => {
    if (isMobile) {
      parallaxTicking = false;
      return;
    }

    const scrollY = window.scrollY;

    floatingShapes.forEach((shape, index) => {
      const rate = 0.03 + index * 0.02;
      shape.style.transform = `translateY(${scrollY * rate}px)`;
    });

    gradientOrbs.forEach((orb, index) => {
      const rate = 0.05 + index * 0.03;
      orb.style.transform = `translateY(${scrollY * rate}px)`;
    });

    parallaxTicking = false;
  };

  if (!isMobile && (floatingShapes.length > 0 || gradientOrbs.length > 0)) {
    window.addEventListener('scroll', () => {
      if (!parallaxTicking) {
        requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    }, { passive: true });
  }

  // ----- Smooth Scroll for Navigation Links -----

  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    });
  });

  // ----- Contact Form Handling -----

  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    const formStatus = document.getElementById('form-status');

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Clear previous errors
      const existingErrors = contactForm.querySelectorAll('.field-error');
      existingErrors.forEach((el) => el.remove());

      // Validate required fields
      const requiredFields = contactForm.querySelectorAll('[required]');
      let isValid = true;

      requiredFields.forEach((field) => {
        // Remove previous error state
        field.classList.remove('error');
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');

        let errorMessage = '';

        if (!field.value.trim()) {
          isValid = false;
          errorMessage = 'This field is required.';
        }

        // Basic email validation
        if (field.type === 'email' && field.value.trim()) {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(field.value.trim())) {
            isValid = false;
            errorMessage = 'Please enter a valid email address.';
          }
        }

        if (errorMessage) {
          field.classList.add('error');
          field.setAttribute('aria-invalid', 'true');

          const errorId = field.id + '-error';
          field.setAttribute('aria-describedby', errorId);

          const errorEl = document.createElement('span');
          errorEl.className = 'field-error';
          errorEl.id = errorId;
          errorEl.setAttribute('role', 'alert');
          errorEl.textContent = errorMessage;
          field.parentElement.appendChild(errorEl);
        }
      });

      if (!isValid) return;

      // Show success state
      contactForm.classList.add('success');

      // Announce success via aria-live region
      if (formStatus) {
        formStatus.innerHTML = '<p class="form-success-message">Thank you! We will be in touch soon.</p>';
      }

      // Reset after 3 seconds
      setTimeout(() => {
        contactForm.classList.remove('success');
        contactForm.reset();
        if (formStatus) {
          formStatus.innerHTML = '';
        }
      }, 3000);
    });

    // Input focus/blur effects
    const formInputs = contactForm.querySelectorAll('input, select, textarea');
    formInputs.forEach((input) => {
      input.addEventListener('focus', () => {
        input.parentElement.classList.add('focused');
      });
      input.addEventListener('blur', () => {
        input.parentElement.classList.remove('focused');
      });
    });
  }

  // ----- Process Timeline Scroll Animation -----

  const processTimeline = document.querySelector('.process-timeline');
  const processSteps = document.querySelectorAll('.process-step');
  let timelineTicking = false;

  const updateTimeline = () => {
    if (!processTimeline || processSteps.length === 0) {
      timelineTicking = false;
      return;
    }

    const timelineRect = processTimeline.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const timelineTop = timelineRect.top;
    const timelineHeight = timelineRect.height;

    // Calculate progress (0 to 1) based on how much of the timeline is scrolled past
    let progress = 0;
    if (timelineTop < windowHeight * 0.7) {
      progress = Math.min(1, Math.max(0,
        (windowHeight * 0.7 - timelineTop) / timelineHeight
      ));
    }

    processTimeline.style.setProperty('--timeline-progress', `${progress * 100}%`);

    // Activate steps as they come into view
    processSteps.forEach((step) => {
      const stepRect = step.getBoundingClientRect();
      if (stepRect.top < windowHeight * 0.7) {
        step.classList.add('active');
      } else {
        step.classList.remove('active');
      }
    });

    timelineTicking = false;
  };

  if (processTimeline) {
    window.addEventListener('scroll', () => {
      if (!timelineTicking) {
        requestAnimationFrame(updateTimeline);
        timelineTicking = true;
      }
    }, { passive: true });

    // Initial check
    requestAnimationFrame(updateTimeline);
  }

  // ----- Button Press Micro-Interaction -----

  const allButtons = document.querySelectorAll('.btn');

  allButtons.forEach((btn) => {
    btn.addEventListener('mousedown', () => {
      btn.style.scale = '0.95';
    });

    btn.addEventListener('mouseup', () => {
      btn.style.scale = '';
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.scale = '';
    });
  });

  // ----- Resize Handler -----

  const handleResize = debounce(() => {
    const wasMobile = isMobile;
    isMobile = isTouchDevice() || window.innerWidth < 1024;

    // If switching from mobile to desktop or vice versa
    if (wasMobile !== isMobile) {
      if (isMobile && cursor) {
        cursor.style.display = 'none';
      } else if (!isMobile && cursor) {
        cursor.style.display = '';
      }
    }
  }, 200);

  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('orientationchange', handleResize, { passive: true });
});
