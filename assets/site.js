/* Progressive enhancement for Swiss Editorial × Lab Notebook.
 * Static HTML remains readable and navigable with JavaScript disabled. */
(function () {
  'use strict';

  const root = document.documentElement;
  const storageKey = 'jinfeng-portfolio-theme';
  const reducedMotionQuery = matchMedia('(prefers-reduced-motion: reduce)');

  root.classList.remove('no-js');

  function readTheme() {
    try {
      return localStorage.getItem(storageKey);
    } catch (_) {
      return null;
    }
  }

  function setTheme(value, save) {
    const next = value === 'dark' ? 'dark' : 'light';
    root.dataset.theme = next;
    const btn = document.querySelector('.theme-button');
    if (btn) {
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('aria-pressed', String(next === 'dark'));
    }
    if (save) {
      try {
        localStorage.setItem(storageKey, next);
      } catch (_) {}
    }
  }

  setTheme(readTheme() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), false);

  function updateNavIndicator(targetLink) {
    const nav = document.querySelector('.nav');
    const indicator = nav ? nav.querySelector('.nav-indicator') : null;
    if (!nav || !indicator) return;
    const active = targetLink || nav.querySelector('a[aria-current="page"]');
    if (!active || getComputedStyle(nav).display === 'none' || nav.classList.contains('open')) {
      indicator.classList.remove('is-ready');
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const linkRect = active.getBoundingClientRect();
    if (linkRect.width <= 0) {
      indicator.classList.remove('is-ready');
      return;
    }
    indicator.style.width = `${linkRect.width}px`;
    indicator.style.transform = `translateX(${linkRect.left - navRect.left}px)`;
    indicator.classList.add('is-ready');
  }

  function setupHeader() {
    const themeBtn = document.querySelector('.theme-button');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
      });
      setTheme(root.dataset.theme, false);
    }

    const menuBtn = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.nav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
        updateNavIndicator();
      });

      nav.addEventListener('click', (e) => {
        if (e.target.closest('a')) {
          nav.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        }
      });

      nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('mouseenter', () => updateNavIndicator(link));
        link.addEventListener('focus', () => updateNavIndicator(link));
      });
      nav.addEventListener('mouseleave', () => updateNavIndicator());
    }

    updateNavIndicator();
    window.addEventListener('resize', () => updateNavIndicator());
  }

  function setupShortcuts() {
    const dialog = document.querySelector('.kbd-dialog');
    const trigger = document.querySelector('.shortcut-trigger');
    const closeBtn = document.querySelector('.kbd-close');

    function setOpen(open) {
      if (!dialog) return;
      dialog.classList.toggle('is-open', open);
      dialog.setAttribute('aria-hidden', String(!open));
      if (open && closeBtn) closeBtn.focus();
      if (!open && trigger) trigger.focus();
    }

    if (trigger) {
      trigger.addEventListener('click', () => setOpen(true));
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', () => setOpen(false));
    }
    if (dialog) {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) setOpen(false);
      });
    }

    const routeMap = {
      '1': 'home',
      '2': 'projects',
      '3': 'robots',
      '4': 'publications',
      '5': 'about'
    };

    document.addEventListener('keydown', (e) => {
      const nav = document.querySelector('.nav');
      const menuBtn = document.querySelector('.nav-toggle');

      if (e.key === 'Escape') {
        if (dialog && dialog.classList.contains('is-open')) {
          setOpen(false);
          return;
        }
        if (nav && nav.classList.contains('open')) {
          nav.classList.remove('open');
          if (menuBtn) {
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.focus();
          }
          return;
        }
      }

      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || document.activeElement?.isContentEditable;
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '?') {
        e.preventDefault();
        setOpen(!(dialog && dialog.classList.contains('is-open')));
        return;
      }

      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
        return;
      }

      if (e.key === '/') {
        const search = document.querySelector('[data-search]');
        if (search) {
          e.preventDefault();
          search.focus();
        }
        return;
      }

      if (routeMap[e.key]) {
        const link = document.querySelector(`a[data-route="${routeMap[e.key]}"]`);
        if (link) {
          e.preventDefault();
          link.click();
        }
      }
    });
  }

  function setupAccordions() {
    document.querySelectorAll('[data-accordion-trigger]').forEach((btn) => {
      const item = btn.closest('[data-accordion-item]');
      if (!item) return;
      btn.addEventListener('click', () => {
        const open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
        const peekLabel = btn.querySelector('[data-peek-label]');
        if (peekLabel) {
          peekLabel.textContent = open ? '−' : '+';
        }
      });
    });
  }

  function setupFilters() {
    document.querySelectorAll('[data-filter-root]').forEach((scope) => {
      const filterset = scope.querySelector('.filterset');
      const indicator = filterset ? filterset.querySelector('.filter-pill-indicator') : null;
      const buttons = [...scope.querySelectorAll('[data-filter]')];
      const items = [...scope.querySelectorAll('[data-item]')];
      const input = scope.querySelector('[data-search]');
      const count = scope.querySelector('[data-count]');
      const empty = scope.querySelector('[data-empty]');
      let filter = 'all';

      function moveIndicator(btn) {
        if (!filterset || !indicator || !btn) return;
        const setRect = filterset.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();
        if (btnRect.width <= 0) return;
        indicator.style.width = `${btnRect.width}px`;
        indicator.style.height = `${btnRect.height}px`;
        indicator.style.transform = `translate(${btnRect.left - setRect.left}px, ${btnRect.top - setRect.top}px)`;
        indicator.classList.add('is-ready');
      }

      function apply() {
        let visible = 0;
        const query = (input?.value || '').trim().toLowerCase();
        items.forEach((item) => {
          const cats = (item.dataset.category || '').split(' ');
          const match = (filter === 'all' || cats.includes(filter)) && (!query || item.textContent.toLowerCase().includes(query));
          item.hidden = !match;
          if (match) visible++;
        });
        if (count) {
          const noun = scope.dataset.noun || 'projects';
          count.textContent = `${visible} of ${items.length} ${noun}`;
        }
        if (empty) empty.hidden = visible !== 0;
      }

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          filter = btn.dataset.filter;
          buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          moveIndicator(btn);
          apply();
        });
      });

      if (input) input.addEventListener('input', apply);

      const activeBtn = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') || buttons[0];
      requestAnimationFrame(() => moveIndicator(activeBtn));
      window.addEventListener('resize', () => {
        if (!scope.isConnected) return;
        const currentBtn = buttons.find((b) => b.getAttribute('aria-pressed') === 'true');
        moveIndicator(currentBtn);
      });
      apply();
    });
  }

  async function copyText(str) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(str);
        return true;
      } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {}
    ta.remove();
    return ok;
  }

  function setupCopy() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      let lastCopiedAt = 0;
      let timer = null;
      btn.addEventListener('click', async () => {
        const el = document.getElementById(btn.dataset.copy);
        if (!el) return;
        const ok = await copyText(el.textContent);
        const now = Date.now();
        if (ok) {
          btn.classList.add('is-copied');
          btn.textContent = now - lastCopiedAt < 4000 ? 'Still on your clipboard ✓' : 'Copied ✓';
          lastCopiedAt = now;
        } else {
          btn.textContent = 'Select citation below';
          const details = el.closest('details');
          if (details) details.open = true;
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (btn.isConnected) {
            btn.classList.remove('is-copied');
            btn.textContent = 'Copy BibTeX';
          }
        }, 1800);
      });
    });
  }

  let scrollSpyBound = false;
  function updateReadingAndToc() {
    const bar = document.querySelector('.reading-progress');
    const toc = document.querySelector('[data-toc-list]');
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (bar) {
      if (toc && docHeight > 120) {
        const progress = Math.min(1, Math.max(0, window.scrollY / docHeight));
        bar.style.transform = `scaleX(${progress})`;
        bar.classList.add('is-active');
      } else {
        bar.classList.remove('is-active');
        bar.style.transform = 'scaleX(0)';
      }
    }

    if (!toc) return;
    const links = [...toc.querySelectorAll('a[href^="#"]')];
    if (!links.length) return;

    let currentId = links[0].getAttribute('href').slice(1);
    for (const link of links) {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target && target.getBoundingClientRect().top <= 130) {
        currentId = id;
      }
    }
    links.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href').slice(1) === currentId);
    });
  }

  function setupScrollSpy() {
    if (!scrollSpyBound) {
      scrollSpyBound = true;
      window.addEventListener('scroll', updateReadingAndToc, { passive: true });
      window.addEventListener('resize', updateReadingAndToc);
    }
    updateReadingAndToc();
  }

  /* Lab Sketch 1: Dynamic Manipulation — Action-Timing Window */
  function setupTimingDemo() {
    document.querySelectorAll('[data-timing-demo]').forEach((demo) => {
      const speedInput = demo.querySelector('[data-speed]');
      const latencyInput = demo.querySelector('[data-latency]');
      const speedOut = demo.querySelector('[data-speed-out]');
      const latencyOut = demo.querySelector('[data-latency-out]');
      const toggleBtn = demo.querySelector('[data-play-toggle]');
      const readout = demo.querySelector('[data-timing-readout]');

      const objGroup = demo.querySelector('[data-obj-marker]');
      const ghostGroup = demo.querySelector('[data-ghost-marker]');
      const armLine = demo.querySelector('[data-arm-line]');
      const armTip = demo.querySelector('[data-arm-tip]');
      const windowZone = demo.querySelector('[data-window-zone]');
      const leadSpan = demo.querySelector('[data-lead-span]');

      if (!speedInput || !latencyInput || !objGroup || !armLine) return;

      const trackStart = 70;
      const trackEnd = 530;
      const trackSpan = trackEnd - trackStart; // 460 px represents 1.15 m -> 400 px/m
      const pxPerMeter = 400;
      const windowCenter = 340;
      const windowHalfWidth = 34;

      let playing = !reducedMotionQuery.matches;
      let phase = 0.56;
      let lastTs = null;

      function computeState(tNorm) {
        const speed = Number(speedInput.value); // m/s
        const latencyMs = Number(latencyInput.value); // ms
        const latencyS = latencyMs / 1000;

        // Object moves linearly from trackStart to trackEnd over cycle duration
        const objX = trackStart + tNorm * trackSpan;
        // Where object was when inference captured it (latencyS ago)
        const lagPx = speed * pxPerMeter * latencyS;
        const sensedX = Math.max(trackStart, objX - lagPx);
        // Robot aim point (reactive if aimed at windowCenter; delay causes lag relative to object)
        const armX = Math.min(trackEnd, Math.max(trackStart, windowCenter - (lagPx - 36)));
        const errAtWindow = Math.abs(armX - windowCenter);
        const feasible = errAtWindow <= windowHalfWidth;
        const marginMm = Math.round(((windowHalfWidth - errAtWindow) / pxPerMeter) * 1000);

        return { speed, latencyMs, objX, sensedX, armX, lagPx, feasible, marginMm };
      }

      function render(st) {
        speedOut.textContent = `${st.speed.toFixed(2)} m/s`;
        latencyOut.textContent = `${st.latencyMs} ms`;
        if (toggleBtn) toggleBtn.textContent = playing ? 'Pause' : 'Play';

        objGroup.setAttribute('transform', `translate(${st.objX.toFixed(1)} 0)`);
        if (ghostGroup) ghostGroup.setAttribute('transform', `translate(${st.sensedX.toFixed(1)} 0)`);
        if (leadSpan) {
          leadSpan.setAttribute('x1', st.sensedX.toFixed(1));
          leadSpan.setAttribute('x2', st.objX.toFixed(1));
        }

        // Arm reaches from (300, 32) toward (armX, 134)
        armLine.setAttribute('d', `M300 30 L${(300 + (st.armX - 300) * 0.45).toFixed(1)} 82 L${st.armX.toFixed(1)} 132`);
        if (armTip) {
          armTip.setAttribute('cx', st.armX.toFixed(1));
          armTip.setAttribute('stroke', st.feasible ? 'var(--accent)' : 'var(--signal)');
        }
        if (windowZone) {
          windowZone.setAttribute('stroke', st.feasible ? 'var(--accent)' : 'var(--signal)');
          windowZone.setAttribute('fill', st.feasible ? 'var(--accent-soft)' : 'var(--signal-soft)');
        }

        if (readout) {
          readout.classList.toggle('is-alert', !st.feasible);
          readout.textContent = st.feasible
            ? `Feasible contact window · lag ${(st.lagPx / pxPerMeter * 1000).toFixed(0)} mm · margin +${st.marginMm} mm`
            : `Window missed · lag ${(st.lagPx / pxPerMeter * 1000).toFixed(0)} mm · overshoot ${Math.abs(st.marginMm)} mm`;
        }
      }

      function tick(ts) {
        if (!demo.isConnected) return;
        if (playing) {
          if (lastTs !== null) {
            const dt = Math.min(0.05, (ts - lastTs) / 1000);
            const speed = Number(speedInput.value);
            phase = (phase + dt * speed * 0.55) % 1;
          }
          lastTs = ts;
          render(computeState(phase));
          requestAnimationFrame(tick);
        } else {
          lastTs = null;
        }
      }

      function syncStatic() {
        render(computeState(phase));
      }

      speedInput.addEventListener('input', syncStatic);
      latencyInput.addEventListener('input', syncStatic);
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          playing = !playing;
          syncStatic();
          if (playing) requestAnimationFrame(tick);
        });
      }

      syncStatic();
      if (playing) requestAnimationFrame(tick);
    });
  }

  /* Lab Sketch 3: LiDAR–Video Timestamp Synchronization */
  function setupSyncDemo() {
    document.querySelectorAll('[data-sync-demo]').forEach((demo) => {
      const tolInput = demo.querySelector('[data-tolerance]');
      const tolOut = demo.querySelector('[data-tolerance-out]');
      const linksGroup = demo.querySelector('[data-sync-links]');
      const videoGroup = demo.querySelector('[data-video-ticks]');
      const lidarGroup = demo.querySelector('[data-lidar-ticks]');
      const readout = demo.querySelector('[data-sync-readout]');

      if (!tolInput || !linksGroup || !videoGroup || !lidarGroup) return;

      // 0..300 ms window mapped to x = 86..560
      const x0 = 86;
      const xSpan = 474;
      const maxMs = 300;
      const toX = (ms) => x0 + (ms / maxMs) * xSpan;

      const videoMs = [10, 43, 77, 110, 143, 177, 210, 243, 277]; // ~30 Hz
      const lidarMs = [6, 52, 91, 108, 159, 181, 232, 274];       // irregular jittered scans

      function render() {
        const tol = Number(tolInput.value);
        if (tolOut) tolOut.textContent = `±${tol} ms`;

        const matches = videoMs.map((vt) => {
          let bestIdx = -1;
          let bestDt = Infinity;
          lidarMs.forEach((lt, idx) => {
            const dt = Math.abs(lt - vt);
            if (dt < bestDt) {
              bestDt = dt;
              bestIdx = idx;
            }
          });
          return { vt, bestIdx, bestDt, ok: bestDt <= tol };
        });

        const usedLidar = new Set(matches.filter((m) => m.ok).map((m) => m.bestIdx));
        const matchedList = matches.filter((m) => m.ok);
        const maxMatchedDt = matchedList.length ? Math.max(...matchedList.map((m) => m.bestDt)) : 0;

        videoGroup.innerHTML = videoMs
          .map((ms, i) => {
            const x = toX(ms).toFixed(1);
            const ok = matches[i].ok;
            const col = ok ? 'var(--accent)' : 'var(--signal)';
            return `<g><line x1="${x}" y1="46" x2="${x}" y2="66" stroke="${col}" stroke-width="2.5"/><rect x="${(Number(x) - 6).toFixed(1)}" y="24" width="12" height="16" rx="1" fill="${ok ? 'var(--accent-soft)' : 'var(--signal-soft)'}" stroke="${col}" stroke-width="1.2"/></g>`;
          })
          .join('');

        lidarGroup.innerHTML = lidarMs
          .map((ms, idx) => {
            const x = toX(ms).toFixed(1);
            const used = usedLidar.has(idx);
            const col = used ? 'var(--ink)' : 'var(--ink-3)';
            return `<g opacity="${used ? '1' : '0.45'}"><line x1="${x}" y1="118" x2="${x}" y2="138" stroke="${col}" stroke-width="2.2"/><circle cx="${x}" cy="150" r="4" fill="var(--surface)" stroke="${col}" stroke-width="1.5"/></g>`;
          })
          .join('');

        linksGroup.innerHTML = matches
          .map((m) => {
            const vx = toX(m.vt).toFixed(1);
            const lx = toX(lidarMs[m.bestIdx]).toFixed(1);
            if (m.ok) {
              return `<line x1="${vx}" y1="68" x2="${lx}" y2="116" stroke="var(--accent)" stroke-width="1.6"/>`;
            }
            return `<line x1="${vx}" y1="68" x2="${vx}" y2="96" stroke="var(--signal)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
          })
          .join('');

        if (readout) {
          const dropped = matches.length - matchedList.length;
          readout.classList.toggle('is-alert', matchedList.length === 0);
          readout.textContent = `Matched ${matchedList.length} / ${matches.length} frames · dropped ${dropped} · max Δt ${maxMatchedDt} ms`;
        }
      }

      tolInput.addEventListener('input', render);
      render();
    });
  }

  function setupHeroViewport() {
    document.querySelectorAll('[data-hero-viewport]').forEach((vp) => {
      const canvas = vp.querySelector('[data-hero-canvas]');
      const sysEl = vp.querySelector('[data-vp-sys]');
      const telEl = vp.querySelector('[data-vp-telemetry]');
      const modeBtns = [...vp.querySelectorAll('[data-vp-mode]')];
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let mode = vp.dataset.vpDefault === 'lidar' ? 'lidar' : 'ik';
      let W = 440;
      let H = 310;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      // 3D Orbit Camera (Z-up)
      let camYaw = 0.68;
      let camPitch = 0.46;
      const camDist = 2.62;

      // Pointer & orbit drag state
      let pointerActive = false;
      let pointerX = 0.56;
      let pointerY = 0.42;
      let isDragging = false;
      let dragMoved = false;
      let downX = 0;
      let downY = 0;
      let startYaw = camYaw;
      let startPitch = camPitch;

      // 6-DOF Spherical-Wrist Manipulator & Pick-and-Place state
      const H0 = 0.22;
      const L1 = 0.56;
      const L2 = 0.46;
      const Lw = 0.17;
      const cubeHalf = 0.055;
      let q0 = 0.56;
      let q1 = 0.77;
      let q2 = -1.36;
      let q3 = -0.98;
      let q4 = -0.28;
      let q5 = 0.0;
      let jawOpen = 1.0;

      const cube = { x: 0.56, y: -0.26, z: cubeHalf, yaw: 0.24 };
      const zone = { x: -0.24, y: 0.58, yaw: -0.42 };
      let carrying = false;
      let pnpScore = 0;
      let gripYaw = cube.yaw;

      // Manual playable mini-game & autonomous loop state
      let userControl = false;
      let manualDip = -1; // >= 0 means dip cycle active (0..0.52s)
      let manualDipActed = false;
      let manualDipX = 0.56;
      let manualDipY = -0.26;
      let autoStage = 'approach';
      let autoTimer = 0;
      let autoStartPos = [0.56, -0.26, 0.34];
      let autoStartYaw = cube.yaw;
      const pulse = { active: false, x: 0, y: 0, t: 0 };
      const trail = [];

      // LIDAR-3D Dense Organic Point Cloud state (circular ring buffer)
      let robX = 0.0;
      let robY = 0.0;
      const boxes = [
        [-1.08, -0.58, -0.92, -0.44, 0, 0.58],
        [ 0.54,  1.06, -0.94, -0.42, 0, 0.44],
        [-0.96, -0.52,  0.42,  0.96, 0, 0.72],
        [ 0.48,  1.02,  0.38,  0.92, 0, 0.34],
        [-0.24,  0.24,  0.66,  1.04, 0, 0.54],
        [-0.56, -0.34, -0.14,  0.14, 0, 0.64]
      ];
      const MAX_PTS = 3400;
      const ptX = new Float32Array(MAX_PTS);
      const ptY = new Float32Array(MAX_PTS);
      const ptZ = new Float32Array(MAX_PTS);
      const ptBox = new Uint8Array(MAX_PTS);
      const ptStamp = new Uint32Array(MAX_PTS);
      let ptHead = 0;
      let ptCount = 0;
      let ptWriteTotal = 0;
      let scanParam = 0;
      let rngState = 0x51a7c3d9;
      let minRangeSmooth = 0.42;
      let lastSweepAz = 0;
      let lastFrameTs = performance.now();

      function pointInsideAnyBox(x, y, pad) {
        for (let bi = 0; bi < boxes.length; bi++) {
          const b = boxes[bi];
          if (x >= b[0] - pad && x <= b[1] + pad && y >= b[2] - pad && y <= b[3] + pad) return true;
        }
        return false;
      }

      function pushOutsideBoxes(x, y, buf) {
        let rx = x;
        let ry = y;
        for (let pass = 0; pass < 2; pass++) {
          for (let bi = 0; bi < boxes.length; bi++) {
            const b = boxes[bi];
            if (rx > b[0] - buf && rx < b[1] + buf && ry > b[2] - buf && ry < b[3] + buf) {
              const dl = Math.abs(rx - (b[0] - buf));
              const dr = Math.abs(b[1] + buf - rx);
              const dt = Math.abs(ry - (b[2] - buf));
              const db = Math.abs(b[3] + buf - ry);
              const mn = Math.min(dl, dr, dt, db);
              if (mn === dl) rx = b[0] - buf;
              else if (mn === dr) rx = b[1] + buf;
              else if (mn === dt) ry = b[2] - buf;
              else ry = b[3] + buf;
            }
          }
        }
        return [clamp(rx, -0.96, 0.96), clamp(ry, -0.96, 0.96)];
      }

      function randf() {
        rngState = (Math.imul(rngState, 1664525) + 1013904223) >>> 0;
        return rngState / 4294967296;
      }

      function clamp(v, lo, hi) {
        return v < lo ? lo : (v > hi ? hi : v);
      }

      function wrapAngle(a) {
        while (a > Math.PI) a -= Math.PI * 2;
        while (a < -Math.PI) a += Math.PI * 2;
        return a;
      }

      function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
      function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
      function cross(a, b) {
        return [
          a[1] * b[2] - a[2] * b[1],
          a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0]
        ];
      }
      function norm(v) {
        const l = Math.hypot(v[0], v[1], v[2]) || 1;
        return [v[0] / l, v[1] / l, v[2] / l];
      }

      function rayAABB(ox, oy, oz, dx, dy, dz, b) {
        let tmin = -Infinity;
        let tmax = Infinity;
        const coords = [
          [ox, dx, b[0], b[1]],
          [oy, dy, b[2], b[3]],
          [oz, dz, b[4], b[5]]
        ];
        for (const [o, d, bmin, bmax] of coords) {
          if (Math.abs(d) < 1e-8) {
            if (o < bmin || o > bmax) return Infinity;
          } else {
            let t1 = (bmin - o) / d;
            let t2 = (bmax - o) / d;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
            if (t1 > tmin) tmin = t1;
            if (t2 < tmax) tmax = t2;
            if (tmin > tmax) return Infinity;
          }
        }
        return tmin > 0.01 ? tmin : (tmax > 0.01 ? tmax : Infinity);
      }

      function castScanBatch(nRays, sweepBase) {
        const sz = 0.25;
        let localMin = Infinity;
        for (let k = 0; k < nRays; k++) {
          scanParam += 1;
          const u = scanParam;
          // Livox-style non-repetitive rosette sweep + wide -42..+32 deg vertical FOV + jitter
          const az = (u * 2.399963 + 0.88 * Math.sin(u * 0.037) + sweepBase) + (randf() - 0.5) * 0.016;
          const elDeg = -42 + 74 * (0.5 + 0.5 * Math.sin(u * 0.089 + 1.35 * Math.sin(u * 0.019))) + (randf() - 0.5) * 1.1;
          const elev = elDeg * Math.PI / 180;
          const ce = Math.cos(elev);
          const se = Math.sin(elev);
          const dx = ce * Math.cos(az);
          const dy = ce * Math.sin(az);
          const dz = se;

          let bestT = Infinity;
          let hitBoxIdx = 255;
          for (let bi = 0; bi < boxes.length; bi++) {
            const tB = rayAABB(robX, robY, sz, dx, dy, dz, boxes[bi]);
            if (tB < bestT) {
              bestT = tB;
              hitBoxIdx = bi;
            }
          }
          if (dz < -0.015) {
            const tG = -sz / dz;
            if (tG > 0.08 && tG < bestT) {
              const gx = robX + dx * tG;
              const gy = robY + dy * tG;
              if (Math.abs(gx) <= 1.20 && Math.abs(gy) <= 1.20 && !pointInsideAnyBox(gx, gy, 0.01)) {
                bestT = tG;
                hitBoxIdx = 255;
              }
            }
          }
          if (isFinite(bestT) && bestT < 2.6) {
            if (hitBoxIdx < boxes.length && bestT < localMin) localMin = bestT;
            const outT = hitBoxIdx < boxes.length
              ? Math.max(0.05, bestT - 0.004 - randf() * 0.004)
              : Math.max(0.05, bestT + (randf() - 0.5) * 0.012);
            const hx = robX + dx * outT;
            const hy = robY + dy * outT;
            if (hitBoxIdx === 255 && pointInsideAnyBox(hx, hy, 0.005)) continue;
            ptX[ptHead] = hx;
            ptY[ptHead] = hy;
            ptZ[ptHead] = hitBoxIdx === 255 ? 0.002 : clamp(sz + dz * outT, 0.004, 0.95);
            ptBox[ptHead] = hitBoxIdx;
            ptWriteTotal += 1;
            ptStamp[ptHead] = ptWriteTotal;
            ptHead = (ptHead + 1) % MAX_PTS;
            if (ptCount < MAX_PTS) ptCount += 1;
          }
        }
        if (isFinite(localMin)) {
          minRangeSmooth += (localMin - minRangeSmooth) * 0.25;
        }
      }

      function spawnNextZone(ax, ay) {
        for (let attempt = 0; attempt < 24; attempt++) {
          const r = 0.48 + randf() * 0.28;
          const a = randf() * Math.PI * 2;
          const nx = Math.cos(a) * r;
          const ny = Math.sin(a) * r;
          if (Math.hypot(nx - ax, ny - ay) >= 0.58) {
            zone.x = nx;
            zone.y = ny;
            zone.yaw = (randf() - 0.5) * 1.6;
            return;
          }
        }
        const oppA = Math.atan2(-ay, -ax) + 0.35;
        zone.x = Math.cos(oppA) * 0.60;
        zone.y = Math.sin(oppA) * 0.60;
        zone.yaw = -cube.yaw;
      }

      function solve6DOF(tx, ty, tz, targetYaw) {
        let wx = tx;
        let wy = ty;
        let wz = tz + Lw;
        let r = Math.hypot(wx, wy);
        if (r < 0.16) {
          const a = r > 1e-4 ? Math.atan2(wy, wx) : q0;
          wx = Math.cos(a) * 0.16;
          wy = Math.sin(a) * 0.16;
          r = 0.16;
        }
        let dz = wz - H0;
        let dist = Math.hypot(r, dz);
        const minD = Math.abs(L1 - L2) + 0.08;
        const maxD = L1 + L2 - 0.03;
        if (dist < minD) {
          const k = minD / (dist || 1);
          r *= k; dz *= k;
          const a = Math.atan2(wy, wx);
          wx = Math.cos(a) * r;
          wy = Math.sin(a) * r;
          wz = H0 + dz;
          dist = minD;
        } else if (dist > maxD) {
          const k = maxD / dist;
          r *= k; dz *= k;
          const a = Math.atan2(wy, wx);
          wx = Math.cos(a) * r;
          wy = Math.sin(a) * r;
          wz = H0 + dz;
          dist = maxD;
        }

        const tq0 = Math.atan2(wy, wx);
        const cos2 = clamp((dist * dist - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
        const tq2 = -Math.acos(cos2);
        const tq1 = Math.atan2(dz, r) - Math.atan2(L2 * Math.sin(tq2), L1 + L2 * Math.cos(tq2));
        const tq3 = -Math.PI / 2 - (tq1 + tq2);
        const tq4 = wrapAngle(-tq0 * 0.5);
        const tq5 = wrapAngle(targetYaw - tq0);
        return [tq0, tq1, tq2, tq3, tq4, tq5];
      }

      function completePlace(px, py, pyaw, onZone) {
        cube.x = px;
        cube.y = py;
        cube.z = cubeHalf;
        cube.yaw = pyaw;
        carrying = false;
        if (onZone) {
          pnpScore += 1;
          pulse.active = true;
          pulse.x = zone.x;
          pulse.y = zone.y;
          pulse.t = 0;
          spawnNextZone(cube.x, cube.y);
        }
      }

      // Pre-warm dense 3D LiDAR buffer only when this viewport defaults to LiDAR
      if (mode === 'lidar') castScanBatch(3200, 0);

      function resize() {
        if (!canvas.isConnected) return;
        const rect = canvas.parentElement.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
        if (Math.abs(rect.width - W) < 0.5 && Math.abs(rect.height - H) < 0.5 && nextDpr === dpr) return;
        W = rect.width;
        H = rect.height;
        dpr = nextDpr;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }

      if (typeof ResizeObserver !== 'undefined') {
        let rafPending = false;
        const ro = new ResizeObserver(() => {
          if (rafPending) return;
          rafPending = true;
          requestAnimationFrame(() => {
            rafPending = false;
            resize();
          });
        });
        ro.observe(canvas.parentElement);
      } else {
        window.addEventListener('resize', resize);
      }
      resize();

      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.vpMode === 'lidar' ? 'lidar' : 'ik';
          modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          if (sysEl) sysEl.textContent = mode === 'ik' ? 'SYS // 6-DOF PNP' : 'SYS // LIDAR-3D';
          trail.length = 0;
          if (mode === 'lidar' && ptCount < 3000) castScanBatch(3200, 0);
          if (reducedMotionQuery.matches) drawFrame(performance.now());
        });
      });

      function setHover(e) {
        const r = canvas.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        pointerX = clamp((e.clientX - r.left) / r.width, 0.04, 0.96);
        pointerY = clamp((e.clientY - r.top) / r.height, 0.04, 0.96);
        pointerActive = true;
        if (mode === 'ik' && !userControl) {
          userControl = true;
          manualDip = -1;
        }
      }

      canvas.addEventListener('pointerdown', (e) => {
        isDragging = true;
        dragMoved = false;
        downX = e.clientX;
        downY = e.clientY;
        startYaw = camYaw;
        startPitch = camPitch;
        setHover(e);
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      });

      canvas.addEventListener('pointermove', (e) => {
        if (isDragging) {
          const dx = e.clientX - downX;
          const dy = e.clientY - downY;
          if (Math.hypot(dx, dy) > 4) dragMoved = true;
          if (dragMoved) {
            camYaw = startYaw - dx * 0.008;
            camPitch = clamp(startPitch + dy * 0.007, 0.14, 1.28);
          }
        } else {
          setHover(e);
        }
        if (reducedMotionQuery.matches) drawFrame(performance.now());
      });

      function endPointer(e) {
        if (isDragging && !dragMoved && mode === 'ik') {
          const cam = makeCamera();
          const dir = cam.screenRay(pointerX, pointerY);
          let clickX = carrying ? zone.x : cube.x;
          let clickY = carrying ? zone.y : cube.y;
          if (Math.abs(dir[2]) > 0.04) {
            const tG = (0.06 - cam.pos[2]) / dir[2];
            if (tG > 0.1) {
              clickX = cam.pos[0] + dir[0] * tG;
              clickY = cam.pos[1] + dir[1] * tG;
            }
          }
          const cr = Math.hypot(clickX, clickY);
          if (cr < 0.28) {
            const k = 0.28 / (cr || 1);
            clickX *= k; clickY *= k;
          } else if (cr > 0.86) {
            const k = 0.86 / cr;
            clickX *= k; clickY *= k;
          }

          if (reducedMotionQuery.matches) {
            if (!carrying && Math.hypot(clickX - cube.x, clickY - cube.y) < 0.20) {
              carrying = true;
              jawOpen = 0;
              gripYaw = cube.yaw;
            } else if (carrying) {
              const hitZone = Math.hypot(clickX - zone.x, clickY - zone.y) < 0.22;
              completePlace(hitZone ? zone.x : clickX, hitZone ? zone.y : clickY, hitZone ? zone.yaw : gripYaw, hitZone);
              jawOpen = 1;
            }
          } else if (manualDip < 0) {
            manualDip = 0;
            manualDipActed = false;
            manualDipX = clickX;
            manualDipY = clickY;
          }
        }
        isDragging = false;
        if (e && e.pointerId !== undefined) {
          try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        if (reducedMotionQuery.matches) drawFrame(performance.now());
      }

      canvas.addEventListener('pointerup', endPointer);
      canvas.addEventListener('pointercancel', endPointer);
      canvas.addEventListener('pointerleave', () => {
        if (!isDragging) {
          pointerActive = false;
          if (mode === 'ik' && userControl && manualDip < 0) {
            userControl = false;
            autoStage = carrying ? 'transit' : 'approach';
            autoTimer = 0;
            autoStartPos = [
              (L1 * Math.cos(q1) + L2 * Math.cos(q1 + q2) + Lw * Math.cos(q1 + q2 + q3)) * Math.cos(q0),
              (L1 * Math.cos(q1) + L2 * Math.cos(q1 + q2) + Lw * Math.cos(q1 + q2 + q3)) * Math.sin(q0),
              H0 + L1 * Math.sin(q1) + L2 * Math.sin(q1 + q2) + Lw * Math.sin(q1 + q2 + q3)
            ];
            autoStartYaw = gripYaw;
          }
        }
      });

      function makeCamera() {
        const targetZ = mode === 'ik' ? 0.34 : 0.14;
        const target = [0, 0, targetZ];
        const cp = Math.cos(camPitch);
        const sp = Math.sin(camPitch);
        const pos = [
          camDist * cp * Math.cos(camYaw),
          camDist * cp * Math.sin(camYaw),
          targetZ + camDist * sp
        ];
        const fwd = norm(sub(target, pos));
        const right = norm(cross(fwd, [0, 0, 1]));
        const up = cross(right, fwd);
        const fov = Math.min(W, H) * 0.98;
        const cx0 = W * 0.50;
        const cy0 = H * 0.54;

        function project(p) {
          const d = sub(p, pos);
          const vx = dot(d, right);
          const vy = dot(d, up);
          const vz = dot(d, fwd);
          if (vz <= 0.12) return null;
          const sc = fov / vz;
          return { x: cx0 + vx * sc, y: cy0 - vy * sc, z: vz, s: sc };
        }

        function screenRay(nx, ny) {
          const rx = (nx * W - cx0) / fov;
          const ry = (cy0 - ny * H) / fov;
          return norm([
            fwd[0] + right[0] * rx + up[0] * ry,
            fwd[1] + right[1] * rx + up[1] * ry,
            fwd[2] + right[2] * rx + up[2] * ry
          ]);
        }

        return { pos, fwd, right, up, project, screenRay };
      }

      function drawSeg3D(cam, p1, p2, color, width, alpha, dash) {
        const a = cam.project(p1);
        const b = cam.project(p2);
        if (!a || !b) return;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (alpha !== undefined) ctx.globalAlpha = alpha;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }

      function drawSolidBox3D(cam, b, surface, ink, strokeCol, lineW, edgeAlpha) {
        const [x0, x1, y0, y1, z0, z1] = b;
        const pts = [
          [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
          [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
        ];
        const proj = pts.map((p) => cam.project(p));
        if (proj.some((p) => !p)) return;

        const faces = [
          { idx: [4, 5, 6, 7], n: [0, 0, 1], shade: 0.03 },
          { idx: [0, 3, 2, 1], n: [0, 0, -1], shade: 0.12 },
          { idx: [1, 2, 6, 5], n: [1, 0, 0], shade: 0.07 },
          { idx: [3, 0, 4, 7], n: [-1, 0, 0], shade: 0.11 },
          { idx: [2, 3, 7, 6], n: [0, 1, 0], shade: 0.09 },
          { idx: [0, 1, 5, 4], n: [0, -1, 0], shade: 0.05 }
        ];

        const visEdges = [];
        for (const f of faces) {
          let fx = 0, fy = 0, fz = 0;
          for (const id of f.idx) {
            fx += pts[id][0]; fy += pts[id][1]; fz += pts[id][2];
          }
          if (dot(f.n, sub(cam.pos, [fx * 0.25, fy * 0.25, fz * 0.25])) <= 0) continue;

          ctx.beginPath();
          ctx.moveTo(proj[f.idx[0]].x, proj[f.idx[0]].y);
          for (let i = 1; i < 4; i++) ctx.lineTo(proj[f.idx[i]].x, proj[f.idx[i]].y);
          ctx.closePath();
          ctx.fillStyle = surface;
          ctx.fill();
          ctx.save();
          ctx.globalAlpha = f.shade;
          ctx.fillStyle = ink;
          ctx.fill();
          ctx.restore();

          for (let i = 0; i < 4; i++) {
            visEdges.push([f.idx[i], f.idx[(i + 1) % 4]]);
          }
        }

        ctx.save();
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = lineW;
        ctx.lineJoin = 'round';
        ctx.globalAlpha = edgeAlpha;
        ctx.beginPath();
        for (const [u, v] of visEdges) {
          ctx.moveTo(proj[u].x, proj[u].y);
          ctx.lineTo(proj[v].x, proj[v].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      function sortSolidsBackToFront(solids, camPos) {
        const n = solids.length;
        const adj = Array.from({ length: n }, () => []);
        const indeg = new Array(n).fill(0);
        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            let iBeforeJ = false;
            let jBeforeI = false;
            for (let k = 0; k < 3; k++) {
              const uMin = solids[i].b[k * 2];
              const uMax = solids[i].b[k * 2 + 1];
              const vMin = solids[j].b[k * 2];
              const vMax = solids[j].b[k * 2 + 1];
              if (uMax <= vMin + 1e-5) {
                if (camPos[k] >= vMin - 1e-5) iBeforeJ = true;
                if (camPos[k] <= uMax + 1e-5) jBeforeI = true;
              } else if (vMax <= uMin + 1e-5) {
                if (camPos[k] >= uMin - 1e-5) jBeforeI = true;
                if (camPos[k] <= vMax + 1e-5) iBeforeJ = true;
              }
            }
            if (iBeforeJ && !jBeforeI) {
              adj[i].push(j);
              indeg[j] += 1;
            } else if (jBeforeI && !iBeforeJ) {
              adj[j].push(i);
              indeg[i] += 1;
            }
          }
        }
        const dist2 = solids.map((s) => {
          const cx = (s.b[0] + s.b[1]) * 0.5 - camPos[0];
          const cy = (s.b[2] + s.b[3]) * 0.5 - camPos[1];
          const cz = (s.b[4] + s.b[5]) * 0.5 - camPos[2];
          return cx * cx + cy * cy + cz * cz;
        });
        const used = new Array(n).fill(false);
        const order = [];
        for (let step = 0; step < n; step++) {
          let pick = -1;
          for (let i = 0; i < n; i++) {
            if (!used[i] && indeg[i] === 0 && (pick < 0 || dist2[i] > dist2[pick])) pick = i;
          }
          if (pick < 0) {
            for (let i = 0; i < n; i++) {
              if (!used[i] && (pick < 0 || dist2[i] > dist2[pick])) pick = i;
            }
          }
          used[pick] = true;
          order.push(solids[pick]);
          for (const nxt of adj[pick]) indeg[nxt] -= 1;
        }
        return order;
      }

      function drawCube3D(cam, cx, cy, cz, yaw, h, surface, ink, accent) {
        const cyw = Math.cos(yaw);
        const syw = Math.sin(yaw);
        const local = [
          [-h, -h, -h], [ h, -h, -h], [ h,  h, -h], [-h,  h, -h],
          [-h, -h,  h], [ h, -h,  h], [ h,  h,  h], [-h,  h,  h]
        ];
        const world = local.map(([lx, ly, lz]) => [
          cx + lx * cyw - ly * syw,
          cy + lx * syw + ly * cyw,
          cz + lz
        ]);
        const proj = world.map((w) => cam.project(w));
        if (proj.some((p) => !p)) return;

        const faces = [
          { idx: [4, 5, 6, 7], n: [0, 0, 1], tint: 0.24 },
          { idx: [0, 3, 2, 1], n: [0, 0, -1], tint: 0.06 },
          { idx: [1, 2, 6, 5], n: [cyw, syw, 0], tint: 0.14 },
          { idx: [3, 0, 4, 7], n: [-cyw, -syw, 0], tint: 0.10 },
          { idx: [2, 3, 7, 6], n: [-syw, cyw, 0], tint: 0.16 },
          { idx: [0, 1, 5, 4], n: [syw, -cyw, 0], tint: 0.08 }
        ];

        const vis = [];
        for (const f of faces) {
          let fx = 0, fy = 0, fz = 0, vz = 0;
          for (const id of f.idx) {
            fx += world[id][0]; fy += world[id][1]; fz += world[id][2];
            vz += proj[id].z;
          }
          const viewVec = sub(cam.pos, [fx * 0.25, fy * 0.25, fz * 0.25]);
          if (dot(f.n, viewVec) > 0) {
            vis.push({ idx: f.idx, tint: f.tint, z: vz * 0.25, isTop: f.n[2] > 0.5 });
          }
        }
        vis.sort((a, b) => b.z - a.z);

        for (const f of vis) {
          ctx.beginPath();
          ctx.moveTo(proj[f.idx[0]].x, proj[f.idx[0]].y);
          for (let i = 1; i < 4; i++) ctx.lineTo(proj[f.idx[i]].x, proj[f.idx[i]].y);
          ctx.closePath();
          ctx.fillStyle = surface;
          ctx.fill();
          ctx.save();
          ctx.globalAlpha = f.tint;
          ctx.fillStyle = accent;
          ctx.fill();
          ctx.restore();
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          if (f.isTop) {
            drawSeg3D(cam, world[4], world[6], accent, 1.1, 0.72);
            drawSeg3D(cam, world[5], world[7], accent, 1.1, 0.72);
          }
        }
      }

      function drawDropZone(cam, zx, zy, yaw, accent, ruleStrong) {
        const h = 0.092;
        const c = Math.cos(yaw);
        const s = Math.sin(yaw);
        const corners = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([lx, ly]) => [
          zx + lx * c - ly * s,
          zy + lx * s + ly * c,
          0.003
        ]);
        const p = corners.map((pt) => cam.project(pt));
        if (p.every(Boolean)) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(p[0].x, p[0].y);
          for (let i = 1; i < 4; i++) ctx.lineTo(p[i].x, p[i].y);
          ctx.closePath();
          ctx.globalAlpha = 0.08;
          ctx.fillStyle = accent;
          ctx.fill();
          ctx.restore();
        }
        for (let i = 0; i < 4; i++) {
          drawSeg3D(cam, corners[i], corners[(i + 1) % 4], accent, 1.5, 0.88, [4, 4]);
        }
        const tk = 0.025;
        drawSeg3D(cam, [zx - tk, zy, 0.004], [zx + tk, zy, 0.004], ruleStrong, 1.2, 0.85);
        drawSeg3D(cam, [zx, zy - tk, 0.004], [zx, zy + tk, 0.004], ruleStrong, 1.2, 0.85);
      }

      function drawFloorAndAxes(cam, ruleStrong, ink3, accent) {
        const gMax = 1.2;
        const step = 0.3;
        for (let g = -gMax; g <= gMax + 1e-4; g += step) {
          const isEdge = Math.abs(Math.abs(g) - gMax) < 0.01;
          const isAxis = Math.abs(g) < 0.01;
          const al = isEdge ? 0.52 : (isAxis ? 0.42 : 0.22);
          drawSeg3D(cam, [-gMax, g, 0], [gMax, g, 0], ruleStrong, 1, al);
          drawSeg3D(cam, [g, -gMax, 0], [g, gMax, 0], ruleStrong, 1, al);
        }
        drawSeg3D(cam, [0, 0, 0], [0.22, 0, 0], accent, 1.5, 0.9);
        drawSeg3D(cam, [0, 0, 0], [0, 0.22, 0], ink3, 1.4, 0.85);
        drawSeg3D(cam, [0, 0, 0], [0, 0, 0.22], ink3, 1.4, 0.85);

        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = ink3;
        for (const [pt, lbl] of [[[0.25, 0, 0], 'X'], [[0, 0.25, 0], 'Y'], [[0, 0, 0.25], 'Z']]) {
          const pr = cam.project(pt);
          if (pr) ctx.fillText(lbl, pr.x + 2, pr.y + 3);
        }
      }

      function drawFrame(ts) {
        const dt = clamp((ts - lastFrameTs) * 0.001, 0.001, 0.05);
        lastFrameTs = ts;

        const cs = getComputedStyle(root);
        const ink = cs.getPropertyValue('--ink').trim() || '#0c0d0f';
        const ink3 = cs.getPropertyValue('--ink-3').trim() || '#6c727f';
        const ruleStrong = cs.getPropertyValue('--rule-strong').trim() || 'rgba(12,13,15,0.26)';
        const accent = cs.getPropertyValue('--accent').trim() || '#ff4d00';
        const surface = cs.getPropertyValue('--surface').trim() || '#ffffff';

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        // Corner registration ticks
        ctx.strokeStyle = ruleStrong;
        ctx.lineWidth = 1;
        const m = 10;
        const tk = 8;
        ctx.beginPath();
        ctx.moveTo(m, m + tk); ctx.lineTo(m, m); ctx.lineTo(m + tk, m);
        ctx.moveTo(W - m - tk, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + tk);
        ctx.moveTo(m, H - m - tk); ctx.lineTo(m, H - m); ctx.lineTo(m + tk, H - m);
        ctx.moveTo(W - m - tk, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - tk);
        ctx.stroke();

        const cam = makeCamera();
        drawFloorAndAxes(cam, ruleStrong, ink3, accent);
        const tSec = ts * 0.001;

        if (mode === 'ik') {
          let tx = 0.50;
          let ty = 0.16;
          let tz = 0.34;
          let jawTarget = carrying ? 0 : 1;
          let targetYaw = carrying ? zone.yaw : cube.yaw;

          const smooth = (u) => u * u * (3 - 2 * u);

          if (!userControl && !reducedMotionQuery.matches) {
            const durations = {
              approach: 0.72,
              descend: 0.48,
              grasp: 0.24,
              lift: 0.46,
              transit: 0.88,
              lower: 0.48,
              release: 0.24,
              retreat: 0.44
            };
            autoTimer += dt;
            const dur = durations[autoStage] || 0.5;
            const u = smooth(clamp(autoTimer / dur, 0, 1));

            if (autoStage === 'approach') {
              tx = autoStartPos[0] + (cube.x - autoStartPos[0]) * u;
              ty = autoStartPos[1] + (cube.y - autoStartPos[1]) * u;
              tz = autoStartPos[2] + (0.32 - autoStartPos[2]) * u;
              jawTarget = 1;
              targetYaw = autoStartYaw + wrapAngle(cube.yaw - autoStartYaw) * u;
              if (autoTimer >= dur) { autoStage = 'descend'; autoTimer = 0; }
            } else if (autoStage === 'descend') {
              tx = cube.x;
              ty = cube.y;
              tz = 0.32 + (cubeHalf + 0.004 - 0.32) * u;
              jawTarget = 1;
              targetYaw = cube.yaw;
              if (autoTimer >= dur) { autoStage = 'grasp'; autoTimer = 0; }
            } else if (autoStage === 'grasp') {
              tx = cube.x;
              ty = cube.y;
              tz = cubeHalf;
              jawTarget = 0;
              targetYaw = cube.yaw;
              if (autoTimer >= dur * 0.55) carrying = true;
              if (autoTimer >= dur) {
                autoStage = 'lift';
                autoTimer = 0;
                autoStartPos = [cube.x, cube.y, cubeHalf];
              }
            } else if (autoStage === 'lift') {
              tx = cube.x;
              ty = cube.y;
              tz = cubeHalf + (0.38 - cubeHalf) * u;
              jawTarget = 0;
              targetYaw = cube.yaw;
              if (autoTimer >= dur) {
                autoStage = 'transit';
                autoTimer = 0;
                autoStartPos = [cube.x, cube.y, 0.38];
                autoStartYaw = cube.yaw;
              }
            } else if (autoStage === 'transit') {
              tx = autoStartPos[0] + (zone.x - autoStartPos[0]) * u;
              ty = autoStartPos[1] + (zone.y - autoStartPos[1]) * u;
              tz = 0.38 + Math.sin(u * Math.PI) * 0.11;
              jawTarget = 0;
              targetYaw = autoStartYaw + wrapAngle(zone.yaw - autoStartYaw) * u;
              if (autoTimer >= dur) { autoStage = 'lower'; autoTimer = 0; }
            } else if (autoStage === 'lower') {
              tx = zone.x;
              ty = zone.y;
              tz = 0.38 + (cubeHalf - 0.38) * u;
              jawTarget = 0;
              targetYaw = zone.yaw;
              if (autoTimer >= dur) { autoStage = 'release'; autoTimer = 0; }
            } else if (autoStage === 'release') {
              tx = zone.x;
              ty = zone.y;
              tz = cubeHalf;
              jawTarget = 1;
              targetYaw = zone.yaw;
              if (carrying && autoTimer >= dur * 0.35) {
                completePlace(zone.x, zone.y, zone.yaw, true);
              }
              if (autoTimer >= dur) {
                autoStage = 'retreat';
                autoTimer = 0;
                autoStartPos = [zone.x, zone.y, cubeHalf];
                autoStartYaw = zone.yaw;
              }
            } else {
              tx = autoStartPos[0];
              ty = autoStartPos[1];
              tz = cubeHalf + (0.34 - cubeHalf) * u;
              jawTarget = 1;
              targetYaw = autoStartYaw;
              if (autoTimer >= dur) {
                autoStage = 'approach';
                autoTimer = 0;
                autoStartPos = [tx, ty, tz];
                autoStartYaw = targetYaw;
              }
            }
          } else if (userControl) {
            if (manualDip >= 0) {
              manualDip += dt;
              const halfT = 0.25;
              const u = smooth(clamp(manualDip < halfT ? manualDip / halfT : 1 - (manualDip - halfT) / halfT, 0, 1));
              tx = manualDipX;
              ty = manualDipY;
              tz = 0.30 + (cubeHalf - 0.30) * u;
              if (!manualDipActed && manualDip >= halfT) {
                manualDipActed = true;
                if (!carrying) {
                  if (Math.hypot(manualDipX - cube.x, manualDipY - cube.y) < 0.19) {
                    carrying = true;
                    jawTarget = 0;
                    gripYaw = cube.yaw;
                  }
                } else {
                  const hitZone = Math.hypot(manualDipX - zone.x, manualDipY - zone.y) < 0.20;
                  completePlace(hitZone ? zone.x : manualDipX, hitZone ? zone.y : manualDipY, hitZone ? zone.yaw : gripYaw, hitZone);
                }
              }
              if (manualDip >= halfT * 2) manualDip = -1;
              targetYaw = carrying ? zone.yaw : cube.yaw;
              jawTarget = carrying ? 0 : (manualDip < halfT ? 1 : 0);
            } else if (pointerActive) {
              const dir = cam.screenRay(pointerX, pointerY);
              if (Math.abs(dir[2]) > 0.04) {
                const tHit = (0.06 - cam.pos[2]) / dir[2];
                if (tHit > 0.1) {
                  tx = cam.pos[0] + dir[0] * tHit;
                  ty = cam.pos[1] + dir[1] * tHit;
                }
              }
              const rAim = Math.hypot(tx, ty);
              if (rAim < 0.26) {
                const k = 0.26 / (rAim || 1);
                tx *= k; ty *= k;
              } else if (rAim > 0.88) {
                const k = 0.88 / rAim;
                tx *= k; ty *= k;
              }
              tz = carrying ? 0.32 : 0.28;
              jawTarget = carrying ? 0 : 1;
              targetYaw = carrying ? zone.yaw : cube.yaw;
            }
          } else {
            // Reduced motion static showcase pose
            tx = 0.56; ty = -0.26; tz = 0.32;
            jawTarget = 1;
            targetYaw = cube.yaw;
          }

          const [tq0, tq1, tq2, tq3, tq4, tq5] = solve6DOF(tx, ty, tz, targetYaw);
          if (reducedMotionQuery.matches) {
            q0 = tq0; q1 = tq1; q2 = tq2; q3 = tq3; q4 = tq4; q5 = tq5;
            jawOpen = jawTarget;
            gripYaw = targetYaw;
          } else {
            const blend = 0.22;
            q0 = wrapAngle(q0 + wrapAngle(tq0 - q0) * blend);
            q1 += wrapAngle(tq1 - q1) * blend;
            q2 += wrapAngle(tq2 - q2) * blend;
            q3 += wrapAngle(tq3 - q3) * blend;
            q4 += wrapAngle(tq4 - q4) * blend;
            q5 += wrapAngle(tq5 - q5) * blend;
            jawOpen += (jawTarget - jawOpen) * 0.28;
            gripYaw = wrapAngle(q0 + q5);
          }

          // 6-DOF Forward Kinematics
          const c0 = Math.cos(q0);
          const s0 = Math.sin(q0);
          const base0 = [0, 0, 0];
          const shoulder = [0, 0, H0];
          const r1 = L1 * Math.cos(q1);
          const elbow = [r1 * c0, r1 * s0, H0 + L1 * Math.sin(q1)];
          const r2 = r1 + L2 * Math.cos(q1 + q2);
          const wc = [r2 * c0, r2 * s0, H0 + L1 * Math.sin(q1) + L2 * Math.sin(q1 + q2)];
          const a3 = q1 + q2 + q3;
          const dirW = [Math.cos(a3) * c0, Math.cos(a3) * s0, Math.sin(a3)];
          const flange = [wc[0] + dirW[0] * 0.085, wc[1] + dirW[1] * 0.085, wc[2] + dirW[2] * 0.085];
          const ee = [wc[0] + dirW[0] * Lw, wc[1] + dirW[1] * Lw, wc[2] + dirW[2] * Lw];

          if (carrying) {
            cube.x = ee[0];
            cube.y = ee[1];
            cube.z = Math.max(cubeHalf, ee[2]);
            cube.yaw = gripYaw;
          }

          trail.push(ee);
          if (trail.length > 22) trail.shift();

          // Drop zone & placement confirmation pulse on floor
          drawDropZone(cam, zone.x, zone.y, zone.yaw, accent, ruleStrong);
          if (pulse.active) {
            pulse.t += dt;
            const prog = pulse.t / 0.55;
            if (prog >= 1) {
              pulse.active = false;
            } else {
              const rad = 0.07 + prog * 0.16;
              const segs = 16;
              for (let i = 0; i < segs; i++) {
                const a1 = (i / segs) * Math.PI * 2;
                const a2 = ((i + 1) / segs) * Math.PI * 2;
                drawSeg3D(cam, [pulse.x + Math.cos(a1) * rad, pulse.y + Math.sin(a1) * rad, 0.004], [pulse.x + Math.cos(a2) * rad, pulse.y + Math.sin(a2) * rad, 0.004], accent, 1.6, 1 - prog);
              }
            }
          }

          // Vertical ground shadow drop-line & ground aiming reticle
          drawSeg3D(cam, ee, [ee[0], ee[1], 0], ruleStrong, 1, 0.72, [3, 4]);
          const eeGround = cam.project([ee[0], ee[1], 0]);
          if (eeGround) {
            ctx.strokeStyle = accent;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(eeGround.x, eeGround.y, 4.5, 0, Math.PI * 2);
            ctx.stroke();
          }

          // 3D EE trail
          for (let i = 1; i < trail.length; i++) {
            drawSeg3D(cam, trail[i - 1], trail[i], accent, 1.4, (i / trail.length) * 0.42);
          }

          // 3D Base pedestal ring
          const basePts = [];
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + q0;
            basePts.push([0.14 * Math.cos(a), 0.14 * Math.sin(a), 0.01]);
          }
          for (let i = 0; i < 8; i++) {
            drawSeg3D(cam, basePts[i], basePts[(i + 1) % 8], ink, 1.6, 0.85);
          }

          // Compute gripper jaw geometry rotated by flange yaw (q0 + q5)
          const sideEE = [-Math.sin(gripYaw), Math.cos(gripYaw), 0];
          const jawHalf = 0.052 + jawOpen * 0.028;
          const jL0 = [flange[0] + sideEE[0] * jawHalf, flange[1] + sideEE[1] * jawHalf, flange[2] + sideEE[2] * jawHalf];
          const jR0 = [flange[0] - sideEE[0] * jawHalf, flange[1] - sideEE[1] * jawHalf, flange[2] - sideEE[2] * jawHalf];
          const jawReach = Lw - 0.085 + 0.036;
          const jL1 = [jL0[0] + dirW[0] * jawReach, jL0[1] + dirW[1] * jawReach, jL0[2] + dirW[2] * jawReach];
          const jR1 = [jR0[0] + dirW[0] * jawReach, jR0[1] + dirW[1] * jawReach, jR0[2] + dirW[2] * jawReach];

          // Depth-sorted 3D render queue (arm segments + cube + parallel jaws)
          const pBase = cam.project(base0);
          const pSh = cam.project(shoulder);
          const pEl = cam.project(elbow);
          const pWc = cam.project(wc);
          const pFl = cam.project(flange);
          const pCube = cam.project([cube.x, cube.y, cube.z]);
          const pJL = cam.project([(jL0[0] + jL1[0]) * 0.5, (jL0[1] + jL1[1]) * 0.5, (jL0[2] + jL1[2]) * 0.5]);
          const pJR = cam.project([(jR0[0] + jR1[0]) * 0.5, (jR0[1] + jR1[1]) * 0.5, (jR0[2] + jR1[2]) * 0.5]);

          const drawItems = [];
          if (pBase && pSh) drawItems.push({ kind: 'seg', a: pBase, b: pSh, w: 0.032, z: (pBase.z + pSh.z) * 0.5 });
          if (pSh && pEl) drawItems.push({ kind: 'seg', a: pSh, b: pEl, w: 0.025, z: (pSh.z + pEl.z) * 0.5 });
          if (pEl && pWc) drawItems.push({ kind: 'seg', a: pEl, b: pWc, w: 0.020, z: (pEl.z + pWc.z) * 0.5 });
          if (pWc && pFl) drawItems.push({ kind: 'seg', a: pWc, b: pFl, w: 0.015, z: (pWc.z + pFl.z) * 0.5 });
          if (pCube) drawItems.push({ kind: 'cube', z: pCube.z });
          if (pJL) drawItems.push({ kind: 'jaw', p0: jL0, p1: jL1, z: pJL.z });
          if (pJR) drawItems.push({ kind: 'jaw', p0: jR0, p1: jR1, z: pJR.z });
          if (pFl) drawItems.push({ kind: 'jawbar', p0: jL0, p1: jR0, z: pFl.z - 0.01 });

          drawItems.sort((u, v) => v.z - u.z);
          ctx.lineCap = 'round';
          for (const it of drawItems) {
            if (it.kind === 'seg') {
              const pxW = Math.max(3.5, it.w * (it.a.s + it.b.s) * 0.5);
              ctx.strokeStyle = ink;
              ctx.lineWidth = pxW;
              ctx.beginPath();
              ctx.moveTo(it.a.x, it.a.y);
              ctx.lineTo(it.b.x, it.b.y);
              ctx.stroke();
            } else if (it.kind === 'cube') {
              drawCube3D(cam, cube.x, cube.y, cube.z, cube.yaw, cubeHalf, surface, ink, accent);
            } else if (it.kind === 'jawbar') {
              drawSeg3D(cam, it.p0, it.p1, ink, 2.2, 0.96);
            } else if (it.kind === 'jaw') {
              drawSeg3D(cam, it.p0, it.p1, ink, 2.4, 0.96);
            }
          }

          // Forearm roll collar marker (J4 visual)
          const rollMid = [(elbow[0] + wc[0]) * 0.5, (elbow[1] + wc[1]) * 0.5, (elbow[2] + wc[2]) * 0.5];
          const cRoll = Math.cos(q4);
          const sRoll = Math.sin(q4);
          const rVec = [(-s0 * cRoll) * 0.032, (c0 * cRoll) * 0.032, sRoll * 0.032];
          drawSeg3D(cam, [rollMid[0] - rVec[0], rollMid[1] - rVec[1], rollMid[2] - rVec[2]], [rollMid[0] + rVec[0], rollMid[1] + rVec[1], rollMid[2] + rVec[2]], accent, 1.8, 0.9);

          // 3D Joints depth-sorted
          const joints = [];
          if (pSh) joints.push({ p: pSh, r: 0.027 * pSh.s });
          if (pEl) joints.push({ p: pEl, r: 0.023 * pEl.s });
          if (pWc) joints.push({ p: pWc, r: 0.018 * pWc.s });
          if (pFl) joints.push({ p: pFl, r: 0.013 * pFl.s });
          joints.sort((u, v) => v.p.z - u.p.z);
          for (const j of joints) {
            const rad = Math.max(3.2, j.r);
            ctx.fillStyle = surface;
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.arc(j.p.x, j.p.y, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(j.p.x, j.p.y, Math.max(1.6, rad * 0.38), 0, Math.PI * 2);
            ctx.fill();
          }

          if (telEl) {
            const fmtD = (rad) => {
              const deg = Math.round(rad * 180 / Math.PI);
              return `${deg >= 0 ? '+' : ''}${deg}°`;
            };
            const gripLbl = carrying ? 'HOLD' : 'OPEN';
            const scoreStr = String(pnpScore).padStart(2, '0');
            telEl.textContent = `J0:${fmtD(q0)} J1:${fmtD(q1)} J2:${fmtD(q2)} J3:${fmtD(q3)} · ${gripLbl} · PNP ${scoreStr}`;
          }
        } else {
          // LIDAR-3D Mode: Dense Organic 3,400-pt Non-Repetitive Rosette Point Cloud
          let targetRx = 0.0;
          let targetRy = 0.0;

          if (pointerActive && !isDragging) {
            const dir = cam.screenRay(pointerX, pointerY);
            if (Math.abs(dir[2]) > 0.04) {
              const tG = -cam.pos[2] / dir[2];
              if (tG > 0.1) {
                targetRx = cam.pos[0] + dir[0] * tG;
                targetRy = cam.pos[1] + dir[1] * tG;
              }
            }
          } else if (!reducedMotionQuery.matches) {
            targetRx = Math.cos(tSec * 0.52) * 0.28;
            targetRy = Math.sin(tSec * 0.82) * 0.26;
          }

          // Enforce physical clearance buffer (> chassis half-diagonal) on BOTH target and smoothed position
          const buf = 0.18;
          [targetRx, targetRy] = pushOutsideBoxes(targetRx, targetRy, buf);

          if (reducedMotionQuery.matches) {
            robX = targetRx; robY = targetRy;
          } else {
            [robX, robY] = pushOutsideBoxes(robX + (targetRx - robX) * 0.16, robY + (targetRy - robY) * 0.16, buf);
            lastSweepAz = tSec * 2.1;
            castScanBatch(220, lastSweepAz);
          }

          const sz = 0.25;
          const robBox = [robX - 0.11, robX + 0.11, robY - 0.09, robY + 0.09, 0.02, 0.16];

          // 1) Draw floor point cloud first (solid boxes rendered later cleanly cover occluded floor regions)
          ctx.fillStyle = ink3;
          const boxBuckets = boxes.map(() => []);
          for (let i = 0; i < ptCount; i++) {
            const bIdx = ptBox[i];
            const px = ptX[i];
            const py = ptY[i];
            const pz = ptZ[i];
            const pr = cam.project([px, py, pz]);
            if (!pr) continue;
            const age = (ptWriteTotal - ptStamp[i]) / MAX_PTS;
            const fade = clamp(1.05 - age * 0.72, 0.22, 1.0);
            if (bIdx >= boxes.length) {
              ctx.globalAlpha = 0.36 * fade;
              const szPx = pr.s > 600 ? 2.1 : 1.7;
              ctx.fillRect(pr.x - szPx * 0.5, pr.y - szPx * 0.5, szPx, szPx);
            } else {
              // Per-point camera-ray visibility test to cull points behind occluding or self-facing boxes
              const vx = px - cam.pos[0];
              const vy = py - cam.pos[1];
              const vz = pz - cam.pos[2];
              const distToP = Math.hypot(vx, vy, vz);
              const invD = distToP > 1e-6 ? 1 / distToP : 1;
              const rdx = vx * invD;
              const rdy = vy * invD;
              const rdz = vz * invD;
              let occluded = false;
              for (let k = 0; k < boxes.length; k++) {
                const tHit = rayAABB(cam.pos[0], cam.pos[1], cam.pos[2], rdx, rdy, rdz, boxes[k]);
                if (tHit < distToP - 0.015) {
                  occluded = true;
                  break;
                }
              }
              if (!occluded) {
                boxBuckets[bIdx].push({ x: pr.x, y: pr.y, s: pr.s, wz: pz, fade });
              }
            }
          }
          ctx.globalAlpha = 1;

          // 2) Topologically sort the 6 obstacle boxes + 1 mobile chassis back-to-front relative to cam.pos
          const solids = boxes.map((b, idx) => ({ kind: 'box', idx, b }));
          solids.push({ kind: 'robot', idx: boxes.length, b: robBox });
          const drawOrder = sortSolidsBackToFront(solids, cam.pos);

          for (const solid of drawOrder) {
            if (solid.kind === 'box') {
              drawSolidBox3D(cam, solid.b, surface, ink, ink, 1.4, 0.85);
              const pts = boxBuckets[solid.idx];
              for (let i = 0; i < pts.length; i++) {
                const p = pts[i];
                const szPx = clamp(0.0082 * p.s, 1.8, 3.3);
                const hNorm = clamp(p.wz / 0.72, 0, 1);
                if (hNorm > 0.76) {
                  ctx.fillStyle = ink;
                  ctx.globalAlpha = 0.78 * p.fade;
                } else if (hNorm > 0.22) {
                  ctx.fillStyle = accent;
                  ctx.globalAlpha = (0.60 + 0.40 * hNorm) * p.fade;
                } else {
                  ctx.fillStyle = accent;
                  ctx.globalAlpha = 0.48 * p.fade;
                }
                ctx.fillRect(p.x - szPx * 0.5, p.y - szPx * 0.5, szPx, szPx);
              }
              ctx.globalAlpha = 1;
            } else {
              // Clipped active laser sweep rays (stop at first hit obstacle wall or floor)
              for (let f = 0; f < 16; f++) {
                const el = (-36 + (f / 15) * 60) * Math.PI / 180;
                const faz = lastSweepAz + (f % 3 - 1) * 0.05;
                const rdx = Math.cos(el) * Math.cos(faz);
                const rdy = Math.cos(el) * Math.sin(faz);
                const rdz = Math.sin(el);
                let bestR = 1.15;
                for (let bi = 0; bi < boxes.length; bi++) {
                  const tB = rayAABB(robX, robY, sz, rdx, rdy, rdz, boxes[bi]);
                  if (tB < bestR) bestR = tB;
                }
                if (rdz < -0.015) {
                  const tG = -sz / rdz;
                  if (tG > 0.05 && tG < bestR) bestR = tG;
                }
                drawSeg3D(
                  cam,
                  [robX, robY, sz],
                  [robX + rdx * bestR, robY + rdy * bestR, Math.max(0.002, sz + rdz * bestR)],
                  accent,
                  0.85,
                  0.14
                );
              }

              drawSolidBox3D(cam, robBox, surface, ink, ink, 1.5, 0.92);
              drawSeg3D(cam, [robX, robY, 0.16], [robX, robY, sz], ink, 2.0, 0.92);

              const pHead = cam.project([robX, robY, sz]);
              if (pHead) {
                ctx.fillStyle = surface;
                ctx.strokeStyle = ink;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.arc(pHead.x, pHead.y, 4.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = accent;
                ctx.beginPath();
                ctx.arc(pHead.x, pHead.y, 2, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          if (telEl) {
            const minS = minRangeSmooth.toFixed(2);
            const yawD = Math.round(((camYaw * 180 / Math.PI) % 360 + 360) % 360);
            const pitD = Math.round(camPitch * 180 / Math.PI);
            telEl.textContent = `PTS ${ptCount} · MIN ${minS} m · ORB ${yawD}°/${pitD}°`;
          }
        }
      }

      function loop(ts) {
        if (!canvas.isConnected) return;
        drawFrame(ts);
        if (!reducedMotionQuery.matches) requestAnimationFrame(loop);
      }

      drawFrame(performance.now());
      if (!reducedMotionQuery.matches) requestAnimationFrame(loop);
    });
  }

  let vernierBound = false;
  let vernierTimer = null;
  function updateVernier() {
    const scale = document.querySelector('.vernier-scale');
    const needle = document.querySelector('.vernier-needle');
    const readout = document.querySelector('.vernier-readout');
    if (!scale || !needle || !readout) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    needle.style.top = `${(pct * 100).toFixed(1)}%`;
    readout.textContent = String(Math.min(99, Math.round(pct * 99))).padStart(2, '0');
  }

  function setupVernier() {
    if (!vernierBound) {
      vernierBound = true;
      window.addEventListener('scroll', () => {
        const scale = document.querySelector('.vernier-scale');
        if (scale) {
          scale.classList.add('is-scrolling');
          clearTimeout(vernierTimer);
          vernierTimer = setTimeout(() => scale.classList.remove('is-scrolling'), 450);
        }
        updateVernier();
      }, { passive: true });
      window.addEventListener('resize', updateVernier);
    }
    updateVernier();
  }

  function setupModelViewers() {
    document.querySelectorAll('[data-model-stage]').forEach((stage) => {
      const viewer = stage.querySelector('model-viewer');
      const resetBtn = stage.querySelector('[data-model-reset]');
      const rotateBtn = stage.querySelector('[data-model-rotate]');
      const modeBtns = [...stage.querySelectorAll('[data-media-mode]')];
      const modelPane = stage.querySelector('[data-model-pane]');
      const photoPane = stage.querySelector('[data-photo-pane]');

      if (viewer && resetBtn) {
        const defaultOrbit = viewer.getAttribute('camera-orbit') || 'auto auto auto';
        const defaultTarget = viewer.getAttribute('camera-target') || 'auto auto auto';
        resetBtn.addEventListener('click', () => {
          viewer.cameraOrbit = defaultOrbit;
          viewer.cameraTarget = defaultTarget;
          if (typeof viewer.jumpCameraToGoal === 'function') viewer.jumpCameraToGoal();
        });
      }

      if (viewer && rotateBtn) {
        rotateBtn.addEventListener('click', () => {
          const active = viewer.hasAttribute('auto-rotate');
          if (active) viewer.removeAttribute('auto-rotate');
          else viewer.setAttribute('auto-rotate', '');
          rotateBtn.setAttribute('aria-pressed', String(!active));
        });
      }

      if (modeBtns.length && modelPane && photoPane) {
        modeBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const mode = btn.dataset.mediaMode;
            modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
            modelPane.hidden = mode !== 'model';
            photoPane.hidden = mode !== 'photo';
          });
        });
      }
    });
  }

  function initContent() {
    setupAccordions();
    setupFilters();
    setupCopy();
    setupScrollSpy();
    setupTimingDemo();
    setupSyncDemo();
    setupModelViewers();
    setupHeroViewport();
    setupVernier();
    updateNavIndicator();
  }

  window.Portfolio = {
    initContent,
    setTheme,
    updateNavIndicator
  };

  setupHeader();
  setupShortcuts();
  initContent();

  if (
    !document.getElementById('preview-pages') &&
    (location.protocol === 'file:' || !('onpageswap' in window)) &&
    !reducedMotionQuery.matches
  ) {
    const main = document.querySelector('.page-main');
    if (main) {
      main.classList.add('entering');
      main.addEventListener('animationend', () => main.classList.remove('entering'), { once: true });
    }
  }
})();
