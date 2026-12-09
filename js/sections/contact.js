/* =========================================================
   contact.js — 4. CONTACT 섹션 (마지막)
   Figma: Frame 10 (첫 화면) → Frame 49 (THE END? / THANK YOU)

   [흐름] CONTACT가 화면에 들어오면 메인 문구가 자동으로 재생되고, 화면 맨 위에 닿으면 고정돼요.
     [장면 1]  (자동 재생) Hope to work together.가 커서와 함께 한 글자씩 타이핑돼요
               → together 아래에 형광 초록 마커가 왼쪽부터 그어져요
               → Name · Phone · E-mail이 시간차로 아래에서 올라와요
               (위로 스크롤해서 CONTACT를 벗어나면 처음 상태로 돌아가고, 다시 들어오면 또 재생돼요)
   그다음은 스크롤을 내리는 만큼 아래 순서대로 이어서 움직여요. (올리면 거꾸로 되감겨요)
               → 키워드 태그와 색 점(초록·노랑·핑크·민트)이 화면 위에서 함께 떨어져 (아래 줄부터) 쌓여요
                 처음엔 하나씩 띄엄띄엄 → 갈수록 우르르 (점점 빨라지는 간격)
                 태그는 닿는 순간 납작해졌다가 살짝 한 번 튕기고, 색 점은 튈 때마다 말랑하게 찌그러지며 자리 잡아요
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
    gsap.set([...tags, ...dots], { transformOrigin: '50% 100%' });
    const order = [...tags, ...dots]
      .map((el) => ({ el, bottom: el.offsetTop + el.offsetHeight }))
      .sort((a, b) => b.bottom - a.bottom);

    let lastLand = S.tagAt;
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

    section.querySelector('.contact__back').addEventListener('click', goBack);

    // 창 크기가 바뀌면 → 판 크기 먼저 맞추고, ScrollTrigger가 위치·거리를 다시 계산해요
    ScrollTrigger.addEventListener('refreshInit', fit);
    ScrollTrigger.addEventListener('refresh', primeStates);
  }

  return { init };
})();
