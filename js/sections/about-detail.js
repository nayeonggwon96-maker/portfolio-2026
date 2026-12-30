/* =========================================================
   about-detail.js — ABOUT ME 상세 패널 (Figma 클로드 > ABOUT 5 · 6 · 7)

   [여는 방법 2가지 — 같은 패널을 함께 써서 서로 부딪히지 않아요]
   - View 버튼 클릭
   - ABOUT 화면 끝까지 스크롤한 뒤 더 아래로 스크롤 (about.js가 'about:end' 신호를 보내요)

   [전환: 원형으로 퍼지기]
   - View로 열면 버튼 가운데에서, 스크롤로 열면 원 맨 위의 점에서 흰 원이 퍼지며 화면을 덮어요

   [닫는 방법]
   - BACK 버튼 / ESC 키 / 패널 맨 위에서 위로 스크롤 / 메뉴 클릭
   → 원이 처음 퍼졌던 자리로 다시 모여들고, 뒤에는 열기 전 화면(ABOUT)이 그대로 있어요

   [패널 안 동작]
   - 화면 3장(PROFILE → MY JOURNEY → CERTIFICATIONS)이 위아래로 이어져 있어요.
     휠을 한 번 굴리면 다음 화면이 부드럽게 올라와 딱 맞게 멈춰요 (휠 한 번 = 화면 한 장).
   - 화면 안 내용은 그 화면이 들어오면 순서대로 나타나요
   - CERTIFICATIONS 화면에서는 휠 한 번 = 자격증 한 장: 다음 자격증이 위로 올라와 쌓이며 색이 차올라요.
     4장이 다 쌓인 뒤 한 번 더 내리면 WORKS로, 위로 굴리면 한 장씩 되돌아가요
   - 화면 안 애니메이션은 패널을 열 때마다 한 번씩만 실행돼요 (닫으면 처음 상태로 돌아가요)
   ========================================================= */

const AboutDetail = (() => {

  /* ★ 수정하기 쉬운 설정값 */
  const SETTINGS = {
    openDuration: 1.2,     // 원이 퍼지는 시간 (초). 닫힐 때는 이 시간의 80%
    openEase: 'power3.inOut',  // 원이 퍼지는 속도 곡선: 천천히 시작 → 빠르게 → 부드럽게 멈춤
    // 화면이 어디까지 올라왔을 때 안의 애니메이션을 시작할지
    // ('top 70%' = 화면 윗변이 화면 위에서 70% 지점에 닿을 때). 숫자를 키우면 더 일찍 시작해요
    revealStart: 'top 70%',
    profileDelay: 0.6,     // 열린 뒤 Profile 내용이 나타나기 시작하는 시간 (초)

    // 휠 한 번 = 화면 한 장
    pageDuration: 1.2,     // 다음 화면으로 넘어가는 시간 (초). 클수록 느긋하게, 작을수록 빠르게
    pageQuiet: 200,        // 휠이 이만큼(ms) 조용해야 다음 휠을 받아요 (트랙패드 관성으로 두 장 넘어가는 것 방지)

    // 화면 제목: 괄호 [] 가 닫힌 채 나타났다가 → 양쪽으로 열리며 글자가 드러나요
    titlePop: 0.35,        // 닫힌 괄호 [] 가 나타나는 시간 (초)
    titleOpen: 1.0,        // 괄호가 열리는 시간 (초). 클수록 천천히 열려요
    titleEase: 'power4.inOut', // 열리는 속도 곡선: 꽉 닫혀 있다가 → 확 열리고 → 부드럽게 멈춤
    titleLead: 0.5,        // 제목이 열리기 시작하고 몇 초 뒤에 나머지 내용이 나타날지

    // MY JOURNEY 타임라인: 네모 → 연도·설명 → 다음 네모까지 선이 뻗어감 → … (왼쪽에서 오른쪽으로 하나씩)
    journeyMark: 0.35,     // 네모가 톡 나타나는 시간 (초)
    journeyTextGap: 0.12,  // 네모가 나타나고 연도가 나오기까지 (초). 연도 → 이름·설명도 이 간격으로
    journeyDraw: 0.7,      // 선이 다음 네모까지 뻗어가는 시간 (초). 클수록 천천히 그려져요
    journeyDrawAt: 0.45,
    journeyObj: 0.7,       // 사물이 톡 튀어나오는 시간 (초)   // 네모가 나타나고 몇 초 뒤에 다음 선이 출발할지 (작을수록 빠르게 이어져요)
    journeyEase: 'power2.inOut', // 선이 뻗어가는 속도 곡선: 출발 → 가속 → 다음 네모에 부드럽게 도착

    // 카드 안 내용 등장
    revealY: 2,            // 아래에서 올라오는 거리 (rem)
    revealDuration: 0.8,   // 한 요소가 나타나는 시간 (초)
    revealGap: 0.12,       // 요소 사이 시간차 (초)

    // CERTIFICATIONS 자격증 쌓기
    certDuration: 0.55,    // 자격증 한 장이 쌓이는 시간 (초). 클수록 느긋하게
    certEase: 'power2.inOut',
    certFill: 0.7,         // 화면이 열릴 때 첫 자격증에 색이 차오르는 시간 (초)
    certScramble: 32,      // 라벨 글자가 뒤섞이는 속도 (ms). 작을수록 빠르게

    closeWheel: 120,       // 패널 맨 위에서 위로 이만큼 휠을 굴리면 닫혀요 (실수로 닫히지 않게)
    gestureGap: 200,       // 휠이 이만큼(ms) 멈췄다가 다시 굴리면 '새 휠 동작'으로 봐요
  };

  let panel, scroller, track, certList, certTag;
  let certRows = [];         // 자격증 4줄
  let cards = [];
  let innerLenis = null;
  let isOpen = false;
  let isAnimating = false;   // 열리거나 닫히는 중
  let openedAt = 0;          // 열린 시각 (열리자마자 휠 관성으로 닫히지 않게)
  let closedAt = 0;          // 닫힌 시각 (닫히자마자 다시 열리지 않게)
  let returnY = null;        // 스크롤로 열었을 때 돌아갈 페이지 위치
  let profileDelay = null;

  // 카드 안 애니메이션 (한 번씩만 실행)
  const reveals = {};        // { profile, journey, skills } : 타임라인
  const played = {};         // 이번에 열린 동안 이미 실행했는지

  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  const $ = (sel, root = panel) => [...root.querySelectorAll(sel)];

  /* =========================================================
     1) 화면이 들어오면 안의 애니메이션 시작 (한 번만)
     ========================================================= */
  const pageTriggers = [];   // 이 패널의 ScrollTrigger만 모아둬요 (열 때 이것만 다시 계산)

  function buildTriggers() {
    const [, journey, skills] = cards;   // PROFILE은 열릴 때 바로 시작해요
    [[journey, 'journey'], [skills, 'skills']].forEach(([card, name]) => {
      pageTriggers.push(ScrollTrigger.create({
        scroller,                    // 페이지가 아니라 패널 안의 스크롤을 기준으로
        trigger: card,
        start: SETTINGS.revealStart,
        onEnter: () => playOnce(name),
      }));
    });
  }

  /* =========================================================
     2) 카드 안 내용 등장 (아래에서 살짝 올라오며 페이드 인)
     ========================================================= */
  function hide(els) {
    gsap.set(els, { opacity: 0, y: SETTINGS.revealY * rem() });
  }

  function show(tl, els, at) {
    tl.to(els, {
      opacity: 1,
      y: 0,
      duration: SETTINGS.revealDuration,
      ease: 'power3.out',
      stagger: 0.06,             // 같은 묶음 안에서도 아주 살짝 시간차
    }, at);
  }

  /* ---------- 화면 제목: 닫힌 괄호 [] → 열리며 글자 등장 ---------- */
  const titleParts = (page) => {
    const t = panel.querySelector(`.detail-page--${page} .detail-page__title`);
    return {
      l: t.querySelector('.title__bracket--l'),
      r: t.querySelector('.title__bracket--r'),
      text: t.querySelector('.title__text'),
    };
  };

  // 글자 가리기: p = 0 이면 다 가림(가운데 한 줄), 1 이면 다 보임. 가운데부터 양쪽으로 열려요
  // ※ GSAP으로 clip-path 글자를 바로 바꾸면, 크롬이 값을 짧게 줄여 저장해서 계산이 어긋나요 → 직접 계산해 넣어요
  const setReveal = (text, p) => {
    const side = 50 * (1 - p);
    text.style.clipPath = `inset(0% ${side}% 0% ${side}%)`;
  };

  // 처음 상태: 두 괄호가 글자 가운데로 모여 [] 로 닫혀 있고, 글자는 가운데부터 가려져 있어요 (투명)
  function titleInitial(page) {
    const { l, r, text } = titleParts(page);
    const half = text.offsetWidth / 2;       // 글자 너비의 절반 = 괄호가 가운데까지 가는 거리
    gsap.set(l, { x: half, opacity: 0 });
    gsap.set(r, { x: -half, opacity: 0 });
    setReveal(text, 0);
  }

  // 열기: ① 닫힌 괄호가 나타나고 → ② 양쪽으로 열리면서 글자가 가운데부터 드러나요
  function titleOpen(tl, page, at) {
    const { l, r, text } = titleParts(page);
    tl.to([l, r], { opacity: 1, duration: SETTINGS.titlePop, ease: 'power2.out' }, at);
    const openAt = at + SETTINGS.titlePop;
    tl.to([l, r], { x: 0, duration: SETTINGS.titleOpen, ease: SETTINGS.titleEase }, openAt);
    const proxy = { p: 0 };
    tl.fromTo(proxy, { p: 0 }, {
      p: 1,
      duration: SETTINGS.titleOpen,
      ease: SETTINGS.titleEase,
      onUpdate: () => setReveal(text, proxy.p),
    }, openAt);
  }

  // Profile (A안): 타이틀 → 사진·이름 → 키워드 줄 → 소개 → 분야·툴
  const PROFILE_GROUPS = [
    '.profile__left, .profile__name, .profile__kr',
    '.profile__kw',
    '.profile__desc',
    '.profile__label, .profile__tag, .profile__tool',
  ];

  function profileInitial() {
    titleInitial('profile');
    PROFILE_GROUPS.forEach((sel) => hide($(sel)));
  }

  function buildProfile() {
    const tl = gsap.timeline({ paused: true });
    titleOpen(tl, 'profile', 0);
    PROFILE_GROUPS.forEach((sel, i) => show(tl, $(sel), SETTINGS.titleLead + i * SETTINGS.revealGap * 1.5));
    return tl;
  }

  // My journey: 타이틀 → (네모 → 연도 → 이름·설명 → 다음 네모까지 선) 을 왼쪽부터 2026까지 반복
  function journeyInitial() {
    titleInitial('journey');
    gsap.set($('.journey__line'), { scaleX: 0, transformOrigin: '0% 50%' });   // 선은 왼쪽 끝에 접혀 있어요
    gsap.set($('.journey__mark'), { scale: 0 });
    hide($('.journey__year'));
    hide($('.journey__name, .journey__desc'));
    gsap.set($('.journey__obj'), { scale: 0.3, opacity: 0, y: 4 * rem() });   // 사물: 작게 숨어 있다가
  }

  function buildJourney() {
    const tl = gsap.timeline({ paused: true });
    const line = panel.querySelector('.journey__line');
    const items = $('.journey__item');
    const marks = items.map((item) => item.querySelector('.journey__mark'));
    const S = SETTINGS;

    titleOpen(tl, 'journey', 0);

    // 선 하나를 왼쪽부터 늘려서, 끝이 i번째 네모의 왼쪽 변에 닿게 하는 비율 (0 ~ 1)
    // 함수로 두면 창 크기가 바뀌어도 열 때마다 다시 계산돼요
    const reach = (i) => () => Math.min(1, (marks[i].offsetLeft - line.offsetLeft) / line.offsetWidth);

    let t = S.titleLead;                       // 제목이 열리기 시작한 뒤 첫 네모가 나타나는 시점
    items.forEach((item, i) => {
      // ① 네모가 톡 나타나요
      tl.to(marks[i], { scale: 1, duration: S.journeyMark, ease: 'back.out(2)' }, t);
      // ② 연도 → 이름·설명 순서로 나타나요
      show(tl, [item.querySelector('.journey__year')], t + S.journeyTextGap);
      show(tl, [item.querySelector('.journey__name'), item.querySelector('.journey__desc')], t + S.journeyTextGap * 2);
      // ②-1 사물이 톡 튀어나와요 (연도와 함께)
      const obj = item.querySelector('.journey__obj');
      if (obj) tl.to(obj, { scale: 1, opacity: 1, y: 0, duration: S.journeyObj, ease: 'back.out(2.5)' }, t + S.journeyTextGap);

      // ③ 다음 네모까지 선이 오른쪽으로 뻗어가요 (이미 그린 선은 그대로 두고 이어서 늘어나요)
      if (i < items.length - 1) {
        const drawAt = t + S.journeyDrawAt;
        tl.to(line, { scaleX: reach(i + 1), duration: S.journeyDraw, ease: S.journeyEase }, drawAt);
        t = drawAt + S.journeyDraw;            // 선이 도착한 순간 → 다음 네모 차례
      }
    });
    // 마지막 2026까지 도착하면 끝 (선 끝이 마지막 네모 아래로 살짝 남은 부분까지 채워요)
    tl.to(line, { scaleX: 1, duration: 0.1, ease: 'none' }, t);
    return tl;
  }

  /* =========================================================
     3) CERTIFICATIONS: 자격증이 한 장씩 위로 쌓이며 색이 차올라요
     ========================================================= */
  const CERT_LABEL = '[ CERTIFICATE ]';
  const SCRAMBLE = 'ABCDEFGHKMNPRSTUVXYZ_#/';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp01 = (n) => Math.max(0, Math.min(1, n));

  // at: 지금 맨 앞 자격증 (0~3, 움직이는 중엔 소수) / fill: 첫 자격증의 색이 찬 정도 / shown: 글자를 보여줄지
  const stack = { at: 0, fill: 0, shown: false };
  let stackIndex = 0;        // 도착할 자격증 번호
  let stackTween = null;
  let mouse = null;          // 목록 위 마우스 자리 { x, y } (없으면 null)
  let hovered = -1;          // 이름표가 가리키는 자격증

  // 글자가 뒤섞이다가 왼쪽부터 제 글자로 맞춰져요
  function scramble(el, text) {
    clearInterval(el.scrambleTimer);
    if (reduced.matches) { el.textContent = text; return; }
    let n = 0;
    el.scrambleTimer = setInterval(() => {
      n += 1;
      const fixed = Math.floor(n * 0.7);
      if (fixed >= text.length) {
        el.textContent = text;
        clearInterval(el.scrambleTimer);
        return;
      }
      el.textContent = [...text.slice(0, n + 1)]
        .map((ch, k) => (k < fixed || ch === ' ' ? ch : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]))
        .join('');
    }, SETTINGS.certScramble);
  }

  // stack 값대로 네 줄의 자리와 색을 그려요
  function drawCerts() {
    const head = certRows[0].querySelector('.cert__head').offsetHeight;   // 쌓였을 때 한 줄 높이
    const gap = certRows[0].offsetHeight;                                 // 펼쳐진 칸 높이 (높이는 CSS의 --cert-head, --cert-open)
    const travel = gap - head;
    const ys = certRows.map((row, i) => Math.max(i * head, i * gap - stack.at * travel));
    // 그 줄이 제자리에 얼마나 가까운지 (0 = 아직 아래, 1 = 다 쌓임)
    const near = ys.map((y, i) => (i === 0 ? stack.fill : clamp01(1 - (y - i * head) / travel)));

    certRows.forEach((row, i) => {
      const next = i < certRows.length - 1 ? near[i + 1] : 0;
      const fill = row.querySelector('.cert__fill');
      gsap.set(row, { y: ys[i] });
      // 다음 줄에 가려지는 아래쪽은 잘라내요 (가장자리로 뒤의 색이 가늘게 비치지 않게)
      const hidden = i < certRows.length - 1 ? Math.max(0, gap - (ys[i + 1] - ys[i]) - 1) : 0;
      row.style.clipPath = `inset(0 0 ${hidden}px 0)`;
      gsap.set(fill, { scaleX: near[i], opacity: 1 - clamp01((next - 0.35) / 0.65) });   // 다음 줄이 덮으면 색이 가라앉아요
      row.classList.toggle('is-docked', near[i] > 0.999);   // 소수점 오차가 있어 1 대신 0.999

      // 화면에 들어온 줄만 글자가 올라와요
      const show = stack.shown && ys[i] < certList.offsetHeight * 0.88;
      if (show !== row.classList.contains('is-shown')) {
        row.classList.toggle('is-shown', show);
        if (show) scramble(row.querySelector('.cert__label'), CERT_LABEL);
      }
    });
    drawTag(ys);
  }

  // 마우스 옆 이름표: 가리키는 줄이 바뀌면 글자가 뒤섞이며 바뀌어요
  function drawTag(ys) {
    let over = -1;
    if (mouse && stack.shown) ys.forEach((y, i) => { if (mouse.y >= y && mouse.y < y + certRows[i].offsetHeight) over = i; });
    certTag.classList.toggle('is-on', over >= 0);
    if (over >= 0) {
      gsap.set(certTag, {
        x: certList.offsetLeft + mouse.x + 2 * rem(),
        y: certList.offsetTop + mouse.y - 4 * rem(),
      });
      if (over !== hovered) scramble(certTag, certRows[over].dataset.name);
    }
    hovered = over;
  }

  // index 번째 자격증까지 쌓기 (움직이는 동안 휠은 무시)
  function stackTo(index) {
    if (index < 0 || index >= certRows.length || index === stackIndex) return false;
    const steps = Math.abs(index - stackIndex);
    stackIndex = index;
    isStepping = true;
    stackTween = gsap.to(stack, {
      at: index,
      duration: reduced.matches ? 0 : SETTINGS.certDuration * (1 + (steps - 1) * 0.4),
      ease: SETTINGS.certEase,
      onUpdate: drawCerts,
      onComplete: () => { isStepping = false; drawCerts(); },
    });
    return true;
  }

  function skillsInitial() {
    titleInitial('skills');
    hide($('.skills__desc'));
    if (stackTween) { stackTween.kill(); stackTween = null; isStepping = false; }
    stackIndex = 0;
    mouse = null;
    Object.assign(stack, { at: 0, fill: 0, shown: false });
    gsap.set(certList, { opacity: 0 });
    drawCerts();
  }

  function buildSkills() {
    const tl = gsap.timeline({ paused: true });
    const L = SETTINGS.titleLead;
    titleOpen(tl, 'skills', 0);
    show(tl, $('.skills__desc'), L);
    // 줄이 나타나고 → 글자가 올라오며 → 첫 자격증에 색이 차올라요
    tl.to(certList, { opacity: 1, duration: 0.5, ease: 'power2.out' }, L + 0.1);
    tl.call(() => { stack.shown = true; drawCerts(); }, null, L + 0.2);
    tl.to(stack, { fill: 1, duration: SETTINGS.certFill, ease: 'power2.inOut', onUpdate: drawCerts }, L + 0.3);
    return tl;
  }

  function bindCerts() {
    certRows.forEach((row, i) => {
      row.querySelector('.cert__head').addEventListener('click', () => {
        if (isOpen && !isAnimating && !isStepping) stackTo(i);
      });
    });
    certList.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = certList.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      drawCerts();
    });
    certList.addEventListener('pointerleave', () => { mouse = null; drawCerts(); });
    window.addEventListener('resize', drawCerts);   // 창 크기가 바뀌면 자리를 다시 계산
  }

  /* ---------- 한 번만 실행 / 처음 상태로 되돌리기 ---------- */
  function playOnce(name) {
    if (!isOpen || played[name]) return;
    played[name] = true;
    reveals[name].play(0);
  }

  function resetReveals() {
    if (profileDelay) profileDelay.kill();
    Object.values(reveals).forEach((tl) => { tl.pause(0); tl.invalidate(); });
    Object.keys(played).forEach((k) => { played[k] = false; });
    profileInitial();
    journeyInitial();
    skillsInitial();
  }

  /* =========================================================
     4) 열기 / 닫기
     ========================================================= */
  // 패널 안 스크롤을 맨 위로
  // ※ Lenis는 멈춰 있는 동안 스크롤 영역을 잘라내서(overflow: clip) 위치를 바꿀 수 없어요.
  //   그래서 먼저 켠 다음에 맨 위로 옮겨요 (안 그러면 다시 켤 때 예전 위치로 돌아가요)
  function resetInnerScroll() {
    if (innerLenis) {
      innerLenis.start();
      innerLenis.scrollTo(0, { immediate: true, force: true });
    }
    scroller.scrollTop = 0;
    ScrollTrigger.update();
  }

  /* ---------- 원형 전환: 원이 퍼지는/모이는 중심점 ---------- */
  let origin = null;         // { x, y } 화면 기준 px (닫을 때도 같은 자리로 모여요)

  // 요소의 가운데 좌표
  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  // ABOUT ME 화면에서 지금 원의 맨 위에 있는 점 (스크롤로 들어올 때의 시작점)
  function topWheelDot() {
    const dots = [...document.querySelectorAll('.wheel-item__dot')];
    if (!dots.length) return null;
    return dots.reduce((a, b) => (b.getBoundingClientRect().top < a.getBoundingClientRect().top ? b : a));
  }

  // 중심점에서 화면의 가장 먼 모서리까지의 거리 = 원이 화면을 다 덮는 반지름
  const coverRadius = ({ x, y }) =>
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const circle = (r) => `circle(${r}px at ${origin.x}px ${origin.y}px)`;

  // options.returnY: 스크롤로 열었을 때, 뒤 페이지를 고정해 둘 위치 (ABOUT 마지막 화면)
  // options.from: 원이 퍼지기 시작할 요소 (View 버튼 등)
  function open(options = {}) {
    if (isOpen || isAnimating) return;
    isOpen = true;
    isAnimating = true;
    returnY = typeof options.returnY === 'number' ? options.returnY : null;

    // 스크롤로 들어왔으면 뒤 페이지를 ABOUT 마지막 화면에 붙잡아 둬요 (닫으면 여기로 돌아와요)
    if (returnY !== null) {
      SmoothScroll.jumpTo(returnY);
      // 빠르게 스크롤했으면 ABOUT 애니메이션이 아직 따라오는 중일 수 있어요(원이 도는 중).
      // 마지막 화면까지 바로 맞춰 둬야 원이 "맨 위 점"에서 정확히 퍼져요
      ScrollTrigger.update();
      ScrollTrigger.getAll().forEach((st) => {
        const tween = st.pin && st.getTween && st.getTween();
        if (tween) tween.progress(1);
      });
    }
    SmoothScroll.stop();                       // 뒤 페이지 스크롤 멈추기

    // 원의 중심: View 버튼 → 버튼 가운데 / 스크롤 → 원 맨 위의 점 / 그 외 → 화면 가운데
    const fromEl = options.from || (returnY !== null ? topWheelDot() : null);
    origin = fromEl ? centerOf(fromEl) : { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    panel.setAttribute('aria-hidden', 'false');
    gsap.set(panel, { visibility: 'visible' });

    // 카드 내용을 처음 상태로, 패널 스크롤을 맨 위로
    resetReveals();
    resetInnerScroll();
    setDots(0);                                // 첫 페이지(PROFILE) 점부터
    // 창 크기가 바뀌었을 수도 있으니 이 패널의 화면 위치만 다시 계산해요
    // ※ ScrollTrigger.refresh()(전체)를 쓰면 ABOUT 원 애니메이션까지 다시 계산돼서,
    //   닫고 위로 돌아갔을 때 [01] 노란 점과 세로선이 제자리로 안 돌아와요
    pageTriggers.forEach((st) => st.refresh());

    // 흰 원이 중심점에서 물결처럼 퍼지며 화면을 덮어요
    gsap.fromTo(panel,
      { clipPath: circle(0) },
      {
        clipPath: circle(coverRadius(origin)),
        duration: SETTINGS.openDuration,
        ease: SETTINGS.openEase,
        onComplete: () => {
          gsap.set(panel, { clipPath: 'none' });   // 다 덮은 뒤에는 잘라내기를 풀어요 (창 크기가 바뀌어도 안전)
          isAnimating = false;
          openedAt = performance.now();
          // 키보드 사용자를 위해 BACK에 포커스 (자동 포커스라 테두리는 숨겨요 → Tab을 누르면 보여요)
          const back = panel.querySelector('[data-close-detail]');
          back.classList.add('is-auto-focus');
          back.focus({ preventScroll: true });
          const showRing = () => back.classList.remove('is-auto-focus');
          back.addEventListener('blur', showRing, { once: true });
          document.addEventListener('keydown', (e) => { if (e.key === 'Tab') showRing(); }, { once: true });
        },
      }
    );

    // 원이 퍼지는 동안 Profile 내용이 순서대로 나타나요
    profileDelay = gsap.delayedCall(SETTINGS.profileDelay, () => playOnce('profile'));
  }

  function close(afterClose) {
    if (!isOpen || isAnimating) return;
    isOpen = false;
    isAnimating = true;

    if (innerLenis) innerLenis.stop();         // 닫히는 동안 패널 안 스크롤 멈춤

    // 열릴 때 퍼졌던 자리로 원이 다시 모여들며 닫혀요
    if (!origin) origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    gsap.fromTo(panel, { clipPath: circle(coverRadius(origin)) }, {
      clipPath: circle(0),
      duration: SETTINGS.openDuration * 0.8,
      ease: SETTINGS.openEase,
      onComplete: () => {
        gsap.set(panel, { visibility: 'hidden' });
        panel.setAttribute('aria-hidden', 'true');
        // 다음에 열 때 처음부터 다시 보이도록: 패널이 숨겨진 동안 카드 쌓기를 맨 위로 되감고, 내용도 초기화
        resetInnerScroll();
        if (innerLenis) innerLenis.stop();
        resetReveals();
        SmoothScroll.start();                  // 뒤 페이지 스크롤 다시 켜기
        isAnimating = false;
        closedAt = performance.now();
        if (typeof afterClose === 'function') afterClose();
        else document.querySelector('[data-open-detail]').focus({ preventScroll: true });
      },
    });
  }

  /* =========================================================
     4-1) 휠 한 번에 화면 한 장씩
     ========================================================= */
  // 넘어가는 속도 곡선: 천천히 출발 → 가운데서 빠르게 → 부드럽게 멈춤
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let isStepping = false;    // 화면이 넘어가는 중

  const currentScroll = () => (innerLenis ? innerLenis.scroll : scroller.scrollTop);

  // 지금 보고 있는 화면 번호 (가장 가까운 화면)
  function currentIndex() {
    const y = currentScroll();
    let best = 0;
    cards.forEach((page, i) => {
      if (Math.abs(page.offsetTop - y) < Math.abs(cards[best].offsetTop - y)) best = i;
    });
    return best;
  }

  // index 번째 화면으로 이동. 움직였으면 true
  function goTo(index) {
    if (index < 0 || index >= cards.length || index === currentIndex()) return false;
    const y = cards[index].offsetTop;
    isStepping = true;
    const done = () => { isStepping = false; };
    if (innerLenis) {
      innerLenis.scrollTo(y, {
        duration: SETTINGS.pageDuration,
        easing: easeInOutCubic,
        lock: true,              // 넘어가는 동안 다른 스크롤 입력 무시
        force: true,
        onComplete: done,
      });
    } else {
      // 부드러운 스크롤이 꺼져 있을 때(동작 줄이기 설정 등)는 바로 이동
      scroller.scrollTop = y;
      done();
    }
    return true;
  }

  // dir: 1 = 다음, -1 = 이전. 마지막 화면에서는 자격증을 먼저 한 장씩 쌓고(되돌리고), 다 끝나면 화면을 넘겨요
  function step(dir) {
    if (currentIndex() === cards.length - 1) {
      if (stackTo(stackIndex + dir)) return;
      if (dir > 0) { toWorks(); return; }
    }
    goTo(currentIndex() + dir);
  }

  /* 마지막 화면(CERTIFICATIONS)에서 아래로 → WORKS로 넘어가요
     WORKS의 검은 세로 막대(블라인드)가 패널 위로 내려와 덮으면, 그 순간 패널을 애니메이션 없이 닫아요 (works.js) */
  function toWorks() {
    if (typeof Works === 'undefined' || !Works.enterFromDetail) return;
    isAnimating = true;                        // 넘어가는 동안 휠·키 입력 무시
    // ※ innerLenis.stop()은 여기서 하지 않아요: 멈추면 패널 스크롤이 맨 위(PROFILE)로 튀어서 막대 뒤로 보여요
    Works.enterFromDetail(closeNow);
  }

  // 원 애니메이션 없이 바로 닫기 (뒤 페이지 스크롤은 WORKS가 이어서 관리해요)
  function closeNow() {
    isOpen = false;
    gsap.set(panel, { visibility: 'hidden', clipPath: 'none' });
    panel.setAttribute('aria-hidden', 'true');
    resetInnerScroll();
    if (innerLenis) innerLenis.stop();
    resetReveals();
    isAnimating = false;
    closedAt = performance.now();
  }

  function bindStepWheel() {
    let lastWheel = 0;
    scroller.addEventListener('wheel', (e) => {
      if (!isOpen) return;
      e.preventDefault();                      // 휠이 직접 스크롤하지 않게 (화면은 step으로만 움직여요)
      const now = performance.now();
      const quiet = now - lastWheel;
      lastWheel = now;
      if (isAnimating || isStepping) return;   // 넘어가는 중에는 무시
      if (quiet < SETTINGS.pageQuiet) return;  // 아직 같은 휠 동작(관성)이 이어지는 중
      if (Math.abs(e.deltaY) < 4) return;      // 아주 작은 흔들림은 무시
      step(e.deltaY > 0 ? 1 : -1);             // 첫 화면에서 위로 굴리면 아래 '닫기' 코드가 처리해요
    }, { passive: false });
  }

  // 키보드: ↓ / PageDown / 스페이스 = 다음, ↑ / PageUp / Shift+스페이스 = 이전, Home·End = 처음·끝
  function bindKeys() {
    document.addEventListener('keydown', (e) => {
      if (!isOpen || isAnimating || isStepping) return;
      if (e.target.closest('input, textarea')) return;
      const moves = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 };
      if (e.key === 'Home') { e.preventDefault(); goTo(0); return; }
      if (e.key === 'End') { e.preventDefault(); goTo(cards.length - 1); return; }
      if (!(e.key in moves)) return;
      e.preventDefault();
      step(moves[e.key]);
    });
  }

  /* =========================================================
     5) 버튼·키보드·스크롤 연결
     ========================================================= */
  function bindEvents() {
    bindStepWheel();                           // (아래 '닫기' 휠보다 먼저 연결)
    bindKeys();

    // View 버튼
    document.querySelectorAll('[data-open-detail]').forEach((btn) => btn.addEventListener('click', () => open({ from: btn })));

    // ABOUT 끝에서 아래로 스크롤 → 열기
    const startedAt = performance.now();
    document.addEventListener('about:end', (e) => {
      // 페이지가 막 열렸을 때(새로고침 위치 복원 등)나 방금 닫았을 때는 무시
      const now = performance.now();
      if (now - startedAt < 1000 || now - closedAt < 700) return;
      // 메뉴(WORKS·CONTACT 등)로 이동하며 지나가는 중이면 열지 않아요
      if (SmoothScroll.anchoring && SmoothScroll.anchoring()) return;
      // 스크롤 계산(ScrollTrigger)이 끝난 다음 순서에 열어요
      setTimeout(() => open({ returnY: e.detail.end - 2 }), 0);
    });

    // BACK / ESC
    panel.querySelector('[data-close-detail]').addEventListener('click', () => close());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) close();
    });

    // 패널 맨 위에서 위로 스크롤 → 닫기 (휠을 어느 정도 굴려야 닫혀요)
    // 아래에서 위로 스크롤해 올라오다 관성으로 바로 닫히지 않게,
    // "맨 위에 멈춰 있을 때 새로 시작한 휠 동작"만 닫기로 쳐요
    let pull = 0;
    let pullTimer = null;
    let lastWheel = 0;
    let startedAtTop = false;
    scroller.addEventListener('wheel', (e) => {
      const top = innerLenis ? innerLenis.scroll : scroller.scrollTop;
      const now = performance.now();
      if (now - lastWheel >= SETTINGS.gestureGap) startedAtTop = top <= 1;   // 새 휠 동작 시작
      lastWheel = now;
      const ready = isOpen && !isAnimating && !isStepping && startedAtTop && now - openedAt > 500;
      if (!ready || top > 1 || e.deltaY >= 0) { pull = 0; return; }
      pull -= e.deltaY;
      clearTimeout(pullTimer);
      pullTimer = setTimeout(() => { pull = 0; }, 250);
      if (pull > SETTINGS.closeWheel) { pull = 0; close(); }
    }, { passive: true });

    // 패널 안 메뉴(ABOUT·WORKS·CONTACT): 패널을 닫은 뒤 해당 위치로 이동
    panel.querySelectorAll('.header__nav a').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        close(() => target && SmoothScroll.scrollTo(target));
      });
    });

    bindCerts();                               // 자격증 클릭·마우스 이름표
  }

  /* ---------- 패널 안 부드러운 스크롤 ---------- */
  /* ---------- 오른쪽 가운데 점 3개: 지금 페이지의 점만 채워요 ---------- */
  let dotIndex = -1;         // 지금 채워진 점 번호

  function setDots(index) {
    dotIndex = index;
    panel.querySelectorAll('.detail-dots__dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      dot.parentElement.setAttribute('aria-current', i === index ? 'page' : 'false');
    });
  }

  // 패널 안이 스크롤되다가 보이는 페이지가 바뀌면 점도 바꿔요
  function watchDots() {
    // 점을 누르면 그 페이지로 이동 (넘어가는 중이거나 열고 닫는 중이면 무시)
    panel.querySelectorAll('[data-dot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isOpen || isAnimating || isStepping) return;
        goTo(Number(btn.dataset.dot));
      });
    });
    scroller.addEventListener('scroll', () => {
      if (!isOpen) return;
      const i = currentIndex();
      if (i !== dotIndex) setDots(i);
    }, { passive: true });
  }

  function setupInnerScroll() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || typeof Lenis === 'undefined') return;

    // 휠은 직접 스크롤하지 않아요(wheelMultiplier 0) → 휠 한 번에 화면 한 장씩(step) 움직여요
    innerLenis = new Lenis({ wrapper: scroller, content: track, duration: 1.2, wheelMultiplier: 0 });
    innerLenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => innerLenis.raf(time * 1000));
    innerLenis.stop();                         // 패널을 열 때 켜요
  }

  function init() {
    panel = document.querySelector('.about-detail');
    if (!panel || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    scroller = panel.querySelector('.about-detail__scroller');
    track = panel.querySelector('.about-detail__track');
    certList = panel.querySelector('.certs');
    certTag = panel.querySelector('.cert-tag');
    certRows = [...certList.querySelectorAll('.cert')];
    cards = [...panel.querySelectorAll('.detail-page')];

    setupInnerScroll();
    buildTriggers();
    watchDots();

    resetReveals();                            // 처음 상태(숨김)로
    reveals.profile = buildProfile();
    reveals.journey = buildJourney();
    reveals.skills = buildSkills();
    bindEvents();
  }

  return { init, open, close, lenis: () => innerLenis };
})();
