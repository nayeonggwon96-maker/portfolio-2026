/* =========================================================
   intro.js — INTRO 첫 진입 등장 애니메이션 (GSAP 사용)

   [등장 순서] 로딩 화면이 끝난 순간부터, 페이지에 들어올 때 한 번만
   0.10초  ① PORTFOLIO (P → O → R … 한 글자씩, 0.06초 간격)
   0.35초  ② 상단 메뉴 ABOUT → WORKS → CONTACT → LIGHT/DARK 토글 (0.12초 간격)
           토글은 원으로 나타난 뒤 0.3초 후 좌우로 펼쳐져요
   0.60초  ③ 가운데 3D 포스터
   0.85초  ④ Kwon Na Yeong
   1.10초  ⑤ BEYOND → THE → ORDINARY. (한 줄씩) + 원형 텍스트(왼쪽에서 들어옴)·철학 문구
   → 약 2초 안에 모두 끝나요

   [효과] 모든 요소가 아래에서 살짝 올라오면서 투명 → 선명하게 나타나요.
   메인 문구만은 원래 디자인대로 "창문(마스크)" 아래에서 올라오는 방식을 그대로 써요.

   [INTRO → ABOUT 전환] buildZoom() — "아이리스 + 흩어지기" (A+D안), 스크롤에 묶여 있어서 위로 올리면 되감겨요
   ① 인트로는 화면에 고정된 채 그대로 있고, 원형 텍스트가 아래(화면 가운데 쪽)로 내려오며 커져요
   ② 원 안쪽이 "창문"이 되어 ABOUT 첫 화면(WHO AM I)이 보여요. 원 바깥은 인트로 그대로
   ③ 원이 화면을 거의 채우면 글자가 바깥으로 살짝 흩어지며 사라지고, 동시에 창문이 화면 끝까지 열려요
   ④ 창문이 다 열린 순간 = 진짜 ABOUT이 화면에 고정되는 순간 → 그대로 ABOUT이 이어져요 (about.js의 WHO AM I 멈춤)
   ※ 창문 안의 ABOUT 첫 화면은 진짜 ABOUT 요소를 복사해서 같은 자리에 놓은 거예요 (.iris)
     진짜 ABOUT은 그동안 인트로 뒤에서 올라와 제자리에 도착해요. 회전(CSS)은 계속돼요.

   ※ 3D 포스터의 원래 등장 효과(돌면서 커지기)와 자동 회전은 intro-posters.js가 그대로 담당해요.
     여기서는 포스터 무대 전체를 살짝 올리며 나타나게만 해요.
     포스터 등장 시작 시간은 intro-posters.js의 SETTINGS.introDelay와 맞춰 두었어요.
   ========================================================= */

const Intro = (() => {

  /* ★ 수정하기 쉬운 설정값 (단위: 초) */
  const SETTINGS = {
    logoAt: 0.1,         // ① PORTFOLIO 시작 시간
    letterGap: 0.06,     //    PORTFOLIO 글자 사이 시간차 (한 글자씩)
    menuAt: 0.35,        // ② 메뉴 시작 시간
    menuGap: 0.12,       //    메뉴 항목 사이 시간차
    toggleOpenDelay: 0.3, //   토글이 원으로 나타난 뒤 좌우로 펼쳐지기까지의 시간
    posterAt: 0.6,       // ③ 3D 포스터 시작 시간 (intro-posters.js의 introDelay와 같게)
    nameAt: 0.85,        // ④ Kwon Na Yeong 시작 시간
    headlineAt: 1.1,     // ⑤ 메인 문구 시작 시간
    lineGap: 0.1,        //    메인 문구 줄 사이 시간차

    rise: 20,            // 아래에서 올라오는 거리 (px)
    circleFrom: 120,     // 원형 텍스트가 왼쪽에서 들어오는 거리 (px)
    duration: 0.8,       // 요소 하나가 나타나는 시간
    ease: 'power3.out',  // 빠르게 시작해서 부드럽게 멈춰요
  };

  /* ★ INTRO → ABOUT 전환 설정값 (A+D: 아이리스 + 흩어지기)
     p = 전환 진행도 0(인트로 맨 위) ~ 1(ABOUT 고정 시작) */
  const ZOOM = {
    targetX: 0.5,        // 원이 내려가는 목표 지점: 화면 가로 비율 (0.5 = 가운데)
    targetY: 0.6,        //                          화면 세로 비율 (0.6 = 가운데보다 조금 아래)
    overshoot: 1.08,     // 원 크기 계산 기준: 원 안쪽이 화면 모서리보다 이만큼 커지는 크기
    scaleCap: 0.55,      // 원이 커지는 건 p=0.55까지 → 원이 화면 안에 다 보일 때 흩어져서 잘 보여요
    moveEase: 'power1.out',  // 내려가는 움직임: 스크롤하자마자 바로 내려오기 시작해요
    openFrom: 0.02,      // 창문(원 안쪽 ABOUT)이 열리기 시작하는 시점
    openTo: 0.18,        //   … 원 안쪽을 꽉 채우는 시점
    scatterFrom: 0.5,    // ★ 글자가 흩어지기 시작하는 시점 (0.62 → 0.5 더 일찍)
    scatterTo: 0.9,      //   … 다 사라지는 시점
    burstTo: 0.82,       //   창문이 화면 모서리까지 다 열리는 시점 (흩어지는 동안 인트로가 다 덮여요)
    scatter: 1.1,        // ★ 흩어지는 세기: 날아가는 거리 (1 = 기본, 0.5 = 살짝 퍼지는 정도)
    tumble: 70,          // ★ 날아가며 글자가 기울어지는 정도 (도). 0이면 기울지 않아요
    scrub: 1,            // 스크롤을 따라가는 부드러움 (초)
    // ★ 전환 길이: 인트로 높이에 더해서 스크롤할 거리 (화면 높이 기준 vh). 키울수록 천천히
    holdVh: 100,
    ringCenter: [130.5, 133.5],  // SVG 안의 원 중심 (index.html의 circlePath)
    ringInner: 117,      // 원형 글자의 안쪽 반지름 (SVG 좌표)
    svgWidth: 261,       // SVG viewBox 가로 크기
  };

  /* ---------- 원형 글자를 한 글자씩 나누기 (흩어지게 하려고) ----------
     원래의 textPath가 그린 글자 위치·각도를 그대로 읽어서, 같은 자리에 글자를 하나씩 다시 놓아요
     → 보이는 모습은 똑같고, 글자마다 따로 움직일 수 있어요 */
  function splitRing(svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const text = svg.querySelector('.circle-text__text');
    // textPath 기준으로 글자를 세요 (<text> 안의 줄바꿈·공백까지 세면 순서가 밀려요)
    const path = text.querySelector('textPath');
    const str = path.textContent;
    const [cx, cy] = ZOOM.ringCenter;
    const group = document.createElementNS(NS, 'g');
    const letters = [];

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (!ch.trim()) continue;   // 띄어쓰기는 건너뛰어요
      let pos, rot;
      try {
        pos = path.getStartPositionOfChar(i);
        rot = path.getRotationOfChar(i);
      } catch (err) {
        continue;   // 원 위에 그려지지 않은 글자는 건너뛰어요
      }
      const el = document.createElementNS(NS, 'text');
      el.setAttribute('class', 'circle-text__text');
      el.textContent = ch;
      // 바깥 방향 (원 중심 → 글자)
      const ox = pos.x - cx, oy = pos.y - cy;
      const len = Math.hypot(ox, oy) || 1;
      const rnd = Math.abs(Math.sin((i + 1) * 91.7) * 43758.5) % 1;   // 글자마다 다른 값 (매번 같게)
      letters.push({ el, x: pos.x, y: pos.y, rot, ux: ox / len, uy: oy / len, rnd });
      group.appendChild(el);
    }
    text.replaceWith(group);
    return letters;
  }

  /* ---------- 창문 안에 보일 ABOUT 첫 화면 (진짜 ABOUT 요소를 복사해서 같은 자리에) ---------- */
  function buildIris() {
    const iris = document.createElement('div');
    iris.className = 'iris';
    iris.setAttribute('aria-hidden', 'true');
    const pick = ['.about__title--who', '.about__title--ami', '.about__sentence', '.about__scroll', '.top-btn'];
    const parts = {};
    pick.forEach((sel) => {
      const clone = document.querySelector('.about ' + sel).cloneNode(true);
      clone.removeAttribute('href');
      clone.setAttribute('tabindex', '-1');
      iris.appendChild(clone);
      parts[sel] = clone;
    });
    // 진짜 ABOUT에서는 처음에 숨겨 두는 요소들 → 복사본은 다 나타난 모습으로
    iris.querySelectorAll('.about__title-inner').forEach((el) => (el.style.transform = 'none'));
    parts['.about__sentence'].style.opacity = 1;
    document.body.appendChild(iris);

    // WHO / AM I를 가운데 한 줄로 (about.js와 같은 계산)
    function layout() {
      if (typeof About === 'undefined' || !About.centerOffsets) return;
      const o = About.centerOffsets();
      if (!o) return;
      parts['.about__title--who'].style.transform = `translate(${o.whoX}px, ${o.y}px)`;
      parts['.about__title--ami'].style.transform = `translate(${o.amiX}px, ${o.y}px)`;
    }
    return { iris, layout };
  }

  /* ---------- INTRO → ABOUT 전환 ---------- */
  function buildZoom() {
    const circle = document.querySelector('.circle-text');
    const zoom = circle.querySelector('.circle-text__zoom');
    const svg = circle.querySelector('.circle-text__svg');
    const intro = document.querySelector('.intro');
    const about = document.querySelector('.about');
    if (typeof ScrollTrigger === 'undefined' || !about) return;

    // about.js에게 "아이리스 전환 중"이라고 알려요 (ABOUT 등장 애니메이션을 인트로 뒤에서 일찍 끝내도록)
    document.documentElement.classList.add('has-iris');

    // 원은 화면에 고정 (스크롤 0일 때 위치는 원래와 같아요)
    // 인트로를 고정(pin)하면 인트로 상자 안에 갇혀서 원이 잘리므로, 원만 <body> 바로 아래로 옮겨요
    document.body.appendChild(circle);
    circle.classList.add('is-zoom');
    const letters = splitRing(svg);
    const { iris, layout } = buildIris();

    // 전환 길이: 인트로와 ABOUT 사이에 빈 공간을 넣어요 (인트로가 고정된 동안 ABOUT이 이만큼 늦게 올라와요)
    const spacer = document.createElement('div');
    spacer.className = 'intro-spacer';
    spacer.style.height = ZOOM.holdVh + 'vh';
    intro.after(spacer);

    // 인트로를 ABOUT이 도착할 때까지 화면에 고정해요 (자리를 차지하지 않게 → ABOUT이 뒤에서 올라와요)
    // ※ ABOUT보다 먼저 만들어야 ABOUT의 스크롤 위치가 올바르게 계산돼요 (main.js 순서)
    intro.classList.add('is-iris');
    ScrollTrigger.create({
      trigger: intro,
      start: 'top top',
      endTrigger: about,
      end: 'top top',
      pin: true,
      pinSpacing: false,
      // 고정이 풀린 뒤에는 인트로가 ABOUT 위에 겹쳐 남으므로 숨기고, 다시 올라오면 보여줘요
      onLeave: () => { intro.style.visibility = 'hidden'; },
      onEnterBack: () => { intro.style.visibility = ''; },
    });

    const moveEase = gsap.parseEase(ZOOM.moveEase);
    const clamp = gsap.utils.clamp(0, 1);
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
    let maxScale = 1;

    // 화면 크기에 맞춰 원의 최대 크기 계산
    function measure() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cx = vw * ZOOM.targetX;
      const cy = vh * ZOOM.targetY;
      const corner = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
      const inner = ZOOM.ringInner * (circle.offsetWidth / ZOOM.svgWidth);
      maxScale = (corner / inner) * ZOOM.overshoot;
      layout();
    }

    // 글자 흩어지기: sc 0(제자리) ~ 1(다 흩어짐)
    let lastSc = -1;
    function scatter(sc) {
      if (sc === lastSc) return;
      lastSc = sc;
      const [cx, cy] = ZOOM.ringCenter;
      letters.forEach((l) => {
        const push = sc * ZOOM.scatter * (40 + l.rnd * 90);       // 바깥으로 밀려나는 거리 (SVG 단위)
        const turn = sc * ZOOM.scatter * (l.rnd - 0.5) * 24;      // 원을 따라 살짝 옆으로 밀리기 (도)
        const tilt = sc * (l.rnd - 0.5) * 2 * ZOOM.tumble;        // 글자 하나하나가 기울어지기 (도)
        l.el.setAttribute('transform',
          `rotate(${turn} ${cx} ${cy}) translate(${l.ux * push} ${l.uy * push}) rotate(${l.rot + tilt} ${l.x} ${l.y})`);
        l.el.setAttribute('x', l.x);
        l.el.setAttribute('y', l.y);
        // 날아가는 동안은 선명하게 보이다가 후반에 사라져요 (글자마다 조금씩 다르게)
        l.el.style.opacity = 1 - smooth(0.45, 1, sc * (1 + l.rnd * 0.5));
      });
    }

    // 진행도 p(0~1)에 맞춰 그리기
    function render(p) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fromX = circle.offsetLeft + circle.offsetWidth / 2;
      const fromY = circle.offsetTop + circle.offsetHeight / 2;
      const m = moveEase(p);
      const cx = fromX + (vw * ZOOM.targetX - fromX) * m;   // 지금 원의 중심 (화면 기준)
      const cy = fromY + (vh * ZOOM.targetY - fromY) * m;

      const sc = smooth(ZOOM.scatterFrom, ZOOM.scatterTo, p);
      // 크기는 "로그 비율"로 키워요 → 일정한 속도로 다가오는 느낌. 흩어질 때 살짝 더 커져요
      const scale = Math.pow(maxScale, Math.min(p, ZOOM.scaleCap)) * (1 + 0.15 * sc);
      const done = p >= 0.999;

      gsap.set(zoom, { x: cx - fromX, y: cy - fromY, scale, autoAlpha: done ? 0 : 1 });
      scatter(sc);

      // 창문: 원 안쪽 크기로 열리다가, 흩어지는 동안 화면 모서리까지 열려요
      const inner = ZOOM.ringInner * (circle.offsetWidth / ZOOM.svgWidth) * scale;
      const corner = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
      const r = Math.max(
        inner * 0.97 * smooth(ZOOM.openFrom, ZOOM.openTo, p),
        corner * 1.02 * smooth(ZOOM.scatterFrom, ZOOM.burstTo, p)
      );
      iris.style.visibility = done || r <= 0 ? 'hidden' : 'visible';   // 끝나면 진짜 ABOUT에게 넘겨요
      iris.style.clipPath = `circle(${r}px at ${cx}px ${cy}px)`;
    }

    measure();
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: () => render(proxy.p),
      scrollTrigger: {
        start: 0,                // 페이지 맨 위에서 스크롤하자마자 시작
        endTrigger: about,
        end: 'top top',          // ABOUT이 화면 맨 위에 닿아 고정되는 순간에 끝
        scrub: ZOOM.scrub,
        invalidateOnRefresh: true,
        onRefresh: () => { measure(); render(proxy.p); },   // 창 크기가 바뀌면 다시 계산
      },
    });
    render(0);
  }

  // 글자를 한 글자씩 <span>으로 감싸요. 화면 읽기 프로그램에는 원래 단어 그대로 읽히게 해요
  function splitLetters(el) {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = [...text]
      .map((ch) => `<span class="split-letter" aria-hidden="true">${ch}</span>`)
      .join('');
    return [...el.querySelectorAll('.split-letter')];
  }

  function init() {
    // 상세 패널 안에도 .header가 있어서, 페이지 맨 위 헤더만 정확히 골라요
    const header = document.querySelector('body > .header');
    const logo = header.querySelector('.header__title');
    const name = header.querySelector('.header__name');
    const menu = [...header.querySelectorAll('.header__nav a'), header.querySelector('.theme-toggle')];
    const poster = document.querySelector('.poster-stage');
    const lines = document.querySelectorAll('.headline__inner');
    const fades = document.querySelectorAll('.intro [data-fade]');   // 원형 텍스트·철학 문구 (움직임 없이 보여줄 때)
    const circle = document.querySelector('.circle-text');
    const philosophy = document.querySelector('.philosophy');

    // GSAP를 못 불러왔거나 움직임 줄이기 설정이면 → 애니메이션 없이 바로 보여주기
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof gsap === 'undefined' || reduceMotion) {
      lines.forEach((el) => (el.style.transform = 'none'));
      fades.forEach((el) => (el.style.opacity = 1));
      header.style.opacity = 1;
      if (typeof ThemeToggle !== 'undefined') ThemeToggle.expand(header.querySelector('.theme-toggle'));   // 토글은 펼친 상태로
      return;   // 움직임 줄이기: 원형 텍스트 확대 전환도 하지 않아요
    }

    // INTRO → ABOUT 전환 (스크롤)
    buildZoom();

    // 헤더 상자는 보이게 하고, 그 안의 요소들을 하나씩 숨겨 뒀다가 차례로 나타나게 해요
    // (같은 순간에 처리돼서 깜빡임은 없어요)
    // PORTFOLIO를 한 글자씩 <span>으로 나눠요 (자간·크기는 그대로)
    const letters = splitLetters(logo);

    gsap.set([...letters, name, ...menu], { opacity: 0, y: SETTINGS.rise });
    gsap.set(header, { opacity: 1 });
    gsap.set(poster, { opacity: 0, y: SETTINGS.rise * 2 });

    // 아래에서 살짝 올라오며 나타나는 공통 움직임
    const rise = {
      opacity: 1,
      y: 0,
      duration: SETTINGS.duration,
      ease: SETTINGS.ease,
      clearProps: 'transform',   // 끝나면 위치 값을 지워서 원래 CSS로 돌아가요 (메뉴 밑줄 등 영향 없음)
    };

    const tl = gsap.timeline();

    // ① PORTFOLIO
    tl.to(letters, { ...rise, stagger: SETTINGS.letterGap }, SETTINGS.logoAt);   // P → O → R → T … 한 글자씩

    // ② 메뉴: ABOUT → WORKS → CONTACT → 토글
    tl.to(menu, { ...rise, stagger: SETTINGS.menuGap }, SETTINGS.menuAt);

    //    토글: 작은 원으로 나타난 뒤 → 좌우로 펼쳐져 LIGHT | DARK가 보여요
    //    (펼친 뒤에는 LIGHT·DARK 모두 계속 그대로예요)
    const toggle = menu[menu.length - 1];
    const toggleAt = SETTINGS.menuAt + (menu.length - 1) * SETTINGS.menuGap + SETTINGS.toggleOpenDelay;
    if (typeof ThemeToggle !== 'undefined') tl.call(() => ThemeToggle.expand(toggle), null, toggleAt);

    // ③ 3D 포스터 무대 (포스터가 돌면서 커지는 효과는 intro-posters.js가 같은 시간에 시작해요)
    tl.to(poster, { ...rise, duration: 1.1 }, SETTINGS.posterAt);

    // ④ Kwon Na Yeong
    tl.to(name, rise, SETTINGS.nameAt);

    // ⑤ 메인 문구: 창문 아래(115%)에서 제자리(0)로 한 줄씩 + 투명 → 선명
    tl.fromTo(lines,
      { yPercent: 115, y: 0, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1,
        ease: 'power4.out',
        stagger: SETTINGS.lineGap,
      },
      SETTINGS.headlineAt
    );

    //    원형 텍스트: 왼쪽에서 오른쪽으로 미끄러지듯 들어와요 (글자 회전은 CSS 그대로)
    tl.fromTo(circle,
      { opacity: 0, x: -SETTINGS.circleFrom },
      { opacity: 1, x: 0, duration: 1, ease: SETTINGS.ease, clearProps: 'transform' },
      SETTINGS.headlineAt + 0.1
    );

    //    철학 문구: 아래에서 살짝 올라와요
    tl.fromTo(philosophy,
      { opacity: 0, y: SETTINGS.rise },
      rise,
      SETTINGS.headlineAt + 0.18
    );
  }

  return { init };
})();
