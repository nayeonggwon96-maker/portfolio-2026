/* =========================================================
   works.js — 3. WORKS 섹션
   참고: itddaa.com 세 번째 화면 (흩어진 이미지가 화면 중앙으로 빨려 들어가는 전환)
   움직임·시간은 참고 사이트를 직접 재서 똑같이 맞췄어요.

   [흐름]
   - WORKS가 화면 맨 위에 닿으면 페이지 스크롤이 잠시 멈추고, 아래 순서가 정해진 시간대로 재생돼요
       0.0초  검은 세로 막대 8개가 왼쪽부터 0.08초 간격으로 위에서 내려와 흰 화면을 덮어요 (세로 블라인드)
       1.2초  화면 가장자리 글자가 바깥(1.4배)에서 안으로 줄어들며 나타나요
       1.6초  십자선이 그려지고, 가운데 박스·PROJECT·키워드가 나타나요
       1.9초  흩어진 이미지들이 차례로 나타나요
       2.4초  흩어진 이미지·키워드·색 점이 12시 방향부터 시계 방향으로 0.1초 간격, 하나씩
              살짝 떨리다가 ~!@# 기호 조각으로 부서지고, 조각들이 곡선을 그리며 가루처럼 화면 중앙으로 흘러 들어가요
       4.8초  가운데에서 프로젝트 화면이 나타나 (5.2초부터) 0.2배 → 화면 가득 커지며 덮어요
   - 다 나타나면 휠 한 번에 프로젝트 하나씩 넘어가요 (화면이 픽셀 조각으로 바뀌는 전환)
   - 마지막 프로젝트에서 아래로 → 휠 한 번에 CONTACT 화면이 아래에서 쭉 올라와 화면을 채워요 (SETTINGS.toContactSec)
   - 첫 프로젝트에서 위로 → 3배 빠르게 되감기며 위로 올라가요
   - 아래쪽에서 다시 올라오면 → 프로젝트 화면에서 멈추고, 휠로 거꾸로 넘겨볼 수 있어요
   ========================================================= */

const Works = (() => {

  /* ★ 수정하기 쉬운 설정값 (참고 사이트 실측값) */
  const SETTINGS = {
    // 타임라인에서 각 단계가 시작하는 시각 (초)
    blindDrop: 0.6,        // 블라인드 막대 하나가 내려오는 시간 (초)
    blindGap: 0.08,        // 막대끼리 출발 시간차 (초)
    borderAt: 1.2,         // 가장자리 글자 (블라인드가 다 덮은 뒤)
    cardAt: 2.4,           // 이미지가 빨려 들어가기 시작
    listAt: 4.8,           // 프로젝트 화면 등장
    thumbsAt: 1.9,         // 흩어진 이미지가 나타나기 시작 (부서지기 전에 먼저 보여야 해요)
    suckGap: 0.1,          // 하나씩 부서지는 시간차 (초). 클수록 하나하나 또렷하게, 작을수록 한꺼번에

    // 기호 조각 (부서져 흘러 들어가는 가루)
    bits: { thumb: 28, word: 12, dot: 6 },   // ★ 하나가 부서질 때 생기는 기호 개수 (이미지 / 키워드 / 색 점)
    bitSize: [20, 32],     // 기호 글자 크기 범위 (Figma px). 중앙에 가까워질수록 절반까지 작아져요
    bitDelay: 0.3,         // 조각들이 출발하는 시간 흩어짐 (초)
    bitDur: [0.7, 1.1],    // 조각 하나가 중앙까지 가는 시간 범위 (초)
    bitBend: 0.7,          // 곡선으로 휘는 정도 (0 = 직선)
    bitFlip: 0.08,         // 기호 모양이 바뀌는 간격 (초)
    breakDur: 0.25,        // 원래 모양이 사라지는 시간 (초)

    // 가운데 네모·십자선 반응 (빨아들이는 쪽): 하나 삼킬 때마다 빛이 선을 타고 들어오고, 네모가 꿀렁이며 줄어들어요
    eatAt: 0.95,           // 부서지기 시작한 뒤 "삼켰다"고 보는 시각 (초) = 빛이 가운데 닿는 순간
    boxShrink: 0.51,       // ★ 다 삼켰을 때 네모가 줄어드는 정도 (0.51 → 49% 크기 = 프로젝트 화면이 처음 나타나는 크기와 비슷)
    lineShrink: 0.55,      // 다 삼켰을 때 십자선이 가운데로 짧아지는 정도
    lineFade: 14,          // ★ 십자선 끝이 흐려지는 길이 (rem, 최대값). 0이면 예전처럼 뚝 끊겨요
    gulp: 0.07,            // (0.035 → 0.07 크게) 삼킬 때마다 네모가 꿀렁 커지는 정도
    lightRun: 0.75,        // 빛 한 점이 선 끝에서 가운데까지 달리는 시간 (초)
    lightSize: 7,          // (5 → 7 크게) 빛 점 크기 (Figma px)
    glowSize: 70,          // (50 → 70 크게) 가운데 빛의 최대 크기 (Figma px)
    shake: 6,              // 부서지기 직전 좌우로 떨리는 폭 (Figma px)
    reverseSpeed: 3,       // 위로 돌아갈 때 되감기 속도 (3 = 3배 빠르게)
    toContactSec: 1.4,     // ★ 마지막 프로젝트에서 휠 한 번 → CONTACT가 다 올라오기까지 걸리는 시간 (초)

    // 프로젝트 넘기기 (픽셀 전환)
    pixelDuration: 1000,   // 전환 시간 (ms)
    blockRatio: 0.01,      // 픽셀 한 칸 크기 = 화면 너비의 1%
    noise: 0.4,            // 칸마다 바뀌는 순서를 얼마나 흩트릴지 (0 = 깔끔한 대각선)
    edge: 0.15,            // 바뀌는 경계선에 기호가 보이는 두께
    symbols: '~!@#$%^&*()_+-=[]{}|;:,.<>?/',
    overPanel: 950,        // 상세 패널(z-index 900)에서 넘어올 때 WORKS 무대를 잠깐 올리는 높이
    stepQuiet: 200,        // 휠이 이만큼(ms) 조용해야 다음 휠을 받아요 (트랙패드 관성으로 두 개 넘어가는 것 방지)
    waitMax: 4,            // ★ 이미지·글꼴이 아직 다 안 왔을 때, 흩어진 이미지가 나오기 직전에 기다려 주는 최대 시간 (초)
  };

  // 프로젝트 배경: Figma 화면 위치 그대로 (x, y, 너비, 높이: Figma px)
  const PROJECTS = [
    { // 01 논픽션 (Figma WORKS)
      images: [
        ['assets/images/works/nonfiction/main-banner.jpg', 519, 319, 881, 466],
        ['assets/images/works/nonfiction/instagram.jpg', -198, 667, 438, 247],
        ['assets/images/works/nonfiction/store.jpg', 1659, 445, 604, 340],
        ['assets/images/works/nonfiction/new-product.jpg', -113, 112, 497, 280],
        ['assets/images/works/nonfiction/category.jpg', 1398, -64, 522, 294],
        ['assets/images/works/nonfiction/bestseller.jpg', 517, 914, 881, 496],
      ],
    },
    { // 02 펫하우스 (Figma 펫하우스 프로젝트)
      images: [
        ['assets/images/works/pethouse/screen-4.png', 959, 251, 268, 579],
        ['assets/images/works/pethouse/screen-9.png', 692, 250, 268, 580],
        ['assets/images/works/pethouse/screen-14.png', -48, 132, 155, 337],
        ['assets/images/works/pethouse/screen-15.png', 1566, 0, 173, 375],
        ['assets/images/works/pethouse/screen-13.png', 355, 155, 189, 402],
        ['assets/images/works/pethouse/screen-16.png', 1753, 439, 167, 363],
        ['assets/images/works/pethouse/screen-5.png', 1392, 740, 214, 464],
        ['assets/images/works/pethouse/screen-6.png', 842, -351, 254, 551],
        ['assets/images/works/pethouse/screen-7.png', -79, 608, 215, 466],
        ['assets/images/works/pethouse/screen-11.png', 301, 758, 186, 404],
      ],
    },
    { // 03 온스테이지 (논픽션과 같은 배치)
      images: [
        ['assets/images/works/onstage/main-banner.jpg', 519, 319, 881, 466],
        ['assets/images/works/onstage/reviews.jpg', -198, 667, 438, 247],
        ['assets/images/works/onstage/tickets.jpg', 1659, 445, 604, 340],
        ['assets/images/works/onstage/calendar.jpg', -113, 112, 497, 280],
        ['assets/images/works/onstage/genres.jpg', 1398, -64, 522, 294],
        ['assets/images/works/onstage/featured.jpg', 517, 914, 881, 496],
      ],
    },
  ];

  let section, stage, list, items, canvas, ctx;
  let tl = null;
  let trigger = null;
  let played = false;        // 이번에 들어와서 애니메이션을 재생했는지
  let locked = false;        // 페이지 스크롤을 멈춰둔 상태인지
  let stepping = false;      // 휠로 프로젝트를 넘길 수 있는 상태인지
  let current = 0;           // 보이는 프로젝트 번호
  let blindEnd = 0;          // 블라인드가 화면을 다 덮는 시각 (초)
  let assetsReady = false;   // 흩어진 이미지·첫 프로젝트 배경·기호 글꼴을 다 불러왔는지
  let assetsPromise = null;

  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 10;   // Figma 1px → 화면 px

  /* ---------- 페이지 스크롤 멈춤 / 다시 움직임 ---------- */
  function lock() {
    if (locked) return;
    locked = true;
    SmoothScroll.stop();
  }

  function unlock() {
    if (!locked) return;
    locked = false;
    SmoothScroll.start();
  }

  /* =========================================================
     1) 등장 타임라인 (참고 사이트와 같은 순서·시간·속도 곡선)
     ※ 속도 곡선을 따로 적지 않은 곳은 GSAP 기본값 power1.out (빠르게 출발 → 부드럽게 멈춤) 이에요
     ========================================================= */
  // 같은 결과가 나오는 "가짜 무작위" (다시 재생해도 기호 조각이 늘 같은 길로 흘러가요)
  function random(seed) {
    let v = seed;
    return () => {
      v = (v * 9301 + 49297) % 233280;
      return v / 233280;
    };
  }

  function buildTimeline() {
    const $ = (sel) => [...section.querySelectorAll(sel)];
    const thumbs = $('.works__thumb');
    const words = $('.works__word');   // 키워드 + 색 점
    const blinds = $('.works__blind');
    blindEnd = SETTINGS.blindDrop + (blinds.length - 1) * SETTINGS.blindGap;   // 다 덮는 시각
    const S = SETTINGS;

    gsap.set(thumbs, { opacity: 0 });   // 이미지는 차례가 되면 나타나요
    gsap.set('.works__view', { autoAlpha: 0 });   // 검은 WORKS 화면은 블라인드가 다 덮은 뒤에 켜요

    tl = gsap.timeline({ paused: true, onUpdate: () => { onProgress(); drawBits(); } })
      // ① 세로 블라인드: 검은 막대가 왼쪽부터 시간차로 위에서 내려와 흰 화면을 덮어요
      .to(blinds, { scaleY: 1, duration: S.blindDrop, ease: 'power3.inOut', stagger: S.blindGap }, 0)
      // 막대가 다 덮으면 → 그 밑에 검은 WORKS 화면을 켜고 막대는 치워요 (눈에는 그대로 검은 화면)
      .set('.works__view', { autoAlpha: 1 }, blindEnd)
      .set(blinds, { autoAlpha: 0 }, blindEnd + 0.01)
      // ② 가장자리 글자: 1.4배 바깥에서 안으로
      .from('.works__border', { scale: 1.4, opacity: 0, duration: 1 }, S.borderAt)
      // ③ 십자선이 그려지고, 박스·PROJECT·키워드가 나타나요
      .from('.works__line--v', { scaleY: 0, duration: 1 }, S.borderAt + 0.4)
      .from('.works__line--h', { scaleX: 0, duration: 1 }, S.borderAt + 0.4)
      .from('.works__box', { opacity: 0, scale: 1.4, duration: 1 }, S.borderAt + 0.4)
      .from('.works__project', { opacity: 0, yPercent: 60, duration: 1 }, S.borderAt + 0.4)
      .from($('.works__word'), { opacity: 0, y: 60, duration: 0.8, stagger: 0.05 }, S.borderAt + 0.4)
      // ⑤ 프로젝트 화면: 가운데에 작게 나타났다가(0.2배) 화면 가득 커지고, 배경이 어두워져요
      .from('.works__list-inner', { opacity: 0, y: 60, duration: 0.8 }, S.listAt)
      .from('.works__list', { scale: 0.2, duration: 0.8 }, S.listAt + 0.4)
      .from('.works__dim', { opacity: 0, duration: 0.8 }, S.listAt + 0.8);

    // ④ 흩어진 것들(이미지·키워드·색 점)이 시간차로 하나씩 기호 조각으로 부서져 중앙으로 흘러 들어가요
    //    순서: 12시 방향부터 시계 방향으로 한 바퀴
    //    각자: 살짝 떨림 → 원래 모양은 사라지고 → 그 자리에서 생긴 기호 조각들이 곡선을 그리며 중앙으로
    //    (기호 조각은 drawBits가 타임라인 시간에 맞춰 캔버스에 그려요 → 되감을 때도 거꾸로 모여 돌아와요)
    thumbs.forEach((el, i) => tl.to(el, { opacity: 1, duration: 0.4 }, S.thumbsAt + i * 0.05));
    const rnd = random(11);
    bits = scattered(thumbs, words).map((el, i) => {
      const at = S.cardAt + i * S.suckGap;
      const shake = () => S.shake * rem();
      // 부서지기 직전 좌우로 떨림 (홀수 번 반복 + yoyo → 제자리에서 끝나요)
      tl.to(el, { x: shake, duration: 0.04, repeat: 3, yoyo: true, ease: 'none' }, at - 0.16);
      tl.to(el, { opacity: 0, duration: S.breakDur, ease: 'power1.in', immediateRender: false }, at);

      const kind = el.classList.contains('works__thumb') ? 'thumb' : el.classList.contains('works__dot') ? 'dot' : 'word';
      const color = kind === 'dot' ? DOT_COLORS[[...el.classList].find((c) => c.startsWith('works__dot--'))] || '#fff' : '#fff';
      const parts = [];
      for (let j = 0; j < S.bits[kind]; j++) {
        parts.push({
          u: rnd(), v: rnd(),                                   // 원래 모양 안의 출발 위치 (0~1)
          delay: rnd() * S.bitDelay,
          dur: S.bitDur[0] + rnd() * (S.bitDur[1] - S.bitDur[0]),
          bend: (rnd() - 0.5) * S.bitBend,
          size: S.bitSize[0] + rnd() * (S.bitSize[1] - S.bitSize[0]),
          seed: Math.floor(rnd() * 100),
        });
      }
      return { el, at, color, parts };
    });
  }

  /* ---------- 기호 조각 그리기 ----------
     타임라인 시간(tl.time())만 보고 그때의 위치를 계산해요 → 재생·되감기·건너뛰기 모두 같은 그림 */
  const DOT_COLORS = { 'works__dot--yellow': '#F6F238', 'works__dot--green': '#6BFD5B', 'works__dot--pink': '#FF8DDB' };
  let bits = [];
  let bitsCanvas, bitsCtx;

  function setupBits() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bitsCanvas.width = Math.round(bitsCanvas.clientWidth * dpr);
    bitsCanvas.height = Math.round(bitsCanvas.clientHeight * dpr);
  }

  function drawBits() {
    if (!bitsCtx) return;
    const S = SETTINGS;
    const c = bitsCtx;
    const t = tl.time();
    c.clearRect(0, 0, bitsCanvas.width, bitsCanvas.height);
    drawPull(t);
    if (t < S.cardAt || !bits.length) return;

    const cr = bitsCanvas.getBoundingClientRect();
    const k = bitsCanvas.width / (cr.width || 1);         // 화면 px → 캔버스 px
    const cx = bitsCanvas.width / 2;
    const cy = bitsCanvas.height / 2;
    const fig = rem() * k;                                 // Figma 1px → 캔버스 px
    const flip = Math.floor(t / S.bitFlip);
    const smooth = (p) => p * p * (3 - 2 * p);
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    bits.forEach(({ el, at, color, parts }) => {
      if (t < at) return;
      const r = el.getBoundingClientRect();
      const left = (r.left - cr.left) * k;
      const top = (r.top - cr.top) * k;
      c.fillStyle = color;
      parts.forEach((pt) => {
        const p = (t - at - pt.delay) / pt.dur;
        if (p <= 0 || p >= 1) return;
        const q = smooth(p);
        const ox = left + pt.u * r.width * k;
        const oy = top + pt.v * r.height * k;
        // 출발점 → 중앙을 잇는 선의 가운데에서 옆으로 비켜난 점을 지나는 곡선
        const bx = (ox + cx) / 2 - (cy - oy) * pt.bend;
        const by = (oy + cy) / 2 + (cx - ox) * pt.bend;
        const x = (1 - q) * (1 - q) * ox + 2 * (1 - q) * q * bx + q * q * cx;
        const y = (1 - q) * (1 - q) * oy + 2 * (1 - q) * q * by + q * q * cy;
        c.globalAlpha = Math.min(1, p / 0.08) * (1 - Math.max(0, (p - 0.75) / 0.25));
        c.font = `600 ${(pt.size * (1 - 0.5 * q) * fig).toFixed(1)}px Rajdhani, sans-serif`;
        c.fillText(S.symbols[(pt.seed + flip) % S.symbols.length], x, y);
      });
    });
    c.globalAlpha = 1;
  }

  /* ---------- 가운데 네모·십자선이 빨아들이는 모습 ----------
     하나가 부서질 때마다 빛 한 점이 가장 가까운 십자선을 타고 가운데로 달려가고,
     닿는 순간 네모가 꿀렁 커졌다가 조금씩 작아져요 (십자선도 가운데로 짧아져요).
     tl.time()만 보고 계산 → 되감을 때도 그대로 거꾸로 */
  function drawPull(t) {
    const S = SETTINGS;
    const box = section.querySelector('.works__box');
    const lineV = section.querySelector('.works__line--v');
    const lineH = section.querySelector('.works__line--h');
    if (!box || !bits.length) return;
    const ease2 = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    const clamp = (v) => Math.max(0, Math.min(1, v));

    // 삼킨 양(0~1)과 지금 꿀렁이는 정도(0~1)
    let eaten = 0, gulp = 0;
    bits.forEach(({ at }) => {
      const d = t - (at + S.eatAt);
      eaten += ease2(clamp(d / 0.3));
      if (d > 0 && d < 0.3) gulp = Math.max(gulp, Math.sin(Math.PI * d / 0.3));
    });
    eaten /= bits.length;

    // 네모: CSS scale 속성으로 (등장할 때 쓰는 transform과 따로 곱해져서 서로 부딪히지 않아요)
    box.style.scale = eaten || gulp ? String(1 - S.boxShrink * eaten + S.gulp * gulp) : '';
    box.style.borderColor = gulp ? `rgba(255, 255, 255, ${(0.8 + 0.2 * gulp).toFixed(3)})` : '';
    // 십자선: 양 끝을 잘라내서 가운데로 짧아지게 (그려지는 방향의 transform은 그대로)
    const cut = (S.lineShrink * eaten * 50).toFixed(2);
    lineV.style.clipPath = eaten ? `inset(${cut}% 0 ${cut}% 0)` : '';
    lineH.style.clipPath = eaten ? `inset(0 ${cut}% 0 ${cut}%)` : '';
    // 잘린 끝이 뚝 끊기지 않고 부드럽게 흐려지며 사라지게 (2026-12-10 B안)
    // 흐려지는 길이 = 남은 선 반쪽의 45% (최대 SETTINGS.lineFade rem), 줄어들기 시작하면서 서서히 생겨요
    const fadeMask = (el, dir, size) => {
      if (!eaten) { el.style.maskImage = el.style.webkitMaskImage = ''; return; }
      const c = S.lineShrink * eaten * 50;                      // 한쪽에서 잘린 양 (%)
      const half = size * (1 - c / 50) / 2;                     // 남은 선 반쪽 길이 (px)
      const f = Math.min(S.lineFade * rem(), half * 0.45) * Math.min(1, eaten * 8);
      const m = `linear-gradient(${dir}, transparent ${c}%, #000 calc(${c}% + ${f.toFixed(1)}px), #000 calc(${100 - c}% - ${f.toFixed(1)}px), transparent ${100 - c}%)`;
      el.style.maskImage = el.style.webkitMaskImage = m;
    };
    fadeMask(lineV, 'to bottom', lineV.offsetHeight);
    fadeMask(lineH, 'to right', lineH.offsetWidth);
    // 십자선: 평소 60% → 삼키는 순간 최대 85%까지만 밝아져요 (조금 연하게, 2026-12-10)
    const lineA = gulp ? `rgba(255, 255, 255, ${(0.6 + 0.25 * gulp).toFixed(3)})` : '';
    lineV.style.background = lineA;
    lineH.style.background = lineA;
    if (t < S.cardAt) return;

    // 빛 점과 가운데 빛 (캔버스)
    const c = bitsCtx;
    const cr = bitsCanvas.getBoundingClientRect();
    const k = bitsCanvas.width / (cr.width || 1);
    const W = bitsCanvas.width, H = bitsCanvas.height, cx = W / 2, cy = H / 2;
    const fig = rem() * k;
    bits.forEach(({ el, at }) => {
      const p = (t - (at + S.eatAt - S.lightRun)) / S.lightRun;
      if (p <= 0 || p >= 1.15) return;
      // 가장 가까운 십자선 팔 (화면 비율을 고려해서 위·아래·왼쪽·오른쪽 중 하나)
      if (!el._arm) {
        const r = el.getBoundingClientRect();
        const dx = ((r.left + r.width / 2) - cr.left) * k - cx, dy = ((r.top + r.height / 2) - cr.top) * k - cy;
        el._arm = Math.abs(dx) / W > Math.abs(dy) / H ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'b' : 't');
      }
      const arm = el._arm;
      const len = arm === 'l' || arm === 'r' ? cx : cy;
      // 십자선이 짧아진 만큼 선 끝에서 출발해요
      const d = len * (1 - S.lineShrink * eaten) * (1 - ease2(clamp(p)));
      const x = arm === 'l' ? cx - d : arm === 'r' ? cx + d : cx;
      const y = arm === 't' ? cy - d : arm === 'b' ? cy + d : cy;
      const g = c.createRadialGradient(x, y, 0, x, y, S.lightSize * 2 * fig);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.8)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = p < 1 ? Math.min(1, p * 6) : 1 - (p - 1) / 0.15;
      c.fillStyle = g;
      c.fillRect(x - S.lightSize * 2 * fig, y - S.lightSize * 2 * fig, S.lightSize * 4 * fig, S.lightSize * 4 * fig);
    });
    if (eaten > 0) {
      const R = S.glowSize * (0.2 + 0.6 * eaten + 0.2 * gulp) * fig;
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = Math.min(1, eaten * 1.4);   // (PROJECT 글자가 비쳐 보이도록 옅게)
      c.fillStyle = g;
      c.fillRect(cx - R, cy - R, R * 2, R * 2);
    }
    c.globalAlpha = 1;
  }

  // 이미지 + 키워드 + 색 점을 화면 중앙 기준 시계 방향(12시부터) 순서로 정렬
  function scattered(thumbs, words) {
    const cx = 960;     // Figma 화면 중앙 (판 안의 좌표, px가 아니라 Figma 단위)
    const cy = 551.5;
    const k = rem();
    return [...thumbs, ...words]
      .map((el) => {
        const x = (el.offsetLeft + el.offsetWidth / 2) / k - cx;
        const y = (el.offsetTop + el.offsetHeight / 2) / k - cy;
        const angle = (Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2);
        return { el, angle };
      })
      .sort((p, q) => p.angle - q.angle)
      .map((item) => item.el);
  }

  // 타임라인 진행에 맞춰: 70% → 첫 프로젝트 글자 등장 + 휠로 넘기기 가능 (참고 사이트와 같은 시점)
  function onProgress() {
    const p = tl.progress();
    if (!tl.reversed()) {
      if (p > 0.7 && !items.some((li) => li.classList.contains('is-on'))) showItem(current);
      if (p > 0.7 && !stepping) {
        stepping = true;
        list.classList.add('is-on');
      }
    } else if (p < 0.7 && stepping) {
      // 되감는 중: 넘기기 끄고, 첫 프로젝트로 돌려놔요
      stepping = false;
      list.classList.remove('is-on');
      jumpToProject(0);
    }
  }

  /* =========================================================
     2) 스크롤 연결: 화면 맨 위에 닿으면 멈추고 재생
     ========================================================= */
  /* ---------- 처음 방문해서 이미지가 아직 덜 왔을 때 (2026-12-14) ----------
     인터넷이 느리거나 처음 들어온 사람은 WORKS에 닿았을 때 이미지·글꼴이 아직 오는 중일 수 있어요.
     그대로 재생하면 빈 상자가 부서지고, 프로젝트 화면이 검게 나와요. (새로고침하면 저장돼 있어서 괜찮았던 이유)
     → 다 오지 않았으면 흩어진 이미지가 나오기 직전(thumbsAt)에 잠깐 멈췄다가, 다 오면 이어서 재생해요.
       최대 SETTINGS.waitMax초까지만 기다리고, 그래도 안 오면 그냥 이어서 재생해요. */
  function waitAssets() {
    const imgs = [...section.querySelectorAll('.works__thumb img, img.works__dot')].map((img) => (
      img.complete ? Promise.resolve() : new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      })
    ));
    const font = document.fonts ? document.fonts.load('600 1em Rajdhani').catch(() => {}) : Promise.resolve();
    assetsPromise = Promise.all([...imgs, font, pixel.firstReady]).then(() => { assetsReady = true; });
  }

  function holdUntilReady() {
    if (assetsReady) return;
    const at = SETTINGS.thumbsAt - 0.05;
    tl.addPause(at);
    const go = () => {
      tl.removePause(at);
      if (tl.paused() && !tl.reversed()) tl.play();
    };
    Promise.race([assetsPromise, new Promise((r) => setTimeout(r, SETTINGS.waitMax * 1000))]).then(go);
  }

  // skipBlinds: 블라인드 없이 검은 화면부터 (메뉴·스크롤로 들어올 때는 배경이 이미 검어서 블라인드가 안 보여요)
  function playIn(skipBlinds = true) {
    if (played) return;
    played = true;
    lock();
    holdUntilReady();
    tl.timeScale(1).play(skipBlinds ? blindEnd : 0);
  }

  // 아래에서 다시 올라왔을 때: 프로젝트 화면(다 나타난 상태)에서 멈춰요
  function enterBack() {
    played = true;
    if (tl.progress() < 1) tl.progress(1);
    stepping = true;
    list.classList.add('is-on');
    lock();
  }

  // 메뉴로 WORKS를 그냥 지나갈 때(예: CONTACT 클릭): 멈추지 않고 다 나타난 상태로
  function passBy() {
    played = true;
    tl.progress(1);
  }

  /* ABOUT 상세 패널 마지막 페이지에서 아래로 → WORKS (about-detail.js가 불러요)
     ① 뒤 페이지를 WORKS 위치로 순간 이동 (패널이 덮고 있어서 안 보여요)
     ② WORKS 무대를 패널보다 위로 올리고 블라인드 재생 → 검은 막대가 흰 패널 위로 내려와요
     ③ 다 덮으면 onCovered()로 패널을 닫고, 무대를 원래 높이로 → 이어서 WORKS 등장 */
  let fromDetail = false;
  function enterFromDetail(onCovered) {
    fromDetail = true;
    SmoothScroll.jumpTo(trigger.start + 1);
    ScrollTrigger.update();                    // 바로 고정(pin) 상태로
    played = true;
    stepping = false;
    lock();
    gsap.set(stage, { zIndex: SETTINGS.overPanel });
    holdUntilReady();
    tl.timeScale(1).play(0);
    gsap.delayedCall(blindEnd + 0.05, () => {
      if (typeof onCovered === 'function') onCovered();
      gsap.set(stage, { clearProps: 'zIndex' });
      fromDetail = false;
    });
  }

  function buildTrigger() {
    const anchoring = () => (SmoothScroll.anchoring ? SmoothScroll.anchoring() : null);

    trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=100%',
      pin: stage,
      onEnter: () => {
        if (fromDetail) return;
        const to = anchoring();
        if (to === '#works') return;           // 메뉴 WORKS: 도착한 뒤(smoothscroll:end) 재생
        if (to) { passBy(); return; }          // 다른 메뉴로 지나가는 중
        playIn();
      },
      onEnterBack: () => {
        if (anchoring()) { passBy(); return; }
        enterBack();
      },
      // 위로 되감기 후 다시 아래로 내려오면 (onEnter가 다시 안 불릴 수 있어서) 여기서 재생
      onUpdate: (self) => {
        if (self.direction === 1 && !played && self.progress < 0.5 && !fromDetail && !anchoring()) playIn();
      },
    });

    // 메뉴 WORKS로 도착하면 재생
    document.addEventListener('smoothscroll:end', (e) => {
      if (e.detail.id !== '#works' || played) return;
      if (Math.abs(window.scrollY - trigger.start) < 10) playIn();
    });

    // 새로고침 등으로 처음부터 WORKS 아래에 있으면: 프로젝트 화면이 다 나타난 상태로
    if (trigger.progress === 1 && window.scrollY > trigger.end) {
      tl.progress(1);
      played = true;
    }
  }

  /* =========================================================
     3) 휠 한 번에 프로젝트 하나씩
     ========================================================= */
  let lastWheel = 0;
  function bindWheel() {
    window.addEventListener('wheel', (e) => {
      if (!locked) return;
      const now = performance.now();
      const quiet = now - lastWheel;
      lastWheel = now;
      if (!stepping || pixel.running) return;  // 등장 중이거나 넘어가는 중에는 무시
      if (quiet < SETTINGS.stepQuiet) return;  // 같은 휠 동작(관성)이 이어지는 중
      if (Math.abs(e.deltaY) < 4) return;

      if (e.deltaY > 0) {
        if (current < items.length - 1) goTo(current + 1, 1);
        else leaveDown();                       // 마지막 프로젝트 → CONTACT가 휠 한 번에 쭉 올라와요
      } else {
        if (current > 0) goTo(current - 1, -1);
        else leaveUp();                         // 첫 프로젝트 → 되감으며 위로
      }
    }, { passive: true });
  }

  // 마지막 프로젝트에서 아래로: 스크롤 멈춤을 풀고, CONTACT 맨 위까지 자동으로 부드럽게 이동
  // (+1px: CONTACT의 고정 지점을 확실히 "지나서" 도착해야 CONTACT 쪽 자동 재생이 이어져요)
  function leaveDown() {
    unlock();
    const contact = document.querySelector('.contact');
    if (!contact) return;
    const y = contact.getBoundingClientRect().top + window.scrollY + 1;
    SmoothScroll.glide(y, { duration: SETTINGS.toContactSec });
  }

  function leaveUp() {
    stepping = false;
    played = false;
    list.classList.remove('is-on');
    tl.timeScale(SETTINGS.reverseSpeed).reverse();
    unlock();
  }

  /* ---------- 프로젝트 글자 바꾸기 ---------- */
  function showItem(index) {
    items.forEach((li, i) => li.classList.toggle('is-on', i === index));
  }

  function goTo(index, dir) {
    pixel.start(current, index, dir);
    current = index;
    showItem(index);
  }

  /* ---------- 번호(01 02 03 04)를 눌러 프로젝트 이동 ----------
     실제 프로젝트가 있는 번호만 누를 수 있어요 (지금은 01·02·03).
     04 프로젝트(<li class="works__item">)를 index.html에 추가하면 자동으로 눌리게 돼요. */
  function bindNums() {
    section.querySelectorAll('.works__nums li').forEach((num) => {
      const index = [...num.parentElement.children].indexOf(num);
      if (index >= items.length) return;          // 아직 프로젝트가 없는 번호는 그대로 둬요

      num.classList.add('is-link');
      num.setAttribute('role', 'button');
      num.setAttribute('tabindex', '0');           // Tab 키로도 고를 수 있게
      num.setAttribute('aria-label', `프로젝트 ${num.textContent} 보기`);

      const go = () => {
        if (!stepping || pixel.running) return;    // 등장 중이거나 넘어가는 중에는 무시
        if (index === current) return;             // 이미 보고 있는 프로젝트
        goTo(index, index > current ? 1 : -1);     // 뒤 번호면 왼쪽 위부터, 앞 번호면 오른쪽 아래부터 바뀌어요
      };
      num.addEventListener('click', go);
      num.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });
  }

  // 전환 없이 바로 (되감을 때)
  function jumpToProject(index) {
    current = index;
    showItem(index);
    pixel.draw(index);
  }

  /* =========================================================
     4) 픽셀 전환 (캔버스)
     화면을 작은 칸(너비의 1%)으로 나누고, 대각선 순서(+ 약간의 무작위)로 한 칸씩 다음 화면으로 바꿔요.
     바뀌는 경계선의 칸에는 검정 바탕에 기호(~!@# …)가 잠깐 보여요.
     ========================================================= */
  const pixel = {
    running: false,
    collages: [],     // 프로젝트별 배경 (미리 그려둔 캔버스)
    cells: [],
    size: 0,
    symbolSheet: null,
    images: [],       // 프로젝트별 불러온 이미지

    // 캔버스 크기·칸·배경을 화면 크기에 맞춰 준비
    setup() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      canvas.width = w;
      canvas.height = h;
      this.size = w * SETTINGS.blockRatio;

      // 칸 목록: 대각선 위치(0~1) + 무작위 + 기호 번호
      const cols = Math.ceil(w / this.size);
      const rows = Math.ceil(h / this.size);
      this.cells = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          this.cells.push({
            x: Math.floor(x * this.size),
            y: Math.floor(y * this.size),
            diag: (x / cols + y / rows) / 2,
            noise: Math.random() * SETTINGS.noise,
            symbol: Math.floor(Math.random() * SETTINGS.symbols.length),
          });
        }
      }

      // 기호 그림판 (한 줄로 미리 그려두고 잘라 써요 → 빠름)
      const s = Math.ceil(this.size);
      const sheet = document.createElement('canvas');
      sheet.width = s * SETTINGS.symbols.length;
      sheet.height = s;
      const sc = sheet.getContext('2d');
      sc.font = `bold ${s * 0.6}px Arial, sans-serif`;
      sc.textAlign = 'center';
      sc.textBaseline = 'middle';
      sc.fillStyle = '#fff';
      [...SETTINGS.symbols].forEach((ch, i) => sc.fillText(ch, i * s + s / 2, s / 2));
      this.symbolSheet = sheet;

      this.buildCollages();
    },

    // 프로젝트 배경: Figma 화면(1920 × 1103)을 화면 정가운데에 맞춰 이미지들을 배치해 그려요
    buildCollages() {
      const w = canvas.width;
      const h = canvas.height;
      const k = rem();
      const ox = w / 2 - 960 * k;
      const oy = h / 2 - 551.5 * k;
      this.collages = PROJECTS.map((project, pi) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cc = c.getContext('2d');
        cc.fillStyle = '#000';
        cc.fillRect(0, 0, w, h);
        project.images.forEach(([, x, y, iw, ih], ii) => {
          const img = this.images[pi] && this.images[pi][ii];
          if (img) drawCover(cc, img, ox + x * k, oy + y * k, iw * k, ih * k);
        });
        return c;
      });
    },

    // 이미지 불러오기 (다 불러오면 배경을 다시 그려요)
    // 프로젝트 하나가 다 오면 바로 그 배경부터 다시 그려요 (모든 프로젝트를 기다리지 않아요)
    load() {
      const jobs = PROJECTS.map((project, pi) => Promise.all(project.images.map(([src], ii) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { (this.images[pi] ||= [])[ii] = img; resolve(); };
        img.onerror = resolve;
        img.src = src;
      }))).then(() => {
        this.buildCollages();
        if (!this.running) this.draw(current);
      }));
      this.firstReady = jobs[0] || Promise.resolve();   // 첫 프로젝트 배경 (WORKS 등장 때 바로 보여야 해요)
      return Promise.all(jobs);
    },

    draw(index) {
      if (this.collages[index]) ctx.drawImage(this.collages[index], 0, 0);
    },

    // from → to 전환 (dir 1 = 왼쪽 위부터, -1 = 오른쪽 아래부터)
    start(from, to, dir) {
      this.running = true;
      const off = document.createElement('canvas');
      off.width = canvas.width;
      off.height = canvas.height;
      const oc = off.getContext('2d');
      const s = Math.ceil(this.size);
      const cell = s + 1;
      const t0 = performance.now();
      let frame = 0;

      const render = (now) => {
        const ratio = Math.min((now - t0) / SETTINGS.pixelDuration, 1);   // 일정한 속도
        frame++;
        // 참고 사이트처럼 두 프레임에 한 번 그려요 (기호가 톡톡 끊기며 바뀌는 느낌)
        if (frame % 2 === 0 || ratio === 1) {
          const limit = ratio * (1.5 + SETTINGS.noise);
          ctx.drawImage(this.collages[to], 0, 0);          // 아래: 다음 화면
          oc.globalCompositeOperation = 'source-over';
          oc.clearRect(0, 0, off.width, off.height);
          oc.drawImage(this.collages[from], 0, 0);          // 위: 지금 화면 (바뀐 칸만 뚫어요)
          oc.globalCompositeOperation = 'destination-out';
          for (const c of this.cells) {
            const at = (dir === 1 ? c.diag : 1 - c.diag) + c.noise;
            if (limit > at) {
              oc.fillRect(c.x, c.y, cell, cell);
              if (limit < at + SETTINGS.edge) {           // 경계선: 검정 칸 + 기호
                ctx.fillStyle = '#000';
                ctx.fillRect(c.x, c.y, cell, cell);
                ctx.drawImage(this.symbolSheet, c.symbol * s, 0, s, s, c.x, c.y, cell, cell);
              }
            }
          }
          ctx.drawImage(off, 0, 0);
        }
        if (ratio < 1) requestAnimationFrame(render);
        else {
          this.running = false;
          this.draw(to);
        }
      };
      requestAnimationFrame(render);
    },
  };

  // 상자를 꽉 채우도록 이미지를 잘라서 그리기 (CSS object-fit: cover 와 같아요)
  function drawCover(c, img, x, y, w, h) {
    const r = Math.max(w / img.width, h / img.height);
    const sw = w / r;
    const sh = h / r;
    c.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  }

  /* ---------- 창 크기가 바뀌면 ---------- */
  function onResize() {
    setupBits();
    bits.forEach(({ el }) => { el._arm = null; });   // 화면 비율이 바뀌면 가까운 십자선 팔을 다시 계산
    drawBits();
    pixel.setup();
    pixel.draw(current);
    // 떨림 폭 등 화면 크기에 따른 값 다시 계산 (등장 중이 아닐 때만)
    if (!tl.isActive()) {
      const p = tl.progress();
      tl.invalidate().progress(p);
    }
  }

  function init() {
    section = document.querySelector('.works');
    if (!section || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    stage = section.querySelector('.works__stage');
    list = section.querySelector('.works__list');
    items = [...section.querySelectorAll('.works__item')];
    canvas = section.querySelector('.works__canvas');
    ctx = canvas.getContext('2d', { alpha: false });

    pixel.setup();
    pixel.load();
    bitsCanvas = section.querySelector('.works__bits');
    bitsCtx = bitsCanvas ? bitsCanvas.getContext('2d') : null;
    if (bitsCanvas) setupBits();
    waitAssets();

    buildTimeline();
    buildTrigger();
    bindWheel();
    bindNums();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(onResize, 200);
    });
  }

  return { init, enterFromDetail };
})();
