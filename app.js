(() => {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const isScreenshot = params.get('screenshot') === '1';
  const queryP = params.has('p') ? Math.max(0, Math.min(1, parseFloat(params.get('p')) || 0)) : null;
  const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = params.get('reducedMotion') === '1' || mediaReduced.matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  const loader = document.getElementById('stage-loader');
  const header = document.getElementById('site-header');
  const brandTop = document.getElementById('brand-top');

  const scenes = {
    s1: document.getElementById('scene-1'),
    s2: document.getElementById('scene-2'),
    s3: document.getElementById('scene-3'),
    s4: document.getElementById('scene-4'),
    s5: document.getElementById('scene-5'),
  };

  const layers = {
    s1Scene: document.getElementById('s1-scene'),
    s1Mid: document.getElementById('s1-mid'),
    s1Near: document.getElementById('s1-near'),
    coverTitle: document.querySelector('.cover-title'),

    s2Scene: document.getElementById('s2-scene'),
    s2Mid: document.getElementById('s2-mid'),
    s2Near: document.getElementById('s2-near'),

    s3Scene: document.getElementById('s3-scene'),
    s3Mid: document.getElementById('s3-mid'),
    s3Near: document.getElementById('s3-near'),

    s4Scene: document.getElementById('s4-scene'),
    s4Mid: document.getElementById('s4-mid'),
    s4Near: document.getElementById('s4-near'),

    s5Scene: document.getElementById('s5-scene'),
    s5Mid: document.getElementById('s5-mid'),
    s5Near: document.getElementById('s5-near'),

    w12Left: document.getElementById('w12-door-left'),
    w12Right: document.getElementById('w12-door-right'),
    w23Col: document.getElementById('w23-column'),
    w34Ledge: document.getElementById('w34-ledge'),
    w45Col: document.getElementById('w45-column'),
  };

  const copies = {
    s2: document.getElementById('copy-s2'),
    s3: document.getElementById('copy-s3'),
    s4: document.getElementById('copy-s4'),
    s5: document.getElementById('copy-s5'),
  };

  // All 6 Real Uploaded Salon Photos Integrated in the Lookbook
  const LOOKBOOK = [
    {
      img: 'assets/gallery/look-dprince.webp',
      title: 'Freestyle Lightning Taper',
      detail: 'Master barber D\'prince crafting a crisp razor pattern.',
    },
    {
      img: 'assets/gallery/look-copper-geo.webp',
      title: 'Copper Geometric Undercut',
      detail: 'Sculpted tapered coils paired with custom copper color and razor linework.',
    },
    {
      img: 'assets/gallery/look-skinfade.webp',
      title: 'Signature High Skin Fade',
      detail: 'Seamless zero-blend fade with sharp C-cup hairline definition.',
    },
    {
      img: 'assets/gallery/look-crimson.webp',
      title: 'Crimson Tapered Crop',
      detail: 'Rich burgundy color finish and clean tapered edges in our unisex studio.',
    },
    {
      img: 'assets/gallery/look-taper.webp',
      title: 'Kids\' Sharp Temple Taper',
      detail: 'Gentle precision line-up designed for clean grow-out.',
    },
    {
      img: 'assets/gallery/look-storefront.webp',
      title: 'Final Touch Flagship',
      detail: 'Mon - Sat 8 AM - 9 PM, with 24-hour emergency grooming.',
    },
  ];

  const SERVICES = [
    {
      id: 'sig-fade',
      name: 'Signature Skin Fade & Line-Up',
      duration: '45 min',
      price: 15000,
      desc: 'Precision zero-blend fade, razor hairline, and hot-towel finish.',
    },
    {
      id: 'freestyle-design',
      name: 'Freestyle Razor Art & Taper',
      duration: '50 min',
      price: 20000,
      desc: 'Custom geometric or lightning-bolt razor artistry by D\'prince.',
    },
    {
      id: 'unisex-color-cut',
      name: 'Unisex Sculpted Cut & Custom Color',
      duration: '75 min',
      price: 35000,
      desc: 'Tapered crop or undercut paired with rich crimson or copper tinting.',
    },
    {
      id: 'kids-cut',
      name: 'Kids\' Clean Taper & Line-Up',
      duration: '35 min',
      price: 10000,
      desc: 'Patient, gentle clipper work and crisp temple line-up.',
    },
    {
      id: 'beard-hot-towel',
      name: 'Hot-Towel Shave & Beard Sculpt',
      duration: '40 min',
      price: 12000,
      desc: 'Warm eucalyptus towel steam, lather shave, and sharp cheek/neck lines.',
    },
    {
      id: 'vip-full',
      name: 'D\'prince Full VIP Grooming',
      duration: '90 min',
      price: 45000,
      desc: 'Cut, razor shave, exfoliating facial steam, and hair conditioning treatment.',
    },
  ];

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
  const smoothstep = (t) => {
    const c = clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  };

  function setSceneActive(sceneEl, active) {
    if (active) {
      if (!sceneEl.classList.contains('is-active')) sceneEl.classList.add('is-active');
    } else {
      if (sceneEl.classList.contains('is-active')) sceneEl.classList.remove('is-active');
      sceneEl.style.clipPath = 'none';
      const imgs = sceneEl.querySelectorAll('.layer');
      for (const img of imgs) {
        img.style.willChange = 'auto';
        img.style.filter = 'none';
      }
    }
  }

  function setWipeActive(el, active) {
    if (active) {
      el.classList.add('is-active');
      el.style.willChange = 'transform';
    } else {
      el.classList.remove('is-active');
      el.style.willChange = 'auto';
      el.style.transform = 'none';
    }
  }

  function applyTransform(el, txPct, tyPct, scale, blurPx = 0) {
    el.style.willChange = 'transform';
    el.style.transform = `translate3d(${txPct.toFixed(3)}%, ${tyPct.toFixed(3)}%, 0) scale(${scale.toFixed(4)})`;
    if (blurPx > 0.12 && !isReducedMotion) {
      el.style.filter = `blur(${blurPx.toFixed(2)}px)`;
    } else {
      el.style.filter = 'none';
    }
  }

  function renderBeatCopy(el, p, inStart, inEnd, outStart, outEnd, interactive = false) {
    let op = 0;
    let yOffset = 0;
    if (p >= inStart && p <= outEnd) {
      if (p < inEnd) {
        const t = smoothstep(invLerp(inStart, inEnd, p));
        op = t;
        yOffset = isReducedMotion ? 0 : lerp(18, 0, t);
      } else if (p <= outStart) {
        op = 1;
        yOffset = 0;
      } else {
        const t = smoothstep(invLerp(outStart, outEnd, p));
        op = 1 - t;
        yOffset = isReducedMotion ? 0 : lerp(0, -14, t);
      }
    }

    if (op > 0.01) {
      el.classList.add('is-visible');
      el.setAttribute('aria-hidden', 'false');
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;
      if (interactive && op > 0.75) el.classList.add('is-interactive');
      else el.classList.remove('is-interactive');
    } else {
      el.classList.remove('is-visible', 'is-interactive');
      el.setAttribute('aria-hidden', 'true');
      el.style.opacity = '0';
      el.style.transform = 'translate3d(0, 18px, 0)';
    }
  }

  const T12_START = 0.13;
  const T12_SWAP = 0.17;
  const T12_END = 0.21;
  const T23_START = 0.36;
  const T23_END = 0.43;
  const T34_START = 0.59;
  const T34_END = 0.66;
  const T45_START = 0.81;
  const T45_END = 0.88;

  function renderStage(p, ptrX, ptrY) {
    const px = isReducedMotion || isCoarsePointer ? 0 : ptrX;
    const py = isReducedMotion || isCoarsePointer ? 0 : ptrY;
    const m = isReducedMotion ? 0 : 1;

    // Portrait/narrow-screen focal camera offset (0 on desktop >= 1.15 aspect, 1 on mobile portrait)
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const mob = clamp((1.05 - aspect) / 0.55, 0, 1);

    // 1. Minimal Corner Header: hidden & inert at p = 0
    const showHeader = p >= 0.035;
    if (showHeader) {
      header.classList.add('is-visible');
      header.removeAttribute('inert');
    } else {
      header.classList.remove('is-visible');
      header.setAttribute('inert', '');
    }
    // On mobile portrait, Scene 5 pans right onto the dark walnut/gold salon mirrors so light-ink header reads best
    const headerTheme =
      p < 0.625 || (mob > 0.5 && p >= 0.85) ? 'light-ink' : 'dark-ink';
    if (header.getAttribute('data-theme') !== headerTheme) {
      header.setAttribute('data-theme', headerTheme);
    }

    // 2. Scene Activation & Strict Clip Boundaries
    const s1Active = p < T12_SWAP;
    const s2Active = p >= T12_SWAP && p <= T23_END;
    const s3Active = p > T23_START && p <= T34_END;
    const s4Active = p > T34_START && p <= T45_END;
    const s5Active = p > T45_START;

    setSceneActive(scenes.s1, s1Active);
    setSceneActive(scenes.s2, s2Active);
    setSceneActive(scenes.s3, s3Active);
    setSceneActive(scenes.s4, s4Active);
    setSceneActive(scenes.s5, s5Active);

    // 3. Scene 1: Flagship Nero Marquina Cover + Z-Sandwiched FINAL TOUCH
    if (s1Active) {
      const t = invLerp(0, T12_SWAP, p);
      // On mobile portrait, pan s1-scene slightly left (-12%) so the glowing gold doors sit cleanly behind the chair
      const s1Pan = -12.0 * mob;
      applyTransform(
        layers.s1Scene,
        s1Pan + lerp(0, -1.2, t) * m + px * 0.45,
        lerp(0, -3.2, t) * m + py * 0.35,
        lerp(1.03, 1.13, t * m)
      );

      const titleFade = 1 - smoothstep(invLerp(0.02, 0.068, p));
      layers.coverTitle.style.opacity = titleFade.toFixed(3);
      layers.coverTitle.style.visibility = titleFade <= 0.01 ? 'hidden' : 'visible';
      layers.coverTitle.style.transform = `translate3d(${(px * 0.65).toFixed(3)}%, ${(lerp(0, -18, t) * m + py * 0.4).toFixed(3)}%, 0) scale(${lerp(1, 1.07, t * m).toFixed(4)})`;

      // On mobile portrait, nudge the barber chair (+11%) right into the center-left of the 390px viewport
      const midTy = Math.max(0, lerp(0, 5.2, t) * m + py * 0.55);
      applyTransform(
        layers.s1Mid,
        11.0 * mob + lerp(0, -2.5, t) * m - px * 0.95,
        midTy,
        lerp(1.0, 1.14, t * m)
      );

      const nearPush = smoothstep(invLerp(0, 0.075, p));
      const nearBlur = lerp(0, 3.0, smoothstep(invLerp(0.05, 0.145, p))) * m;
      applyTransform(layers.s1Near, -px * 1.4, -py * 0.9, lerp(1.02, 1.62, nearPush * m), nearBlur);
    }

    // 4. Transition 1 -> 2: Symmetrical Parting Gold & Walnut Salon Doors
    const w12Active = p >= T12_START && p <= T12_END;
    setWipeActive(layers.w12Left, w12Active);
    setWipeActive(layers.w12Right, w12Active);
    if (w12Active) {
      const t = invLerp(T12_START, T12_END, p);
      let openFrac = 1;
      if (t < 0.42) openFrac = 1 - smoothstep(t / 0.42);
      else if (t <= 0.58) openFrac = 0;
      else openFrac = smoothstep((t - 0.58) / 0.42);
      const shiftX = openFrac * 56;
      layers.w12Left.style.transform = `translate3d(${(-shiftX).toFixed(3)}%, 0, 0) scaleX(2.16)`;
      layers.w12Right.style.transform = `translate3d(${shiftX.toFixed(3)}%, 0, 0) scaleX(2.16)`;
    }

    // 5. Scene 2: Master Craft by D'prince
    if (s2Active) {
      const t = invLerp(T12_SWAP, T23_END, p);
      // On mobile portrait, pan left (-17.5%) to center D'prince & young client cleanly in frame
      const s2Pan = -17.5 * mob;
      applyTransform(
        layers.s2Scene,
        s2Pan + lerp(1.2, -1.6, t) * m + px * 0.45,
        lerp(0.5, -0.7, t) * m + py * 0.35,
        lerp(1.04, 1.11, t * m)
      );
      const midTx = Math.min(0, lerp(-0.5, -5.5, t) * m - px * 0.9) - 18.0 * mob;
      const midTy = Math.max(0, lerp(0.5, 4.4, t) * m - py * 0.65);
      applyTransform(layers.s2Mid, midTx, midTy, lerp(1.02, 1.09, t * m));

      const nearTx = Math.max(6.5, lerp(7.0, 13.5, t) * m - px * 1.4);
      applyTransform(layers.s2Near, nearTx, 0, lerp(1.03, 1.11, t * m), 1.4);
    }

    // 6. Transition 2 -> 3: Fluted Nero Marquina Black Marble & Gold Column (Right -> Left)
    const w23Active = p > T23_START && p < T23_END;
    setWipeActive(layers.w23Col, w23Active);
    if (w23Active) {
      const t = invLerp(T23_START, T23_END, p);
      // w23 solid X band: 35.55%..64.45% (center 50.00%)
      const colTx = lerp(68, -68, t);
      layers.w23Col.style.transform = `translate3d(${colTx.toFixed(3)}%, 0, 0) scale(1.02)`;
      const spineX = clamp(50.0 + colTx, 0, 100);
      scenes.s3.style.clipPath = `inset(0 0 0 ${spineX.toFixed(3)}%)`;
    } else if (s3Active) {
      scenes.s3.style.clipPath = 'none';
    }

    // 7. Scene 3: Sculpted Color & Geometric Razor Work
    if (s3Active) {
      const t = invLerp(T23_END, T34_END, p);
      // On mobile portrait, pan right (+21%) to center the copper-auburn geometric undercut client
      const s3Pan = 21.0 * mob;
      applyTransform(
        layers.s3Scene,
        s3Pan + lerp(-1.4, 1.5, t) * m + px * 0.45,
        lerp(0.4, -0.8, t) * m + py * 0.35,
        lerp(1.04, 1.11, t * m)
      );
      const midTx = Math.max(0, lerp(0.5, 6.2, t) * m - px * 0.95) + 18.0 * mob;
      const midTy = Math.max(0, lerp(0.5, 4.6, t) * m - py * 0.65);
      applyTransform(layers.s3Mid, midTx, midTy, lerp(1.02, 1.09, t * m));

      const nearTx = Math.min(-0.6, lerp(-0.8, -4.2, t) * m - px * 1.1);
      applyTransform(layers.s3Near, nearTx, 0, lerp(1.03, 1.11, t * m), 1.1);
    }

    // 8. Transition 3 -> 4: Honed White Carrara Marble & Walnut Counter Ledge (Bottom -> Top)
    const w34Active = p > T34_START && p < T34_END;
    setWipeActive(layers.w34Ledge, w34Active);
    if (w34Active) {
      const t = invLerp(T34_START, T34_END, p);
      // w34 solid Y band: 33.80%..66.16% (center 49.98%)
      const ledgeTy = lerp(68, -68, t);
      layers.w34Ledge.style.transform = `translate3d(0, ${ledgeTy.toFixed(3)}%, 0) scale(1.02)`;
      const spineY = clamp(49.98 + ledgeTy, 0, 100);
      scenes.s4.style.clipPath = `inset(${spineY.toFixed(3)}% 0 0 0)`;
    } else if (s4Active) {
      scenes.s4.style.clipPath = 'none';
    }

    // 9. Scene 4: Razor-Clean Skin Fades for Every Generation
    if (s4Active) {
      const t = invLerp(T34_END, T45_END, p);
      // On mobile portrait, pan left (-12%) to center the young client's high skin fade & hairline
      const s4Pan = -12.0 * mob;
      applyTransform(
        layers.s4Scene,
        s4Pan + lerp(1.2, -1.5, t) * m + px * 0.45,
        lerp(0.8, -0.9, t) * m + py * 0.35,
        lerp(1.04, 1.11, t * m)
      );
      const midTx = Math.min(0, lerp(-0.5, -5.6, t) * m - px * 0.9) - 18.0 * mob;
      const midTy = Math.max(0, lerp(0.5, 4.6, t) * m - py * 0.65);
      applyTransform(layers.s4Mid, midTx, midTy, lerp(1.02, 1.09, t * m));

      const nearTx = Math.max(7.0, lerp(7.5, 13.8, t) * m - px * 1.35);
      applyTransform(layers.s4Near, nearTx, 0, lerp(1.03, 1.12, t * m), 1.2);
    }

    // 10. Transition 4 -> 5: Dark Walnut & Brushed Gold Salon Doorway Pier (Left -> Right)
    const w45Active = p > T45_START && p < T45_END;
    setWipeActive(layers.w45Col, w45Active);
    if (w45Active) {
      const t = invLerp(T45_START, T45_END, p);
      // w45 solid X band: 33.85%..66.15% (center 50.00%)
      const colTx = lerp(-68, 68, t);
      layers.w45Col.style.transform = `translate3d(${colTx.toFixed(3)}%, 0, 0) scale(1.02)`;
      const spineX = clamp(50.0 + colTx, 0, 100);
      scenes.s5.style.clipPath = `inset(0 ${(100 - spineX).toFixed(3)}% 0 0)`;
    } else if (s5Active) {
      scenes.s5.style.clipPath = 'none';
    }

    // 11. Scene 5: Closing Luxury Unisex Salon Finale
    if (s5Active) {
      const t = invLerp(T45_END, 1.0, p);
      // On mobile portrait, pan left (-24.5%) so the luxury walnut, Carrara marble & brushed-gold mirror station shines
      const s5Pan = -24.5 * mob;
      applyTransform(
        layers.s5Scene,
        s5Pan + lerp(1.1, -0.6, t) * m + px * 0.4,
        lerp(-0.5, 0.4, t) * m + py * 0.3,
        lerp(1.08, 1.02, t * m)
      );
      const midTx = Math.max(0.4, lerp(5.5, 0.4, t) * m - px * 0.85) + 18.0 * mob;
      const midTy = Math.max(0.4, lerp(4.2, 0.4, t) * m - py * 0.55);
      applyTransform(layers.s5Mid, midTx, midTy, lerp(1.08, 1.02, t * m));

      const nearTx = Math.max(7.2, lerp(13.0, 7.6, t) * m - px * 1.3);
      applyTransform(layers.s5Near, nearTx, 0, lerp(1.11, 1.03, t * m), 1.0);
    }

    // 12. Editorial Copy Beats
    renderBeatCopy(copies.s2, p, 0.21, 0.24, 0.34, 0.36, false);
    renderBeatCopy(copies.s3, p, 0.43, 0.46, 0.57, 0.59, false);
    renderBeatCopy(copies.s4, p, 0.66, 0.69, 0.79, 0.81, false);
    renderBeatCopy(copies.s5, p, 0.88, 0.91, 1.05, 1.05, true);
  }

  function getScrollProgress() {
    if (queryP !== null && isScreenshot) return queryP;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp(window.scrollY / maxScroll, 0, 1);
  }

  let currentP = queryP !== null ? queryP : getScrollProgress();
  let targetP = currentP;
  let ptrX = 0;
  let ptrY = 0;
  let targetPtrX = 0;
  let targetPtrY = 0;
  let rafId = null;

  function tick() {
    rafId = null;
    if (isScreenshot || isReducedMotion) {
      currentP = targetP;
      ptrX = 0;
      ptrY = 0;
    } else {
      currentP += (targetP - currentP) * 0.14;
      ptrX += (targetPtrX - ptrX) * 0.08;
      ptrY += (targetPtrY - ptrY) * 0.08;
    }
    renderStage(currentP, ptrX, ptrY);

    const needsMore =
      !isScreenshot &&
      !isReducedMotion &&
      (Math.abs(targetP - currentP) > 0.0002 ||
        Math.abs(targetPtrX - ptrX) > 0.002 ||
        Math.abs(targetPtrY - ptrY) > 0.002);

    if (needsMore) rafId = requestAnimationFrame(tick);
  }

  function scheduleTick() {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (isScreenshot && queryP !== null) return;
      targetP = getScrollProgress();
      scheduleTick();
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    targetP = getScrollProgress();
    renderStage(currentP, ptrX, ptrY);
  });

  if (!isCoarsePointer && !isScreenshot) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (isReducedMotion) return;
        targetPtrX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetPtrY = (e.clientY / window.innerHeight - 0.5) * 2;
        scheduleTick();
      },
      { passive: true }
    );
  }

  mediaReduced.addEventListener?.('change', (e) => {
    isReducedMotion = params.get('reducedMotion') === '1' || e.matches;
    scheduleTick();
  });

  brandTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: isReducedMotion ? 'auto' : 'smooth' });
  });

  // Modals: Lookbook (6 Real Photos) + Service Menu + Booking
  const lookbookDialog = document.getElementById('lookbook-dialog');
  const bookDialog = document.getElementById('book-dialog');
  const tabGallery = document.getElementById('tab-gallery');
  const tabServices = document.getElementById('tab-services');
  const tabButtons = document.querySelectorAll('[data-tab]');
  const serviceSelect = document.getElementById('service-select');
  const sessionTier = document.getElementById('session-tier');
  const bookTotal = document.getElementById('book-total');
  const bookForm = document.getElementById('book-form');
  const bookConfirmation = document.getElementById('book-confirmation');
  const confirmSummary = document.getElementById('confirm-summary');
  const confirmReset = document.getElementById('confirm-reset');

  const fmtNaira = (n) => `N${n.toLocaleString('en-US')}`;

  function renderLookbook() {
    tabGallery.innerHTML = LOOKBOOK.map(
      (item) => `
      <figure class="look-card">
        <img src="${item.img}" alt="${item.title}" loading="lazy">
        <figcaption class="look-caption">
          <strong>${item.title}</strong>
          <span>${item.detail}</span>
        </figcaption>
      </figure>`
    ).join('');
  }

  function renderServices() {
    tabServices.innerHTML = SERVICES.map(
      (s) => `
      <div class="service-card">
        <div class="service-top">
          <span class="service-name">${s.name}</span>
          <span class="service-price">${fmtNaira(s.price)}</span>
        </div>
        <p class="service-desc">${s.duration} &middot; ${s.desc}</p>
        <button type="button" class="btn btn-primary" data-pick-service="${s.id}">Book This Service</button>
      </div>`
    ).join('');

    serviceSelect.innerHTML = SERVICES.map(
      (s) => `<option value="${s.id}">${s.name} (${s.duration} - ${fmtNaira(s.price)})</option>`
    ).join('');
  }

  function updateTotal() {
    const svc = SERVICES.find((s) => s.id === serviceSelect.value) || SERVICES[0];
    const extra = parseInt(sessionTier.value, 10) || 0;
    bookTotal.textContent = fmtNaira(svc.price + extra);
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const target = btn.getAttribute('data-tab');
      tabGallery.hidden = target !== 'gallery';
      tabServices.hidden = target !== 'services';
    });
  });

  tabServices.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-service]');
    if (!btn) return;
    serviceSelect.value = btn.getAttribute('data-pick-service');
    updateTotal();
    lookbookDialog.close();
    bookForm.hidden = false;
    bookConfirmation.hidden = true;
    bookDialog.showModal();
  });

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-open-dialog');
      const dlg = document.getElementById(targetId);
      if (dlg && typeof dlg.showModal === 'function') {
        if (targetId === 'book-dialog') {
          bookForm.hidden = false;
          bookConfirmation.hidden = true;
          updateTotal();
        }
        dlg.showModal();
      }
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg) dlg.close();
    });
  });

  [lookbookDialog, bookDialog].forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  serviceSelect.addEventListener('change', updateTotal);
  sessionTier.addEventListener('change', updateTotal);

  bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const svc = SERVICES.find((s) => s.id === serviceSelect.value) || SERVICES[0];
    const stylist = document.getElementById('stylist-select').value;
    const name = document.getElementById('client-name').value.trim();
    const time = document.getElementById('client-time').value.trim();
    confirmSummary.textContent = `${name}, your ${svc.name} with ${stylist} is requested for ${time}. Estimated total: ${bookTotal.textContent}.`;
    bookForm.hidden = true;
    bookConfirmation.hidden = false;
  });

  confirmReset.addEventListener('click', () => {
    bookForm.reset();
    updateTotal();
    bookForm.hidden = false;
    bookConfirmation.hidden = true;
  });

  renderLookbook();
  renderServices();
  updateTotal();

  function waitForImage(img, timeoutMs = 4500) {
    if (img.complete && img.naturalWidth > 0) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        img.removeEventListener('load', finish);
        img.removeEventListener('error', finish);
        resolve();
      };
      img.addEventListener('load', finish, { once: true });
      img.addEventListener('error', finish, { once: true });
      setTimeout(finish, timeoutMs);
    });
  }

  function warmDecodeOffscreen() {
    for (const img of document.querySelectorAll('img.layer')) {
      if (typeof img.decode === 'function') img.decode().catch(() => {});
    }
  }

  async function boot() {
    if (queryP !== null && !isScreenshot) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, Math.round(queryP * maxScroll));
      currentP = queryP;
      targetP = queryP;
    }
    renderStage(currentP, 0, 0);

    if (isScreenshot) {
      loader.style.display = 'none';
      const visibleImgs = Array.from(document.querySelectorAll('img.layer')).filter((img) => {
        const scene = img.closest('.scene');
        if (scene) return scene.classList.contains('is-active');
        return img.classList.contains('is-active');
      });
      await Promise.all([
        ...visibleImgs.map((img) => waitForImage(img, 8000)),
        document.fonts ? document.fonts.ready : Promise.resolve(),
      ]);
      renderStage(currentP, 0, 0);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      document.body.id = 'screenshot-ready';
      return;
    }

    await Promise.all([
      ...[layers.s1Scene, layers.s1Mid, layers.s1Near].map((img) => waitForImage(img, 4000)),
      document.fonts ? document.fonts.ready : Promise.resolve(),
    ]);
    loader.classList.add('is-ready');
    setTimeout(() => {
      loader.style.display = 'none';
      warmDecodeOffscreen();
    }, 500);
  }

  boot();
})();
