import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import Lenis from 'lenis';
import Splitting from 'splitting';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

function createCubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(t) - x;
      if (Math.abs(dx) < 1e-5) break;
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

const EASE_EXPO = createCubicBezier(0.16, 1, 0.3, 1);
const EASE_INOUT = createCubicBezier(0.76, 0, 0.24, 1);

export function initSiteMotion(): void {

  document.querySelectorAll<HTMLImageElement>('.shot-bg-img').forEach((img) => {
    const reveal = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(reveal).catch(reveal);
      } else {
        reveal();
      }
    } else {
      img.addEventListener(
        'load',
        () => {
          if (typeof img.decode === 'function') {
            img.decode().then(reveal).catch(reveal);
          } else {
            reveal();
          }
        },
        { once: true }
      );
      img.addEventListener('error', reveal, { once: true });
    }
  });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const s1Title = document.querySelector<HTMLElement>('#s1-title');
  const s1Sub = document.querySelector<HTMLElement>('#s1-sub');
  const heroRoles = [
    'developer',
    'designer',
    'radical',
    'classicist',
    'ships anyway',
    'overthinker',
    'researcher',
  ];
  let heroRoleIdx = 0;
  let roleCycleCall: gsap.core.Tween | null = null;
  let isHeroActive = true;

  if (!prefersReducedMotion) {
    Splitting();

    const openingTl = gsap.timeline({ delay: 0.08 });

    if (s1Title) {
      const heroChars = s1Title.querySelectorAll<HTMLElement>('.char');
      if (heroChars.length > 0) {
        gsap.set(heroChars, {
          yPercent: 108,
          opacity: 0,
          color: 'rgba(242, 239, 233, 0.24)',
        });

        openingTl.to(
          heroChars,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.92,
            stagger: 0.048,
            ease: EASE_EXPO,
          },
          0
        );

        openingTl.to(
          heroChars,
          {
            color: '#d4621a',
            duration: 0.42,
            stagger: 0.068,
            ease: 'power2.out',
          },
          0.16
        );

        openingTl.to(
          heroChars,
          {
            color: '#f2efe9',
            duration: 0.65,
            stagger: 0.045,
            ease: EASE_EXPO,
            clearProps: 'transform,opacity,color',
          },
          0.88
        );
      }
    }

    if (s1Sub) {
      openingTl.to(
        s1Sub,
        {
          duration: 0.95,
          scrambleText: {
            text: heroRoles[0],
            chars: 'lowerCase',
            speed: 0.32,
            revealDelay: 0.08,
          },
        },
        0.3
      );
    }

    openingTl.from(
      '#shot-01 .s1-meta-col > div',
      { y: 12, opacity: 0, duration: 0.5, stagger: 0.08, ease: EASE_EXPO, clearProps: 'transform,opacity' },
      0.45
    );

    const mountSubChars = (text: string) => {
      if (!s1Sub) return;
      s1Sub.innerHTML = '';
      for (const ch of text) {
        const span = document.createElement('span');
        span.className = 's1-ch';
        span.dataset.ch = ch;
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        s1Sub.appendChild(span);
      }
    };

    const morphSubDiff = (nextRole: string, onDone: () => void) => {
      if (!s1Sub) return;
      const existing = Array.from(s1Sub.querySelectorAll<HTMLElement>('.s1-ch:not(.s1-ch-exit)'));
      if (existing.length === 0) {
        mountSubChars(nextRole);
        onDone();
        return;
      }

      const containerLeft = s1Sub.getBoundingClientRect().left;
      const firstX = new Map<HTMLElement, number>();
      existing.forEach((node) => {
        firstX.set(node, node.getBoundingClientRect().left);
      });

      const used = new Set<HTMLElement>();
      const nextNodes: Array<{ node: HTMLElement; isNew: boolean; targetChar: string }> = [];

      Array.from(nextRole).forEach((ch, targetIdx) => {
        let bestMatch: HTMLElement | null = null;
        let bestDist = Infinity;

        existing.forEach((node, oldIdx) => {
          if (used.has(node)) return;
          if (node.dataset.ch === ch) {
            const dist = Math.abs(oldIdx - targetIdx);
            if (dist < bestDist) {
              bestDist = dist;
              bestMatch = node;
            }
          }
        });

        if (bestMatch) {
          used.add(bestMatch);
          nextNodes.push({ node: bestMatch, isNew: false, targetChar: ch });
        } else {
          const span = document.createElement('span');
          span.className = 's1-ch';
          span.dataset.ch = ch;
          span.textContent = ch === ' ' ? '\u00A0' : ch;
          nextNodes.push({ node: span, isNew: true, targetChar: ch });
        }
      });

      const removed = existing.filter((node) => !used.has(node));
      const exitNodes: HTMLElement[] = removed.map((node) => {
        const oldLeft = (firstX.get(node) ?? containerLeft) - containerLeft;
        node.classList.add('s1-ch-exit');
        node.style.left = `${oldLeft}px`;
        return node;
      });

      s1Sub.classList.toggle('is-serif', nextRole === 'ships anyway');
      s1Sub.innerHTML = '';
      nextNodes.forEach(({ node }) => s1Sub.appendChild(node));
      exitNodes.forEach((node) => s1Sub.appendChild(node));

      const tl = gsap.timeline({ onComplete: onDone });

      if (exitNodes.length > 0) {
        tl.to(
          exitNodes,
          {
            y: -8,
            opacity: 0,
            duration: 0.24,
            stagger: 0.015,
            ease: 'power2.in',
            onComplete: () => exitNodes.forEach((n) => n.remove()),
          },
          0
        );
      }

      nextNodes.forEach(({ node, isNew }) => {
        if (isNew) return;
        const oldX = firstX.get(node);
        const newX = node.getBoundingClientRect().left;
        if (typeof oldX === 'number') {
          const dx = oldX - newX;
          if (Math.abs(dx) > 0.5) {
            tl.fromTo(
              node,
              { x: dx },
              { x: 0, duration: 0.56, ease: EASE_INOUT, clearProps: 'transform' },
              0.04
            );
          }
        }
      });

      const addedNodes = nextNodes.filter((item) => item.isNew);
      addedNodes.forEach(({ node, targetChar }, idx) => {
        if (targetChar === ' ') {
          tl.fromTo(node, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.14);
          return;
        }
        tl.fromTo(
          node,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.52,
            ease: EASE_EXPO,
            scrambleText: {
              text: targetChar,
              chars: 'lowerCase',
              speed: 0.45,
              revealDelay: 0.08,
            },
          },
          0.12 + idx * 0.03
        );
      });
    };

    const scheduleNextRole = (delaySec: number) => {
      roleCycleCall?.kill();
      roleCycleCall = gsap.delayedCall(delaySec, () => {
        if (!s1Sub || !isHeroActive || document.hidden) {
          scheduleNextRole(1.2);
          return;
        }
        heroRoleIdx = (heroRoleIdx + 1) % heroRoles.length;
        const nextRole = heroRoles[heroRoleIdx];
        const dwell = nextRole === 'ships anyway' ? 3.0 : 2.3;

        morphSubDiff(nextRole, () => scheduleNextRole(dwell));
      });
    };

    openingTl.call(() => {
      mountSubChars(heroRoles[0]);
      scheduleNextRole(2.2);
    });
  }

  const clockEl = document.querySelector<HTMLElement>('#live-clock');
  if (clockEl) {
    const updateClock = () => {
      const now = new Date();
      const utc9 = new Date(now.getTime() - 9 * 60 * 60 * 1000);
      const hh = String(utc9.getUTCHours()).padStart(2, '0');
      const mm = String(utc9.getUTCMinutes()).padStart(2, '0');
      const ss = String(utc9.getUTCSeconds()).padStart(2, '0');
      clockEl.textContent = `${hh}:${mm}:${ss} UTC-9`;
    };
    updateClock();
    window.setInterval(updateClock, 1000);
  }

  const isFinePointerGlobal = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursorCore = document.querySelector<HTMLElement>('#cursor-core');
  const cursorFrame = document.querySelector<HTMLElement>('#cursor-frame');

  let isPointerLocked = false;
  let spinAngle = 0;
  let scrollIdleTimer = 0;

  const snapRotationUpright = (duration = 0.28) => {
    if (!cursorFrame) return;
    const current = Number(gsap.getProperty(cursorFrame, 'rotation')) || 0;
    let norm = ((current % 90) + 90) % 90;
    if (norm > 45) norm -= 90;
    spinAngle = 0;
    gsap.killTweensOf(cursorFrame, 'rotation');
    gsap.set(cursorFrame, { rotation: norm });
    gsap.to(cursorFrame, { rotation: 0, duration, ease: EASE_EXPO, overwrite: 'auto' });
  };

  if (isFinePointerGlobal && cursorCore && cursorFrame) {
    document.documentElement.classList.add('has-custom-cursor');

    const FREE_SIZE = 32;
    const LOCK_PAD = 4;
    const lockableSelector = 'a[href], button';
    const magneticSelector =
      '#copy-email-btn, .s5-archive, .s6-archive, .hud-dots button';

    const frameX = gsap.quickTo(cursorFrame, 'x', { duration: 0.2, ease: EASE_EXPO });
    const frameY = gsap.quickTo(cursorFrame, 'y', { duration: 0.2, ease: EASE_EXPO });
    const frameW = gsap.quickTo(cursorFrame, 'width', { duration: 0.2, ease: EASE_EXPO });
    const frameH = gsap.quickTo(cursorFrame, 'height', { duration: 0.2, ease: EASE_EXPO });

    let cursorShown = false;
    let mouseX = 0;
    let mouseY = 0;
    let lastCoreX = -9999;
    let lastCoreY = -9999;
    let lockedEl: HTMLElement | null = null;
    let magneticEl: HTMLElement | null = null;

    const releaseMagnetic = () => {
      if (!magneticEl) return;
      gsap.to(magneticEl, { x: 0, y: 0, duration: 0.5, ease: EASE_EXPO, overwrite: 'auto' });
      magneticEl = null;
    };

    const releaseLock = () => {
      releaseMagnetic();
      if (!lockedEl) return;
      lockedEl = null;
      isPointerLocked = false;
      cursorFrame.classList.remove('is-locked');
      frameX(mouseX - FREE_SIZE / 2);
      frameY(mouseY - FREE_SIZE / 2);
      frameW(FREE_SIZE);
      frameH(FREE_SIZE);
    };

    gsap.ticker.add(() => {
      if (!cursorShown) return;

      if (mouseX !== lastCoreX || mouseY !== lastCoreY) {
        lastCoreX = mouseX;
        lastCoreY = mouseY;
        gsap.set(cursorCore, { x: mouseX, y: mouseY });
      }

      const under = document.elementFromPoint(mouseX, mouseY)?.closest<HTMLElement>(lockableSelector) ?? null;

      if (under) {
        const r = under.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          if (lockedEl !== under) {
            if (magneticEl && magneticEl !== under) releaseMagnetic();
            lockedEl = under;
            isPointerLocked = true;
            cursorFrame.classList.add('is-locked');
            snapRotationUpright(0.22);
          }

          if (!prefersReducedMotion && under.matches(magneticSelector)) {
            magneticEl = under;
            const relX = (mouseX - (r.left + r.width / 2)) / Math.max(1, r.width / 2);
            const relY = (mouseY - (r.top + r.height / 2)) / Math.max(1, r.height / 2);
            gsap.to(under, {
              x: Math.max(-5, Math.min(5, relX * 5)),
              y: Math.max(-3, Math.min(3, relY * 3)),
              duration: 0.36,
              ease: EASE_EXPO,
              overwrite: 'auto',
            });
          }

          const liveRect = under.getBoundingClientRect();
          frameX(liveRect.left - LOCK_PAD);
          frameY(liveRect.top - LOCK_PAD);
          frameW(liveRect.width + LOCK_PAD * 2);
          frameH(liveRect.height + LOCK_PAD * 2);
          return;
        }
      }

      if (lockedEl) {
        releaseLock();
      } else {
        frameX(mouseX - FREE_SIZE / 2);
        frameY(mouseY - FREE_SIZE / 2);
      }
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!cursorShown) {
          cursorShown = true;
          gsap.set(cursorFrame, {
            x: mouseX - FREE_SIZE / 2,
            y: mouseY - FREE_SIZE / 2,
            width: FREE_SIZE,
            height: FREE_SIZE,
          });
          cursorCore.classList.add('is-visible');
          cursorFrame.classList.add('is-visible');
        }
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      cursorCore.classList.remove('is-visible');
      cursorFrame.classList.remove('is-visible');
      cursorShown = false;
      releaseLock();
    });

    window.addEventListener('pointerdown', () => {
      gsap.to(cursorCore, { scale: 0.72, duration: 0.14, ease: EASE_EXPO });
    });
    window.addEventListener('pointerup', () => {
      gsap.to(cursorCore, { scale: 1, duration: 0.32, ease: EASE_EXPO });
    });
  }

  let lenis: Lenis | null = null;
  if (!prefersReducedMotion) {
    lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 0.72,
      smoothWheel: true,
    });

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      const rawVel = e.velocity ?? 0;

      if (cursorFrame) {
        if (isPointerLocked) {
          snapRotationUpright(0.22);
        } else if (Math.abs(rawVel) >= 0.15) {
          spinAngle += rawVel * 0.55;
          gsap.to(cursorFrame, { rotation: spinAngle, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
          window.clearTimeout(scrollIdleTimer);
          scrollIdleTimer = window.setTimeout(() => {
            if (!isPointerLocked) snapRotationUpright(0.32);
          }, 120);
        }
      }
    });

    gsap.ticker.add((time) => {
      lenis?.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  const stage = document.querySelector<HTMLElement>('#cinema-stage');
  const hud = document.querySelector<HTMLElement>('#reel-hud');
  const hudPct = document.querySelector<HTMLElement>('#hud-pct');
  const s3Counter = document.querySelector<HTMLElement>('#s3-counter');
  const shots = Array.from(document.querySelectorAll<HTMLElement>('.film-shot'));
  const jumpBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-jump]'));

  let masterTl: gsap.core.Timeline | null = null;

  const shotConfig: Record<string, { bg: 'dark' | 'paper' | 'stone'; surface: 'dark' | 'light' }> = {
    'shot-01': { bg: 'dark', surface: 'dark' },
    'shot-02': { bg: 'paper', surface: 'light' },
    'shot-03': { bg: 'dark', surface: 'dark' },
    'shot-04': { bg: 'stone', surface: 'light' },
    'shot-05': { bg: 'dark', surface: 'dark' },
    'shot-06': { bg: 'paper', surface: 'light' },
    'shot-07': { bg: 'dark', surface: 'dark' },
  };

  if (stage && !prefersReducedMotion) {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 961px)', () => {

      const depthNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
        el,
        factor: Number.parseFloat(el.dataset.depth ?? '0') || 0,
      }));

      const targetOffset = { x: 0, y: 0 };
      const currentOffset = { x: 0, y: 0 };
      const MAX_MOVE_X = 18;
      const MAX_MOVE_Y = 12;
      const LERP = 0.07;
      let isInCut = false;

      const onPointerMove = (e: PointerEvent) => {
        if (isInCut) return;
        const rawX = (e.clientX - window.innerWidth / 2) * 0.045;
        const rawY = (e.clientY - window.innerHeight / 2) * 0.045;
        targetOffset.x = Math.max(-MAX_MOVE_X, Math.min(MAX_MOVE_X, rawX));
        targetOffset.y = Math.max(-MAX_MOVE_Y, Math.min(MAX_MOVE_Y, rawY));
      };

      const updateDepthLerp = () => {
        const tx = isInCut ? 0 : targetOffset.x;
        const ty = isInCut ? 0 : targetOffset.y;
        const dx = tx - currentOffset.x;
        const dy = ty - currentOffset.y;
        if (Math.abs(dx) <= 0.01 && Math.abs(dy) <= 0.01) return;

        currentOffset.x += dx * LERP;
        currentOffset.y += dy * LERP;

        for (let i = 0; i < depthNodes.length; i++) {
          const { el, factor } = depthNodes[i];
          el.style.translate = `${(currentOffset.x * factor).toFixed(2)}px ${(currentOffset.y * factor).toFixed(2)}px`;
        }
      };

      if (isFinePointerGlobal) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        gsap.ticker.add(updateDepthLerp);
      }

      shots.forEach((el, i) => {
        gsap.set(el, { autoAlpha: i === 0 ? 1 : 0 });
      });

      const getShotLines = (sel: string) =>
        gsap.utils.toArray<HTMLElement>(
          `${sel} .swiss-kicker, ${sel} .s1-title, ${sel} .s1-sub, ${sel} .s1-meta-col > div, ` +
          `${sel} .swiss-h2, ${sel} .s2-manifesto, ${sel} .spec-col, ${sel} .s3-note, ${sel} .s3-counter, ` +
          `${sel} .s3-case-active, ${sel} .s4-row, ${sel} .s5-archive, ${sel} .s5-lab-row, ${sel} .s6-row, ${sel} .s6-archive, ` +
          `${sel} .s7-quote-line, ${sel} .s7-prompt, ${sel} .s7-email-row`
        );

      const getShotBg = (sel: string) =>
        gsap.utils.toArray<HTMLElement>(`${sel} .z-backdrop, ${sel} .z-ghost`);

      const words = gsap.utils.toArray<HTMLElement>('#s2-manifesto .word');

      interface CaseData {
        code: string;
        sector: string;
        year: string;
        title: string;
        architecture: string;
        stack: string[];
      }

      const caseStage = document.querySelector<HTMLElement>('#s3-case-stage');
      const morphTitleEl = document.querySelector<HTMLElement>('#s3-morph-title');
      const s3CodeEl = document.querySelector<HTMLElement>('#s3-code');
      const s3SectorEl = document.querySelector<HTMLElement>('#s3-sector');
      const s3CopyEl = document.querySelector<HTMLElement>('#s3-copy');
      const s3StackEl = document.querySelector<HTMLElement>('#s3-stack');

      let caseList: CaseData[] = [];
      try {
        caseList = JSON.parse(caseStage?.dataset.cases ?? '[]') as CaseData[];
      } catch {
        caseList = [];
      }

      let currentCaseIdx = 0;
      let titleMorphTl: gsap.core.Timeline | null = null;
      let supportMorphTl: gsap.core.Timeline | null = null;

      const morphToCase = (nextIdx: number) => {
        if (!morphTitleEl || !caseList[nextIdx] || nextIdx === currentCaseIdx) return;
        const dir = nextIdx > currentCaseIdx ? 1 : -1;
        currentCaseIdx = nextIdx;
        const data = caseList[nextIdx];

        titleMorphTl?.kill();
        supportMorphTl?.kill();

        titleMorphTl = gsap.timeline();
        titleMorphTl
          .to(morphTitleEl, {
            filter: 'blur(3.5px)',
            opacity: 0.55,
            duration: 0.16,
            ease: 'power2.in',
          })
          .to(morphTitleEl, {
            filter: 'blur(0px)',
            opacity: 1,
            duration: 0.72,
            ease: EASE_EXPO,
            scrambleText: {
              text: data.title,
              chars: 'upperCase',
              speed: 0.45,
              revealDelay: 0.14,
            },
            clearProps: 'filter',
          });

        if (s3CodeEl) {
          gsap.killTweensOf(s3CodeEl);
          gsap.to(s3CodeEl, {
            duration: 0.42,
            scrambleText: {
              text: data.code,
              chars: '0123456789—',
              speed: 0.5,
              revealDelay: 0.08,
            },
          });
        }

        const supportEls = [s3SectorEl, s3CopyEl, s3StackEl].filter(Boolean) as HTMLElement[];
        supportMorphTl = gsap.timeline();
        supportMorphTl
          .to(supportEls, {
            opacity: 0,
            y: -10 * dir,
            duration: 0.16,
            ease: 'power2.in',
          })
          .call(() => {
            if (s3SectorEl) s3SectorEl.textContent = `${data.sector} · ${data.year}`;
            if (s3CopyEl) s3CopyEl.textContent = data.architecture;
            if (s3StackEl) s3StackEl.textContent = data.stack.join(' / ');
          })
          .fromTo(
            supportEls,
            { opacity: 0, y: 12 * dir },
            { opacity: 1, y: 0, duration: 0.36, stagger: 0.04, ease: EASE_EXPO }
          );
      };

      ['#shot-02', '#shot-03', '#shot-04', '#shot-05', '#shot-06', '#shot-07'].forEach((sel) => {
        gsap.set(getShotLines(sel), {
          y: 34,
          opacity: 0,
          clipPath: 'inset(100% 0% 0% 0%)',
        });
        gsap.set(getShotBg(sel), { opacity: 0, scale: 1.04 });
      });

      const cutWindows: Array<[number, number]> = [
        [0.6, 2.05],
        [4.8, 6.25],
        [10.2, 11.65],
        [13.4, 14.85],
        [16.5, 17.95],
        [19.7, 21.15],
      ];

      const shotRanges: Array<{ id: string; start: number }> = [
        { id: 'shot-01', start: 0 },
        { id: 'shot-02', start: 1.25 },
        { id: 'shot-03', start: 5.45 },
        { id: 'shot-04', start: 10.85 },
        { id: 'shot-05', start: 14.05 },
        { id: 'shot-06', start: 17.15 },
        { id: 'shot-07', start: 20.35 },
      ];

      let lastActiveShotId = 'shot-01';

      const syncFrameState = (time: number, progress: number) => {
        isInCut = cutWindows.some(([a, b]) => time >= a && time <= b);

        let activeId = 'shot-01';
        for (let i = shotRanges.length - 1; i >= 0; i--) {
          if (time >= shotRanges[i].start) {
            activeId = shotRanges[i].id;
            break;
          }
        }

        if (activeId !== lastActiveShotId) {
          lastActiveShotId = activeId;
        }
        isHeroActive = activeId === 'shot-01';

        const cfg = shotConfig[activeId] ?? shotConfig['shot-01'];
        stage.dataset.bg = cfg.bg;
        if (hud) hud.dataset.surface = cfg.surface;

        shots.forEach((el) => {
          el.classList.toggle('is-interactive', !isInCut && el.id === activeId);
        });

        jumpBtns.forEach((btn) => {
          if (btn.closest('.hud-dots')) {
            btn.setAttribute('aria-current', btn.dataset.jump === activeId ? 'true' : 'false');
          }
        });

        if (hudPct) {
          hudPct.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
        }

        let caseIdx = 0;
        if (time >= 8.5) caseIdx = 2;
        else if (time >= 7.1) caseIdx = 1;
        if (s3Counter) s3Counter.textContent = `RECORD 0${caseIdx + 1} / 03`;
        if (activeId === 'shot-03') {
          morphToCase(caseIdx);
        }
      };

      masterTl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=820%',
          pin: true,
          pinSpacing: true,
          scrub: 0.22,
          onUpdate: (self) => {
            const t = masterTl ? masterTl.time() : 0;
            syncFrameState(t, self.progress);
          },
        },
      });

      const narrativeCut = (
        fromSel: string,
        toSel: string,
        at: number,
        exitStagger = 0.045,
        enterStagger = 0.075
      ) => {
        const fromLines = getShotLines(fromSel);
        const fromBg = getShotBg(fromSel);
        const toLines = getShotLines(toSel);
        const toBg = getShotBg(toSel);

        masterTl!.to(
          fromLines,
          {
            y: -28,
            opacity: 0,
            clipPath: 'inset(0% 0% 100% 0%)',
            stagger: exitStagger,
            duration: 0.38,
            ease: 'power2.in',
          },
          at
        );

        if (fromBg.length > 0) {
          masterTl!.to(fromBg, { opacity: 0, scale: 0.98, duration: 0.35, ease: 'power2.in' }, at + 0.16);
        }
        masterTl!.set(fromSel, { autoAlpha: 0 }, at + 0.56);

        masterTl!.set(toSel, { autoAlpha: 1 }, at + 0.72);
        if (toBg.length > 0) {
          masterTl!.to(toBg, { opacity: 1, scale: 1, duration: 0.45, ease: EASE_EXPO }, at + 0.72);
        }

        masterTl!.to(
          toLines,
          {
            y: 0,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            stagger: enterStagger,
            duration: 0.58,
            ease: EASE_EXPO,
          },
          at + 0.84
        );
      };

      masterTl.addLabel('shot-01', 0);

      narrativeCut('#shot-01', '#shot-02', 0.6, 0.04, 0.07);

      masterTl
        .to(words, { opacity: 1, y: 0, stagger: 0.042, duration: 0.45, ease: EASE_EXPO }, 2.15)
        .addLabel('shot-02', 4.15);

      narrativeCut('#shot-02', '#shot-03', 4.8, 0.045, 0.065);
      masterTl.addLabel('shot-03', 6.35);

      narrativeCut('#shot-03', '#shot-04', 10.2, 0.045, 0.095);
      masterTl.addLabel('shot-04', 12.05);

      narrativeCut('#shot-04', '#shot-05', 13.4, 0.05, 0.065);
      masterTl.addLabel('shot-05', 15.1);

      narrativeCut('#shot-05', '#shot-06', 16.5, 0.05, 0.075);
      masterTl.addLabel('shot-06', 18.25);

      narrativeCut('#shot-06', '#shot-07', 19.7, 0.045, 0.085);
      masterTl.addLabel('shot-07', 21.5);

      syncFrameState(0, 0);

      return () => {
        if (isFinePointerGlobal) {
          window.removeEventListener('pointermove', onPointerMove);
          gsap.ticker.remove(updateDepthLerp);
        }
        masterTl = null;
      };
    });
  }

  jumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLabel = btn.dataset.jump;
      if (!targetLabel) return;

      if (masterTl?.scrollTrigger) {
        const scrollY = masterTl.scrollTrigger.labelToScroll(targetLabel);
        if (typeof scrollY === 'number' && !Number.isNaN(scrollY)) {
          if (lenis) {
            lenis.scrollTo(scrollY, { duration: 1.0, easing: EASE_EXPO });
          } else {
            window.scrollTo({ top: scrollY, behavior: 'smooth' });
          }
          return;
        }
      }

      const fallbackEl = document.getElementById(targetLabel);
      fallbackEl?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  const copyBtn = document.querySelector<HTMLButtonElement>('#copy-email-btn');
  const copyHint = document.querySelector<HTMLElement>('#copy-hint');

  if (copyBtn && copyHint) {
    let copyTimer = 0;
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email ?? 'qwq@chongxi.us';
      try {
        await navigator.clipboard.writeText(email);
        copyHint.textContent = 'Copied';
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyHint.textContent = '';
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
}
