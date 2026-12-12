/* =========================================================
   pethouse.js — PET HOUSE 상세페이지 움직임
   ① 첫 화면 등장   ② 섹션별 스크롤 등장   ③ UI 화면 줄마다 다른 속도(PC)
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
    parallax: 2,          // UI 화면 줄 속도 차이 (클수록 더 많이 어긋나요)
    pcQuery: '(min-width: 1200px)'
  };

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
     큰 PetHouse 글자 → 민트 원 → 폰 2대 → 글자들 */
  const intro = gsap.timeline({ delay: 0.15, defaults: { ease: 'power3.out' } });
  intro
    .fromTo('[data-hero-title]', { yPercent: 105, opacity: 1 }, { yPercent: 0, duration: 1.3, ease: 'power4.out' })
    .fromTo('.ph-hero__disc', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2 }, 0.2)
    .fromTo('[data-hero-phone]', { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, stagger: 0.15 }, 0.35)
    .fromTo('[data-hero]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 0.7);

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

  /* ---------- ③ UI DESIGN: 줄마다 스크롤 속도가 달라요 (PC에서만) ----------
     data-speed 숫자가 클수록 더 많이 움직이고, -는 반대 방향이에요 (pethouse.html) */
  const mm = gsap.matchMedia();
  mm.add(SETTINGS.pcQuery, function () {
    const rem = function () { return parseFloat(getComputedStyle(root).fontSize); };
    gsap.utils.toArray('[data-speed]').forEach(function (col) {
      const speed = parseFloat(col.dataset.speed) || 0;
      gsap.fromTo(col,
        { y: function () { return speed * rem() * SETTINGS.parallax; } },
        {
          y: function () { return -speed * rem() * SETTINGS.parallax; },
          ease: 'none',
          scrollTrigger: {
            trigger: '.ph-ui__grid',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true
          }
        }
      );
    });
  });

  // 이미지가 늦게 불러와져 높이가 바뀌면 스크롤 위치 다시 계산
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });

  /* ---------- 헤더: 아래로 스크롤하면 숨고, 위로 올리면 다시 보여요 ----------
     (스크롤한 글자 위에 로고가 겹치지 않게) */
  function bindHeader() {
    const header = document.querySelector('.ph-header');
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
