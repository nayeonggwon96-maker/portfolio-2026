/* =========================================================
   smooth-scroll.js — 사이트 전체 부드러운 스크롤 (Lenis)

   - 마우스 휠 스크롤이 미끄러지듯 부드러워져요
   - GSAP ScrollTrigger와 연결해서 스크롤 연동 애니메이션이 매끄럽게 움직여요
   - 메뉴(#about 등)와 TOP 버튼을 누르면 부드럽게 이동해요
   ========================================================= */

const SmoothScroll = (() => {

  /* ★ 수정하기 쉬운 설정값 */
  const SETTINGS = {
    duration: 1.2,     // 스크롤이 멈출 때까지 미끄러지는 시간 (초). 클수록 더 부드럽고 느려요
    anchorOffset: 0,   // 메뉴로 이동할 때 위쪽 여백 (px)
  };

  let lenis = null;
  let anchorTarget = null;   // 메뉴로 이동하는 중이면 목적지('#works' 등), 아니면 null

  // 메뉴 이동 시작/끝 표시 (ABOUT 끝 자동 열기·WORKS 멈춤이 메뉴 이동 중에는 끼어들지 않게)
  function startAnchor(id) { anchorTarget = id; }
  function endAnchor() {
    if (!anchorTarget) return;
    const id = anchorTarget;
    anchorTarget = null;
    document.dispatchEvent(new CustomEvent('smoothscroll:end', { detail: { id } }));
  }

  // 메뉴·TOP 버튼처럼 "#아이디"로 이동하는 링크를 부드럽게
  function bindAnchors() {
    // 상세 패널(.about-detail) 안의 링크는 about-detail.js가 따로 처리해요
    document.querySelectorAll('a[href^="#"]:not(.about-detail a)').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id === '#') return;   // 아직 연결할 곳이 없는 링크
        const target = id === '#intro' ? 0 : document.querySelector(id);
        if (target === null) return;

        e.preventDefault();
        if (lenis) {
          startAnchor(id);
          lenis.start();   // ABOUT의 WHO AM I 멈춤 등으로 멈춰 있어도 메뉴 이동은 되게
          lenis.scrollTo(target, { offset: SETTINGS.anchorOffset, onComplete: endAnchor });
        } else {
          const top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  }

  function init() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 움직임 줄이기 설정이거나 Lenis를 못 불러왔으면 → 기본 스크롤 그대로
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && typeof Lenis !== 'undefined' && typeof gsap !== 'undefined') {
      lenis = new Lenis({ duration: SETTINGS.duration });

      // Lenis가 스크롤할 때마다 ScrollTrigger에게 알려주기
      if (typeof ScrollTrigger !== 'undefined') lenis.on('scroll', ScrollTrigger.update);

      // GSAP의 시계에 맞춰 Lenis를 움직이기 (애니메이션과 스크롤이 같은 박자로)
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    bindAnchors();
    // 이동 중에 사용자가 직접 휠을 굴리면 메뉴 이동은 끝난 걸로 봐요
    window.addEventListener('wheel', () => { anchorTarget = null; }, { passive: true });
  }

  // 다른 파일(about-detail.js 등)에서 페이지 스크롤을 멈추거나 이동할 때 사용
  const stop = () => lenis && lenis.stop();
  const start = () => lenis && lenis.start();
  const scrollTo = (target) => {
    if (lenis) {
      startAnchor(target && target.id ? `#${target.id}` : null);
      lenis.scrollTo(target, { offset: SETTINGS.anchorOffset, onComplete: endAnchor });
    }
    else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
  };

  // 애니메이션 없이 즉시 그 위치로 (상세 페이지가 열릴 때 뒤 페이지를 ABOUT 끝 화면에 고정하는 용도)
  const jumpTo = (y) => {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  };

  const anchoring = () => anchorTarget;

  // 정해진 시간 동안 그 위치까지 천천히 이동 (이동하는 동안 휠 입력은 막아요)
  // ABOUT의 "휠 한 번 → 정육면체 등장"에서 써요
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // easing: 속도 곡선 (생략하면 easeInOutCubic). CONTACT 태그 낙하는 일정한 속도(t => t)를 써요
  const glide = (y, { duration = 1.6, onComplete, easing = easeInOutCubic } = {}) => {
    if (lenis) {
      lenis.start();
      lenis.scrollTo(y, { duration, easing, lock: true, force: true, onComplete });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
      if (onComplete) onComplete();
    }
  };

  // 지금 위치에서 dy만큼 부드럽게 이동 (멈춰 있던 곳에서 위로 휠 했을 때 바로 움직이게)
  const scrollBy = (dy) => {
    if (lenis) {
      lenis.start();
      lenis.scrollTo(window.scrollY + dy, { force: true });
    } else window.scrollBy(0, dy);
  };

  const enabled = () => !!lenis;

  return { init, stop, start, scrollTo, jumpTo, anchoring, glide, scrollBy, enabled };
})();
