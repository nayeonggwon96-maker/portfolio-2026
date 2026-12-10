/* =========================================================
   contact.js — 4. CONTACT 섹션 (마지막)
   Figma: Frame 10 (첫 화면) → Frame 49 (THE END? / THANK YOU)

   [흐름] CONTACT가 화면에 들어오면 메인 문구가 자동으로 재생되고, 화면 맨 위에 닿으면 고정돼요.
     [장면 1]  (자동 재생) Hope to work together.가 커서와 함께 한 글자씩 타이핑돼요
               → together 아래에 형광 초록 마커가 왼쪽부터 그어져요
               → Name · Phone · E-mail이 시간차로 아래에서 올라와요
               (위로 스크롤해서 CONTACT를 벗어나면 처음 상태로 돌아가고, 다시 들어오면 또 재생돼요)
   그다음은 스크롤을 내리는 만큼 아래 순서대로 이어서 움직여요. (올리면 거꾸로 되감겨요)
               → 키워드 태그와 색 점(초록·노랑·핑크·민트)이 화면 위에서 각자 다른 자리·속도로 떨어져요
                 (Matter.js 물리 엔진: 서로 부딪혀 밀려나고, 튕기고, 기울어지며 바닥에 쌓이다가 저절로 멈춰요.
                  매번 쌓이는 모양이 달라요. SETTINGS.physics.on: false면 예전처럼 정해진 자리로 떨어져요)
                 처음엔 하나씩 띄엄띄엄 → 갈수록 우르르 (점점 빨라지는 간격)
     ── 태그가 다 쌓이면 멈추고, 휠 한 번에 아래가 끝까지 저절로 재생돼요 ──
     [장면 2]  짙은 차콜 막이 아래에서 위로 덮어요 (첫 화면은 뒤에 어둡게 남아요)
               → BACK → "THE END."가 크게 있다가 쾅! 찍히고 화면이 살짝 흔들려요 (진짜 끝난 것처럼)
               → 잠깐 뒤 마침표가 꾹 눌렸다 튀어 오르고, 그 자리에 물음표가 통통 튀며 나타나요 (반전)
               → NO, JUST THE BEGINNING.이 커서와 함께 타이핑 → 끝이 아닌, 새로운 시작
     [장면 3]  THANK YOU 글자 하나하나가 위에서 떨어져 찌그러지며 착지 (태그와 같은 움직임)
               → 색 점이 통통 튀며 들어오고 → Kwon Na Yeong(왼쪽) · WEB DESIGN 2026(오른쪽)
   - 마지막 장면이 끝나는 곳이 페이지의 맨 끝이라 THANK YOU 화면이 그대로 유지돼요
   - BACK을 누르면 첫 CONTACT 화면(태그가 다 쌓인 상태)으로 부드럽게 돌아가요
   - 태그 구간은 자동: 메인 문구·연락처가 다 나오면 휠 없이 바로 태그·색 점이 정해진 시간대로 저절로 떨어져요
     (아직 화면이 고정 지점 전이면 거기까지 부드럽게 내려간 뒤 시작, 먼저 닿으면 문구가 끝날 때까지 멈춰 기다려요)
     스크롤이 일정한 속도로 자동 이동하는 방식이라, 위로 돌아올 때는 휠 한 번이면 태그가 저절로 되감겨요

   ※ 타임라인의 숫자(초)는 "스크롤 거리"로 바뀌어요: 1 = 화면 높이의 SETTINGS.unitVh 만큼 스크롤
   ========================================================= */

const Contact = (() => {

  /* ★ 수정하기 쉬운 설정값 */
  const SETTINGS = {
    // ★ 끝 장면(어두운 막 → THE END? → THANK YOU → 이름·연도) 보이기
    //   false = 태그가 다 쌓인 화면에서 페이지가 끝나요 (2026-12-09 요청으로 숨김)
    //   true  = 다시 보이게 (코드·HTML은 그대로 남아 있어서 이 값만 바꾸면 돼요)
    showEnding: false,
    unitVh: 0.4,          // 타임라인 1칸 = 화면 높이의 40% 스크롤. 키우면 전체가 더 길고 천천히 진행돼요
    startAt: 'top 70%',   // 섹션 윗부분이 화면 70% 높이에 오면 시작 (메인 문구는 들어오면서 나타나요)
    scrub: 0.8,           // 스크롤을 따라가는 부드러움 (초). 클수록 살짝 늦게, 더 미끄럽게 따라와요

    // [장면 1] 메인 문구 (자동 재생, 단위: 초)
    introAt: 'top 60%',   // 섹션 윗부분이 화면 60% 높이에 오면 타이핑 시작
    typeDelay: 0.3,       // 커서가 깜빡이다가 타이핑을 시작하기까지
    typeGap: 0.065,       // ★ 타이핑 속도: 글자 하나 치는 시간. 작을수록 빨라요
    highlight: 'together',// 형광펜을 칠할 단어
    markerDur: 0.6,       // 형광펜이 그어지는 시간
    // 연락처
    infoGap: 0.15,        // 항목끼리 시간차 (초)
    infoMove: 30,         // 아래에서 올라오는 거리 (Figma px)
    // 태그
    tagAt: 2.2,           // 첫 태그가 떨어지기 시작 (화면이 고정된 뒤)
    tagGap: 0.11,         // 태그끼리 평균 출발 시간차 (전체 길이 = 이 값 × 개수)
    tagDur: [0.75, 1.15], // 떨어지는 시간 (태그마다 이 범위 안에서 달라요 = 속도가 달라요)
    tagSpin: [14, 40],    // 떨어질 때 더 기울어진 각도 (도). 내려오면서 원래 각도로 돌아와요
    tagHop: 0.04,         // 바닥에 닿은 뒤 튕기는 높이 (떨어진 거리의 4%)
    accelPow: 0.4,        // ★ 점점 빨라지는 간격: 1이면 일정한 간격, 작을수록 처음엔 띄엄띄엄 → 나중엔 우르르
    squash: 0.14,         // ★ 태그가 닿을 때 납작해지는 정도 (세로 14% 줄고, 가로는 그 절반만큼 늘어요). 0이면 안 찌그러져요
    squashDot: 0.38,      // ★ 색 점이 튈 때 찌그러지는 정도 (첫 번째로 닿을 때 기준, 튈수록 약해져요)
    // ★ 태그 물리 (Matter.js): 태그가 진짜 물건처럼 떨어져 서로 부딪히고, 밀려나고, 쌓여요 (2026-12-10)
    //   매번 다른 자리에 쌓여요. on: false 로 바꾸면 예전처럼 정해진 자리로 떨어지는 애니메이션이에요
    physics: {
      on: true,
      gravity: 1.8,         // ★ 중력 세기. 클수록 빨리 떨어져요 (1.3 → 1.8)
      restitution: 0.5,     // ★ 태그 반발력 (0 = 안 튐, 1 = 공처럼 튐) (0.28 → 0.5 더 통통, 2026-12-10)
      dotRestitution: 0.6,  // 색 점 반발력 (태그보다 통통, 너무 크면 멀리 굴러가 다른 점과 가까워져요)
      dotFrictionAir: 0.1,  // 색 점 공기 저항 (데굴데굴 멀리 굴러가 한쪽으로 몰리지 않게)
      friction: 0.8,        // ★ 마찰력. 클수록 덜 미끄러져요 (0.45 → 0.8)
      frictionStatic: 1.2,  // 멈춰 있을 때 마찰력. 클수록 쌓인 뒤 잘 안 밀려 내려가요
      frictionAir: 0.012,   // 공기 저항 (다 빨라진 뒤)
      airStart: 0.035,      // ★ 떨어지기 시작할 때 공기 저항: 처음엔 둥실 느리게 → airRamp초 동안 줄어들며 점점 빨라져요
      airRamp: 0.45,        // 느린 출발 → 빠른 낙하로 바뀌는 시간 (초)
      density: 0.0015,      // 무게감
      dotWeight: 20,        // 색 점 무게 배율 (작은 원이 태그에 눌려 겹치지 않게 태그와 비슷한 무게로)
      tagScale: 0.8,        // ★ 태그 크기 배율 (1 = Figma 크기 그대로, 0.8 = 80%)
      side: 100,            // ★ 양쪽 여백 (Figma px): 태그가 이 안쪽에만 쌓여요 (179 → 100으로 줄임)
      floor: 1075,          // 바닥 높이 (Figma y). 실제로는 TOP 버튼 아래 끝에 맞춰 자동으로 정해져요 (placeFloor)
      dropSec: 2.0,         // ★ 태그가 전부 떨어져 나오기까지 걸리는 시간 (초)
      accelPow: 0.85,       // 처음엔 띄엄띄엄 → 갈수록 우르르 (1이면 일정한 간격). 1에 가까울수록 쌓인 높이가 고르게 돼요
      speed: [0, 2],        // 떨어지기 시작할 때 속도 범위 (태그마다 달라요, 처음엔 느리게)
      spin: 0.35,           // 떨어지기 시작할 때 기울기 범위 (라디안, ±약 20°)
      spinVel: 0.03,        // 떨어지기 시작할 때 도는 속도 범위
      inertia: 4,           // ★ 잘 안 구르는 정도 (클수록 덜 뒤집혀서 글자가 읽기 쉬워요, 1 = 실제 계산 그대로)
      squash: 0.12,         // 세게 부딪힐 때 태그가 납작해지는 정도
      squashSpeed: 4,       // 이 속도보다 세게 부딪혀야 납작해져요
    },
    // 색 점
    dotDur: 0.9,          // 점이 떨어져 튀다가 멈출 때까지 시간
    hold1: 0.5,           // 장면 1이 다 보인 뒤 머무는 길이
    scrollFade: 0.3,      // 스크롤 마우스 아이콘이 나타나고 사라지는 길이 (타임라인 칸)
    toPinSec: 0.9,        // 문구가 다 나왔는데 아직 고정 지점 전이면, 거기까지 자동으로 내려가는 시간 (초)
    autoSec: 0.85,        // ★ 자동 낙하 속도: 타임라인 1칸을 몇 초에 재생할지. 작을수록 빨리 떨어져요
    gateQuiet: 200,       // 휠이 이만큼(ms) 조용해야 새 휠로 봐요 (트랙패드 관성으로 바로 넘어가는 것 방지)

    // [장면 2] (여기부터는 태그가 다 쌓인 뒤 휠 한 번에 끝까지 저절로 재생돼요)
    overlayDur: 0.9,      // 어두운 막이 덮는 시간 (타임라인 칸)
    endSlamFrom: 1.9,     // THE END. 처음 크기 (1.9배에서 쾅! 제자리로)
    endSlam: 0.28,        // 쾅 찍히는 시간 (초)
    endShake: 10,         // 찍힌 순간 좌우로 흔들리는 폭 (Figma px)
    endHold: 0.7,         // ★ "THE END." 로 멈춰 있는 시간 (초). 길수록 "진짜 끝?" 하는 느낌이 커요
    endHop: 72,           // 마침표가 튀어 오르는 높이 (Figma px)
    endTypeGap: 0.055,    // NO, JUST THE BEGINNING. 타이핑 속도 (초/글자)
    hold2: 0.4,

    // [장면 3]
    letterGap: 0.11,      // ★ THANK YOU 글자끼리 떨어지는 시간차 (초)
    letterDur: 0.85,      // 글자 하나가 떨어져 자리 잡는 시간 (초)
    endDotGap: 0.12,      // THANK YOU 색 점끼리 시간차 (초)
    endDotDur: 0.8,       // THANK YOU 색 점이 튀다가 멈출 때까지 (초)
    signMove: 40,         // 마지막 글자가 옆에서 들어오는 거리 (px)
    hold3: 0.6,           // 다 나타난 뒤 머무는 길이 (페이지 끝)
  };

  let section, stage, boards, tl, intro, pinTrigger, playTrigger;
  let scene1End = 0;   // 장면 1이 다 끝나는 시각 (BACK이 돌아가는 곳)
  let drawCover = () => {};   // 어두운 막 그리기 (buildTimeline에서 만들어요)
  let drawTyped = () => {};   // NO, JUST THE BEGINNING. 타이핑 글자 그리기 (buildTimeline에서 만들어요)
  let endGated = false;       // 태그가 다 쌓인 뒤 멈춰서, 마지막 장면을 재생할 휠을 기다리는 중
  let gated = false;   // 태그 구간 앞에서 멈춰 휠을 기다리는 중
  let auto = false;    // 자동으로 이동하는 중 (이때는 멈춤·휠을 무시해요)
  let lastWheel = 0;
  let introDone = false;
  let autoTimer = null;   // 자동 이동 안전장치 타이머   // 메인 문구·연락처가 다 나왔는지 (다 나오면 태그가 저절로 떨어져요)

  /* ---------- 작은 도구들 ---------- */
  // 같은 결과가 나오는 "가짜 무작위" (스크롤을 되감아도 태그마다 늘 같은 속도·각도)
  function random(seed) {
    let s = seed;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }
  const between = (rnd, [a, b]) => a + (b - a) * rnd();

  // 판이 CSS transform으로 얼마나 커지거나 작아졌는지 (gsap의 y는 줄어들기 전 크기 기준이라 나눠줘야 해요)
  const scaleOf = (el) => el.getBoundingClientRect().width / el.offsetWidth || 1;

  /* ---------- 움직임 곡선 ---------- */
  // 태그 떨어지기: 점점 빨라지며 떨어짐(중력) → 바닥에 닿고 살짝 튀어 올랐다가 → 다시 내려앉음
  const LAND = 0.72;   // 전체 시간 중 바닥에 처음 닿는 시점
  const fallEase = (t) => {
    if (t < LAND) return (t / LAND) * (t / LAND);
    const u = (t - LAND) / (1 - LAND);
    return 1 - SETTINGS.tagHop * Math.sin(Math.PI * u);
  };
  // 태그 기울기: 떨어지는 동안 원래 각도로 돌아오고, 닿는 순간 살짝 흔들렸다 멈춰요
  const tiltEase = (t) => {
    if (t < LAND) {
      const p = t / LAND;
      return 1 - (1 - p) * (1 - p);
    }
    const u = (t - LAND) / (1 - LAND);
    return 1 + 0.3 * Math.sin(Math.PI * u) * (1 - u);
  };

  // 태그 찌그러짐 곡선 (0 = 원래 모양, 1 = 가장 납작, 음수 = 살짝 길쭉)
  // 떨어지는 끝부분에 살짝 길쭉 → 닿는 순간 납작 → 튀어 오를 때 살짝 길쭉 → 원래대로
  const squashEase = (t) => {
    if (t < 0.6) return 0;
    if (t < LAND) return -0.36 * (t - 0.6) / (LAND - 0.6);
    const u = (t - LAND) / (1 - LAND);
    if (u < 0.4) return Math.sin(Math.PI * u / 0.4);
    if (u < 1) return -0.21 * Math.sin(Math.PI * (u - 0.4) / 0.6);
    return 0;
  };
  // 색 점 찌그러짐 곡선: bounce.out이 바닥에 닿는 4번의 순간마다 짧게 납작해져요 (점점 약하게)
  const DOT_HITS = [[1 / 2.75, 1], [2 / 2.75, 0.58], [2.5 / 2.75, 0.32], [1, 0.13]];
  const dotSquashEase = (t) => {
    if (t <= 0 || t >= 1) return 0;
    return DOT_HITS.reduce((sum, [at, a]) => sum + a * Math.max(0, 1 - Math.abs(t - at) / 0.05), 0);
  };

  // 마지막 장면용 곡선들 (끝나면 모두 출발값으로 돌아와요)
  const shakeEase = (t) => Math.sin(t * Math.PI * 6) * (1 - t) * 0.35;   // 좌우로 흔들리다 잦아듦
  const pulseEase = (t) => Math.sin(Math.PI * t);                        // 꾹 눌렸다가 돌아옴
  const wobbleEase = (t) => Math.sin(t * Math.PI * 3) * (1 - t);         // 물음표가 살랑 흔들리다 멈춤

  /* =========================================================
     1) 메인 문구를 단어 > 글자로 나누고, 형광펜·커서 넣기
     - 글자는 처음부터 자리를 차지한 채 숨겨져 있다가 하나씩 보여요 (줄이 흔들리지 않게)
     - 형광펜(.contact__marker)은 SETTINGS.highlight 단어의 글자들 뒤에 깔려요
     - 띄어쓰기도 한 글자로 쳐서 타이핑 박자에 들어가요
     ========================================================= */
  function splitHeadline(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    const steps = [];      // 타이핑 순서대로: { char, before } (before = 커서를 놓을 자리)
    let marker = null;
    words.forEach((word, wi) => {
      const w = document.createElement('span');
      w.className = 'contact__word';
      w.setAttribute('aria-hidden', 'true');

      // 형광펜 단어면: 그 단어 글자만 감싸는 상자 + 뒤에 깔리는 마커
      let box = w;
      const hl = SETTINGS.highlight && word.startsWith(SETTINGS.highlight);
      [...word].forEach((ch, ci) => {
        if (hl && ci === 0) {
          box = document.createElement('span');
          box.className = 'contact__hl';
          marker = document.createElement('span');
          marker.className = 'contact__marker';
          box.appendChild(marker);
          w.appendChild(box);
        }
        if (hl && ci === SETTINGS.highlight.length) box = w;   // 단어 뒤 '.' 같은 글자는 마커 밖
        const c = document.createElement('span');
        c.className = 'contact__char';
        c.textContent = ch;
        box.appendChild(c);
        steps.push(c);
      });
      el.appendChild(w);
      if (wi < words.length - 1) {
        const space = document.createElement('span');
        space.className = 'contact__char contact__space';
        space.textContent = ' ';
        el.appendChild(space);
        steps.push(space);
      }
    });

    // 깜빡이는 커서 (타이핑된 마지막 글자 바로 뒤를 따라다녀요)
    const cursor = document.createElement('span');
    cursor.className = 'contact__cursor';
    cursor.setAttribute('aria-hidden', 'true');
    el.insertBefore(cursor, el.firstChild);

    return { chars: steps, marker, cursor };
  }

  /* =========================================================
     1-2) 메인 문구 자동 재생 타임라인 (타이핑 → 형광펜 → 연락처)
     ========================================================= */
  function buildIntro({ chars, marker, cursor }) {
    const S = SETTINGS;
    const headline = section.querySelector('.contact__headline');
    const items = [...section.querySelectorAll('.contact__item')];
    const topBtn = section.querySelector('.contact__top');

    // n글자까지 보이게 하고, 커서를 n번째 글자 뒤로 옮겨요
    const typeTo = (n) => {
      chars.forEach((c, i) => c.classList.toggle('is-typed', i < n));
      const last = chars[n - 1];
      if (last) last.after(cursor);
      else headline.insertBefore(cursor, headline.firstChild);
    };

    intro = gsap.timeline({ paused: true });
    intro.set(cursor, { autoAlpha: 1 }, 0);
    const rnd = random(3);
    let t = S.typeDelay;
    chars.forEach((c, i) => {
      intro.call(typeTo, [i + 1], t);
      // 사람이 치는 것처럼 박자를 조금씩 다르게 (띄어쓰기 뒤는 살짝 쉬어요)
      t += S.typeGap * (0.7 + rnd() * 0.6) * (c.classList.contains('contact__space') ? 1.6 : 1);
    });
    const typed = t;

    // 형광펜: together를 다 친 뒤 왼쪽부터 그어져요
    if (marker) intro.fromTo(marker, { scaleX: 0 }, { scaleX: 1, duration: S.markerDur, ease: 'power2.inOut' }, typed + 0.1);

    // 연락처 + TOP
    intro.fromTo(items,
      { y: () => S.infoMove * rem(), autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.out', stagger: S.infoGap },
      typed + 0.35);
    intro.fromTo(topBtn, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, typed + 0.35 + S.infoGap * 2);

    // 처음 상태: 글자 0개, 커서 숨김
    // 다 나오면 → 태그·색 점이 저절로 떨어지기 시작 (buildGate의 onIntroDone)
    intro.eventCallback('onComplete', () => {
      introDone = true;
      onIntroDone();
    });

    const reset = () => {
      introDone = false;
      intro.pause(0);
      typeTo(0);
      gsap.set(cursor, { autoAlpha: 0 });
    };
    reset();

    // 섹션에 들어오면 재생, 위로 벗어나면 처음 상태로 (다시 들어오면 또 재생)
    ScrollTrigger.create({
      trigger: section,
      start: S.introAt,
      end: 'max',
      onEnter: () => intro.play(),
      onLeaveBack: reset,
    });
  }

  /* =========================================================
     2) 전체 타임라인
     ========================================================= */
  function buildTimeline() {
    const S = SETTINGS;
    const $ = (sel) => [...section.querySelectorAll(sel)];
    const pile = section.querySelector('.contact__pile');
    const tags = $('.contact__tag');
    const dots = $('.contact__pile .contact__dot');
    const overlay = section.querySelector('.contact__overlay');
    const back = section.querySelector('.contact__back');
    const endTitle = section.querySelector('.contact__end-title');
    const endSub = section.querySelector('.contact__end-sub');
    const endKo = section.querySelector('.contact__end-ko');
    const thanks = section.querySelector('.contact__thanks');
    const letters = [...section.querySelectorAll('.contact__letter')];
    const thanksDots = [...section.querySelectorAll('.contact__thanks .contact__dot')];
    const endDot = section.querySelector('.contact__end-dot');
    const endQ = section.querySelector('.contact__end-q');
    const endTyped = section.querySelector('.contact__end-typed');
    const endCursor = section.querySelector('.contact__end-cursor');
    // NO, JUST THE BEGINNING. 타이핑: 몇 글자까지 보일지(n)를 타임라인이 움직여요
    const typed = { n: 0 };
    const full = endSub.getAttribute('aria-label') || '';
    drawTyped = () => { endTyped.textContent = full.slice(0, Math.round(typed.n)); };
    const signName = section.querySelector('.contact__sign--name');
    const signYear = section.querySelector('.contact__sign--year');
    const scrollIcon = section.querySelector('.contact__scroll');

    tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });

    /* (메인 문구·연락처는 buildIntro의 자동 재생 타임라인에서 움직여요) */

    /* ----- 태그 + 색 점: 아래 줄부터 하나씩, 화면 위 바깥에서 함께 떨어져요 ----- */
    const rnd = random(7);
    // 바닥(아래쪽)에 있는 것부터 → 위에 있는 것이 나중에 떨어져 쌓이는 느낌
    // 색 점도 같은 줄에 섞여서, 자기 높이 차례가 오면 태그 사이사이로 떨어져요
    // 찌그러짐이 바닥(아래 가운데)을 기준으로 일어나게
    let lastLand = S.tagAt;
    if (S.physics.on && typeof Matter !== 'undefined') {
      // 물리 모드: 태그는 타임라인이 아니라 물리 엔진이 움직여요 (setupPhysics / startPhysics)
      lastLand = S.tagAt + 0.6;
    } else {
      gsap.set([...tags, ...dots], { transformOrigin: '50% 100%' });
      const order = [...tags, ...dots]
        .map((el) => ({ el, bottom: el.offsetTop + el.offsetHeight }))
        .sort((a, b) => b.bottom - a.bottom);

      // 점점 빨라지는 간격: 전체 길이는 일정한 간격일 때와 같고, 처음엔 띄엄띄엄 → 갈수록 촘촘하게
      const span = (order.length - 1) * S.tagGap;
      order.forEach(({ el }, i) => {
        const isDot = el.classList.contains('contact__dot');
        const at = S.tagAt + span * Math.pow(i / Math.max(order.length - 1, 1), S.accelPow)
          + (rnd() - 0.5) * S.tagGap * 0.4;   // 출발 시간도 조금씩 달라요
        const dur = isDot ? S.dotDur : between(rnd, S.tagDur);

        // 화면 위 바깥까지의 거리 (창 크기가 바뀌면 다시 계산돼요)
        const fromY = () => {
          const s = scaleOf(pile);
          const pileTop = pile.getBoundingClientRect().top - stage.getBoundingClientRect().top;
          // + 너비의 절반: 더 기울어진 채 기다리는 태그의 모서리가 화면 위쪽에 삐져나오지 않게
          return -(pileTop / s + el.offsetTop + el.offsetHeight + el.offsetWidth * 0.5 + 40);
        };

        if (isDot) {
          // 색 점: 공처럼 통통 튀다가 멈춰요
          tl.fromTo(el, { y: fromY }, { y: 0, duration: dur, ease: 'bounce.out' }, at);
          // 튈 때마다 말랑하게 찌그러짐 (바닥 기준)
          tl.fromTo(el,
            { scaleX: 1, scaleY: 1 },
            { scaleX: 1 + S.squashDot * 0.8, scaleY: 1 - S.squashDot, duration: dur, ease: dotSquashEase },
            at);
        } else {
          // 태그: 기울어진 채 떨어져 한 번 살짝 튀고, 원래 각도로 자리 잡아요
          const spin = between(rnd, S.tagSpin) * (rnd() < 0.5 ? -1 : 1);
          tl.fromTo(el, { y: fromY }, { y: 0, duration: dur, ease: fallEase }, at);
          tl.fromTo(el, { rotation: spin }, { rotation: 0, duration: dur, ease: tiltEase }, at);
          // 닿는 순간 납작해졌다가 돌아옴 (바닥 기준)
          tl.fromTo(el,
            { scaleX: 1, scaleY: 1 },
            { scaleX: 1 + S.squash * 0.5, scaleY: 1 - S.squash, duration: dur, ease: squashEase },
            at);
        }
        lastLand = Math.max(lastLand, at + dur);
      });
    }

    scene1End = lastLand;
    const s2 = scene1End + S.hold1;

    // 끝 장면을 끈 경우: 태그가 다 쌓인 뒤 잠깐 머무는 구간만 두고 여기서 타임라인을 끝내요
    // (아래로 더 내려갈 내용이 없으니 스크롤 마우스 아이콘도 숨겨요)
    if (!S.showEnding) {
      tl.to({}, { duration: S.hold1 }, scene1End);
      hideEnding();
      return;
    }

    /* ----- 스크롤 마우스 아이콘: 태그가 다 쌓이면 나타나고, 어두운 막이 덮기 시작하면 사라져요 ----- */
    if (scrollIcon) {
      tl.fromTo(scrollIcon, { autoAlpha: 0 }, { autoAlpha: 1, duration: S.scrollFade }, scene1End - S.scrollFade);
      tl.to(scrollIcon, { autoAlpha: 0, duration: S.scrollFade }, s2);
    }

    /* ----- [장면 2] 어두운 막: 아래에서 위로 덮어요 ----- */
    // clip-path는 직접 숫자를 바꿔 써요 (GSAP로 inset을 바로 움직이면 브라우저가 값을 줄여 써서 튀는 경우가 있어요)
    const cover = { p: 100 };
    drawCover = () => { overlay.style.clipPath = `inset(${cover.p}% 0% 0% 0%)`; };
    tl.set(overlay, { autoAlpha: 1 }, s2);
    tl.fromTo(cover, { p: 100 }, { p: 0, duration: S.overlayDur, ease: 'power3.inOut', onUpdate: drawCover }, s2);

    // BACK
    const backAt = s2 + S.overlayDur - 0.2;
    tl.fromTo(back, { x: -20, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5 }, backAt);

    // ※ 여기부터는 "초"로 적은 값을 sec()로 타임라인 칸으로 바꿔요 (휠 한 번 자동 재생: 1칸 = SETTINGS.autoSec초)
    const sec = (x) => x / S.autoSec;

    // THE END.: 크게(1.9배) 있다가 점점 빨라지며 쾅! 제자리로 찍혀요 → 화면이 살짝 흔들려요
    const endAt = backAt + 0.2;
    const slam = sec(S.endSlam);
    tl.fromTo(endTitle,
      { scale: S.endSlamFrom, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: slam, ease: 'power3.in' },
      endAt);
    tl.fromTo(endTitle,
      { x: 0 },
      { x: () => S.endShake * rem(), duration: sec(0.35), ease: shakeEase },
      endAt + slam);

    // 마침표: 잠깐 멈췄다가 꾹 눌리고 → 위로 튀어 오르며 사라지고 → 그 자리에 물음표가 통통 튀며 나타나요
    const hopAt = endAt + slam + sec(S.endHold);
    const qAt = hopAt + sec(0.3);
    tl.fromTo(endDot,
      { scaleX: 1, scaleY: 1 },
      { scaleX: 1.35, scaleY: 0.6, duration: sec(0.12), ease: pulseEase },
      hopAt);
    tl.fromTo(endDot,
      { y: 0 },
      { y: () => -S.endHop * rem(), duration: sec(0.3), ease: 'sine.out' },
      hopAt + sec(0.12));
    tl.fromTo(endDot, { autoAlpha: 1 }, { autoAlpha: 0, duration: sec(0.08), immediateRender: false }, qAt);
    tl.fromTo(endQ,
      { scale: 0.3, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: sec(0.5), ease: 'back.out(3)' },
      qAt);
    tl.fromTo(endQ, { rotation: 0 }, { rotation: 14, duration: sec(0.5), ease: wobbleEase }, qAt);

    // NO, JUST THE BEGINNING.: 커서가 먼저 깜빡이다가 한 글자씩 타이핑돼요 (CONTACT 첫 문구처럼)
    const subAt = qAt + sec(0.45);
    const subText = endSub.getAttribute('aria-label') || '';
    const typedDur = sec(subText.length * S.endTypeGap);
    tl.set(endSub, { autoAlpha: 1 }, subAt - sec(0.3));
    tl.fromTo(typed, { n: 0 }, { n: subText.length, duration: typedDur, ease: 'none', onUpdate: drawTyped }, subAt);
    const koAt = subAt + typedDur + sec(0.2);
    tl.set(endCursor, { autoAlpha: 1 }, subAt - sec(0.3));
    tl.set(endCursor, { autoAlpha: 0 }, koAt + sec(0.8));
    // 끝이 아닌, 새로운 시작
    tl.fromTo(endKo, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: sec(0.6), ease: 'power2.out' }, koAt);

    /* ----- [장면 3] THANK YOU: 글자 하나하나가 위에서 떨어져 찌그러지며 착지해요 (태그와 같은 움직임) ----- */
    const thanksAt = koAt + sec(0.6) + S.hold2;
    tl.set(thanks, { autoAlpha: 1 }, thanksAt);
    const fromAbove = (el) => () => {
      const sc = scaleOf(thanks);
      const top = thanks.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      return -(top / sc + el.offsetTop + el.offsetHeight + el.offsetWidth * 0.3 + 50);
    };
    const lrnd = random(9);
    let lettersEnd = thanksAt;
    letters.forEach((el, k) => {
      const at = thanksAt + k * sec(S.letterGap);
      const dur = sec(S.letterDur);
      const spin = (18 + 20 * lrnd()) * (lrnd() < 0.5 ? -1 : 1);
      tl.fromTo(el, { y: fromAbove(el) }, { y: 0, duration: dur, ease: fallEase }, at);
      tl.fromTo(el, { rotation: spin }, { rotation: 0, duration: dur, ease: tiltEase }, at);
      tl.fromTo(el,
        { scaleX: 1, scaleY: 1 },
        { scaleX: 1 + S.squash * 0.5, scaleY: 1 - S.squash, duration: dur, ease: squashEase },
        at);
      lettersEnd = at + dur;
    });
    // 색 점: 글자가 거의 다 떨어질 즈음 통통 튀며 들어와요
    const dotsAt = lettersEnd - sec(0.25);
    let dotsEnd = dotsAt;
    thanksDots.forEach((el, k) => {
      const at = dotsAt + k * sec(S.endDotGap);
      const dur = sec(S.endDotDur);
      tl.fromTo(el, { y: fromAbove(el) }, { y: 0, duration: dur, ease: 'bounce.out' }, at);
      tl.fromTo(el,
        { scaleX: 1, scaleY: 1 },
        { scaleX: 1 + S.squashDot * 0.8, scaleY: 1 - S.squashDot, duration: dur, ease: dotSquashEase },
        at);
      dotsEnd = at + dur;
    });

    // 마지막: 이름(왼쪽에서) · 연도(오른쪽에서)
    const signAt = Math.max(lettersEnd, dotsEnd) + sec(0.05);
    tl.fromTo(signName, { x: -S.signMove, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.6 }, signAt);
    tl.fromTo(signYear, { x: S.signMove, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.6 }, signAt + 0.15);

    // 끝난 뒤 머무는 구간 (빈 시간)
    tl.to({}, { duration: S.hold3 }, signAt + 0.75);

    // 장면 2·3 요소는 차례가 올 때까지 숨겨둬요
    gsap.set([overlay, thanks, endSub, endCursor], { autoAlpha: 0 });
    gsap.set([...letters, ...thanksDots, endDot, endQ], { transformOrigin: '50% 100%' });
    drawCover();
    drawTyped();
  }

  // 끝 장면 요소 + 스크롤 마우스 아이콘을 숨겨요 (showEnding: false 일 때)
  function hideEnding() {
    gsap.set(section.querySelectorAll('.contact__overlay, .contact__board--top, .contact__back, .contact__sign, .contact__scroll'), { autoAlpha: 0 });
  }

  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 10;   // Figma 1px → 화면 px

  /* =========================================================
     2-1) 태그 물리 (Matter.js)
     - 태그·색 점 하나하나가 물리 물체예요 (태그 = 둥근 알약 모양, 색 점 = 원)
     - 화면 위 바깥에서 각자 다른 자리·속도·기울기로 떨어지고, 서로 부딪혀 밀려나고 튕기며 쌓여요
     - 바닥과 양쪽 벽이 있어서 화면 밖으로 나가지 않아요
     - 움직임이 거의 없어지면 물체가 "잠들어" 멈춰요 (매번 쌓이는 모양이 달라요)
     - 좌표는 Figma 단위(판 1920 × 1103)로 계산하고, 그릴 때 화면 크기로 바꿔요
     ========================================================= */
  let engine = null;
  let phyItems = [];        // { el, pill, isDot, w, h, body }
  let phyTimers = [];
  let phyStarted = false;
  let phyAwake = false;     // 물리 계산을 돌리는 중 (모두 멈추면 쉬어요)
  let phyAllIn = false;     // 모두 떨어져 나왔는지
  let phyAcc = 0;

  function setupPhysics() {
    const P = SETTINGS.physics;
    if (!P.on || typeof Matter === 'undefined') return;
    const { Engine, Bodies, Composite, Events } = Matter;

    // positionIterations·velocityIterations: 겹침을 푸는 계산 횟수 (클수록 서로 파고들지 않아요)
    engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 5 });
    engine.gravity.y = P.gravity;
    const W = 1920, T = 400;
    phyFloor = Bodies.rectangle(W / 2, P.floor + T / 2, W * 2, T, { isStatic: true, friction: 1, frictionStatic: 1.5 });   // 바닥
    phyTopBtn = Bodies.circle(1862, 1025, 48, { isStatic: true });                              // TOP 버튼 자리 (태그가 덮지 않게)
    Composite.add(engine.world, [
      phyFloor,
      Bodies.rectangle(P.side - T / 2, 0, T, 6000, { isStatic: true }),                        // 왼쪽 벽 (양쪽 여백만큼 안쪽)
      Bodies.rectangle(W - P.side + T / 2, 0, T, 6000, { isStatic: true }),                    // 오른쪽 벽
      phyTopBtn,
    ]);
    placeFloor();

    const pile = section.querySelector('.contact__pile');
    pile.style.setProperty('--tag-scale', P.tagScale);   // 태그 모양(CSS)도 같은 배율로
    phyItems = [...pile.querySelectorAll('.contact__tag, .contact__dot')].map((el) => {
      const isDot = el.classList.contains('contact__dot');
      const pill = el.querySelector('.contact__pill');
      const w = isDot ? 33 : parseFloat(el.style.getPropertyValue('--pw')) * P.tagScale;
      const h = isDot ? 33 : 75 * P.tagScale;
      // HTML에 적힌 자리(--x, --y) 대신 물리 엔진이 정한 자리에 그려요
      Object.assign(el.style, {
        left: '0', top: '0', width: `${w * 0.1}rem`, height: `${h * 0.1}rem`,
        transformOrigin: '50% 50%', visibility: 'hidden', willChange: 'transform',
      });
      if (pill) pill.style.transform = 'none';   // 기울기는 물리 엔진이 정해요
      return { el, pill, isDot, w, h, body: null };
    });

    // 세게 부딪히면 태그가 순간 납작해졌다가 돌아와요 (말랑한 느낌)
    Events.on(engine, 'collisionStart', (e) => {
      e.pairs.forEach(({ bodyA, bodyB }) => {
        const sp = Math.hypot(bodyA.velocity.x - bodyB.velocity.x, bodyA.velocity.y - bodyB.velocity.y);
        if (sp < P.squashSpeed) return;
        [bodyA, bodyB].forEach((b) => {
          const it = b.plugin && b.plugin.item;
          if (!it || !it.pill || it.squashing) return;   // 이미 출렁이는 중이면 새로 만들지 않아요 (계산 절약)
          const q = P.squash * Math.min(1, sp / 14);
          it.squashing = true;
          gsap.fromTo(it.pill, { scaleX: 1 + q * 0.5, scaleY: 1 - q }, { scaleX: 1, scaleY: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)', onComplete: () => { it.squashing = false; } });
        });
      });
    });

    gsap.ticker.add(stepPhysics);
    window.addEventListener('resize', drawPhysics);
    window.addEventListener('resize', placeFloor);
    ScrollTrigger.addEventListener('refresh', placeFloor);
  }

  /* 바닥 높이 = TOP 버튼의 아래 끝 (TOP 버튼 밑 여백과 태그 더미 밑 여백이 똑같아요)
     TOP 버튼은 판 바깥(화면 기준)에 있어서, 화면 위치를 판의 Figma 좌표로 바꿔서 맞춰요 */
  let phyFloor = null, phyTopBtn = null;
  function placeFloor() {
    const btn = section.querySelector('.contact__top');
    const board = section.querySelector('.contact__pile');
    if (!engine || !btn || !board) return;
    const b = board.getBoundingClientRect(), t = btn.getBoundingClientRect();
    const s = b.height / 1103 || 1;                         // 화면 px → Figma px
    const floorY = (t.bottom - b.top) / s;                  // TOP 버튼 아래 끝 (Figma y)
    SETTINGS.physics.floor = floorY;
    Matter.Body.setPosition(phyFloor, { x: 960, y: floorY + 200 });
    // TOP 버튼(동그라미 + TOP 글자) 자리도 실제 위치에 맞춰요 → 태그가 버튼을 덮지 않아요
    Matter.Body.setPosition(phyTopBtn, { x: (t.left + t.width / 2 - b.left) / s, y: (t.top + t.height / 2 - b.top) / s });
  }

  // 물리 계산 한 프레임 (화면 주사율과 상관없이 1/60초 단위로 계산해요)
  function stepPhysics(time, deltaTime) {
    if (!engine || !phyAwake) return;
    phyAcc += Math.min(deltaTime, 50);
    // 느린 출발 → 점점 빨라짐: 떨어진 지 얼마 안 된 물체는 공기 저항이 커요
    const P = SETTINGS.physics, now = performance.now();
    phyItems.forEach((it) => {
      if (!it.body) return;
      const u = Math.min(1, (now - it.born) / (P.airRamp * 1000));
      const air = it.isDot ? P.dotFrictionAir : P.frictionAir;
      it.body.frictionAir = P.airStart + (air - P.airStart) * u * u;
    });
    let n = 0;
    // 한 프레임을 반씩 두 번 계산 → 빠르게 부딪혀도 서로 덜 파고들어요
    // 한 번에 최대 2프레임까지만 따라잡고, 더 밀린 시간은 버려요 (계산이 밀려 더 버벅이는 악순환 방지)
    while (phyAcc >= 1000 / 60 && n < 2) { Matter.Engine.update(engine, 1000 / 120); Matter.Engine.update(engine, 1000 / 120); phyAcc -= 1000 / 60; n++; }
    if (n === 2) phyAcc = 0;
    drawPhysics();
    // 다 떨어져 나왔고 모두 잠들었으면 계산을 쉬어요
    if (phyAllIn && phyItems.every((it) => !it.body || it.body.isSleeping)) phyAwake = false;
  }

  // 물체 위치 → 화면 (Figma 단위 × 화면 배율)
  let phyK = 0;   // 화면 배율 (Figma 1px → 화면 px), 창 크기가 바뀔 때만 다시 재요
  function drawPhysics(e) {
    if (!phyK || (e && e.type === 'resize')) phyK = rem();
    const k = phyK;
    const force = !!e;   // 창 크기가 바뀌었으면 전부 다시 그려요
    phyItems.forEach((it) => {
      const { el, body, w, h } = it;
      if (!body || (body.isSleeping && it.drawn && !force)) return;   // 멈춘 물체는 그대로 (불필요한 화면 갱신 줄이기)
      const tf = `translate(${((body.position.x - w / 2) * k).toFixed(1)}px, ${((body.position.y - h / 2) * k).toFixed(1)}px) rotate(${body.angle.toFixed(3)}rad)`;
      if (tf !== it.tf) { el.style.transform = tf; it.tf = tf; }
      it.drawn = body.isSleeping;
    });
  }

  // 한쪽으로 쏠리지 않게: 지금 쌓인 높이가 가장 낮은 곳을 찾아 그 위에서 떨어뜨려요
  // (떨어지는 중인 것도 높이로 쳐서, 같은 자리에 연달아 떨어지지 않아요)
  // 낮은 곳 몇 군데 중에서 고르고, 원래 정해 둔 자리(hint)와 가까운 쪽을 조금 더 좋아해요 → 고르면서도 자연스럽게
  // range: [왼쪽, 오른쪽] 이 안에서만 고르기 (색 점은 화면을 4칸으로 나눠 칸마다 하나씩)
  function lowSpot(w, hint, range) {
    const side = SETTINGS.physics.side;
    const L = Math.max(side + w / 2 + 6, range ? range[0] : 0), R = Math.min(1920 - side - w / 2 - 6, range ? range[1] : 1920);
    const bodies = phyItems.filter((it) => it.body).map((it) => it.body.bounds);
    const cands = [];
    for (let x = L; x <= R; x += 30) {
      // 이 폭 안의 쌓인 높이를 20px마다 재서 평균 → 넓게 낮은 곳일수록 좋아요
      let sum = 0, cnt = 0;
      for (let sx = x - w / 2; sx <= x + w / 2; sx += 20) {
        let top = SETTINGS.physics.floor;
        bodies.forEach((b) => { if (b.max.x > sx && b.min.x < sx) top = Math.min(top, b.min.y); });
        sum += top; cnt++;
      }
      cands.push({ x, score: sum / cnt - Math.abs(x - hint) * 0.02 });
    }
    cands.sort((a, b) => b.score - a.score);
    const pick = cands[Math.floor(Math.random() * Math.min(3, cands.length))];
    return pick.x + (Math.random() - 0.5) * 20;
  }

  // 하나를 화면 위 바깥에 만들어 떨어뜨려요
  function spawn(it, x) {
    const P = SETTINGS.physics;
    const { Bodies, Body, Composite } = Matter;
    const r = Math.random;
    const opts = {
      restitution: it.isDot ? P.dotRestitution : P.restitution,
      friction: it.isDot ? 1 : P.friction,              // 색 점은 잘 안 굴러가게 더 끈끈하게
      frictionStatic: it.isDot ? 2 : P.frictionStatic,
      frictionAir: P.airStart,
      // 색 점은 태그만큼 무겁게: 가벼우면 태그에 눌려 파고들어 겹쳐 보여요
      density: it.isDot ? P.density * P.dotWeight : P.density,
      sleepThreshold: 45,
      plugin: { item: it },
    };
    const y = -it.h - 80 - r() * 220;   // 화면 위 바깥, 높이도 제각각
    const body = it.isDot
      ? Bodies.circle(x, y, it.w / 2, opts)
      : Bodies.rectangle(x, y, it.w, it.h, { ...opts, chamfer: { radius: it.h / 2 - 0.5, quality: 5 } });   // quality: 둥근 끝을 이루는 점 개수 (적을수록 계산이 가벼워요)
    Body.setAngle(body, (r() - 0.5) * 2 * P.spin);
    Body.setVelocity(body, { x: (r() - 0.5) * 0.8, y: P.speed[0] + r() * (P.speed[1] - P.speed[0]) });
    Body.setAngularVelocity(body, (r() - 0.5) * P.spinVel);
    if (!it.isDot) Body.setInertia(body, body.inertia * P.inertia);   // 덜 굴러서 거꾸로 뒤집히는 일이 적게
    Composite.add(engine.world, body);
    it.body = body;
    it.born = performance.now();
    drawPhysics();
    it.el.style.visibility = 'visible';
    phyAwake = true;
  }

  // 떨어지기 시작 (매번 순서·자리·속도가 무작위라 쌓이는 모양이 달라요)
  function startPhysics() {
    if (!engine || phyStarted) return;
    phyStarted = true;
    phyAllIn = false;
    phyAwake = true;
    const P = SETTINGS.physics;
    // 순서: 태그는 무작위로 섞고, 색 점 4개는 그 사이사이에 고르게 끼워요 (연달아 떨어지지 않게)
    const tags = phyItems.filter((it) => !it.isDot).sort(() => Math.random() - 0.5);
    const dots = phyItems.filter((it) => it.isDot);
    const items = [...tags];
    dots.forEach((d, k) => items.splice(Math.round(((k + 1) * (tags.length + k)) / (dots.length + 1)), 0, d));
    const n = items.length;
    // 색 점 자리: 화면을 4칸으로 나눠 칸마다 하나씩, 칸 가운데쯤에 (칸 순서는 매번 섞어요)
    const X0 = P.side + 40, X1 = 1920 - P.side - 40, bw = (X1 - X0) / dots.length;
    const bands = dots.map((_, k) => [X0 + bw * k + bw * 0.2, X0 + bw * (k + 1) - bw * 0.2]).sort(() => Math.random() - 0.5);
    let dk = 0;
    // 떨어지는 가로 자리: 화면 폭을 n칸으로 나눠 고르게 + 칸 안에서 조금씩 흔들기 → 순서는 섞어요
    const span = 1920 - P.side * 2;
    const slots = items.map((_, i) => P.side + (i + 0.5) * (span / n) + (Math.random() - 0.5) * (span / n) * 0.8)
      .sort(() => Math.random() - 0.5);
    items.forEach((it, i) => {
      const at = P.dropSec * Math.pow(i / Math.max(n - 1, 1), P.accelPow) + Math.random() * 0.08;
      const band = it.isDot ? bands[dk++] : null;
      const hint = band ? (band[0] + band[1]) / 2 : slots[i];
      phyTimers.push(gsap.delayedCall(at, () => spawn(it, lowSpot(it.w, hint, band))));
    });
    phyTimers.push(gsap.delayedCall(P.dropSec + 0.3, () => { phyAllIn = true; }));
  }

  // 처음 상태로 (CONTACT를 위로 완전히 벗어나면 → 다시 들어올 때 또 떨어져요)
  function resetPhysics() {
    if (!engine) return;
    phyTimers.forEach((t) => t.kill());
    phyTimers = [];
    phyItems.forEach((it) => {
      if (it.body) Matter.Composite.remove(engine.world, it.body);
      it.body = null;
      it.tf = null;
      it.drawn = false;
      it.el.style.visibility = 'hidden';
    });
    phyStarted = false;
    phyAwake = false;
  }


  /* =========================================================
     3) 스크롤 연결
     - pinTrigger: 섹션이 화면 맨 위에 닿으면 무대를 고정
     - playTrigger: 섹션이 들어올 때부터 고정이 끝날 때까지 타임라인을 스크롤에 맞춰 진행
     ========================================================= */
  const total = () => tl.duration() * SETTINGS.unitVh * window.innerHeight;          // 전체 스크롤 거리 (px)
  const lead = () => window.innerHeight * parseFloat(SETTINGS.startAt.split(' ')[1]) / 100;   // 고정되기 전까지 스크롤 거리 (예: 'top 70%' → 화면 높이의 70%)

  function buildTriggers() {
    pinTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.max(total() - lead(), 1)}`,
      pin: stage,
      invalidateOnRefresh: true,
    });

    playTrigger = ScrollTrigger.create({
      trigger: section,
      start: SETTINGS.startAt,
      end: () => `+=${total()}`,
      animation: tl,
      scrub: SETTINGS.scrub,
      invalidateOnRefresh: true,
    });
  }

  /* ---------- 창 크기에 맞춰 판 크기 조절 (PC) ---------- */
  // 창이 Figma(1920 × 1103)보다 납작하면 판을 줄여서 아래쪽 태그가 잘리지 않게 해요
  function fit() {
    const k = rem();
    const s = Math.min(1, stage.clientHeight / (110.3 * 10 * k));
    stage.style.setProperty('--contact-fit', s.toFixed(4));
  }

  /* =========================================================
     4) 태그 구간 자동 재생 (휠 한 번 → 저절로 떨어짐)
     ========================================================= */
  const anchoring = () => (SmoothScroll.anchoring ? SmoothScroll.anchoring() : null);
  const unitPx = () => SETTINGS.unitVh * window.innerHeight;           // 타임라인 1칸 = 스크롤 몇 px
  const unitToY = (u) => playTrigger.start + u * unitPx();              // 타임라인 시각 → 스크롤 위치
  const pinUnit = () => lead() / unitPx();                              // 화면이 고정되는 시각

  // 화면이 고정되는 곳에서 멈추고 휠을 기다려요
  function gate() {
    gated = true;
    SmoothScroll.jumpTo(pinTrigger.start);
    SmoothScroll.stop();
  }

  // dir 1: 태그가 떨어지고 색 점까지 / -1: 거꾸로 되감아 고정 시작점으로
  function autoPlay(dir) {
    gated = false;
    auto = true;
    if (dir > 0) startPhysics();   // 물리 모드: 태그가 떨어지기 시작
    const to = dir > 0 ? unitToY(scene1End) + 2 : pinTrigger.start - 2;   // 구간 끝에서 2px 바깥 (다시 걸리지 않게)
    const duration = Math.max(scene1End - pinUnit(), 0.5) * SETTINGS.autoSec;
    // 안전장치: 끝 알림이 오지 않아도 시간이 지나면 자동 이동 상태를 풀어요
    if (autoTimer) autoTimer.kill();
    autoTimer = gsap.delayedCall(duration + 0.5, () => { auto = false; });
    SmoothScroll.glide(to, { duration, easing: (t) => t, onComplete: () => { auto = false; if (dir > 0) holdEnd(); } });
  }

  // 태그가 다 쌓인 화면에서 멈추고, 마지막 장면을 재생할 휠을 기다려요
  function holdEnd() {
    if (!SETTINGS.showEnding) return;   // 끝 장면이 없으면 멈추지 않아요 (스크롤 그대로)
    if (!SmoothScroll.enabled()) return;
    endGated = true;
    SmoothScroll.stop();
  }

  // 휠 한 번 → 어두운 막부터 THANK YOU까지 정해진 시간대로 저절로 (페이지 맨 끝까지 일정한 속도로 이동)
  function playEnd() {
    endGated = false;
    auto = true;
    const to = ScrollTrigger.maxScroll(window);
    const duration = Math.max(tl.duration() - scene1End, 0.5) * SETTINGS.autoSec;
    if (autoTimer) autoTimer.kill();
    autoTimer = gsap.delayedCall(duration + 0.5, () => { auto = false; });
    SmoothScroll.glide(to, { duration, easing: (t) => t, onComplete: () => { auto = false; } });
  }

  /* 메인 문구·연락처가 다 나왔을 때
     - 이미 고정 지점에서 기다리는 중 → 바로 떨어지기 시작
     - 아직 고정 지점 전 → 고정 지점까지 부드럽게 내려간 뒤 떨어지기 시작
     - 이미 더 아래(태그가 다 쌓인 뒤 등) → 아무것도 안 해요 */
  function onIntroDone() {
    if (window.scrollY >= pinTrigger.start - 2 && !gated) startPhysics();   // 이미 고정 지점 아래면 바로 떨어져요
    if (auto || anchoring()) return;
    if (gated) { autoPlay(1); return; }
    const y = window.scrollY;
    if (y < pinTrigger.start - 2) {
      auto = true;
      SmoothScroll.glide(pinTrigger.start, {
        duration: SETTINGS.toPinSec,
        // 다음 순간에 시작 (스크롤 이동이 끝나는 바로 그 안에서 새 이동을 시작하면 끝 알림이 사라져요)
        onComplete: () => gsap.delayedCall(0.05, () => { auto = false; autoPlay(1); }),
      });
    }
  }

  // 고정 지점에 닿았을 때: 문구가 다 나왔으면 바로 떨어지고, 아직이면 멈춰서 기다려요
  function arriveAtPin() {
    if (introDone) {
      SmoothScroll.jumpTo(pinTrigger.start);
      autoPlay(1);
    } else gate();
  }

  function buildGate() {
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${scene1End * unitPx() - lead()}`,   // 고정 시작 → 장면 1 끝
      onEnter: () => {
        if (auto || anchoring()) return;
        arriveAtPin();
      },
      onEnterBack: (self) => {
        if (auto || anchoring()) return;
        // 한 번에 구간을 훌쩍 넘어 위로 가버린 경우(빠른 이동)는 무시: 실제로 구간 안에 있을 때만 되감아요
        if (!self.isActive || window.scrollY <= pinTrigger.start) return;
        autoPlay(-1);
      },
    });

    // 메뉴 CONTACT로 도착해도 같은 규칙
    document.addEventListener('smoothscroll:end', (e) => {
      if (e.detail.id !== '#contact') return;
      if (Math.abs(window.scrollY - pinTrigger.start) < 10) arriveAtPin();
    });

    // 기다리는 중의 휠
    // - 태그 전(gated): 아래로는 무시 (문구가 끝나면 저절로 떨어져요), 위로는 멈춤을 풀고 올라가요
    // - 태그가 다 쌓인 뒤(endGated): 아래로 → 마지막 장면 자동 재생, 위로 → 태그가 되감기며 올라가요
    const step = (down) => {
      // 메뉴 이동 등으로 이미 다른 곳에 있으면 기다림을 풀어요
      if (endGated && Math.abs(window.scrollY - (unitToY(scene1End) + 2)) > 20) endGated = false;
      if (endGated) {
        if (down) { playEnd(); return; }
        endGated = false;
        SmoothScroll.scrollBy(-window.innerHeight * 0.3);
        return;
      }
      if (down) return;
      gated = false;
      SmoothScroll.scrollBy(-window.innerHeight * 0.3);   // 위로: 멈춤 풀고 그냥 올라가요
    };

    window.addEventListener('wheel', (e) => {
      const now = performance.now();
      const quiet = now - lastWheel;
      lastWheel = now;
      if (!(gated || endGated) || quiet < SETTINGS.gateQuiet || Math.abs(e.deltaY) < 4) return;
      step(e.deltaY > 0);
    }, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (!(gated || endGated)) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); step(true); }
      else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(false); }
    });
  }

  /* ---------- 아직 차례가 안 온 요소를 "시작 전 모습"으로 ----------
     ScrollTrigger가 위치를 다시 계산할 때(처음·창 크기 변경) 움직임을 잠깐 지웠다가
     지금 지점까지만 다시 그려요. 그러면 아직 떨어지지 않은 태그가 제자리에 보이는 문제가 생겨서,
     타임라인을 끝까지 한 번 돌렸다가 지금 지점으로 되돌려 모든 요소를 올바른 상태로 맞춰요 */
  function primeStates() {
    const p = tl.progress();
    tl.progress(1, true).progress(p, true);
    drawCover();
    drawTyped();
  }

  /* ---------- BACK: 첫 CONTACT 화면으로 ---------- */
  function goBack() {
    const t = scene1End / tl.duration();
    const y = playTrigger.start + (playTrigger.end - playTrigger.start) * t;
    auto = true;   // 돌아가는 길에 태그 구간 자동 재생이 끼어들지 않게
    // 돌아온 뒤에는 다시 휠 한 번을 기다려요 (또 내리면 마지막 장면이 다시 재생)
    SmoothScroll.glide(y + 2, { duration: 1.6, onComplete: () => { auto = false; holdEnd(); } });
  }

  /* ---------- 전화번호·이메일 복사 버튼 ----------
     누르면 data-copy 값을 복사하고, 위에 "복사됨!"이 1.4초 동안 떠요 */
  function bindCopy() {
    section.querySelectorAll('.contact__copy').forEach((btn) => {
      const tip = btn.parentElement.querySelector('.contact__tip');
      let timer = null;
      const show = (text) => {
        tip.textContent = text;
        tip.classList.add('is-on');
        clearTimeout(timer);
        timer = setTimeout(() => tip.classList.remove('is-on'), 1400);
      };
      btn.addEventListener('click', () => {
        const text = btn.dataset.copy;
        if (!navigator.clipboard) { show('복사하지 못했어요'); return; }
        navigator.clipboard.writeText(text).then(() => show('복사됨!'), () => show('복사하지 못했어요'));
      });
    });
  }

  function init() {
    section = document.querySelector('.contact');
    if (!section || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    bindCopy();

    stage = section.querySelector('.contact__stage');
    boards = section.querySelectorAll('.contact__board');

    // 움직임 줄이기 설정이면: 애니메이션 없이 첫 CONTACT 화면(연락처가 보이는 화면)만 보여줘요
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hideEnding();
      fit();
      window.addEventListener('resize', fit);
      return;
    }

    const parts = splitHeadline(section.querySelector('.contact__headline'));
    fit();
    buildTimeline();
    buildTriggers();
    buildIntro(parts);
    buildGate();
    setupPhysics();
    // CONTACT를 위로 완전히 벗어나면 태그를 치워 둬요 (다시 내려오면 또 떨어져요)
    ScrollTrigger.create({ trigger: section, start: 'top bottom', onLeaveBack: resetPhysics });

    section.querySelector('.contact__back').addEventListener('click', goBack);

    // 창 크기가 바뀌면 → 판 크기 먼저 맞추고, ScrollTrigger가 위치·거리를 다시 계산해요
    ScrollTrigger.addEventListener('refreshInit', fit);
    ScrollTrigger.addEventListener('refresh', primeStates);
  }

  return { init };
})();
