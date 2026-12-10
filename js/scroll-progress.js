/* =========================================================
   scroll-progress.js — 스크롤 진행바 (TOP 버튼 위 막대)

   - 아래 SETTINGS.items에 적은 섹션에만 막대가 있어요 (지금은 ABOUT)
   - 그 섹션을 내려간 만큼 막대가 위→아래로 차오르고,
     위로 올라가면 다시 줄어들어요
   - ABOUT 상세 3페이지의 막대는 about-detail.js가 따로 채워요 (페이지마다 새로 차오름)
   ========================================================= */

const ScrollProgress = (() => {

  /* ★ 수정하기 쉬운 설정값 */
  const SETTINGS = {
    // 막대가 들어갈 섹션 목록: bar = 막대, section = 진행도를 셀 섹션
    // 다른 섹션에도 넣고 싶으면 HTML에 막대를 넣고 여기 한 줄 추가하면 돼요
    items: [
      { bar: '.about__scroll', section: '#about' },
    ],
    follow: 0.12,   // 막대가 목표 길이를 따라가는 빠르기 (0~1). 작을수록 더 부드럽고 천천히 따라와요
  };

  let list = [];   // { fill, section, from, to, shown }

  // 섹션이 시작·끝나는 스크롤 위치를 다시 재요 (창 크기가 바뀌거나 ScrollTrigger가 다시 계산할 때)
  // 시작 = 섹션 윗부분이 화면 위에 닿을 때, 끝 = 섹션 아랫부분이 화면 아래에 닿을 때
  function measure() {
    list.forEach((it) => {
      const top = it.section.getBoundingClientRect().top + window.scrollY;
      it.from = top;
      it.to = top + it.section.offsetHeight - window.innerHeight;
    });
  }

  // 매 프레임: 보이는 길이가 목표 길이를 부드럽게 따라가요
  function tick() {
    const y = window.scrollY;
    list.forEach((it) => {
      const range = it.to - it.from;
      const t = range < 1 ? 1 : Math.min(1, Math.max(0, (y - it.from) / range));
      it.shown += (t - it.shown) * SETTINGS.follow;
      if (Math.abs(t - it.shown) < 0.0005) it.shown = t;
      it.fill.style.transform = `scaleY(${it.shown.toFixed(4)})`;
    });
  }

  function init() {
    list = SETTINGS.items
      .map(({ bar, section }) => ({
        fill: document.querySelector(`${bar} .scroll-line__fill`),
        section: document.querySelector(section),
        from: 0, to: 0, shown: 0,
      }))
      .filter((it) => it.fill && it.section);
    if (!list.length) return;

    measure();
    window.addEventListener('resize', measure);
    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.addEventListener('refresh', measure);

    if (typeof gsap !== 'undefined') gsap.ticker.add(tick);
    else (function loop() { tick(); requestAnimationFrame(loop); })();
  }

  return { init };
})();
