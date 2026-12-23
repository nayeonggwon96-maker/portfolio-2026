/* =========================================================
   intro-posters.js — INTRO의 3D 포스터 원통

   [원리]
   포스터들을 가로로 누운 원통(드럼) 표면에 붙이고, 원통을 돌려요.
   - 앞쪽 포스터: 이미지가 선명하게 보여요
   - 뒤쪽 포스터: 이미지가 사라지고 반투명 회색 판이 돼요 (Figma 디자인)

   [움직임]
   - 가만히 있으면: 천천히 자동 회전
   - 위아래로 드래그: 직접 돌리기 (놓으면 부드럽게 감속)
   - 페이지 스크롤: 스크롤한 만큼 살짝 더 돌아요
   - 마우스 위치: 원통이 살짝 기울어요
   ========================================================= */

const IntroPosters = (() => {

  /* ---------------------------------------------------------
     ★ 수정하기 쉬운 설정값
     --------------------------------------------------------- */

  // 포스터 이미지 목록 (위에서부터 원통을 따라 순서대로 붙어요)
  // width / height 단위는 rem (Figma px ÷ 10)
  // 새 작업물이 생기면 이 목록의 src만 바꾸면 돼요.
  // (8칸을 유지해야 포스터 사이 간격과 회전 느낌이 그대로예요)
  const POSTERS = [
    { src: 'assets/images/posters/intro-01.jpg', alt: 'NONFICTION 웹사이트', width: 50, height: 26.5 },
    { src: 'assets/images/posters/intro-02.jpg', alt: 'PetHouse 앱',        width: 32, height: 34.7 },
    { src: 'assets/images/posters/intro-03.jpg', alt: 'ON STAGE 웹사이트',  width: 50, height: 26.5 },
    { src: 'assets/images/posters/intro-01.jpg', alt: 'NONFICTION 웹사이트', width: 50, height: 26.5 },
    { src: 'assets/images/posters/intro-02.jpg', alt: 'PetHouse 앱',        width: 32, height: 34.7 },
    { src: 'assets/images/posters/intro-03.jpg', alt: 'ON STAGE 웹사이트',  width: 50, height: 26.5 },
    { src: 'assets/images/posters/intro-01.jpg', alt: 'NONFICTION 웹사이트', width: 50, height: 26.5 },
    { src: 'assets/images/posters/intro-02.jpg', alt: 'PetHouse 앱',        width: 32, height: 34.7 },
  ];

  const SETTINGS = {
    radius: 30,          // 원통 반지름 (rem). 클수록 포스터 사이가 벌어져요
    perspective: 250,    // 원근감 (rem). 작을수록 3D가 과장돼요
    offsetX: 5,          // 원통 중심을 오른쪽으로 옮기는 정도 (rem)
    offsetY: 1.5,        // 원통 중심을 아래로 내리는 정도 (rem)
    tilt: 6,             // 원통 전체 기울기 (도). Figma처럼 오른쪽이 살짝 내려가요
    yaw: 18,             // 원통을 옆으로 돌린 각도 (도). 앞 포스터가 오른쪽, 뒤 판이 왼쪽에 보여요
    startAngle: 22.5,    // 처음 각도: 첫 번째 포스터가 정면보다 살짝 위에 오도록

    autoSpeed: 5.2,      // 자동 회전 속도 (도/초). 0이면 자동 회전 없음 (6 → 5.2로 살짝 느리게)
    idleDelay: 2500,     // 드래그를 멈춘 뒤 자동 회전이 다시 시작될 때까지 (밀리초)
    dragPower: 0.45,     // 드래그 1px당 회전 각도 (도)
    scrollPower: 0.12,   // 스크롤 1px당 회전 각도 (도)
    smoothness: 0.075,   // 따라가는 부드러움 (0~1). 작을수록 더 미끄러지듯 움직여요

    mouseYaw: 10,        // 마우스 좌우 위치에 따른 최대 회전 (도)
    mouseTilt: 3.4,      // 마우스 위아래 위치에 따른 최대 기울기 (도)

    introDelay: 600,     // 처음 등장을 시작하는 시간 (밀리초) — intro.js의 등장 순서 3번에 맞춰요
    introDuration: 1400, // 처음 등장 애니메이션 시간 (밀리초)
    introSpin: -126,     // 등장할 때 돌면서 들어오는 각도 (도)
  };

  /* ---------------------------------------------------------
     내부 상태 (여기부터는 수정할 일이 거의 없어요)
     --------------------------------------------------------- */
  let stage, drum, posterEls = [];
  const step = 360 / POSTERS.length;          // 포스터 사이 각도

  let target = SETTINGS.startAngle;           // 가야 할 각도
  let current = SETTINGS.startAngle;          // 지금 각도 (target을 부드럽게 따라가요)
  let velocity = 0;                           // 회전 속도 (속도감 표현용)
  let lastInteraction = -Infinity;            // 마지막으로 드래그한 시간

  let isDragging = false;
  let dragStartY = 0;
  let dragStartTarget = 0;

  let mouseX = 0, mouseY = 0;                 // -0.5 ~ 0.5 (화면 중앙이 0)
  let smoothMouseX = 0, smoothMouseY = 0;

  let lastScrollY = window.scrollY;
  let isVisible = true;
  let startTime = 0;
  let lastTime = 0;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 도우미 함수 ---------- */
  const toRad = (deg) => (deg * Math.PI) / 180;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  /* ---------- 1) 포스터 요소 만들기 ---------- */
  function createPosters() {
    POSTERS.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'poster';
      el.style.width = `${item.width}rem`;
      el.style.height = `${item.height}rem`;

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt;
      img.draggable = false;
      img.decoding = 'async';

      el.appendChild(img);
      drum.appendChild(el);
      posterEls.push({ el, img });
    });
  }

  /* ---------- 2) 이벤트 연결 ---------- */
  function bindEvents() {
    // 드래그 시작
    stage.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragStartY = e.clientY;
      dragStartTarget = target;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(e.pointerId);
    });

    // 드래그 중: 위로 끌면 포스터도 위로 굴러가요
    stage.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      target = dragStartTarget + (dragStartY - e.clientY) * SETTINGS.dragPower;
      lastInteraction = performance.now();
    });

    const endDrag = () => {
      isDragging = false;
      stage.classList.remove('is-dragging');
      lastInteraction = performance.now();
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // 마우스 위치 기억 (원통 기울기용)
    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX / window.innerWidth - 0.5;
      mouseY = e.clientY / window.innerHeight - 0.5;
    });

    // 스크롤한 만큼 살짝 더 돌기 (페이지 스크롤은 그대로 동작해요)
    window.addEventListener('scroll', () => {
      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (!reduceMotion) target += delta * SETTINGS.scrollPower;
    }, { passive: true });

    // 화면 밖에 있을 때는 계산을 멈춰서 컴퓨터 부담 줄이기
    new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    }).observe(stage);
  }

  /* ---------- 3) 매 프레임 실행: 각도 계산 → 포스터 배치 ---------- */
  function tick(now) {
    requestAnimationFrame(tick);

    const dt = Math.min(0.05, (now - lastTime) / 1000); // 지난 프레임부터 흐른 시간(초)
    lastTime = now;
    if (!isVisible) return;

    // 등장 진행도 (0 → 1)
    const introT = reduceMotion ? 1 : clamp((now - startTime) / SETTINGS.introDuration, 0, 1);
    const intro = easeOutCubic(introT);

    // 자동 회전: 등장이 끝나고, 드래그 중이 아니고, 마지막 조작 후 일정 시간이 지났을 때
    if (!reduceMotion && introT === 1 && !isDragging && now - lastInteraction > SETTINGS.idleDelay) {
      target += SETTINGS.autoSpeed * dt;
    }

    // current가 target을 부드럽게 따라가기 (화면 주사율이 달라도 같은 느낌이 나도록 보정)
    const prev = current;
    const follow = reduceMotion ? 1 : 1 - Math.pow(1 - SETTINGS.smoothness, dt * 60);
    current += (target - current) * follow;

    // 회전 속도 → 빠르게 돌수록 포스터가 살짝 비틀려요
    const instantVel = dt > 0 ? (current - prev) / dt : 0;
    velocity += (instantVel - velocity) * 0.12;
    const speed = clamp(velocity / 200, -1, 1);

    // 마우스 반응도 부드럽게
    smoothMouseX += (mouseX - smoothMouseX) * 0.06;
    smoothMouseY += (mouseY - smoothMouseY) * 0.06;

    // 원통 전체의 기울기
    const wobble = Math.sin(now / 4000) * 3; // 아주 느리게 좌우로 흔들림
    const yaw = SETTINGS.yaw + wobble + smoothMouseX * SETTINGS.mouseYaw;
    const tilt = SETTINGS.tilt - smoothMouseY * SETTINGS.mouseTilt;

    // 모든 포스터에 공통으로 적용되는 부분: 원근감 → 원통 위치 → 원통 기울기
    // (포스터마다 원근감을 따로 주고 z-index로 앞뒤를 정해서,
    //  겹친 포스터끼리 서로 파고들지 않고 종이처럼 깔끔하게 겹쳐 보여요)
    const drumTransform =
      `perspective(${SETTINGS.perspective}rem) ` +
      `translate(${SETTINGS.offsetX}rem, ${SETTINGS.offsetY}rem) ` +
      `rotateZ(${tilt}deg) rotateY(${yaw}deg)`;

    // 각 포스터 배치
    const spin = current + (1 - intro) * SETTINGS.introSpin;
    const R = SETTINGS.radius;

    posterEls.forEach(({ el, img }, i) => {
      const angle = i * -step + spin;            // 이 포스터의 각도 (0° = 정면)
      const rad = toRad(angle);

      const y = -Math.sin(rad) * R;              // 위아래 위치
      const z = Math.cos(rad) * R;               // 앞뒤 위치 (+가 앞)
      const x = ((i % 3) - 1) * 4.6;             // 포스터마다 좌우로 살짝 엇갈리게

      const twistY = (i % 2 ? 1 : -1) * 7 + speed * 8;  // 좌우 비틀림
      const twistZ = (i % 2 ? -1 : 1) * 2;              // 살짝 돌아간 각도

      el.style.transform =
        `${drumTransform} ` +
        `translate3d(${x}rem, ${y}rem, ${z}rem) ` +
        `rotateX(${angle}deg) rotateY(${twistY}deg) rotateZ(${twistZ}deg) ` +
        `scale(${intro}) translate(-50%, -50%)`;

      // 앞쪽에 있는 포스터일수록 위에 그려지도록 (0 ~ 200)
      el.style.zIndex = Math.round((Math.cos(rad) + 1) * 100);

      // 앞쪽일수록 1, 뒤쪽일수록 0 → 이미지 선명도
      const front = Math.pow((Math.cos(rad) + 1) / 2, 1.4);
      img.style.opacity = clamp((front - 0.55) / 0.35, 0, 1);
      el.style.opacity = intro;
    });
  }

  /* ---------- 시작 ---------- */
  function init() {
    stage = document.querySelector('.poster-stage');
    drum = document.querySelector('.poster-drum');
    if (!stage || !drum) return;

    createPosters();
    bindEvents();

    startTime = performance.now() + SETTINGS.introDelay; // 정해진 시간 뒤 등장 시작
    lastTime = performance.now();
    requestAnimationFrame(tick);
  }

  // 로딩 화면(preloader.js)이 미리 불러올 이미지 목록 (중복 제거)
  const getImageSources = () => [...new Set(POSTERS.map((p) => p.src))];

  return { init, getImageSources };
})();
