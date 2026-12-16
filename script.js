/**
 * A Letter for You, Baby ❤️
 * Handles:
 * - Envelope opening + letter reveal
 * - Optional background music (play/pause)
 * - Floating hearts and balloons background
 * - Scroll reveal animations (with stagger)
 * - Final hug interaction
 *
 * All features are designed to be lightweight and mobile-friendly.
 */

(() => {
  'use strict';

  // --------------------------------------------------
  // Element references
  // --------------------------------------------------
  const openLetterBtn = document.getElementById('openLetterBtn');
  const envelope = document.getElementById('envelope');
  const letterContent = document.getElementById('letterContent');
  const openHint = document.getElementById('openHint');
  const scrollCue = document.getElementById('scrollCue');

  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const musicHint = document.getElementById('musicHint');
  const bgMusic = document.getElementById('bgMusic');

  const hugBtn = document.getElementById('hugBtn');
  const hugReveal = document.getElementById('hugReveal');

  const floatingHeartsContainer = document.getElementById('floatingHearts');
  const floatingBalloonsContainer = document.getElementById('floatingBalloons');

  // --------------------------------------------------
  // State
  // --------------------------------------------------
  let hasOpenedLetter = false;
  let isMusicPlaying = false;
  let floatingHeartsTimer = null;
  let floatingBalloonsTimer = null;
  let revealObserver = null;

  // Respect user's reduced-motion preference
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------
  // Utility: safely run a function
  // --------------------------------------------------
  function safeRun(fn, label) {
    try {
      fn();
    } catch (error) {
      // Keep the site usable even if one enhancement fails
      console.warn(`[Letter Site] ${label} failed:`, error);
    }
  }

  // --------------------------------------------------
  // Music controls
  // --------------------------------------------------
  function updateMusicUI(playing) {
    if (!musicToggle || !musicLabel) return;

    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicToggle.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
    musicToggle.title = playing ? 'Pause music' : 'Play music';
    musicLabel.textContent = playing ? 'Pause' : 'Music';
  }

  function hideMusicHint() {
    if (musicHint) {
      musicHint.classList.add('is-hidden');
    }
  }

  async function playMusic() {
    if (!bgMusic) return;

    // If no valid source is loaded, this will fail gracefully.
    try {
      // Set a gentle default volume
      bgMusic.volume = 0.45;
      await bgMusic.play();
      isMusicPlaying = true;
      updateMusicUI(true);
      hideMusicHint();
    } catch (error) {
      // Common cases: missing file or browser policy restrictions
      isMusicPlaying = false;
      updateMusicUI(false);
      console.info('[Letter Site] Music could not play. Add a valid music.mp3 file (in assets/ or root) or tap again.', error);
    }
  }

  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    isMusicPlaying = false;
    updateMusicUI(false);
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  }

  function setupMusic() {
    if (!musicToggle || !bgMusic) return;

    updateMusicUI(false);

    musicToggle.addEventListener('click', toggleMusic);

    // Keep UI in sync if playback ends/pauses unexpectedly
    bgMusic.addEventListener('pause', () => {
      // Only update if we thought it was playing (avoid fighting manual state on load)
      if (isMusicPlaying) {
        isMusicPlaying = false;
        updateMusicUI(false);
      }
    });

    bgMusic.addEventListener('play', () => {
      isMusicPlaying = true;
      updateMusicUI(true);
      hideMusicHint();
    });

    bgMusic.addEventListener('error', () => {
      // Missing/invalid audio file: keep the button, but make it easy to understand.
      console.info('[Letter Site] No playable audio found. Add a royalty-free MP3 as assets/music.mp3 or music.mp3.');
    });
  }

  // --------------------------------------------------
  // Letter opening
  // --------------------------------------------------
  function revealLetterContent() {
    if (!letterContent) return;

    letterContent.classList.add('is-visible');
    letterContent.setAttribute('aria-hidden', 'false');

    // Make reveal elements inside visible area ready for observation
    setupRevealObserver();

    // Show scroll cue briefly after opening (if motion allowed)
    if (scrollCue && !prefersReducedMotion()) {
      scrollCue.classList.add('is-visible');
      window.setTimeout(() => {
        scrollCue.classList.remove('is-visible');
      }, 5000);
    }
  }

  function scrollToLetter() {
    if (!letterContent) return;

    const reduceMotion = prefersReducedMotion();
    const top = letterContent.getBoundingClientRect().top + window.scrollY - 16;

    window.scrollTo({
      top: Math.max(top, 0),
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  }

  function launchCelebrationBurst() {
    // A small burst of hearts/balloons when the letter opens
    if (prefersReducedMotion()) return;
    for (let i = 0; i < 8; i++) window.setTimeout(createFloatingHeart, i * 120);
    for (let i = 0; i < 4; i++) window.setTimeout(createFloatingBalloon, 200 + i * 260);
  }

  function openLetter() {
    if (hasOpenedLetter) {
      // If already opened, just scroll to the letter
      scrollToLetter();
      return;
    }

    hasOpenedLetter = true;

    // Animate envelope
    if (envelope) {
      envelope.classList.add('is-open');
    }

    // Update button/hint
    if (openLetterBtn) {
      openLetterBtn.setAttribute('aria-expanded', 'true');
      openLetterBtn.querySelector('.btn-text').textContent = 'Read the Letter';
      openLetterBtn.setAttribute('aria-label', 'Letter opened. Scroll to the letter');
    }
    if (openHint) {
      openHint.classList.add('is-hidden');
    }

    // Reveal the letter after the envelope animation
    const revealDelay = prefersReducedMotion() ? 0 : 950;
    window.setTimeout(() => {
      revealLetterContent();
      launchCelebrationBurst();
      // Small pause so layout settles, then scroll
      window.setTimeout(scrollToLetter, prefersReducedMotion() ? 0 : 150);
    }, revealDelay);

    // Start music after a user interaction (click/tap)
    // This is intentionally tied to opening the letter.
    if (bgMusic && !isMusicPlaying) {
      playMusic();
    }
  }

  function setupLetterOpen() {
    if (!openLetterBtn) return;
    openLetterBtn.addEventListener('click', openLetter);
  }

  // --------------------------------------------------
  // Scroll reveal (fade-in paragraphs/sections)
  // --------------------------------------------------
  function applyRevealStagger() {
    // Add gentle stagger delays within each section/card for a smoother feel
    const groups = document.querySelectorAll('.paper-card, .closing-card, .hug-card, .site-footer');
    groups.forEach((group) => {
      const items = group.querySelectorAll('.reveal');
      items.forEach((el, index) => {
        // Cap delay so later items don't feel too slow
        const delay = Math.min(index * 0.08, 0.48);
        el.style.setProperty('--reveal-delay', `${delay}s`);
      });
    });
  }

  function setupRevealObserver() {
    const revealItems = document.querySelectorAll('.reveal');
    if (!revealItems.length) return;

    applyRevealStagger();

    // If reduced motion is preferred, show everything immediately
    if (prefersReducedMotion()) {
      revealItems.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    // Reuse observer if already created
    if (revealObserver) {
      revealItems.forEach((el) => {
        if (!el.classList.contains('is-revealed')) {
          revealObserver.observe(el);
        }
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // --------------------------------------------------
  // Floating hearts background
  // --------------------------------------------------
  function createFloatingHeart() {
    if (!floatingHeartsContainer) return;
    if (prefersReducedMotion()) return;
    if (document.hidden) return;

    const heart = document.createElement('span');
    heart.className = 'floating-heart';

    // A small mix of heart characters for variety
    const heartChars = ['❤', '♡', '❤', '♡', '♥'];
    heart.textContent = heartChars[Math.floor(Math.random() * heartChars.length)];

    // Randomize appearance
    const size = 10 + Math.random() * 16; // 10px - 26px
    const left = Math.random() * 100;     // vw percentage
    const duration = 8 + Math.random() * 8; // 8s - 16s
    const drift = (Math.random() * 50 - 25).toFixed(0) + 'px';
    const opacity = (0.18 + Math.random() * 0.28).toFixed(2);

    heart.style.left = left + 'vw';
    heart.style.fontSize = size.toFixed(0) + 'px';
    heart.style.animationDuration = duration.toFixed(2) + 's';
    heart.style.setProperty('--drift', drift);
    heart.style.setProperty('--heart-opacity', opacity);

    floatingHeartsContainer.appendChild(heart);

    // Remove after animation completes
    window.setTimeout(() => {
      heart.remove();
    }, (duration + 0.5) * 1000);
  }

  function startFloatingHearts() {
    if (!floatingHeartsContainer) return;
    if (prefersReducedMotion()) return;

    // Create a few initial hearts so the page feels alive immediately
    for (let i = 0; i < 5; i++) {
      window.setTimeout(createFloatingHeart, i * 500);
    }

    // Keep spawning hearts periodically (lightweight)
    floatingHeartsTimer = window.setInterval(() => {
      // Limit total hearts in DOM for performance
      if (floatingHeartsContainer.childElementCount < 18) {
        createFloatingHeart();
      }
    }, 1400);
  }

  function stopFloatingHearts() {
    if (floatingHeartsTimer) {
      window.clearInterval(floatingHeartsTimer);
      floatingHeartsTimer = null;
    }
  }

  // --------------------------------------------------
  // Floating balloons background (heart balloons)
  // --------------------------------------------------
  function createFloatingBalloon() {
    if (!floatingBalloonsContainer) return;
    if (prefersReducedMotion()) return;
    if (document.hidden) return;
    if (floatingBalloonsContainer.childElementCount > 8) return;

    const balloon = document.createElement('div');
    balloon.className = 'balloon';

    const colors = [
      ['#f3d2d6', '#dcaeb6'],
      ['#f6d9d5', '#e3b8b6'],
      ['#efd0cf', '#d8a8ab'],
      ['#f7e1dd', '#e6c2be'],
      ['#f0cfd8', '#dba9b8']
    ];
    const [color, deep] = colors[Math.floor(Math.random() * colors.length)];

    const size = 30 + Math.random() * 28; // 30-58px
    const left = Math.random() * 100;
    const duration = 11 + Math.random() * 9; // 11-20s
    const drift = (Math.random() * 70 - 35).toFixed(0) + 'px';
    const opacity = (0.32 + Math.random() * 0.28).toFixed(2);

    balloon.style.left = left + 'vw';
    balloon.style.setProperty('--balloon-size', size.toFixed(0) + 'px');
    balloon.style.setProperty('--balloon-color', color);
    balloon.style.setProperty('--balloon-color-deep', deep);
    balloon.style.setProperty('--drift', drift);
    balloon.style.setProperty('--balloon-opacity', opacity);
    balloon.style.animationDuration = duration.toFixed(2) + 's';

    // Add a tiny heart detail on some balloons
    if (Math.random() > 0.35) {
      const heart = document.createElement('span');
      heart.className = 'balloon-heart';
      heart.textContent = '❤';
      balloon.appendChild(heart);
    }

    floatingBalloonsContainer.appendChild(balloon);

    window.setTimeout(() => {
      balloon.remove();
    }, (duration + 0.5) * 1000);
  }

  function startFloatingBalloons() {
    if (!floatingBalloonsContainer) return;
    if (prefersReducedMotion()) return;

    // A couple of balloons at start
    for (let i = 0; i < 3; i++) {
      window.setTimeout(createFloatingBalloon, 600 + i * 900);
    }

    floatingBalloonsTimer = window.setInterval(() => {
      createFloatingBalloon();
    }, 3200);
  }

  function stopFloatingBalloons() {
    if (floatingBalloonsTimer) {
      window.clearInterval(floatingBalloonsTimer);
      floatingBalloonsTimer = null;
    }
  }

  function handleVisibilityChange() {
    // Pause spawning when tab is hidden to save battery on mobile
    if (document.hidden) {
      stopFloatingHearts();
      stopFloatingBalloons();
    } else if (!prefersReducedMotion()) {
      // Restart if needed
      if (!floatingHeartsTimer) startFloatingHearts();
      if (!floatingBalloonsTimer) startFloatingBalloons();
      // If music was playing before hiding and got interrupted, we don't force-resume.
      // User can tap play again (better for mobile/browser policies).
    }
  }

  // --------------------------------------------------
  // Hug button interaction
  // --------------------------------------------------
  function triggerHug() {
    if (!hugBtn || !hugReveal) return;

    const isAlreadyVisible = hugReveal.classList.contains('is-visible');

    if (!isAlreadyVisible) {
      hugReveal.classList.add('is-visible');
      hugBtn.setAttribute('aria-expanded', 'true');
      hugBtn.querySelector('.btn-text').textContent = 'A Warm Hug For You';

      // Smoothly bring the message into view (helpful on small screens)
      window.setTimeout(() => {
        const reduceMotion = prefersReducedMotion();
        hugReveal.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'nearest'
        });
      }, 120);

      // Extra little hearts when hug is opened
      if (!prefersReducedMotion()) {
        for (let i = 0; i < 6; i++) window.setTimeout(createFloatingHeart, i * 140);
      }
    } else {
      // Replay the burst animation by resetting the element
      replayHugAnimation();
      if (!prefersReducedMotion()) {
        for (let i = 0; i < 4; i++) window.setTimeout(createFloatingHeart, i * 120);
      }
    }
  }

  function replayHugAnimation() {
    const anim = document.getElementById('hugAnimation');
    if (!anim || prefersReducedMotion()) return;

    // Restart CSS animations by cloning the node
    const clone = anim.cloneNode(true);
    anim.parentNode.replaceChild(clone, anim);
  }

  function setupHugButton() {
    if (!hugBtn) return;
    hugBtn.addEventListener('click', triggerHug);
  }

  // --------------------------------------------------
  // Handle reduced-motion preference changes
  // --------------------------------------------------
  function setupMotionPreferenceListener() {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onChange = () => {
      if (prefersReducedMotion()) {
        stopFloatingHearts();
        stopFloatingBalloons();
        if (floatingHeartsContainer) floatingHeartsContainer.innerHTML = '';
        if (floatingBalloonsContainer) floatingBalloonsContainer.innerHTML = '';
        // Make sure reveal items are visible
        document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-revealed'));
      } else {
        startFloatingHearts();
        startFloatingBalloons();
        setupRevealObserver();
      }
    };

    // Modern browsers
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange);
    } else if (typeof media.addListener === 'function') {
      // Safari fallback
      media.addListener(onChange);
    }
  }

  // --------------------------------------------------
  // Random reasons I love you
  // --------------------------------------------------
  function setupReasonGenerator() {
    const btn = document.getElementById('reasonBtn');
    const textEl = document.getElementById('reasonText');
    const countEl = document.getElementById('reasonCount');
    const display = document.getElementById('reasonDisplay');
    const card = document.querySelector('.reasons-card');
    if (!btn || !textEl) return;

    const reasons = [
      "I love how you make ordinary days feel lighter.",
      "I love you kasi palagi mo akong iniisip",
      "I love you kasi ang stay ka kahit ganito ako.",
      "I love your smile (yes, kahit na tampo ka).",
      "I love you even when I don't know the perfect words.",
      "I love You kahit na palagi mo akong tinatarayan kahit ilang minutes palang tayo magkausap",
      "I love the way you care, even in the little things.",
      "I love You kahit kakagising mo palang at bed look pa",
      "I love you at salamat sa mga libreng walang sumbat",
      "I love how you make my heart feel at home.",
      "I love your laugh - it's one of my favorite sounds.",
      "I love you kasi isa ka sa mga naniniwala sakin baby",
      "I love kasi pinapatatag mo ako sa tuwing nanghihina ako",
      "I love that you try, even when days are hard.",
      "I love how you make me want to be better.",
      "I love you kasi kahit maraming iba palagi mo akong pinipili dati",
      "Kapag pagod ako, ikaw pa rin yung pahinga ko.",
      "I love your cute side, your strong side, and everything in between.",
      "I love how you remember the little details.",
      "Kahit simple lang, ang saya basta ikaw kasama ko.",
      "I love how your presence calms me down.",
      "I love you on your best days and your bad days too.",
      "I love you even though I was hard to love yet you always give your 100%",
      "I love you for always giving me butterflies yieee",
      "I love you kasi love moko kahit na napaka cry baby ko",
      "I love the way you make love feel real and safe."
    ];

    let lastIndex = 0;
    let shown = 1;

    function pickReason() {
      if (reasons.length === 1) return 0;
      let index = Math.floor(Math.random() * reasons.length);
      while (index === lastIndex) index = Math.floor(Math.random() * reasons.length);
      lastIndex = index;
      return index;
    }

    function popHearts() {
      if (prefersReducedMotion()) return;
      for (let i = 0; i < 4; i++) window.setTimeout(createFloatingHeart, i * 100);
    }

    btn.addEventListener('click', () => {
      const index = pickReason();
      textEl.textContent = reasons[index];
      shown += 1;
      if (countEl) countEl.textContent = String(Math.min(shown, 99));

      if (display) {
        display.classList.remove('is-changing');
        void display.offsetWidth; // restart animation
        display.classList.add('is-changing');
      }

      if (card && !prefersReducedMotion()) {
        card.animate([
          { transform: 'translateY(0px)' },
          { transform: 'translateY(-2px)' },
          { transform: 'translateY(0px)' }
        ], { duration: 260, easing: 'ease-out' });
      }

      popHearts();
    });
  }
  // --------------------------------------------------
  // Memories slideshow
  // --------------------------------------------------
  function setupSlideshow() {
    const slideshow = document.getElementById('slideshow');
    if (!slideshow) return;

    const slides = Array.from(slideshow.querySelectorAll('.slide'));
    const dots = Array.from(slideshow.querySelectorAll('.slide-dot'));
    const prevBtn = document.getElementById('slidePrev');
    const nextBtn = document.getElementById('slideNext');
    const counter = document.getElementById('slideCounter');
    if (!slides.length) return;

    let current = 0;
    let timer = null;
    let touchStartX = 0;
    let touchEndX = 0;

    function render(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current');
      });
      if (counter) counter.textContent = (current + 1) + ' / ' + slides.length;
    }

    function go(step) { render(current + step); }
    function stopAuto() { if (timer) { window.clearInterval(timer); timer = null; } }
    function startAuto() {
      stopAuto();
      if (prefersReducedMotion() || document.hidden) return;
      timer = window.setInterval(() => go(1), 3500);
    }
    function restartAuto() { stopAuto(); startAuto(); }

    if (prevBtn) prevBtn.addEventListener('click', () => { go(-1); restartAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { go(1); restartAuto(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { render(i); restartAuto(); }));

    // Touch swipe (mobile)
    slideshow.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    slideshow.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) { go(diff > 0 ? 1 : -1); restartAuto(); }
    }, { passive: true });

    // Pause on hover (desktop) and when tab hidden
    slideshow.addEventListener('mouseenter', stopAuto);
    slideshow.addEventListener('mouseleave', startAuto);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAuto(); else startAuto();
    });

    render(0);
    startAuto();
  }

  // --------------------------------------------------
  // Init
  // --------------------------------------------------
  function init() {
    safeRun(setupMusic, 'Music setup');
    safeRun(setupLetterOpen, 'Letter open setup');
    safeRun(setupHugButton, 'Hug button setup');
    safeRun(setupSlideshow, 'Slideshow setup');
    safeRun(setupReasonGenerator, 'Reason generator setup');
    safeRun(setupRevealObserver, 'Reveal observer setup');
    safeRun(startFloatingHearts, 'Floating hearts');
    safeRun(startFloatingBalloons, 'Floating balloons');
    safeRun(setupMotionPreferenceListener, 'Motion preference listener');

    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

