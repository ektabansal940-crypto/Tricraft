(() => {
  const bootTriCraft = () => {
  const root = document.documentElement;
  const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const finePointerQuery = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  const mobileDrawerQuery = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;

  const isReducedMotion = () => Boolean(motionQuery && motionQuery.matches);
  const isFinePointer = () => Boolean(finePointerQuery && finePointerQuery.matches);
  const isCompactViewport = () =>
    (window.matchMedia && window.matchMedia('(max-width: 900px)').matches) || !isFinePointer();
  const isDesktopFolderPinned = () =>
    Boolean(window.matchMedia && window.matchMedia('(min-width: 960px) and (min-height: 560px)').matches);

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');

  // 01 / Mobile navigation drawer: open/close, accessible focus, Escape & outside click
  if (toggle && nav) {
    const navLinks = Array.from(nav.querySelectorAll('a'));
    navLinks.forEach((link, idx) => {
      link.style.setProperty('--nav-index', String(idx));
    });

    const syncDrawerAccessibility = () => {
      const isDrawerMode = Boolean(mobileDrawerQuery && mobileDrawerQuery.matches);
      const isOpen = nav.classList.contains('is-open');
      if (isDrawerMode && !isOpen) {
        nav.setAttribute('aria-hidden', 'true');
        navLinks.forEach(link => link.setAttribute('tabindex', '-1'));
      } else {
        nav.removeAttribute('aria-hidden');
        navLinks.forEach(link => {
          if (link.classList.contains('is-temporarily-hidden')) {
            link.setAttribute('tabindex', '-1');
            link.setAttribute('aria-hidden', 'true');
          } else {
            link.removeAttribute('tabindex');
          }
        });
      }
    };

    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('is-open');
      syncDrawerAccessibility();
    };

    const openMenu = () => {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation');
      nav.classList.add('is-open');
      syncDrawerAccessibility();
    };

    syncDrawerAccessibility();

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) closeMenu();
      else openMenu();
    });

    navLinks.forEach(link => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', event => {
      if (
        nav.classList.contains('is-open') &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (mobileDrawerQuery && !mobileDrawerQuery.matches && nav.classList.contains('is-open')) {
        closeMenu();
      } else {
        syncDrawerAccessibility();
      }
    }, { passive: true });
  }

  // Footer copyright year
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Header scroll elevation & active section indicator
  const updateHeaderState = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // Functional Back-to-Top navigation to exact top of Hero
  const scrollToHeroTop = event => {
    if (event) event.preventDefault();
    if (nav && nav.classList.contains('is-open') && toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('is-open');
    }
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: isReducedMotion() ? 'auto' : 'smooth'
    });
  };

  document.querySelectorAll('.back-top, .footer-wordmark, .header-logo[href="#top"]').forEach(ctrl => {
    ctrl.addEventListener('click', scrollToHeroTop);
  });

  if (nav && 'IntersectionObserver' in window) {
    const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]:not(.is-temporarily-hidden)'));
    const sections = navLinks
      .map(link => {
        const target = document.querySelector(link.getAttribute('href'));
        return target && !target.classList.contains('is-temporarily-hidden') ? { link, target } : null;
      })
      .filter(Boolean);

    if (sections.length) {
      const navObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const item = sections.find(s => s.target === entry.target);
          if (!item) return;
          if (entry.isIntersecting) {
            navLinks.forEach(l => l.classList.remove('is-active'));
            item.link.classList.add('is-active');
          }
        });
      }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

      sections.forEach(s => navObserver.observe(s.target));
    }
  }

  // 02 / Opening Hero masked entrance + sticky settle
  if (!isReducedMotion()) {
    root.classList.add('motion-ready');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.add('is-hero-ready');
        window.setTimeout(() => {
          root.classList.add('is-hero-settled');
        }, 1200);
      });
    });
  }

  // Coordinated scroll-triggered reveals across sections
  const staggerGroups = [
    { selector: '.section-label', step: 0, max: 0 },
    { selector: '.belief-main', step: 0, max: 0 },
    { selector: '.belief .section-aside', step: 0, max: 0, offset: 120 },
    { selector: '.services-heading > *', step: 85, max: 2 },
    { selector: '.service-card', step: 85, max: 4 },
    { selector: '.capability-caveat', step: 0, max: 0 },
    { selector: '.perspectives-heading > *', step: 85, max: 2 },
    { selector: '.article-row', step: 110, max: 3 },
    { selector: '.editorial-disclaimer', step: 0, max: 0 },
    { selector: '.practice-intro > *', step: 85, max: 2 },
    { selector: '.section-end-link', step: 0, max: 0 },
    { selector: '.thinking-copy > *', step: 75, max: 4 },
    { selector: '.conversation-copy > *', step: 75, max: 4 },
    { selector: '.closing h2', step: 0, max: 0 },
    { selector: '.contact-top, .contact h2, .contact-subline, .contact-link, .contact-bottom, .contact-note', step: 70, max: 5 },
    { selector: '.footer-main > *, .footer-wordmark-stage, .footer-bottom', step: 85, max: 4 }
  ];

  const revealTargets = [];
  staggerGroups.forEach(group => {
    document.querySelectorAll(group.selector).forEach((el, idx) => {
      el.classList.add('reveal');
      if (group.step > 0 || group.offset) {
        const capped = group.max ? Math.min(idx, group.max) : idx;
        const delay = (group.offset || 0) + capped * group.step;
        el.style.setProperty('--stagger-delay', `${delay}ms`);
      }
      revealTargets.push(el);
    });
  });

  const mediaTargets = Array.from(document.querySelectorAll('.reveal-media'));
  ['.service-media', '.article-thumb'].forEach(sel => {
    document.querySelectorAll(sel).forEach((el, idx) => {
      el.style.setProperty('--stagger-delay', `${Math.min(idx, 3) * 95}ms`);
    });
  });

  const allTargets = [...revealTargets, ...mediaTargets];
  const pendingTargets = new Set(allTargets);
  let revealObserver = null;
  let onScrollDynamicCheck = null;

  // Declare folder references before revealAllImmediately() runs on reduced-motion / no-IO browsers
  const folderShell = document.querySelector('.case-folder-shell');
  const folderToggle = document.querySelector('.folder-toggle');
  const syncFolderLabel = opened => {
    if (!folderToggle) return;
    folderToggle.setAttribute('aria-expanded', String(opened));
    const label = folderToggle.querySelector('span');
    if (label) label.textContent = opened ? 'Tuck sheets' : 'Spread sheets';
  };

  const revealAllImmediately = () => {
    allTargets.forEach(el => el.classList.add('is-visible'));
    pendingTargets.clear();
    if (folderShell) {
      folderShell.classList.add('is-folder-opened');
      syncFolderLabel(true);
    }
    document.querySelectorAll('.process-step').forEach(s => s.classList.add('is-step-active'));
    document.querySelectorAll('.closing-pillar').forEach(p => p.classList.add('is-pillar-active'));
  };

  if (!isReducedMotion() && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          pendingTargets.delete(entry.target);
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -12px 0px' });

    allTargets.forEach(el => revealObserver.observe(el));
  } else {
    revealAllImmediately();
  }

  // Interactive tap/keyboard toggle groups (03 Services, 04 Perspectives, 07 People mosaic)
  const setupInteractiveGroup = (containerSelector, itemSelector, toggleContainerActiveClass = false) => {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const items = Array.from(container.querySelectorAll(itemSelector));
    const syncExpandedState = () => {
      items.forEach(el => {
        const expanded = el.classList.contains('is-active');
        if (el.hasAttribute('aria-expanded')) {
          el.setAttribute('aria-expanded', String(expanded));
        }
        const detail = el.querySelector('.service-detail');
        if (detail) detail.setAttribute('aria-hidden', String(!expanded));
        const readLabel = el.querySelector('.service-readmore span');
        if (readLabel) readLabel.textContent = expanded ? 'Read less' : 'Read more';
      });
    };

    const toggleItem = item => {
      const wasActive = item.classList.contains('is-active');
      items.forEach(el => el.classList.remove('is-active'));
      if (!wasActive) {
        item.classList.add('is-active');
        if (toggleContainerActiveClass) container.classList.add('has-active');
      } else if (toggleContainerActiveClass) {
        container.classList.remove('has-active');
      }
      syncExpandedState();
    };

    syncExpandedState();

    items.forEach(item => {
      item.addEventListener('click', () => toggleItem(item));
      item.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleItem(item);
        }
      });
    });
  };

  setupInteractiveGroup('.service-grid', '.service-card', true);
  setupInteractiveGroup('.people-prompts', '.mosaic-card');

  // 05 / Partner folder: opens smoothly when hovering a card/packet, closes on mouse-leave (tap on touch)
  if (folderShell) {
    const workCards = Array.from(folderShell.querySelectorAll('.work-card'));
    const tabletLayoutQuery = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;
    const supportsHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const useTapMode = () => !supportsHover() || Boolean(tabletLayoutQuery && tabletLayoutQuery.matches);

    const syncFolderState = () => {
      const opened =
        folderShell.classList.contains('is-folder-open') ||
        folderShell.classList.contains('is-folder-opened');
      workCards.forEach(card => card.setAttribute('aria-expanded', String(opened)));
      syncFolderLabel(opened);
    };

    const setHoverOpen = open => {
      folderShell.classList.toggle('is-folder-open', open);
      syncFolderState();
    };

    syncFolderState();

    // Hovering any peeking card or the folder packet opens the 3-card fan smoothly;
    // moving between cards inside .case-folder-shell stays open with zero flicker and closes on leave.
    const openTriggers = folderShell.querySelectorAll('.work-card, .case-folder-front, .folder-tab, .case-folder-back');
    openTriggers.forEach(trigger => {
      trigger.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && supportsHover()) {
          setHoverOpen(true);
        }
      });
    });

    folderShell.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && supportsHover()) {
        folderShell.classList.remove('is-folder-opened');
        setHoverOpen(false);
      }
    });

    folderShell.addEventListener('focusin', e => {
      if (e.target.closest('.work-card') && e.target.matches(':focus-visible')) {
        setHoverOpen(true);
      }
    });

    folderShell.addEventListener('focusout', e => {
      if (!folderShell.contains(e.relatedTarget)) {
        setHoverOpen(false);
      }
    });

    workCards.forEach(card => {
      card.addEventListener('click', e => {
        if (!useTapMode()) return;
        e.stopPropagation();
        setHoverOpen(!folderShell.classList.contains('is-folder-open'));
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setHoverOpen(!folderShell.classList.contains('is-folder-open'));
        } else if (e.key === 'Escape') {
          folderShell.classList.remove('is-folder-opened');
          setHoverOpen(false);
          card.blur();
        }
      });
    });

    folderShell.addEventListener('click', e => {
      if (useTapMode() && !e.target.closest('.folder-toggle')) {
        setHoverOpen(!folderShell.classList.contains('is-folder-open'));
      }
    });

    document.addEventListener('click', e => {
      if (!folderShell.contains(e.target)) {
        folderShell.classList.remove('is-folder-open');
        if (useTapMode()) folderShell.classList.remove('is-folder-opened');
        syncFolderState();
      }
    });

    if (folderToggle) {
      folderToggle.addEventListener('click', e => {
        e.stopPropagation();
        const pinned = folderShell.classList.contains('is-folder-opened');
        if (pinned) {
          folderShell.classList.remove('is-folder-opened', 'is-folder-open');
        } else {
          folderShell.classList.add('is-folder-opened');
        }
        syncFolderState();
      });
    }

    window.addEventListener('resize', () => {
      if (!useTapMode()) {
        folderShell.classList.remove('is-folder-open');
        syncFolderState();
      }
    }, { passive: true });
  }

  // Scroll-driven choreography: Hero 3-scene slideshow, Practice Room case-file folder, Process timelines, Spotlight parallax
  if (!isReducedMotion()) {
    const heroStage = document.querySelector('.hero-stage');
    const heroSection = document.querySelector('.hero');
    const heroVisual = document.querySelector('.hero-visual');
    const heroSlideCounter = document.querySelector('.hero-slide-counter');
    const heroSlideNum = document.querySelector('.hero-slide-num');
    const beliefEl = document.querySelector('.belief');
    const practiceStage = document.querySelector('.practice-stage');
    const practiceSeqEl = document.querySelector('.section-end-link');
    const processSteps = Array.from(document.querySelectorAll('.process-step'));
    const convSections = Array.from(document.querySelectorAll('.conversation'));
    const closingEl = document.querySelector('.closing');
    const closingPillars = Array.from(document.querySelectorAll('.closing-pillar'));
    const contactSection = document.querySelector('.contact');

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smoothstep = (edge0, edge1, x) => {
      const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
      return t * t * (3 - 2 * t);
    };
    let scrollTicking = false;
    let lastScrollY = window.scrollY;
    let lastHeroSlideNum = '03';
    let maxFolderAppear = 0;

    const resetDesktopVars = () => {
      root.style.removeProperty('--hero-p');
      if (heroVisual) {
        heroVisual.style.setProperty('--hero-slide-p', '0');
        heroVisual.style.setProperty('--slide2-p', '0');
        heroVisual.style.setProperty('--slide3-p', '0');
      }
      if (beliefEl) beliefEl.style.removeProperty('--belief-p');
      convSections.forEach(sec => sec.style.removeProperty('--conv-p'));
      if (contactSection) contactSection.style.removeProperty('--contact-p');
      if (folderShell) {
        folderShell.style.removeProperty('--folder-appear');
      }
    };

    const updateScrollProgress = () => {
      scrollTicking = false;
      const vh = window.innerHeight || 900;
      const currentY = window.scrollY;
      const scrollingDown = currentY >= lastScrollY;
      lastScrollY = currentY;

      const compact = isCompactViewport();
      const isTabletOrDesktop = !Boolean(mobileDrawerQuery && mobileDrawerQuery.matches);
      const closingPillarsWrap = closingEl ? closingEl.querySelector('.closing-pillars') : null;
      const isMobileTimeline = Boolean(mobileDrawerQuery && mobileDrawerQuery.matches);

      // Phase 1: Batch all layout reads before any DOM writes to prevent forced reflow
      const toReveal = [];
      pendingTargets.forEach(el => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < vh - 12 && rect.bottom > 12;
        const passedDown = scrollingDown && rect.top < vh - 12;
        if (inView || passedDown) toReveal.push(el);
      });

      const heroMetrics = (heroStage && heroSection && heroVisual) ? {
        sr: heroStage.getBoundingClientRect(),
        stageH: heroStage.offsetHeight,
        heroH: heroSection.offsetHeight,
        visualTop: heroVisual.offsetTop,
        visualH: heroVisual.offsetHeight
      } : null;

      const beliefRect = (!compact && beliefEl) ? beliefEl.getBoundingClientRect() : null;
      const convRects = (!compact && convSections.length)
        ? convSections.map(sec => ({ sec, rect: sec.getBoundingClientRect() }))
        : [];
      const contactRect = (!compact && contactSection) ? contactSection.getBoundingClientRect() : null;
      const folderRect = folderShell ? (practiceStage || folderShell).getBoundingClientRect() : null;
      const seqRect = practiceSeqEl ? practiceSeqEl.getBoundingClientRect() : null;
      const closingRect = closingEl ? closingEl.getBoundingClientRect() : null;
      const pillarsRect = closingPillarsWrap ? closingPillarsWrap.getBoundingClientRect() : null;

      let mobileNodeMetrics = null;
      if (isMobileTimeline && closingPillarsWrap && closingPillars.length >= 3) {
        const n0 = closingPillars[0].querySelector('.pillar-node');
        const n1 = closingPillars[1].querySelector('.pillar-node');
        const n2 = closingPillars[2].querySelector('.pillar-node');
        if (n0 && n1 && n2) {
          mobileNodeMetrics = {
            y0: n0.getBoundingClientRect().top + n0.offsetHeight / 2,
            y1: n1.getBoundingClientRect().top + n1.offsetHeight / 2,
            y2: n2.getBoundingClientRect().top + n2.offsetHeight / 2
          };
        }
      }

      // Phase 2: Perform all DOM mutations together
      if (currentY > 4) root.classList.add('is-hero-settled');

      toReveal.forEach(el => {
        el.classList.add('is-visible');
        pendingTargets.delete(el);
        if (revealObserver) revealObserver.unobserve(el);
      });

      // 02 / Scroll-controlled 3-scene hero slideshow (03/03 -> 02/03 -> 01/03)
      if (heroMetrics) {
        let slideP = 0;
        if (isTabletOrDesktop && heroMetrics.stageH > heroMetrics.heroH + 48) {
          const pinTravel = Math.max(1, heroMetrics.stageH - heroMetrics.heroH);
          slideP = clamp01(-heroMetrics.sr.top / pinTravel);
        } else {
          const mobileSpan = Math.max(260, heroMetrics.visualTop + heroMetrics.visualH * 0.65);
          slideP = clamp01(currentY / mobileSpan);
        }

        const slide2P = smoothstep(0.16, 0.48, slideP);
        const slide3P = smoothstep(0.54, 0.86, slideP);

        heroVisual.style.setProperty('--hero-slide-p', slideP.toFixed(4));
        heroVisual.style.setProperty('--slide2-p', slide2P.toFixed(4));
        heroVisual.style.setProperty('--slide3-p', slide3P.toFixed(4));
        root.style.setProperty('--hero-p', slideP.toFixed(4));

        const nextSlideNum = slideP >= 0.70 ? '01' : slideP >= 0.32 ? '02' : '03';
        if (nextSlideNum !== lastHeroSlideNum) {
          lastHeroSlideNum = nextSlideNum;
          if (heroSlideNum) heroSlideNum.textContent = nextSlideNum;
          if (heroSlideCounter) {
            const sceneOrdinal = nextSlideNum === '03' ? 1 : nextSlideNum === '02' ? 2 : 3;
            heroSlideCounter.setAttribute('aria-label', `Hero scene ${sceneOrdinal} of 3`);
          }
        }
      }

      if (compact) {
        if (beliefEl) beliefEl.style.removeProperty('--belief-p');
        convSections.forEach(sec => sec.style.removeProperty('--conv-p'));
        if (contactSection) contactSection.style.removeProperty('--contact-p');
      } else {
        if (beliefRect) {
          beliefEl.style.setProperty('--belief-p', clamp01((vh - beliefRect.top) / (vh * 0.82)).toFixed(4));
        }
        convRects.forEach(({ sec, rect }) => {
          sec.style.setProperty('--conv-p', clamp01((vh - rect.top) / (vh + rect.height)).toFixed(4));
        });
        if (contactRect) {
          contactSection.style.setProperty('--contact-p', clamp01((vh - contactRect.top) / (vh + contactRect.height)).toFixed(4));
        }
      }

      // 05 / Partner folder subtle pocket entrance opacity on scroll (stays tucked until hovered)
      if (folderRect) {
        const span = Math.max(1, vh * 0.54);
        const rawP = clamp01((vh * 0.90 - folderRect.top) / span);
        const passed = folderRect.top < vh * 0.48 ? 1 : rawP;
        maxFolderAppear = Math.max(maxFolderAppear, smoothstep(0, 0.38, passed));
        folderShell.style.setProperty('--folder-appear', maxFolderAppear.toFixed(4));
      }

      // 06 / Smooth bidirectional sequence timelines (Practice sequence + Think/Create/Communicate)
      if (seqRect) {
        const seqSpan = compact ? vh * 0.34 : vh * 0.44;
        const seqP = clamp01((vh * 0.92 - seqRect.top) / seqSpan);
        practiceSeqEl.style.setProperty('--practice-seq-p', seqP.toFixed(4));
        processSteps.forEach((stepEl, idx) => {
          const threshold = idx / Math.max(1, processSteps.length);
          stepEl.classList.toggle('is-step-active', seqP >= threshold * 0.85);
        });
      }

      if (closingRect) {
        const phraseP = clamp01((vh * 0.9 - closingRect.top) / (vh * 0.65));
        closingEl.style.setProperty('--closing-p', phraseP.toFixed(4));

        if (pillarsRect) {
          const startY = isMobileTimeline ? vh * 0.90 : vh * 0.90;
          const travel = isMobileTimeline ? vh * 0.46 : vh * 0.44;
          const lineP = clamp01((startY - pillarsRect.top) / travel);
          closingPillarsWrap.style.setProperty('--closing-p', lineP.toFixed(4));

          let midThreshold = 0.5;
          if (mobileNodeMetrics) {
            const span = Math.max(1, mobileNodeMetrics.y2 - mobileNodeMetrics.y0);
            closingPillarsWrap.style.setProperty('--mobile-track-h', `${span.toFixed(1)}px`);
            midThreshold = clamp01((mobileNodeMetrics.y1 - mobileNodeMetrics.y0) / span);
          } else {
            closingPillarsWrap.style.removeProperty('--mobile-track-h');
          }

          closingPillars.forEach((pillar, idx) => {
            const threshold = idx === 0 ? 0.04 : idx === 1 ? midThreshold : 0.94;
            pillar.classList.toggle('is-pillar-active', lineP >= threshold);
          });
        }
      }
    };

    let scrollRafId = 0;
    const requestScrollUpdate = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        scrollRafId = requestAnimationFrame(() => {
          scrollRafId = 0;
          updateScrollProgress();
        });
      }
    };

    const cleanupScrollChoreography = () => {
      if (scrollRafId) {
        cancelAnimationFrame(scrollRafId);
        scrollRafId = 0;
      }
      window.removeEventListener('scroll', requestScrollUpdate);
      window.removeEventListener('resize', requestScrollUpdate);
      resetDesktopVars();
    };

    updateScrollProgress();
    onScrollDynamicCheck = updateScrollProgress;
    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate, { passive: true });
    window.addEventListener('pagehide', cleanupScrollChoreography);

    if (motionQuery && typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', event => {
        if (event.matches) cleanupScrollChoreography();
      });
    }
  } else {
    revealAllImmediately();
  }

  // Dynamic reduced-motion listener
  if (motionQuery && typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', event => {
      if (event.matches) {
        root.classList.remove('motion-ready', 'is-hero-ready', 'is-hero-settled');
        revealAllImmediately();
      }
    });
  }

  // 07 / Cursor-following radial torchlight & subtle ambient spotlight + Magnetic CTA
  if (!isReducedMotion() && isFinePointer()) {
    const pointerAbort = typeof AbortController === 'function' ? new AbortController() : null;
    const ptrOpts = pointerAbort ? { signal: pointerAbort.signal } : undefined;
    const activeRafIds = new Set();

    const cleanupPointerEffects = () => {
      activeRafIds.forEach(id => cancelAnimationFrame(id));
      activeRafIds.clear();
      if (pointerAbort) pointerAbort.abort();
    };

    window.addEventListener('pagehide', cleanupPointerEffects, ptrOpts);
    if (motionQuery && typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', event => {
        if (event.matches) cleanupPointerEffects();
      }, ptrOpts);
    }

    document.querySelectorAll('.torchlight-surface').forEach(surface => {
      const rect0 = surface.getBoundingClientRect();
      let targetX = rect0.width ? rect0.width * 0.66 : 600;
      let targetY = rect0.height ? rect0.height * 0.46 : 240;
      let currentX = targetX;
      let currentY = targetY;
      let targetAlpha = 0;
      let currentAlpha = 0;
      let rafId = 0;

      const animateTorch = () => {
        activeRafIds.delete(rafId);
        currentX += (targetX - currentX) * 0.20;
        currentY += (targetY - currentY) * 0.20;
        currentAlpha += (targetAlpha - currentAlpha) * 0.24;
        surface.style.setProperty('--mx', `${currentX.toFixed(1)}px`);
        surface.style.setProperty('--my', `${currentY.toFixed(1)}px`);
        surface.style.setProperty('--torch-alpha', currentAlpha.toFixed(3));
        const moving =
          Math.abs(targetX - currentX) > 0.4 ||
          Math.abs(targetY - currentY) > 0.4 ||
          Math.abs(targetAlpha - currentAlpha) > 0.008;
        if (moving) {
          rafId = requestAnimationFrame(animateTorch);
          activeRafIds.add(rafId);
        } else {
          currentAlpha = targetAlpha;
          surface.style.setProperty('--torch-alpha', currentAlpha.toFixed(3));
          rafId = 0;
        }
      };

      surface.addEventListener('pointerenter', e => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const r = surface.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = Math.max(0, Math.min(r.width, e.clientX - r.left));
        const py = Math.max(0, Math.min(r.height, e.clientY - r.top));
        if (currentAlpha < 0.05) {
          currentX = px;
          currentY = py;
        }
        targetX = px;
        targetY = py;
        targetAlpha = 1;
        if (!rafId) {
          rafId = requestAnimationFrame(animateTorch);
          activeRafIds.add(rafId);
        }
      }, ptrOpts);

      surface.addEventListener('pointermove', e => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const r = surface.getBoundingClientRect();
        if (!r.width || !r.height) return;
        targetX = Math.max(0, Math.min(r.width, e.clientX - r.left));
        targetY = Math.max(0, Math.min(r.height, e.clientY - r.top));
        targetAlpha = 1;
        if (!rafId) {
          rafId = requestAnimationFrame(animateTorch);
          activeRafIds.add(rafId);
        }
      }, ptrOpts);

      surface.addEventListener('pointerleave', () => {
        targetAlpha = 0;
        if (!rafId) {
          rafId = requestAnimationFrame(animateTorch);
          activeRafIds.add(rafId);
        }
      }, ptrOpts);
    });

    document.querySelectorAll('.spotlight-surface:not(.torchlight-surface)').forEach(surface => {
      let targetX = 50;
      let targetY = 50;
      let currentX = 50;
      let currentY = 50;
      let rafId = 0;

      const animateSpotlight = () => {
        activeRafIds.delete(rafId);
        currentX += (targetX - currentX) * 0.16;
        currentY += (targetY - currentY) * 0.16;
        surface.style.setProperty('--mx', `${currentX.toFixed(2)}%`);
        surface.style.setProperty('--my', `${currentY.toFixed(2)}%`);
        if (Math.abs(targetX - currentX) > 0.08 || Math.abs(targetY - currentY) > 0.08) {
          rafId = requestAnimationFrame(animateSpotlight);
          activeRafIds.add(rafId);
        } else {
          rafId = 0;
        }
      };

      surface.addEventListener('pointermove', e => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const r = surface.getBoundingClientRect();
        if (!r.width || !r.height) return;
        targetX = ((e.clientX - r.left) / r.width) * 100;
        targetY = ((e.clientY - r.top) / r.height) * 100;
        surface.style.setProperty('--spotlight-alpha', '1');
        if (!rafId) {
          rafId = requestAnimationFrame(animateSpotlight);
          activeRafIds.add(rafId);
        }
      }, ptrOpts);

      surface.addEventListener('pointerleave', () => {
        surface.style.setProperty('--spotlight-alpha', '0');
      }, ptrOpts);
    });

    const magBtn = document.querySelector('.magnetic-cta');
    if (magBtn) {
      magBtn.addEventListener('pointermove', e => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const r = magBtn.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 6;
        const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 5;
        magBtn.style.setProperty('--mag-x', `${Math.max(-6, Math.min(6, dx)).toFixed(2)}px`);
        magBtn.style.setProperty('--mag-y', `${Math.max(-5, Math.min(5, dy)).toFixed(2)}px`);
      }, ptrOpts);
      magBtn.addEventListener('pointerleave', () => {
        magBtn.style.setProperty('--mag-x', '0px');
        magBtn.style.setProperty('--mag-y', '0px');
      }, ptrOpts);
    }
  }

  // 03 / Seamless infinite ticker calibration
  const ticker = document.querySelector('.ticker');
  const tickerTrack = document.querySelector('.ticker-track');
  if (ticker && tickerTrack) {
    const sequences = tickerTrack.querySelectorAll('.ticker-seq');
    const primarySeq = sequences[0];
    const duplicateSeq = sequences[1];

    if (primarySeq && duplicateSeq) {
      const unitHTML = '<span>Think with intent</span><i>✳</i><span>Create with purpose</span><i>✳</i><span>Communicate with clarity</span><i>✳</i>';
      const speedPxPerSec = 28;
      let lastSeqWidth = 0;

      const syncTicker = () => {
        const containerWidth = ticker.getBoundingClientRect().width || window.innerWidth;
        let seqWidth = primarySeq.getBoundingClientRect().width;
        let guard = 0;

        while (seqWidth > 0 && seqWidth < containerWidth + 120 && guard < 8) {
          primarySeq.insertAdjacentHTML('beforeend', unitHTML);
          duplicateSeq.insertAdjacentHTML('beforeend', unitHTML);
          seqWidth = primarySeq.getBoundingClientRect().width;
          guard += 1;
        }

        if (seqWidth > 0 && Math.abs(seqWidth - lastSeqWidth) > 0.5) {
          lastSeqWidth = seqWidth;
          tickerTrack.style.setProperty('--ticker-distance', `-${seqWidth}px`);
          tickerTrack.style.setProperty('--ticker-duration', `${(seqWidth / speedPxPerSec).toFixed(2)}s`);
        }
      };

      syncTicker();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncTicker);
      }
      let tickerResizeRaf = 0;
      const scheduleTickerSync = () => {
        if (!tickerResizeRaf) {
          tickerResizeRaf = requestAnimationFrame(() => {
            tickerResizeRaf = 0;
            syncTicker();
          });
        }
      };
      window.addEventListener('resize', scheduleTickerSync, { passive: true });
      window.addEventListener('pagehide', () => {
        if (tickerResizeRaf) cancelAnimationFrame(tickerResizeRaf);
        window.removeEventListener('resize', scheduleTickerSync);
      });
    }
  }

  // 04 / The Thinking Desk & Article Reader: Dynamic WordPress REST API Integration (Stage 1 + Stage 2)
  const thinkingList = document.querySelector('#perspectives .article-list');
  const articleBodyEl = document.getElementById('article-body');

  if ((thinkingList || articleBodyEl) && typeof fetch === 'function') {
    const WP_POSTS_ENDPOINT = 'https://tricraftstudio.in/wp-json/wp/v2/posts';
    const WP_POSTS_API_URL = `${WP_POSTS_ENDPOINT}?_embed&per_page=100`;
    const WP_CACHE_KEY = 'tricraft_wp_posts_v1';
    const WP_CACHE_TTL_MS = 5 * 60 * 1000;
    const WP_BACKGROUND_REFRESH_MS = 60 * 1000;
    const WP_FETCH_TIMEOUT_MS = 12000;
    const WP_SLOW_NOTICE_MS = 3500;
    const SLUG_ALIASES = {
      'more-visible-less-memorable': 'are-brands-becoming-more-visible-but-less-memorable',
      'every-social-media-platform': 'does-every-brand-really-need-to-be-on-every-social-media-platform'
    };
    const FALLBACK_IMAGES = [
      'assets/images/editorial-brand-culture.jpg',
      'assets/images/editorial-quiet-focus.jpg',
      'assets/images/editorial-biscoff.jpg',
      'assets/images/editorial-bullet.jpg'
    ];

    const htmlToPlainText = rawHtml => {
      if (!rawHtml) return '';
      const doc = new DOMParser().parseFromString(String(rawHtml), 'text/html');
      return (doc.body && doc.body.textContent ? doc.body.textContent : '')
        .replace(/\s+/g, ' ')
        .trim();
    };

    const isSafeUrl = url => {
      if (!url || typeof url !== 'string') return false;
      try {
        const parsed = new URL(url, window.location.href);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    };

    const normalizeSlug = rawSlug => {
      if (!rawSlug) return '';
      let decoded = String(rawSlug).trim();
      try {
        decoded = decodeURIComponent(decoded);
      } catch {
        // Keep trimmed slug when URL encoding is malformed
      }
      return decoded.replace(/^\/+|\/+$/g, '').toLowerCase();
    };

    const resolveSlug = rawSlug => {
      const normalized = normalizeSlug(rawSlug);
      return SLUG_ALIASES[normalized] || normalized;
    };

    const isDefaultHelloWorld = post => {
      const slug = normalizeSlug(post && post.slug);
      const normalizedTitle = htmlToPlainText(post && post.title && post.title.rendered)
        .replace(/[!?.]+$/u, '')
        .trim()
        .toLowerCase();
      return slug === 'hello-world' || normalizedTitle === 'hello world';
    };

    const isEligiblePost = post => Boolean(post && post.status === 'publish' && !isDefaultHelloWorld(post));

    const readPostsCache = (allowStale = false) => {
      try {
        if (!window.sessionStorage) return null;
        const raw = window.sessionStorage.getItem(WP_CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.posts)) return null;
        const ageMs = Date.now() - Number(parsed.ts || 0);
        if (!allowStale && (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > WP_CACHE_TTL_MS)) {
          return null;
        }
        const eligible = parsed.posts.filter(isEligiblePost);
        return eligible.length ? { posts: eligible, ageMs } : null;
      } catch {
        return null;
      }
    };

    const writePostsCache = posts => {
      try {
        if (!window.sessionStorage || !Array.isArray(posts) || !posts.length) return;
        window.sessionStorage.setItem(WP_CACHE_KEY, JSON.stringify({
          ts: Date.now(),
          posts
        }));
      } catch {
        // Ignore storage quota or private-browsing restrictions
      }
    };

    const fetchJsonWithTimeout = async (url, timeoutMs = WP_FETCH_TIMEOUT_MS) => {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      let timedOut = false;
      const timerId = controller
        ? window.setTimeout(() => {
            timedOut = true;
            controller.abort();
          }, timeoutMs)
        : 0;

      try {
        const res = await fetch(url, {
          method: 'GET',
          mode: 'cors',
          headers: { Accept: 'application/json' },
          signal: controller ? controller.signal : undefined
        });
        if (!res.ok) {
          const httpError = new Error(`WP REST API error: ${res.status}`);
          httpError.status = res.status;
          throw httpError;
        }
        return await res.json();
      } catch (err) {
        if (timedOut || (err && err.name === 'AbortError')) {
          const timeoutErr = new Error('WP REST API request timed out');
          timeoutErr.isTimeout = true;
          throw timeoutErr;
        }
        throw err;
      } finally {
        if (timerId) window.clearTimeout(timerId);
      }
    };

    const fetchJsonWithRetry = async (url, retries = 1) => {
      let attempt = 0;
      while (true) {
        try {
          return await fetchJsonWithTimeout(url);
        } catch (err) {
          const isClientError = err && typeof err.status === 'number' && err.status >= 400 && err.status < 500;
          if (attempt >= retries || isClientError) throw err;
          attempt += 1;
          await new Promise(resolve => window.setTimeout(resolve, 600));
        }
      }
    };

    let inFlightPostsPromise = null;
    const fetchEligiblePosts = ({ forceRefresh = false } = {}) => {
      if (!forceRefresh) {
        const cached = readPostsCache(false);
        if (cached) return Promise.resolve({ posts: cached.posts, fromCache: true, ageMs: cached.ageMs });
      }
      if (!forceRefresh && inFlightPostsPromise) return inFlightPostsPromise;

      const promise = fetchJsonWithRetry(WP_POSTS_API_URL, 1)
        .then(rawPosts => {
          const eligiblePosts = Array.isArray(rawPosts) ? rawPosts.filter(isEligiblePost) : [];
          if (eligiblePosts.length) writePostsCache(eligiblePosts);
          return { posts: eligiblePosts, fromCache: false, ageMs: 0 };
        })
        .finally(() => {
          if (inFlightPostsPromise === promise) inFlightPostsPromise = null;
        });

      inFlightPostsPromise = promise;
      return promise;
    };

    const fetchSinglePostBySlug = async slug => {
      if (!slug) return null;
      const payload = await fetchJsonWithRetry(`${WP_POSTS_ENDPOINT}?_embed&slug=${encodeURIComponent(slug)}`, 1);
      if (Array.isArray(payload) && payload.length && isEligiblePost(payload[0])) {
        return payload[0];
      }
      return null;
    };

    const fetchSinglePostById = async id => {
      if (!id || !/^\d+$/.test(id)) return null;
      const payload = await fetchJsonWithRetry(`${WP_POSTS_ENDPOINT}/${encodeURIComponent(id)}?_embed`, 1);
      return isEligiblePost(payload) ? payload : null;
    };

    const findPostInList = (posts, requestedSlug, requestedId) => {
      if (!Array.isArray(posts) || !posts.length) return null;
      const normalizedReq = normalizeSlug(requestedSlug);
      const resolvedReq = resolveSlug(requestedSlug);
      return posts.find(p => {
        const postSlug = normalizeSlug(p && p.slug);
        if (resolvedReq && (postSlug === resolvedReq || postSlug === normalizedReq)) return true;
        if (requestedId && String((p && p.id) || '') === requestedId) return true;
        return false;
      }) || null;
    };

    const getPostCategory = post => {
      const termGroups = post && post._embedded && Array.isArray(post._embedded['wp:term'])
        ? post._embedded['wp:term']
        : [];
      for (const group of termGroups) {
        if (!Array.isArray(group)) continue;
        const cats = group.filter(t => t && t.taxonomy === 'category' && t.name);
        const specific = cats.find(c => c.slug !== 'uncategorized');
        if (specific) return htmlToPlainText(specific.name);
        if (cats[0]) return htmlToPlainText(cats[0].name);
      }
      return '';
    };

    const getPostAuthor = post => {
      const authors = post && post._embedded && Array.isArray(post._embedded.author)
        ? post._embedded.author
        : [];
      const rawName = authors[0] && typeof authors[0].name === 'string' ? authors[0].name.trim() : '';
      if (!rawName || rawName.includes('@')) return 'TriCraft Studio';
      return rawName;
    };

    const formatPostDate = isoDate => {
      if (!isoDate) return '';
      const parsed = new Date(isoDate);
      if (Number.isNaN(parsed.getTime())) return '';
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(parsed);
    };

    const getPostMedia = (post, idx, titleText) => {
      const fallbackSrc = FALLBACK_IMAGES[Math.abs(idx) % FALLBACK_IMAGES.length];
      const embeddedMedia = post && post._embedded && Array.isArray(post._embedded['wp:featuredmedia'])
        ? post._embedded['wp:featuredmedia']
        : [];
      const media = embeddedMedia[0];
      if (media && typeof media === 'object' && !media.code) {
        const sizes = media.media_details && media.media_details.sizes;
        const candidateUrl =
          (sizes && sizes.large && sizes.large.source_url) ||
          (sizes && sizes.medium_large && sizes.medium_large.source_url) ||
          media.source_url;
        if (isSafeUrl(candidateUrl)) {
          const alt = htmlToPlainText(media.alt_text) || titleText || 'TriCraft editorial article image';
          const caption = htmlToPlainText(media.caption && media.caption.rendered);
          return { src: candidateUrl, fallbackSrc, alt, caption, isFallback: false };
        }
      }
      return {
        src: fallbackSrc,
        fallbackSrc,
        alt: titleText || 'TriCraft editorial article image',
        caption: '',
        isFallback: true
      };
    };

    const attachImageFallback = (imgEl, fallbackSrc) => {
      if (!imgEl || !fallbackSrc) return;
      imgEl.addEventListener('error', () => {
        if (imgEl.dataset.fallbackApplied === 'true') return;
        imgEl.dataset.fallbackApplied = 'true';
        imgEl.src = fallbackSrc;
      });
    };

    const getArticleHref = post => {
      const slug = post && typeof post.slug === 'string' ? post.slug.trim() : '';
      if (slug) return `article.html?slug=${encodeURIComponent(slug)}`;
      return `article.html?id=${encodeURIComponent(String((post && post.id) || ''))}`;
    };

    const sanitizeWordPressHtml = rawHtml => {
      const doc = new DOMParser().parseFromString(String(rawHtml || ''), 'text/html');
      const blockedTags = new Set([
        'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM',
        'INPUT', 'TEXTAREA', 'BUTTON', 'SELECT', 'SVG', 'MATH', 'META', 'LINK', 'BASE'
      ]);

      const walk = node => {
        const children = Array.from(node.childNodes);
        children.forEach(child => {
          if (child.nodeType === Node.ELEMENT_NODE) {
            if (blockedTags.has(child.tagName)) {
              child.remove();
              return;
            }
            Array.from(child.attributes).forEach(attr => {
              const attrName = attr.name.toLowerCase();
              if (attrName.startsWith('on') || attrName === 'srcdoc' || attrName === 'formaction' || attrName === 'style') {
                child.removeAttribute(attr.name);
              } else if ((attrName === 'href' || attrName === 'src') && !isSafeUrl(attr.value)) {
                child.removeAttribute(attr.name);
              } else if (attrName === 'srcset') {
                child.removeAttribute(attr.name);
              }
            });
            if (child.tagName === 'A') {
              if (!child.getAttribute('href')) {
                child.replaceWith(doc.createTextNode(child.textContent || ''));
                return;
              }
              try {
                const targetUrl = new URL(child.getAttribute('href'), window.location.href);
                if (targetUrl.origin !== window.location.origin) {
                  child.setAttribute('target', '_blank');
                  child.setAttribute('rel', 'noopener noreferrer');
                }
              } catch {
                child.removeAttribute('href');
              }
            }
            walk(child);
          } else if (child.nodeType === Node.COMMENT_NODE) {
            child.remove();
          }
        });
      };

      walk(doc.body);
      const fragment = document.createDocumentFragment();
      Array.from(doc.body.childNodes).forEach(node => {
        fragment.appendChild(document.importNode(node, true));
      });
      return fragment;
    };

    const buildThinkingCard = (post, idx, includeExcerpt = true) => {
      const titleText = htmlToPlainText(post && post.title && post.title.rendered) || 'Untitled Perspective';
      const rawExcerpt = htmlToPlainText(post && post.excerpt && post.excerpt.rendered)
        .replace(/\s*(?:\[\u2026\]|\[\.\.\.\])\s*$/u, '…')
        .trim();
      const excerptText = rawExcerpt || htmlToPlainText(post && post.content && post.content.rendered).slice(0, 180).trim();
      const categoryName = getPostCategory(post);
      const authorLabel = getPostAuthor(post).toUpperCase();
      const kickerText = categoryName && categoryName.toLowerCase() !== 'uncategorized'
        ? `${categoryName.toUpperCase()} · ${authorLabel}`
        : authorLabel;
      const media = getPostMedia(post, idx, titleText);

      const card = document.createElement('a');
      card.className = 'article-row reveal';
      card.href = getArticleHref(post);
      card.setAttribute('data-wp-id', String(post.id || ''));
      card.setAttribute('data-wp-slug', String(post.slug || ''));
      card.style.setProperty('--stagger-delay', `${Math.min(idx, 3) * 110}ms`);

      const thumb = document.createElement('div');
      thumb.className = 'article-thumb reveal-media reveal-iris';
      thumb.style.setProperty('--stagger-delay', `${Math.min(idx, 3) * 95}ms`);

      const img = document.createElement('img');
      img.src = media.src;
      img.alt = media.alt;
      img.loading = includeExcerpt ? 'eager' : 'lazy';
      img.decoding = 'async';
      attachImageFallback(img, media.fallbackSrc);
      thumb.appendChild(img);

      const copy = document.createElement('div');
      copy.className = 'article-copy';

      const kicker = document.createElement('span');
      kicker.className = 'category';
      kicker.textContent = kickerText;

      const heading = document.createElement('h3');
      heading.textContent = titleText;

      copy.appendChild(kicker);
      copy.appendChild(heading);

      if (includeExcerpt && excerptText) {
        const excerpt = document.createElement('p');
        excerpt.className = 'article-excerpt';
        excerpt.textContent = excerptText;
        copy.appendChild(excerpt);
      }

      const foot = document.createElement('div');
      foot.className = 'article-card-foot';

      const num = document.createElement('span');
      num.className = 'article-no';
      num.textContent = String(idx + 1).padStart(2, '0');

      const readMore = document.createElement('span');
      readMore.className = 'article-readmore';

      const readLabel = document.createElement('span');
      readLabel.textContent = 'Read more';

      const arrow = document.createElement('span');
      arrow.className = 'article-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';

      readMore.appendChild(readLabel);
      readMore.appendChild(arrow);
      foot.appendChild(num);
      foot.appendChild(readMore);

      card.appendChild(thumb);
      card.appendChild(copy);
      card.appendChild(foot);
      return { card, thumb };
    };

    const mountAnimatedCards = (container, cardsWithThumbs) => {
      const fragment = document.createDocumentFragment();
      const newTargets = [];
      cardsWithThumbs.forEach(({ card, thumb }) => {
        fragment.appendChild(card);
        newTargets.push(card, thumb);
      });
      container.replaceChildren(fragment);

      if (isReducedMotion() || !revealObserver) {
        newTargets.forEach(el => el.classList.add('is-visible'));
      } else {
        newTargets.forEach(el => {
          pendingTargets.add(el);
          revealObserver.observe(el);
        });
        requestAnimationFrame(() => {
          if (onScrollDynamicCheck) onScrollDynamicCheck();
        });
      }
    };

    const getPostsSignature = posts =>
      Array.isArray(posts)
        ? posts.map(p => `${p.id}:${p.modified_gmt || p.date || p.slug}`).join('|')
        : '';

    const renderDynamicThinkingPosts = posts => {
      Array.from(thinkingList.querySelectorAll('.article-row, .article-thumb')).forEach(oldEl => {
        pendingTargets.delete(oldEl);
        if (revealObserver) revealObserver.unobserve(oldEl);
      });
      const built = posts.map((post, idx) => buildThinkingCard(post, idx, true));
      mountAnimatedCards(thinkingList, built);
    };

    const stateEl = document.getElementById('article-state');
    const stateTitle = stateEl ? stateEl.querySelector('.article-state-title') : null;
    const stateCopy = stateEl ? stateEl.querySelector('.article-state-copy') : null;
    const stateActionsEl = document.getElementById('article-state-actions');
    const retryBtnEl = document.getElementById('article-retry-btn');
    const headerEl = document.getElementById('article-header');
    const categoryEl = document.getElementById('article-category');
    const deskLabelEl = document.getElementById('article-desk-label');
    const titleEl = document.getElementById('article-title');
    const authorEl = document.getElementById('article-author');
    const dateEl = document.getElementById('article-date');
    const figureEl = document.getElementById('article-figure');
    const imageEl = document.getElementById('article-image');
    const figcaptionEl = document.getElementById('article-figcaption');
    const nextLinkEl = document.getElementById('article-next-link');
    const moreSection = document.getElementById('article-more');
    const moreGrid = document.getElementById('article-more-grid');
    let activeArticleLoadToken = 0;

    const showLoadingState = () => {
      if (stateTitle) stateTitle.textContent = 'Loading perspective…';
      if (stateCopy) stateCopy.textContent = 'Fetching the complete article from The Thinking Desk.';
      if (stateActionsEl) stateActionsEl.hidden = true;
      if (retryBtnEl) retryBtnEl.disabled = false;
      if (stateEl) stateEl.hidden = false;
      if (headerEl) headerEl.hidden = true;
      if (figureEl) figureEl.hidden = true;
      if (articleBodyEl) articleBodyEl.hidden = true;
      if (moreSection) moreSection.hidden = true;
      if (nextLinkEl) nextLinkEl.hidden = true;
    };

    const showErrorState = (heading, message, { allowRetry = true } = {}) => {
      if (stateTitle) stateTitle.textContent = heading;
      if (stateCopy) stateCopy.textContent = message;
      if (stateActionsEl) stateActionsEl.hidden = false;
      if (retryBtnEl) {
        retryBtnEl.hidden = !allowRetry;
        retryBtnEl.disabled = false;
      }
      if (stateEl) stateEl.hidden = false;
      if (headerEl) headerEl.hidden = true;
      if (figureEl) figureEl.hidden = true;
      if (articleBodyEl) articleBodyEl.hidden = true;
      if (moreSection) moreSection.hidden = true;
      if (nextLinkEl) nextLinkEl.hidden = true;
    };

    const populateRelatedPosts = (targetPost, eligiblePosts) => {
      if (!Array.isArray(eligiblePosts) || !eligiblePosts.length) return;
      const targetIndex = Math.max(0, eligiblePosts.findIndex(p => p.id === targetPost.id));
      if (deskLabelEl) {
        deskLabelEl.textContent = `04 / THE THINKING DESK · ESSAY ${String(targetIndex + 1).padStart(2, '0')}`;
      }
      const otherPosts = eligiblePosts.filter(p => p.id !== targetPost.id);
      if (nextLinkEl) {
        if (otherPosts.length) {
          const nextIdx = (targetIndex + 1) % eligiblePosts.length;
          const nextPost = eligiblePosts[nextIdx] && eligiblePosts[nextIdx].id !== targetPost.id
            ? eligiblePosts[nextIdx]
            : otherPosts[0];
          const nextTitle = htmlToPlainText(nextPost.title && nextPost.title.rendered);
          nextLinkEl.href = getArticleHref(nextPost);
          nextLinkEl.textContent = `Next: ${nextTitle} `;
          const arrowSpan = document.createElement('span');
          arrowSpan.setAttribute('aria-hidden', 'true');
          arrowSpan.textContent = '↗';
          nextLinkEl.appendChild(arrowSpan);
          nextLinkEl.hidden = false;
        } else {
          nextLinkEl.hidden = true;
        }
      }

      if (moreSection && moreGrid) {
        if (otherPosts.length) {
          const moreCards = otherPosts.slice(0, 3).map(post => {
            const origIdx = Math.max(0, eligiblePosts.findIndex(p => p.id === post.id));
            return buildThinkingCard(post, origIdx, false);
          });
          moreSection.hidden = false;
          mountAnimatedCards(moreGrid, moreCards);
        } else {
          moreSection.hidden = true;
        }
      }
    };

    const renderArticleContent = (targetPost, eligiblePosts = []) => {
      const titleText = htmlToPlainText(targetPost.title && targetPost.title.rendered) || 'The Thinking Desk';
      const categoryText = getPostCategory(targetPost);
      const authorText = getPostAuthor(targetPost);
      const formattedDate = formatPostDate(targetPost.date);
      const foundIdx = Array.isArray(eligiblePosts) ? eligiblePosts.findIndex(p => p.id === targetPost.id) : -1;
      const targetIndex = Math.max(0, foundIdx);
      const media = getPostMedia(targetPost, targetIndex, titleText);

      document.title = `${titleText} — TriCraft`;
      const descMeta = document.querySelector('meta[name="description"]');
      const plainExcerpt = htmlToPlainText(targetPost.excerpt && targetPost.excerpt.rendered);
      if (descMeta && plainExcerpt) descMeta.setAttribute('content', plainExcerpt);

      if (categoryEl) {
        categoryEl.textContent = categoryText && categoryText.toLowerCase() !== 'uncategorized'
          ? categoryText.toUpperCase()
          : 'PERSPECTIVES';
      }
      if (deskLabelEl) {
        deskLabelEl.textContent = foundIdx >= 0
          ? `04 / THE THINKING DESK · ESSAY ${String(targetIndex + 1).padStart(2, '0')}`
          : '04 / THE THINKING DESK';
      }
      if (titleEl) titleEl.textContent = titleText;
      if (authorEl) authorEl.textContent = authorText;
      if (dateEl) {
        if (formattedDate) {
          dateEl.textContent = `Published ${formattedDate}`;
          if (targetPost.date) dateEl.setAttribute('datetime', targetPost.date);
        } else {
          dateEl.textContent = 'The Thinking Desk';
          dateEl.removeAttribute('datetime');
        }
      }

      if (figureEl && imageEl && media.src) {
        delete imageEl.dataset.fallbackApplied;
        attachImageFallback(imageEl, media.fallbackSrc);
        imageEl.src = media.src;
        imageEl.alt = media.alt;
        if (figcaptionEl) {
          if (media.caption && !media.isFallback) {
            figcaptionEl.textContent = media.caption;
            figcaptionEl.hidden = false;
          } else {
            figcaptionEl.textContent = '';
            figcaptionEl.hidden = true;
          }
        }
        figureEl.hidden = false;
      }

      const bodyFragment = sanitizeWordPressHtml(targetPost.content && targetPost.content.rendered);
      const attributionNote = document.createElement('p');
      attributionNote.className = 'article-attribution-note';
      attributionNote.textContent = formattedDate
        ? `Published in The Thinking Desk by ${authorText} · ${formattedDate}.`
        : `Published in The Thinking Desk by ${authorText}.`;
      bodyFragment.appendChild(attributionNote);

      articleBodyEl.replaceChildren(bodyFragment);

      if (stateEl) stateEl.hidden = true;
      if (headerEl) headerEl.hidden = false;
      articleBodyEl.hidden = false;

      if (Array.isArray(eligiblePosts) && eligiblePosts.length) {
        populateRelatedPosts(targetPost, eligiblePosts);
      }
    };

    const renderSingleArticlePage = async ({ forceRefresh = false } = {}) => {
      const loadToken = ++activeArticleLoadToken;
      const params = new URLSearchParams(window.location.search);
      const requestedSlug = (params.get('slug') || '').trim();
      const requestedId = (params.get('id') || '').trim();

      if (!requestedSlug && !requestedId) {
        showErrorState(
          'Article not specified',
          'Choose a perspective from The Thinking Desk to read the full article.',
          { allowRetry: false }
        );
        return;
      }

      if (!forceRefresh) {
        const cached = readPostsCache(false);
        const cachedMatch = cached ? findPostInList(cached.posts, requestedSlug, requestedId) : null;
        if (cachedMatch) {
          renderArticleContent(cachedMatch, cached.posts);
          if (cached.ageMs > WP_BACKGROUND_REFRESH_MS) {
            fetchEligiblePosts({ forceRefresh: true })
              .then(result => {
                if (loadToken !== activeArticleLoadToken || !result.posts.length) return;
                const freshMatch = findPostInList(result.posts, requestedSlug, requestedId);
                if (freshMatch) populateRelatedPosts(freshMatch, result.posts);
              })
              .catch(() => {});
          }
          return;
        }
      }

      showLoadingState();

      let rendered = false;
      let slowNoticeTimer = window.setTimeout(() => {
        if (loadToken !== activeArticleLoadToken || rendered) return;
        if (stateCopy) {
          stateCopy.textContent = 'Still connecting to The Thinking Desk… Thanks for your patience.';
        }
      }, WP_SLOW_NOTICE_MS);

      const clearSlowNotice = () => {
        if (slowNoticeTimer) {
          window.clearTimeout(slowNoticeTimer);
          slowNoticeTimer = 0;
        }
      };

      const resolvedSlug = resolveSlug(requestedSlug);
      let resolvedTargetPost = null;
      let listPosts = [];
      let listError = null;
      let directError = null;

      const listPromise = fetchEligiblePosts({ forceRefresh: true })
        .then(result => {
          listPosts = result.posts;
          if (loadToken !== activeArticleLoadToken) return;
          if (!rendered) {
            const match = findPostInList(listPosts, requestedSlug, requestedId);
            if (match) {
              resolvedTargetPost = match;
              rendered = true;
              clearSlowNotice();
              renderArticleContent(match, listPosts);
            }
          } else if (resolvedTargetPost && listPosts.length) {
            populateRelatedPosts(resolvedTargetPost, listPosts);
          }
        })
        .catch(err => {
          listError = err;
        });

      const directPromise = (resolvedSlug
        ? fetchSinglePostBySlug(resolvedSlug)
        : (requestedId ? fetchSinglePostById(requestedId) : Promise.resolve(null)))
        .then(post => {
          if (loadToken !== activeArticleLoadToken || !post) return;
          if (!rendered) {
            resolvedTargetPost = post;
            rendered = true;
            clearSlowNotice();
            renderArticleContent(post, listPosts);
          }
        })
        .catch(err => {
          directError = err;
        });

      await Promise.allSettled([directPromise, listPromise]);
      clearSlowNotice();

      if (loadToken !== activeArticleLoadToken || rendered) return;

      const staleCache = readPostsCache(true);
      const staleMatch = staleCache ? findPostInList(staleCache.posts, requestedSlug, requestedId) : null;
      if (staleMatch) {
        renderArticleContent(staleMatch, staleCache.posts);
        return;
      }

      if (listError || directError) {
        const primaryErr = listError || directError;
        const isTimeout = Boolean(primaryErr && primaryErr.isTimeout);
        showErrorState(
          isTimeout ? 'Connection timed out' : 'Unable to load article',
          isTimeout
            ? 'The Thinking Desk is taking longer than usual to respond. Please try again or return to the homepage.'
            : 'We could not reach The Thinking Desk right now. Please try again or return to the homepage.',
          { allowRetry: true }
        );
        return;
      }

      showErrorState(
        'Article unavailable',
        'This perspective is either unpublished or no longer available. Return to The Thinking Desk to browse published essays.',
        { allowRetry: false }
      );
    };

    if (thinkingList) {
      const cached = readPostsCache(false);
      let renderedSignature = '';
      if (cached && cached.posts.length) {
        renderDynamicThinkingPosts(cached.posts);
        renderedSignature = getPostsSignature(cached.posts);
      }

      if (!cached || cached.ageMs > WP_BACKGROUND_REFRESH_MS) {
        fetchEligiblePosts({ forceRefresh: Boolean(cached) })
          .then(result => {
            if (!result.posts.length) return;
            const nextSignature = getPostsSignature(result.posts);
            if (nextSignature !== renderedSignature) {
              renderDynamicThinkingPosts(result.posts);
            }
          })
          .catch(() => {
            // Keep existing cached or static fallback cards cleanly on network/API failure
          });
      }
    }

    if (articleBodyEl) {
      if (retryBtnEl) {
        retryBtnEl.addEventListener('click', () => {
          retryBtnEl.disabled = true;
          renderSingleArticlePage({ forceRefresh: true });
        });
      }

      renderSingleArticlePage();

      window.addEventListener('pageshow', event => {
        if (event.persisted && articleBodyEl.hidden) {
          renderSingleArticlePage();
        }
      });
    }
  }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootTriCraft, { once: true });
  } else {
    bootTriCraft();
  }
})();
