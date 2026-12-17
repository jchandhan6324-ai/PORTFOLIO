/**
 * CHANDAN J — PERSONAL PORTFOLIO
 * Interactive navigation, GSAP/ScrollTrigger choreography (with native fallback),
 * diagonal filters, project modal, custom cursor & honest email draft dispatch.
 */

(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionEnabled = !prefersReducedMotion;
  let lenis = null;
  const motionToggle = document.getElementById('motionToggle');

  if (!motionEnabled) root.classList.add('motion-off');
  if (motionToggle) {
    motionToggle.setAttribute('aria-pressed', String(motionEnabled));
    motionToggle.textContent = `Motion: ${motionEnabled ? 'On' : 'Off'}`;
    motionToggle.addEventListener('click', () => {
      motionEnabled = !motionEnabled;
      root.classList.toggle('motion-off', !motionEnabled);
      motionToggle.setAttribute('aria-pressed', String(motionEnabled));
      motionToggle.textContent = `Motion: ${motionEnabled ? 'On' : 'Off'}`;

      if (lenis) {
        if (motionEnabled) lenis.start();
        else lenis.stop();
      }

      if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
        if (motionEnabled) {
          window.gsap.globalTimeline.play();
          window.ScrollTrigger.enable();
          window.ScrollTrigger.refresh();
        } else {
          window.gsap.globalTimeline.pause();
          window.ScrollTrigger.disable();
          window.gsap.set(
            '.hero__title-line, .hero-anim, .about__bio-line, .reveal-up, .reveal-clip, .diag-card',
            { clearProps: 'all' }
          );
        }
      }
    });
  }

  /* ==================== 0. SUBTLE PAGE-LOAD CURTAIN ==================== */
  const pageCurtain = document.getElementById('pageCurtain');
  if (pageCurtain) {
    if (prefersReducedMotion) {
      pageCurtain.classList.add('is-done');
    } else {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          pageCurtain.classList.add('is-done');
        }, 180);
      });
    }
  }

  /* ==================== 1. HEADER & SCROLL PROGRESS ==================== */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 24);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ==================== 2. NAVIGATION OVERLAY & RIGHT DOCK ==================== */
  const menuToggle = document.getElementById('menuToggle');
  const dockMenuBtn = document.getElementById('dockMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const setDrawerState = (isOpen) => {
    if (!mobileDrawer) return;
    [menuToggle, dockMenuBtn].forEach((btn) => {
      if (btn) btn.setAttribute('aria-expanded', String(isOpen));
    });
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    mobileDrawer.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('drawer-open', isOpen);

    if (menuToggle) {
      const label = menuToggle.querySelector('.menu-toggle__label');
      if (label) label.textContent = isOpen ? 'CLOSE' : 'MENU';
    }
  };

  [menuToggle, dockMenuBtn].forEach((btn) => {
    if (!btn || !mobileDrawer) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      setDrawerState(!expanded);
    });
  });

  if (mobileDrawer) {
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  /* ==================== 3. SCROLL SPY (ACTIVE NAV & DOCK) ==================== */
  const sections = document.querySelectorAll('section[data-section]');
  const navLinks = document.querySelectorAll('.nav-link[data-nav]');
  const dockLinks = document.querySelectorAll('.side-dock__btn[data-dock]');

  if (sections.length && (navLinks.length || dockLinks.length) && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('data-section');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
          });
          dockLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('data-dock') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ==================== 4. SMOOTH SECTION TRANSITIONS ==================== */
  const sectionTransition = document.getElementById('sectionTransition');

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      if (motionEnabled && sectionTransition && typeof window.gsap !== 'undefined') {
        window.gsap.killTweensOf(sectionTransition);
        window.gsap
          .timeline()
          .set(sectionTransition, { yPercent: 100, opacity: 0.7 })
          .to(sectionTransition, { yPercent: 0, opacity: 0.55, duration: 0.24, ease: 'power2.out' })
          .to(sectionTransition, { yPercent: -100, opacity: 0, duration: 0.36, ease: 'power2.in' });
      }
      if (lenis && motionEnabled) {
        lenis.scrollTo(targetEl, { offset: -100 });
      } else {
        targetEl.scrollIntoView({ behavior: motionEnabled ? 'smooth' : 'auto' });
      }
    });
  });

  /* ==================== 5. GSAP + SCROLLTRIGGER (WITH NATIVE FALLBACK) ==================== */
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  if (hasGSAP) {
    const { gsap, ScrollTrigger } = window;
    root.classList.add('gsap-active');
    gsap.registerPlugin(ScrollTrigger);

    if (typeof window.Lenis !== 'undefined') {
      lenis = new window.Lenis({ autoRaf: false });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      if (!motionEnabled) lenis.stop();
    }

    // Keep the hero entrance restrained and easy to follow.
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('.hero__title-line', {
        opacity: 0,
        y: 22,
        duration: 0.6
      })
      .from(
        '.hero-anim',
        {
          y: 14,
          opacity: 0,
          duration: 0.45,
          stagger: 0.05
        },
        '-=0.25'
      );

    // Scroll-triggered reveals for standard blocks
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      const delaySec = Number(el.getAttribute('data-delay') || 0) / 1000;
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.8,
        delay: Math.min(delaySec, 0.25),
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });

    gsap.from('.about__bio-line', {
      y: 20,
      opacity: 0,
      duration: 0.75,
      stagger: 0.16,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.about__bio',
        start: 'top 82%',
        once: true
      }
    });

    // Diagonal project cards staggered entrance
    const diagCards = gsap.utils.toArray('.diag-card');
    if (diagCards.length) {
      gsap.from(diagCards, {
        y: 44,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'opacity',
        scrollTrigger: {
          trigger: '.diagonal-stage',
          start: 'top 82%',
          once: true
        }
      });
    }

    // Subtle scroll parallax
    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax')) || 0;
      if (!speed) return;
      gsap.to(el, {
        y: () => speed * 260,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('section') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });

    if (!motionEnabled) {
      gsap.globalTimeline.pause();
      ScrollTrigger.disable();
      gsap.set(
        '.hero__title-line, .hero-anim, .about__bio-line, .reveal-up, .reveal-clip, .diag-card',
        { clearProps: 'all' }
      );
    }
  } else {
    // Native IntersectionObserver + rAF Parallax fallback
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-clip');

    if ('IntersectionObserver' in window && motionEnabled) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const delay = Number(el.getAttribute('data-delay') || 0);
            window.setTimeout(() => {
              el.classList.add('is-revealed');
            }, delay);
            observer.unobserve(el);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    }

    const parallaxItems = document.querySelectorAll('[data-parallax]');
    if (parallaxItems.length && motionEnabled) {
      let ticking = false;
      const applyParallax = () => {
        const viewportCenter = window.innerHeight / 2;
        parallaxItems.forEach((el) => {
          const speed = parseFloat(el.getAttribute('data-parallax')) || 0;
          const rect = el.getBoundingClientRect();
          const offset = (rect.top + rect.height / 2 - viewportCenter) * speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
        ticking = false;
      };

      window.addEventListener(
        'scroll',
        () => {
          if (!ticking) {
            requestAnimationFrame(applyParallax);
            ticking = true;
          }
        },
        { passive: true }
      );
    }
  }

  /* ==================== 5A. ABOUT PILLARS ==================== */
  const pillarButtons = document.querySelectorAll('.about__pillar[data-pillar]');
  const pillarDescription = document.getElementById('pillar-description');
  const pillarVisual = document.querySelector('.about__mesh-card');
  const pillarVisualLabel = document.getElementById('pillarVisualLabel');
  const pillarContent = {
    build: {
      description: 'I turn ideas into accessible, responsive web experiences with thoughtful details.',
      visual: 'Build',
      index: 'BUILD / 01'
    },
    secure: {
      description: 'I bring a security-aware perspective to the way digital products are designed and developed.',
      visual: 'Secure',
      index: 'SECURE / 02'
    },
    connect: {
      description: 'I connect design, technology, and people to make the web feel more useful and human.',
      visual: 'Connect',
      index: 'CONNECT / 03'
    }
  };

  const selectPillar = (button) => {
    const pillar = button.getAttribute('data-pillar');
    const content = pillarContent[pillar];
    if (!content || !pillarDescription || !pillarVisual || !pillarVisualLabel) return;

    pillarButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-selected', String(isActive));
      item.setAttribute('tabindex', isActive ? '0' : '-1');
    });
    pillarDescription.setAttribute('aria-labelledby', button.id);

    const updatePillarContent = () => {
      pillarDescription.textContent = content.description;
      pillarVisualLabel.textContent = content.visual;
      pillarVisual.querySelector('.about__mesh-label').textContent = content.index;
      pillarVisual.dataset.pillarVisual = pillar;
    };

    if (motionEnabled && typeof window.gsap !== 'undefined') {
      window.gsap.to(pillarVisual, {
        opacity: 0.55,
        scale: 0.97,
        duration: 0.18,
        onComplete: () => {
          updatePillarContent();
          window.gsap.to(pillarVisual, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' });
        }
      });
    } else {
      updatePillarContent();
    }
  };

  pillarButtons.forEach((button, index) => {
    button.addEventListener('click', () => selectPillar(button));
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const next = pillarButtons[(index + offset + pillarButtons.length) % pillarButtons.length];
      next.focus();
      selectPillar(next);
    });
  });

  /* ==================== 6. CUSTOM CURSOR & MAGNETIC CTAs (DESKTOP) ==================== */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const cursorLabel = document.getElementById('cursorLabel');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (canHover && cursorDot && cursorRing && !prefersReducedMotion) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
      cursorDot.classList.add('is-visible');
      cursorRing.classList.add('is-visible');
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('is-visible');
      cursorRing.classList.remove('is-visible');
    });

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        if (cursorLabel) cursorLabel.textContent = el.getAttribute('data-cursor') || '';
        cursorRing.classList.add('is-active');
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('is-active');
      });
    });

    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // Subtle 3D tilt hover effect on desktop showcase cards
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateY = (px * 5).toFixed(2);
        const rotateX = (-py * 5).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ==================== 7. SKILLS & PROJECTS FILTERS ==================== */
  const setupFilter = (buttonSelector, itemSelector, attrName, catAttr) => {
    const buttons = document.querySelectorAll(buttonSelector);
    const items = document.querySelectorAll(itemSelector);
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute(attrName);

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        items.forEach((item) => {
          const categories = (item.getAttribute(catAttr) || '').split(/\s+/);
          const match = filter === 'all' || categories.includes(filter);
          item.classList.toggle('is-hidden', !match);
        });

        if (hasGSAP && window.ScrollTrigger) {
          window.ScrollTrigger.refresh();
        }
      });
    });
  };

  setupFilter('[data-skill-filter]', '.skill-card', 'data-skill-filter', 'data-skill-cat');
  setupFilter('[data-project-filter]', '.diag-card', 'data-project-filter', 'data-project-cat');

  /* ==================== 8. PROJECT DETAILS MODAL ==================== */
  const CASE_STUDIES = {
    hospital: {
      meta: '01 / PROJECT — WEB SYSTEM',
      title: 'Hospital Management System',
      overview:
        'A web-based healthcare management project designed to organize patient records, appointment workflows, and clinical administration information in one structured interface.',
      problem:
        'Healthcare administration needs clear, accessible ways to manage patient information and day-to-day scheduling without disorganized navigation.',
      features: [
        'Patient and clinical record views',
        'Appointment and scheduling layout',
        'Administrative dashboard information',
        'Structured hospital management workflow'
      ],
      contribution:
        'Created for an academic or personal project context. Your specific responsibilities and feature ownership need confirmation.',
      stack: ['Technology stack: Confirmation needed', 'Web application', 'Healthcare management']
    },
    securevoting: {
      meta: '02 / PROJECT — SECURITY & WEB',
      title: 'SecureVoting – Online Voting System',
      overview:
        'An online voting system concept focused on secure voter verification, ballot integrity, and a clear election participation workflow.',
      problem:
        'Online voting needs a trustworthy interface that communicates access control and vote submission without confusing participants.',
      features: [
        'Voter verification-oriented interface',
        'Candidate or ballot selection layout',
        'Secure submission workflow',
        'Election status and integrity-focused presentation'
      ],
      contribution:
        'Created for an academic or personal project context with a cybersecurity focus. Implementation details and your exact contribution need confirmation.',
      stack: ['Technology stack: Confirmation needed', 'Online voting', 'Cybersecurity focus']
    },
    restaurant: {
      meta: '03 / PROJECT — FRONTEND WEBSITE',
      title: 'Restaurant Website',
      overview:
        'A responsive restaurant website presentation for menu discovery, dining atmosphere, and essential visitor information.',
      problem:
        'A restaurant website should present menu highlights and practical contact details clearly while remaining inviting on mobile and desktop.',
      features: [
        'Restaurant homepage layout',
        'Menu and featured dishes presentation',
        'Dining information sections',
        'Responsive visitor interface'
      ],
      contribution:
        'Frontend design and web implementation. Confirm the exact technologies, pages, and responsibilities for the final project record.',
      stack: ['Technology stack: Confirmation needed', 'Responsive web', 'Frontend UI']
    },
    college: {
      meta: '04 / PROJECT — ACADEMIC WEBSITE',
      title: 'College Website',
      overview:
        'An informational academic website that organizes campus content, departments, course information, and student navigation.',
      problem:
        'Prospective and current students need a clear way to find academic information, departmental sections, and college updates.',
      features: [
        'College homepage layout',
        'Department and course information sections',
        'Academic announcement presentation',
        'Student-oriented navigation'
      ],
      contribution:
        'Frontend design and web implementation. Confirm the exact technologies, content scope, and responsibilities for the final project record.',
      stack: ['Technology stack: Confirmation needed', 'Academic website', 'Web design']
    }
  };

  const modal = document.getElementById('caseModal');
  const modalMeta = document.getElementById('modalMeta');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalProblem = document.getElementById('modalProblem');
  const modalFeatures = document.getElementById('modalFeatures');
  const modalContribution = document.getElementById('modalContribution');
  const modalStack = document.getElementById('modalStack');
  const modalLinks = document.getElementById('modalLinks');
  const modalPreview = document.getElementById('modalPreview');
  let lastFocusedTrigger = null;

  const openCaseModal = (id, triggerEl) => {
    const data = CASE_STUDIES[id];
    if (!data || !modal) return;
    lastFocusedTrigger = triggerEl || null;

    modalMeta.textContent = data.meta;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.overview;
    if (modalProblem) modalProblem.textContent = data.problem;
    if (modalFeatures) {
      modalFeatures.innerHTML = data.features.map((feature) => `<li>${feature}</li>`).join('');
    }
    if (modalContribution) modalContribution.textContent = data.contribution;
    modalStack.innerHTML = data.stack.map((item) => `<span>${item}</span>`).join('');

    if (modalPreview) {
      const source = document.querySelector(`.diag-card[data-project-id="${id}"] [data-preview-source]`);
      modalPreview.replaceChildren();
      if (source) {
        const preview = source.cloneNode(true);
        preview.removeAttribute('data-preview-source');
        preview.classList.add('ui-mockup--modal');
        modalPreview.appendChild(preview);
      }
    }

    if (modalLinks) {
      modalLinks.innerHTML = `
        <span class="diag-action-badge diag-action-badge--modal mono-label">Repository — Coming soon</span>
        <span class="diag-action-badge diag-action-badge--modal mono-label">Live demo — Coming soon</span>
      `;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    const closeBtn = modal.querySelector('.case-modal__close');
    if (closeBtn) closeBtn.focus();
  };

  const closeCaseModal = () => {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  };

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openCaseModal(btn.getAttribute('data-open-modal'), btn);
    });
  });

  // Allow clicking anywhere on a diagonal project card (except external links) to open its details modal
  document.querySelectorAll('.diag-card').forEach((card) => {
    const surface = card.querySelector('.diag-card__surface');
    const id = card.getAttribute('data-project-id');
    if (!surface || !id) return;

    surface.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      const triggerBtn = card.querySelector('[data-open-modal]');
      openCaseModal(id, triggerBtn || surface);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeCaseModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCaseModal();
      setDrawerState(false);
    }

    if (e.key === 'Tab' && modal && modal.classList.contains('is-open')) {
      const focusable = modal.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ==================== 9. COPY EMAIL & LIVE IST CLOCK ==================== */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied!';
        copyEmailBtn.classList.add('is-copied');
        window.setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
          copyEmailBtn.classList.remove('is-copied');
        }, 2000);
      } catch {
        copyEmailBtn.textContent = 'Email ready';
      }
    });
  }

  const updateISTClock = () => {
    const clockTargets = [
      document.getElementById('localTime'),
      document.getElementById('drawerClock')
    ].filter(Boolean);

    if (!clockTargets.length) return;
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(now);

    clockTargets.forEach((el) => {
      el.textContent = `${formatted} IST`;
    });
  };
  updateISTClock();
  window.setInterval(updateISTClock, 30000);

  /* ==================== 10. HONEST EMAIL DRAFT DISPATCH & VALIDATION ==================== */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const copyDraftBtn = document.getElementById('copyDraftBtn');
  let lastPreparedEmailText = '';

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const message = contactForm.message.value.trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      formFeedback.className = 'form-feedback';

      if (!name || !emailValid || message.length < 6) {
        formFeedback.textContent = 'Please enter your name, a valid email address, and a message (6+ characters).';
        formFeedback.classList.add('is-error');
        return;
      }

      const scope = contactForm.scope.value;
      const recipient = 'jchandhan6324@gmail.com';
      const subject = `[Portfolio Inquiry — ${scope}] from ${name}`;
      const body = `Name: ${name}\nReply-To: ${email}\nTopic: ${scope}\n\nMessage:\n${message}`;
      lastPreparedEmailText = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;

      const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;

      formFeedback.textContent =
        'Email draft prepared for your mail app (nothing was sent automatically). If your mail app did not open, click "Copy Formatted Message" or email jchandhan6324@gmail.com directly.';
      formFeedback.classList.add('is-success');

      if (copyDraftBtn) {
        copyDraftBtn.hidden = false;
      }
      contactForm.reset();
    });
  }

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener('click', async () => {
      if (!lastPreparedEmailText) return;
      try {
        await navigator.clipboard.writeText(lastPreparedEmailText);
        copyDraftBtn.textContent = 'Draft Copied!';
        copyDraftBtn.classList.add('is-copied');
        window.setTimeout(() => {
          copyDraftBtn.textContent = 'Copy Formatted Message';
          copyDraftBtn.classList.remove('is-copied');
        }, 2200);
      } catch {
        copyDraftBtn.textContent = 'Ready to Copy';
      }
    });
  }
})();
