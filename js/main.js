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
  let updatePortraitDispersion = () => {};
  const motionToggle = document.getElementById('motionToggle');

  if (!motionEnabled) root.classList.add('motion-off');
  if (motionToggle) {
    motionToggle.setAttribute('aria-pressed', String(motionEnabled));
    motionToggle.textContent = `Motion: ${motionEnabled ? 'On' : 'Off'}`;
    updatePortraitDispersion();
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
            '.hero-editorial__name-word, .hero-editorial__portrait, .hero-anim, .about__reveal, .reveal-up, .reveal-clip, .diag-card',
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

  /* ==================== 1. PAGE SCROLL PROGRESS ==================== */
  const progressBar = document.getElementById('scrollProgressBar');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    updatePortraitDispersion();
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ==================== 1A. HERO PORTRAIT DISPERSION ==================== */
  const hero = document.getElementById('home');
  const portrait = document.querySelector('.hero-editorial__portrait');
  const portraitImage = document.querySelector('.hero-editorial__portrait-image');
  const particleCanvas = document.querySelector('.hero-editorial__particle-canvas');
  const portraitGrain = document.querySelector('.hero-editorial__portrait-grain');

  if (hero && portrait && portraitImage && particleCanvas) {
    const particleContext = particleCanvas.getContext('2d');

    if (particleContext) {
      const sampleCanvas = document.createElement('canvas');
      const sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true });

      if (sampleContext) {
        let particles = [];
        let canvasWidth = 0;
        let canvasHeight = 0;
        let pixelRatio = 1;
        let progress = 0;
        let targetProgress = 0;
        let frameId = 0;

        const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

        const rebuildParticles = () => {
          const bounds = portrait.getBoundingClientRect();
          if (!bounds.width || !bounds.height || !portraitImage.naturalWidth) return;

          canvasWidth = bounds.width;
          canvasHeight = bounds.height;
          pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
          particleCanvas.width = Math.round(canvasWidth * pixelRatio);
          particleCanvas.height = Math.round(canvasHeight * pixelRatio);
          particleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

          const maxParticleCount = 6000;
          const cellSize = Math.max(
            7,
            Math.sqrt((canvasWidth * canvasHeight) / maxParticleCount)
          );
          const columns = Math.ceil(canvasWidth / cellSize);
          const rows = Math.ceil(canvasHeight / cellSize);
          sampleCanvas.width = columns;
          sampleCanvas.height = rows;

          const scale = Math.max(
            columns / portraitImage.naturalWidth,
            rows / portraitImage.naturalHeight
          );
          const imageWidth = portraitImage.naturalWidth * scale;
          const imageHeight = portraitImage.naturalHeight * scale;
          sampleContext.clearRect(0, 0, columns, rows);
          sampleContext.drawImage(
            portraitImage,
            (columns - imageWidth) * 0.57,
            (rows - imageHeight) * 0.38,
            imageWidth,
            imageHeight
          );

          const pixels = sampleContext.getImageData(0, 0, columns, rows).data;
          const cellWidth = canvasWidth / columns;
          const cellHeight = canvasHeight / rows;
          particles = [];

          for (let row = 0; row < rows; row += 1) {
            for (let column = 0; column < columns; column += 1) {
              const pixelIndex = (row * columns + column) * 4;
              const alpha = pixels[pixelIndex + 3] / 255;
              if (alpha < 0.12) continue;

              const x = (column + 0.5) * cellWidth;
              const y = (row + 0.5) * cellHeight;
              const direction = x < canvasWidth / 2 ? -1 : 1;
              particles.push({
                x,
                y,
                size: Math.min(cellWidth, cellHeight) * (0.55 + Math.random() * 0.35),
                alpha,
                color: `rgb(${pixels[pixelIndex]}, ${pixels[pixelIndex + 1]}, ${pixels[pixelIndex + 2]})`,
                scatterX: direction * (24 + Math.random() * canvasWidth * 0.24)
                  + (Math.random() - 0.5) * 28,
                scatterY: -(canvasHeight * (0.14 + Math.random() * 0.22)
                  + Math.random() * 45)
              });
            }
          }
        };

        const drawParticles = () => {
          const easedProgress = progress * progress * (3 - 2 * progress);
          particleContext.clearRect(0, 0, canvasWidth, canvasHeight);

          particles.forEach((particle) => {
            particleContext.globalAlpha = particle.alpha * (1 - progress);
            particleContext.fillStyle = particle.color;
            particleContext.fillRect(
              particle.x + particle.scatterX * easedProgress,
              particle.y + particle.scatterY * easedProgress,
              particle.size,
              particle.size
            );
          });
          particleContext.globalAlpha = 1;

          const portraitOpacity = String(1 - progress);
          portraitImage.style.opacity = portraitOpacity;
          portrait.style.setProperty('--portrait-effects-opacity', portraitOpacity);
          if (portraitGrain) portraitGrain.style.opacity = String(0.48 * (1 - progress));
          particleCanvas.style.opacity = String(Math.min(1, progress * 1.8));
        };

        const animateDispersion = () => {
          frameId = 0;
          const difference = targetProgress - progress;
          progress = Math.abs(difference) < 0.001
            ? targetProgress
            : progress + difference * 0.16;
          drawParticles();

          if (progress !== targetProgress) {
            frameId = window.requestAnimationFrame(animateDispersion);
          }
        };

        updatePortraitDispersion = () => {
          if (!motionEnabled) {
            targetProgress = 0;
            progress = 0;
            if (frameId) {
              window.cancelAnimationFrame(frameId);
              frameId = 0;
            }
            portraitImage.style.opacity = '1';
            portrait.style.setProperty('--portrait-effects-opacity', '1');
            if (portraitGrain) portraitGrain.style.opacity = '0.48';
            particleCanvas.style.opacity = '0';
            particleContext.clearRect(0, 0, canvasWidth, canvasHeight);
            return;
          }

          const bounds = hero.getBoundingClientRect();
          const range = Math.max(window.innerHeight * 0.9, 1);
          targetProgress = clamp((window.innerHeight - bounds.bottom) / range, 0, 1);

          if (!frameId && progress !== targetProgress) {
            frameId = window.requestAnimationFrame(animateDispersion);
          }
        };

        const handleResize = () => {
          rebuildParticles();
          drawParticles();
          updatePortraitDispersion();
        };

        const handleImageLoad = () => {
          rebuildParticles();
          drawParticles();
          updatePortraitDispersion();
        };

        window.addEventListener('resize', handleResize, { passive: true });
        if (portraitImage.complete && portraitImage.naturalWidth) {
          handleImageLoad();
        } else {
          portraitImage.addEventListener('load', handleImageLoad, { once: true });
        }
      }
    }
  }

  /* ==================== 2. NAVIGATION OVERLAY & SIDE DOCK ==================== */
  const dockMenuBtn = document.getElementById('dockMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const setDrawerState = (isOpen) => {
    if (!mobileDrawer) return;
    if (dockMenuBtn) dockMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    mobileDrawer.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('drawer-open', isOpen);
  };

  if (dockMenuBtn && mobileDrawer) {
    dockMenuBtn.addEventListener('click', () => {
      const expanded = dockMenuBtn.getAttribute('aria-expanded') === 'true';
      setDrawerState(!expanded);
    });
  }

  if (mobileDrawer) {
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  /* ==================== 3. SCROLL SPY (ACTIVE NAV & DOCK) ==================== */
  const sections = document.querySelectorAll('section[data-section]');
  const dockLinks = document.querySelectorAll('.side-dock__btn[data-dock]');

  if (sections.length && dockLinks.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('data-section');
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
      .from('.hero-editorial__topline .hero-anim', {
        opacity: 0,
        y: -10,
        duration: 0.45,
        stagger: 0.08
      })
      .from('.hero-editorial__portrait', {
        opacity: 0,
        y: 24,
        scale: 0.98,
        duration: 0.9
      }, 0)
      .from('.hero-editorial__name-word', {
        opacity: 0,
        yPercent: 105,
        duration: 0.75,
        stagger: 0.08
      }, 0.25)
      .from('.hero-editorial__side-meta .hero-anim, .hero-editorial__portrait-caption', {
        y: 10,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06
      }, 0.38)
      .from('.hero-editorial__footer .hero-anim', {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06
      }, 0.55);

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

    gsap.utils.toArray('.about__reveal').forEach((el) => {
      const delaySec = Number(el.getAttribute('data-delay') || 0) / 1000;
      gsap.from(el, {
        y: 22,
        autoAlpha: 0,
        duration: 0.72,
        delay: Math.min(delaySec, 0.3),
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        }
      });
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
        '.hero-editorial__name-word, .hero-editorial__portrait, .hero-anim, .about__reveal, .reveal-up, .reveal-clip, .diag-card',
        { clearProps: 'all' }
      );
    }
  } else {
    // Native IntersectionObserver + rAF Parallax fallback
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-clip');
    const aboutRevealEls = document.querySelectorAll('.about__reveal');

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

      const aboutRevealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-revealed', entry.isIntersecting);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      aboutRevealEls.forEach((el) => aboutRevealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      aboutRevealEls.forEach((el) => el.classList.add('is-revealed'));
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

  /* ==================== 10. CONTACT FORM SUBMISSION & VALIDATION ==================== */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const copyDraftBtn = document.getElementById('copyDraftBtn');
  const submitButton = contactForm && contactForm.querySelector('button[type="submit"]');
  const submitLabel = submitButton && submitButton.querySelector('span:first-child');
  const originalSubmitLabel = submitLabel ? submitLabel.textContent : '';
  let lastPreparedEmailText = '';

  if (contactForm && formFeedback) {
    const handleContactSubmit = async (event) => {
      event.preventDefault();
      if (submitButton && submitButton.disabled) return;

      const submittedFields = new FormData(contactForm);
      const name = String(submittedFields.get('name') || '').trim();
      const email = String(submittedFields.get('email') || '').trim();
      const selectedRole = contactForm.querySelector('input[name="role"]:checked');
      const roleLabel = selectedRole && selectedRole.parentElement.querySelector('span');
      const role = roleLabel ? roleLabel.textContent.trim() : '';
      const message = String(submittedFields.get('message') || '').trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      formFeedback.className = 'form-feedback';

      if (!name || !emailValid || !role || message.length < 6) {
        formFeedback.textContent = 'Please enter your name, a valid email address, select a role, and write a message (6+ characters).';
        formFeedback.classList.add('is-error');
        return;
      }

      const recipient = 'jchandhan6324@gmail.com';
      const subject = `[Portfolio Inquiry — ${role}] from ${name}`;
      const body = `Name: ${name}\nReply-To: ${email}\nRole: ${role}\n\nMessage:\n${message}`;
      lastPreparedEmailText = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;

      if (copyDraftBtn) {
        copyDraftBtn.hidden = false;
      }

      formFeedback.textContent = 'Sending your message...';
      if (submitButton) submitButton.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending...';

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            role,
            message
          })
        });

        const result = await response.json();
        if (!response.ok || !result || result.ok !== true ||
            result.logged !== true || result.emailSent !== true) {
          formFeedback.textContent = result && result.message
            ? result.message
            : 'Your message could not be sent. Please try again.';
          formFeedback.classList.add('is-error');
          if (submitButton) submitButton.disabled = false;
          if (submitLabel) submitLabel.textContent = 'Failed — Try Again';
          return;
        }

        formFeedback.textContent = 'Message sent.';
        formFeedback.classList.add('is-success');
        contactForm.reset();
        if (submitLabel) submitLabel.textContent = 'Message Sent ✓';
        window.setTimeout(() => {
          if (submitButton) submitButton.disabled = false;
          if (submitLabel) submitLabel.textContent = originalSubmitLabel;
        }, 3000);
      } catch (error) {
        console.error('Unable to submit the contact form:', error);
        formFeedback.textContent = 'Unable to confirm delivery. Please try again.';
        formFeedback.classList.add('is-error');
        if (submitButton) submitButton.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Failed — Try Again';
      }
    };

    contactForm.addEventListener('submit', handleContactSubmit);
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
