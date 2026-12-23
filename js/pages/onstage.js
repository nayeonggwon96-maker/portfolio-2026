/* =========================================================
   onstage.js — ON STAGE(온스테이지) 상세페이지 움직임
   (논픽션 상세(nonfiction.js)와 같은 구조예요)
   ① 첫 화면 등장   ② 섹션별 스크롤 등장   ③ 긴 화면 창 (자동 스크롤 + 드래그)
   ④ 부드러운 스크롤(Lenis)   ⑤ BACK / TOP 버튼
   ========================================================= */
(function () {
  // ★ 움직임 값 모음: 숫자만 바꿔서 조절하세요
  const SETTINGS = {
    revealY: 50,          // 스크롤 등장: 아래에서 올라오는 거리(px)
    revealDur: 1,         // 스크롤 등장 시간(초)
    revealStart: 'top 88%', // 요소 윗부분이 화면 88% 지점에 오면 시작
    groupGap: 0.1,        // 묶음(정보표·컬러칩 등) 안에서 하나씩 나오는 간격(초)
    titleDur: 1.1,        // 큰 영문 제목이 올라오는 시간(초)
    heroZoom: 0.94        // 첫 화면 목업이 이 크기에서 1배로 커지며 떠올라요
  };

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ③ 긴 화면 창 (MAIN / SUB PAGES · FINAL 폰) ----------
     · 마우스를 올리면 천천히 아래로 자동 스크롤 (끝에 닿으면 멈춰요)
     · 밖으로 나가면 부드럽게 맨 위로 돌아가요
     · 클릭한 채 위로 끌면 아래 내용이, 아래로 끌면 위 내용이 보여요 (끄는 동안 자동 스크롤 멈춤)
     · 놓으면 잠깐 쉬었다가 자동 스크롤이 천천히 다시 시작돼요
     위치는 아래 한 곳(y 값)에서만 바뀌어서 자동·드래그가 동시에 움직이지 않아요.
     터치 화면은 CSS대로 창 안을 손가락으로 스크롤해요. */
  const SCROLL = {
    backDur: 1.2,       // 맨 위로 돌아가는 시간(초) — 예전 CSS 전환과 같아요
    resumeDelay: 0.35,  // 드래그를 놓고 자동 스크롤이 다시 시작되기까지(초)
    resumeRamp: 0.8     // 다시 시작할 때 0 → 원래 속도까지 올라가는 시간(초)
  };

  function initScroller(box) {
    const img = box.querySelector('img');
    if (!img) return;

    let y = 0;            // 현재 내려간 거리(px)
    let mode = 'rest';    // rest(멈춤) · auto(자동) · back(돌아가는 중) · drag(끄는 중)
    let hover = false;    // 마우스가 창 위에 있는지
    let focus = false;    // 키보드(Tab)로 창에 들어왔는지
    let raf = 0, last = 0;
    let backFrom = 0, backStart = 0;
    let resumeAt = 0, rampFrom = 0;
    let drag = null;      // { id, startPointer, startY }

    const maxY = function () { return Math.max(0, img.offsetHeight - box.clientHeight); };
    const speed = function () { // 1초에 내려가는 거리 = 전체 거리 ÷ --dur 초
      const dur = parseFloat(getComputedStyle(box).getPropertyValue('--dur')) || 14;
      return maxY() / dur;
    };
    const easeOut = function (t) { return 1 - Math.pow(1 - t, 4); }; // 처음 빠르고 끝이 부드럽게
    const clamp = function (v) { return Math.min(maxY(), Math.max(0, v)); };

    function render() {
      img.style.transform = 'translate3d(0,' + (-y) + 'px,0)';
    }

    function loop() {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }

    function stopLoop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function tick(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (mode === 'auto') {
        if (now >= resumeAt) {
          // 드래그 후 다시 시작할 땐 속도를 천천히 올려요
          const ramp = rampFrom ? Math.min(1, (now - rampFrom) / 1000 / SCROLL.resumeRamp) : 1;
          y = clamp(y + speed() * dt * ramp);
        }
        render();
        if (y < maxY()) raf = requestAnimationFrame(tick); // 끝에 닿으면 멈춰요
      } else if (mode === 'back') {
        const t = Math.min(1, (now - backStart) / 1000 / SCROLL.backDur);
        y = backFrom * (1 - easeOut(t));
        render();
        if (t < 1) raf = requestAnimationFrame(tick);
        else { y = 0; mode = 'rest'; render(); }
      }
    }

    function startAuto(afterDrag) {
      if (reduce) { mode = 'rest'; return; }        // 움직임 줄이기: 자동 스크롤 없이 드래그만
      mode = 'auto';
      const now = performance.now();
      resumeAt = afterDrag ? now + SCROLL.resumeDelay * 1000 : 0;
      rampFrom = afterDrag ? resumeAt : 0;
      loop();
    }

    function goBack() {
      if (y <= 0 || reduce) { y = 0; mode = 'rest'; render(); stopLoop(); return; }
      mode = 'back';
      backFrom = y;
      backStart = performance.now();
      loop();
    }

    // 마우스가 들어오고 나갈 때
    box.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      hover = true;
      if (mode !== 'drag') startAuto(false);
    });

    box.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch') return;
      hover = false;
      if (mode !== 'drag' && !focus) goBack();
    });

    // 드래그 시작: 왼쪽 버튼만, 이미지 선택·끌어가기 기본 동작은 막아요
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      e.preventDefault();
      stopLoop();
      mode = 'drag';
      drag = { id: e.pointerId, startPointer: e.clientY, startY: y };
      try { box.setPointerCapture(e.pointerId); } catch (err) {} // 창 밖으로 나가도 계속 따라와요
      box.classList.add('is-dragging');
      root.classList.add('is-scroller-dragging');
    });

    box.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      // 위로 끌면(마우스 y 감소) 더 아래 내용이 보여요
      y = clamp(drag.startY - (e.clientY - drag.startPointer));
      render();
    });

    // 드래그 끝: 놓았을 때 · 브라우저가 취소했을 때 · 캡처를 잃었을 때 · 창(탭)이 포커스를 잃었을 때
    function endDrag(e) {
      if (!drag) return;
      const id = drag.id;
      drag = null;
      try { if (box.hasPointerCapture(id)) box.releasePointerCapture(id); } catch (err) {}
      box.classList.remove('is-dragging');
      root.classList.remove('is-scroller-dragging');

      // 놓은 위치가 창 안이면 자동 스크롤을 다시, 밖이면 맨 위로
      if (e && typeof e.clientX === 'number') {
        const r = box.getBoundingClientRect();
        hover = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      } else {
        hover = false;
      }
      if (hover || focus) startAuto(true);
      else goBack();
    }

    box.addEventListener('pointerup', endDrag);
    box.addEventListener('pointercancel', endDrag);
    box.addEventListener('lostpointercapture', endDrag);
    window.addEventListener('blur', function () { endDrag(null); });
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // 키보드: Tab으로 들어오면 자동 스크롤, 나가면 맨 위로 (마우스 클릭으로 생긴 포커스는 제외)
    box.addEventListener('focus', function () {
      if (!box.matches(':focus-visible')) return;
      focus = true;
      if (mode !== 'drag') startAuto(false);
    });
    box.addEventListener('blur', function () {
      if (!focus) return;
      focus = false;
      if (!hover && mode !== 'drag') goBack();
    });

    // 창 크기가 바뀌면 범위 안으로 다시 맞춰요
    window.addEventListener('resize', function () {
      y = clamp(y);
      render();
      if (mode === 'auto') loop();
    });
  }

  // 마우스가 있는 화면에서만 (터치 화면은 CSS 손가락 스크롤)
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.os-scroller').forEach(initScroller);
  }

  /* ---------- ⑤ BACK: 새 탭으로 열렸으면 탭을 닫아 WORKS로 돌아가요 ----------
     (브라우저가 닫기를 막으면 메인 포트폴리오로 이동해요) */
  document.querySelectorAll('[data-back]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      window.close();
      setTimeout(function () { window.location.href = link.href; }, 150);
    });
  });

  // 라이브러리를 못 불러왔으면: 숨김을 풀고 기본 스크롤로
  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.remove('js');
    bindTop(null);
    bindHeader();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- ④ 부드러운 스크롤 (메인 사이트와 같은 Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  bindTop(lenis);
  bindHeader();

  // 움직임 줄이기 설정: 애니메이션 없이 바로 보여줘요
  if (reduce) {
    root.classList.remove('js');
    return;
  }

  /* ---------- ① 첫 화면 등장 ----------
     큰 ON STAGE 글자 → 화면 목업이 떠오름 → 글자들 */
  const intro = gsap.timeline({ delay: 0.1, defaults: { ease: 'power3.out' } });
  intro
    .fromTo('[data-hero-title]', { yPercent: 105, opacity: 1 }, { yPercent: 0, duration: 1.3, ease: 'power4.out' })
    .fromTo('[data-hero-mock]', { y: 100, scale: SETTINGS.heroZoom, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 1.5 }, 0.3)
    .fromTo('[data-hero]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 0.8);

  /* ---------- ② 섹션별 스크롤 등장 ---------- */
  // 큰 영문 제목: 마스크 안에서 아래 → 위
  gsap.utils.toArray('[data-reveal-title]').forEach(function (el) {
    gsap.from(el, {
      yPercent: 105,
      duration: SETTINGS.titleDur,
      ease: 'power4.out',
      scrollTrigger: { trigger: el.parentNode, start: SETTINGS.revealStart, once: true }
    });
  });

  // 한 덩어리씩: 살짝 아래에서 떠오르며 나타나요
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    gsap.from(el, {
      y: SETTINGS.revealY,
      opacity: 0,
      duration: SETTINGS.revealDur,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: SETTINGS.revealStart, once: true }
    });
  });

  // 묶음: 안의 항목이 순서대로 하나씩
  gsap.utils.toArray('[data-reveal-group]').forEach(function (group) {
    gsap.from(group.querySelectorAll('[data-reveal-item]'), {
      y: SETTINGS.revealY * 0.6,
      opacity: 0,
      duration: SETTINGS.revealDur,
      ease: 'power3.out',
      stagger: SETTINGS.groupGap,
      scrollTrigger: { trigger: group, start: SETTINGS.revealStart, once: true }
    });
  });

  // 이미지가 늦게 불러와져 높이가 바뀌면 스크롤 위치 다시 계산
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });

  /* ---------- 헤더: 아래로 스크롤하면 숨고, 위로 올리면 다시 보여요 ----------
     (스크롤한 글자 위에 로고가 겹치지 않게) */
  function bindHeader() {
    const header = document.querySelector('.os-header');
    if (!header) return;
    let lastY = window.scrollY;
    window.addEventListener('scroll', function () {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;            // 아주 작은 움직임은 무시
      header.classList.toggle('is-hidden', y > lastY && y > 200);
      lastY = y;
    }, { passive: true });
    // 키보드로 BACK에 포커스가 가면 다시 보여요
    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
  }

  /* ---------- ⑤ TOP: 맨 위로 부드럽게 ---------- */
  function bindTop(lenisInstance) {
    document.querySelectorAll('[data-top]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.6 });
        else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }
})();
