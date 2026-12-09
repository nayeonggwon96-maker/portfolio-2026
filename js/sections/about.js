/* =========================================================
   about.js — 2. ABOUT 섹션 스크롤 인터랙션 (GSAP ScrollTrigger)

   [두 단계]
   A. 섹션이 화면에 들어오는 동안: WHO AM I가 정중앙에서 올라오고, 긴 문장이 나타나요
   B. 섹션이 화면을 꽉 채우면 고정(pin)되고, 스크롤 진행도에 맞춰:
      02 WHO ← → AM I 분리 + 정육면체 등장
      03 정육면체가 위로 90° 회전 → 아랫면(ABOUT ME)이 정면에
      04 정육면체를 같은 크기의 평평한 면으로 바꿔치기 → 화면 전체로 확대
      →  ABOUT ME 화면 내용이 나타남
      05 원이 회전 → [02] CURIOSITY (Figma ABOUT 6)
      06 원이 한 번 더 회전 → [03] PERSEVERANCE (Figma ABOUT 7)
   모든 움직임은 스크롤에 묶여 있어서, 위로 스크롤하면 거꾸로 되돌아가요.
   ※ 고정이 시작되는 순간(WHO AM I)에서 한 번 멈추고, 휠 한 번이면 02(정육면체 등장)까지 저절로 진행돼요 (buildGate)
   ========================================================= */

const About = (() => {

  /* ★ 수정하기 쉬운 설정값 */
  const SETTINGS = {
    // 고정된 채 스크롤할 거리 (화면 높이의 약 7.15배). 줄이면 더 빨리 넘어가요
    // ※ 회전 구간을 늘릴 때마다 전체 길이에 맞춰 같은 비율로 늘렸어요
    //   (19.8 → 21.2: 원 회전 2.5 → 3.2) → 다른 움직임의 스크롤 속도는 예전과 같아요
    pinLength: '+=766%',
    scrub: 1,             // 스크롤을 따라가는 부드러움 (초). 0에 가까울수록 즉각 반응
    titleGap: 24,         // 처음 WHO와 AM I 사이 간격 (px, 1920 화면 기준)
    rotateEase: 'power3.inOut',  // 정육면체 회전 느낌: power2보다 천천히 출발·천천히 멈춰서 묵직해요
    // 원 회전 느낌: "무거운 바퀴" 곡선 (아래 flywheelEase)
    //   앞부분에서 천천히 힘을 받아 밀리기 시작 → 관성으로 길게 미끄러지다 멈춰요
    //   wheelPush = 힘을 받는 구간의 비율 (0.2 ~ 0.6)
    //   작을수록 금방 밀리고 더 길게 미끄러져요 / 클수록 오래 버티다 출발해요
    wheelPush: 0.4,

    // 가운데 키워드 바뀔 때 "초점 당기기" (addTraitChange)
    focusBlur: 20,        // ★ 흐려지는 정도 (Figma px). 클수록 더 뿌옇게 시작해요
    focusInScale: 1.25,   // 새 키워드가 처음 나타나는 크기 (1.25배 → 1배로 또렷해지며 줄어요)
    focusOutScale: 0.92,  // 이전 키워드가 사라지며 작아지는 크기

    // ★ WHO AM I에서 멈춤 → 휠 한 번 → 정육면체 등장 (buildGate)
    gateHold: 0.5,        // ★ WHO AM I에서 잠깐 멈춰 보이는 시간 (초). 이 동안 휠은 무시하고, 지나면 휠을 쉬지 않아도 바로 넘어가요
    gateGlide: 1.6,       // (2.4 → 1.6 더 빠르게) 휠 한 번에 정육면체가 다 나타날 때까지 걸리는 시간 (초)
  };

  // 타임라인 안에서의 순서와 길이 (전체 21.2 중 몇 만큼 쓰는지)
  // ※ rotate가 끝나는 5.9 ~ expand가 시작하는 7.3 사이(1.4)는
  //    아랫면이 정면에 온 정육면체가 제자리에 가만히 멈춰 있는 구간이에요.
  const STEP = {
    split:     { at: 0,    dur: 2.5 },  // 02 분리 + 정육면체 등장
    rotate:    { at: 3,    dur: 2.9 },  // 03 정육면체 회전 (2.5 → 2.9 살짝 느리게)
    expand:    { at: 7.3,  dur: 2.6 },  // 04 평평한 면 확대 (멈춤 구간 뒤에 시작)
    aboutMe:   { at: 10.0, dur: 1.4 },  // ABOUT ME 화면 등장
    spin1:     { at: 12.6, dur: 3.2 },  // 05 원 회전 → [02] CURIOSITY (2.5 → 3.2 묵직하게)
    spin2:     { at: 16.8, dur: 3.2 },  // 06 원 회전 → [03] PERSEVERANCE
    end: 21.2,                          // 마지막 화면에서 잠깐 머무는 시간까지 포함
  };

  /* ---------- 원(타원) 위의 자리 ----------
     Figma의 큰 원: 중심 (960, 1370), 가로 반지름 882, 세로 반지름 758
     각도(도): 오른쪽이 0°, 반시계 방향으로 커져요. 맨 위 = 90°
     Figma에서 점이 놓인 자리를 각도로 바꾼 값이에요. */
  const WHEEL = {
    cx: 960, cy: 1370, rx: 882, ry: 758,   // Figma px
    right: 38.9,                           // 오른쪽 점 (1646, 893)
    top: 90,                               // 맨 위 점 (960, 612)
    left: 139.5,                           // 왼쪽 점 (289, 878)
    labelGap: 56,                          // 점 중심에서 번호까지 거리 (Figma px)
    lineGap: 40,                           // 점 중심에서 선이 시작하는 곳까지 거리 (Figma: 점 612 → 선 652)
  };

  let section, stage, who, ami, cubeScene, cube, plate, plateText, sentence, scroll, topBtn, aboutMe;
  let wheelItems = [];   // { el, dot, label, line, color, t(각도), alpha(투명도) }

  /* ---------- 원 위의 점·번호를 각도에 맞춰 배치 ---------- */
  function renderWheel() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize); // 1rem(px)
    const px = rem / 10;                                    // Figma 1px → 화면 px
    // 가로는 무대(화면) 가운데 기준 → 스크롤바가 있어도 원의 중심이 화면 정중앙이에요
    const cx = stage.clientWidth / 2 + (WHEEL.cx - 960) * px;
    // 무대는 화면 세로 중앙 기준이라, Figma 세로 중앙(551.5)과의 차이로 계산해요
    const cy = stage.clientHeight / 2 + (WHEEL.cy - 551.5) * px;
    const rx = WHEEL.rx * px;
    const ry = WHEEL.ry * px;

    wheelItems.forEach((item) => {
      const a = (item.t * Math.PI) / 180;
      const x = cx + rx * Math.cos(a);
      const y = cy - ry * Math.sin(a);

      // 바깥쪽 방향(법선)으로 조금 떨어진 곳에 번호
      let nx = Math.cos(a) / rx;
      let ny = -Math.sin(a) / ry;
      const len = Math.hypot(nx, ny);
      nx /= len; ny /= len;
      const gap = WHEEL.labelGap * px;

      // 원의 기울기(접선)에 맞춰 번호를 돌려요 (맨 위 0°, 왼쪽 -45°, 오른쪽 +45° 정도)
      let rot = (Math.atan2(-ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI;
      if (rot > 90) rot -= 180;
      if (rot <= -90) rot += 180;

      gsap.set(item.dot, { x, y });
      gsap.set(item.label, {
        x: x + nx * gap,
        y: y + ny * gap,
        xPercent: -50,
        yPercent: -50,
        rotation: rot,
      });

      // 점에 붙은 선: 번호와 반대 방향(원 안쪽)으로 뻗어요. (보이는 정도는 아래 opacity에서)
      // 맨 위에서는 90°(아래로 똑바로), 점이 옆으로 갈수록 함께 기울어요
      const lineGap = WHEEL.lineGap * px;
      gsap.set(item.line, {
        x: x - nx * lineGap,
        y: y - ny * lineGap,
        rotation: (Math.atan2(-ny, -nx) * 180) / Math.PI,
      });

      // 맨 위(90°)에 가까울수록 원래 색, 멀어질수록 흰색
      const w = Math.max(0, 1 - Math.abs(item.t - WHEEL.top) / (WHEEL.top - WHEEL.right));
      item.dot.style.background = gsap.utils.interpolate('#ffffff', item.color, w);
      // 선: 맨 위에서만 보이고, 옆으로 갈수록 흐려져서 양 옆 자리에서는 완전히 안 보여요
      // (왼쪽·오른쪽 점의 각도가 조금 달라서, 방향마다 그 자리까지의 거리로 계산해요)
      const sideGap = item.t > WHEEL.top ? WHEEL.left - WHEEL.top : WHEEL.top - WHEEL.right;
      item.line.style.opacity = Math.max(0, 1 - Math.abs(item.t - WHEEL.top) / sideGap);
      item.el.style.opacity = item.alpha;
    });
  }

  /* ---------- 원 한 칸 회전: 오른쪽 → 위, 위 → 왼쪽, 왼쪽 → (아래로 돌아) 오른쪽 ---------- */
  /* ---------- 무거운 바퀴(플라이휠) 속도 곡선 ----------
     0 ~ a  : 천천히 힘을 받아 빨라져요 (가속)
     a ~ 1  : 관성으로 길게 미끄러지며 느려져요 (감속)
     두 구간이 끊김 없이 이어지도록 계산해서, 최고 속도가 너무 빠르지 않아요
     (보통 inOut 곡선은 가운데서 "휙" 빨라져 가볍게 느껴져요) */
  function flywheelEase(a) {
    const c2 = 1 / ((1 - a) ** 2 * (1 + 0.5 * a));
    const c1 = (3 * c2 * (1 - a) ** 2) / (2 * a);
    return (t) => (t < a ? c1 * t * t : 1 - c2 * (1 - t) ** 3);
  }

  function addSpin(tl, step, order) {
    const [toTop, toLeft, toRight] = order;   // 이번 회전에서 각 자리로 갈 점
    const ease = flywheelEase(SETTINGS.wheelPush);   // 세 점이 모두 같은 곡선으로 움직여야 원이 한 덩어리로 돌아요

    // 출발 각도를 직접 적어둬요 (오른쪽 → 위, 위 → 왼쪽)
    // → 창 크기가 바뀌어 다시 계산돼도, 위로 되감으면 항상 원래 자리로 돌아와요
    //   (to()만 쓰면 "다시 계산하는 순간의 자리"를 출발점으로 기억해서, [01] 노란 점·세로선이 안 돌아와요)
    tl.fromTo(toTop,  { t: WHEEL.right }, { t: WHEEL.top,  duration: step.dur, ease, immediateRender: false, onUpdate: renderWheel }, step.at);
    tl.fromTo(toLeft, { t: WHEEL.top },   { t: WHEEL.left, duration: step.dur, ease, immediateRender: false, onUpdate: renderWheel }, step.at);

    // 왼쪽 점은 다른 점과 같은 속도로 원을 따라 화면 아래 밖으로 나가고,
    // 화면 밖에서 오른쪽으로 옮겨진 뒤 오른쪽 아래에서 같은 속도로 들어와요.
    // → 원 전체가 한 덩어리로 도는 것처럼 보여요 (D-1 사이트 방식)
    const exitGap = 30;   // 화면 밖까지 나가는 각도 (번호가 모서리에 걸쳐 보이지 않을 만큼)
    // 진행도(p) 하나를 같은 곡선으로 0 → 1 움직이고, 앞 절반은 "왼쪽 → 화면 밖",
    // 뒤 절반은 "화면 밖 → 오른쪽"으로 바꿔서 그려요 (전환은 화면 밖에서 일어나 보이지 않아요)
    const travel = exitGap * 2;
    tl.fromTo({ p: 0 }, { p: 0 }, {
      p: 1,
      duration: step.dur,
      ease,
      immediateRender: false,   // 회전이 시작될 때만 움직여요 (미리 실행되면 다른 회전의 점 자리를 덮어써요)
      onUpdate() {
        const p = this.targets()[0].p;
        toRight.t = p < 0.5 ? WHEEL.left + p * travel : WHEEL.right - (1 - p) * travel;
        renderWheel();
      },
    }, step.at);
  }

  /* ---------- 가운데 키워드 바꾸기: 초점 당기기 ----------
     회전이 시작되면 이전 키워드가 제자리에서 살짝 작아지며 흐려져 사라지고,
     원이 거의 다 돌면 새 키워드가 크고 흐릿하게 나타났다가 카메라 초점이 맞듯 또렷해져요. */
  function addTraitChange(tl, step, from, to) {
    const S = SETTINGS;
    // 흐림 정도는 화면 크기에 맞춰요 (Figma px → 화면 px)
    const maxBlur = () => S.focusBlur * parseFloat(getComputedStyle(document.documentElement).fontSize) / 10;
    // 흐림은 숫자(0~1) 하나를 움직여서 직접 그려요 (filter 글자를 바로 움직이면 중간값이 안 그려지는 경우가 있어요)
    const blurTo = (el) => function () { el.style.filter = `blur(${(this.targets()[0].b * maxBlur()).toFixed(2)}px)`; };

    // 이전 키워드: 제자리에서 살짝 작아지며 흐려져 사라져요
    const outAt = step.at, outDur = step.dur * 0.25;
    tl.fromTo(from, { opacity: 1, scale: 1 }, { opacity: 0, scale: S.focusOutScale, duration: outDur, ease: 'power2.in', immediateRender: false }, outAt);
    tl.fromTo({ b: 0 }, { b: 0 }, { b: 1, duration: outDur, ease: 'power2.in', immediateRender: false, onUpdate: blurTo(from) }, outAt);

    // 새 키워드: 크고 흐릿하게 나타났다가 초점이 맞듯 또렷해져요
    const inAt = step.at + step.dur * 0.7, inDur = step.dur * 0.32;
    tl.fromTo(to, { opacity: 0, scale: S.focusInScale }, { opacity: 1, scale: 1, duration: inDur, ease: 'power2.out', immediateRender: false }, inAt);
    tl.fromTo({ b: 1 }, { b: 1 }, { b: 0, duration: inDur, ease: 'power2.out', immediateRender: false, onUpdate: blurTo(to) }, inAt);
  }


  /* ---------- 처음 WHO AM I를 화면 정중앙에 한 줄로 놓기 위한 거리 계산 ---------- */
  // CSS에는 Figma의 "분리된 최종 위치"가 적혀 있어요.
  // 여기서는 "가운데로 모였을 때의 위치"까지 얼마나 옮겨야 하는지 계산해요.
  function centerOffsets() {
    const stageW = stage.clientWidth;
    const stageH = stage.clientHeight;
    const gap = SETTINGS.titleGap * (stageW / 1920);
    const total = who.offsetWidth + gap + ami.offsetWidth;
    const startLeft = stageW / 2 - total / 2;

    return {
      whoX: startLeft - who.offsetLeft,
      amiX: startLeft + who.offsetWidth + gap - ami.offsetLeft,
      // Figma 최종 위치는 정중앙보다 살짝 위라서, 처음엔 정확히 가운데로 내려둬요
      y: stageH / 2 - (who.offsetTop + who.offsetHeight / 2),
    };
  }

  /* ---------- A. 섹션이 들어오는 동안: WHO AM I 등장 ---------- */
  function buildEnter() {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 75%',   // 섹션 윗부분이 화면 75% 지점에 오면 시작
        // 섹션이 화면 맨 위에 닿으면 완료
        // ※ 인트로 아이리스 전환 중에는 이 등장이 인트로 뒤에 가려져서 안 보여요.
        //   창문이 다 열려 진짜 ABOUT으로 바뀌는 순간 어긋나지 않도록 미리(화면 30% 지점) 끝내 둬요
        end: document.documentElement.classList.contains('has-iris') ? 'top 30%' : 'top top',
        scrub: SETTINGS.scrub,
      },
    });

    tl.fromTo(
      [who.firstElementChild, ami.firstElementChild],
      // y: 0 → CSS에서 숨겨둔 위치(px)를 지우고 yPercent로만 움직이게 해요
      { yPercent: 110, y: 0 },
      { yPercent: 0, ease: 'power3.out', stagger: 0.1 }
    );
    // 가운데 정렬(-50%)을 px가 아닌 %로 유지해요.
    // (CSS의 translateX(-50%)를 GSAP가 px 숫자로 바꿔 고정하면, 폰트가 늦게 뜨거나
    //  창 크기가 바뀔 때 문장이 정육면체 중심에서 어긋나요)
    gsap.set(sentence, { xPercent: -50, x: 0 });
    tl.fromTo(sentence, { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: 'power2.out' }, 0.2);
  }

  /* ---------- B. 고정된 채 진행되는 메인 타임라인 ---------- */
  function buildPinned() {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: SETTINGS.pinLength,
        pin: stage,
        scrub: SETTINGS.scrub,
        invalidateOnRefresh: true,   // 창 크기가 바뀌면 거리를 다시 계산
        onUpdate: () => {
          // ABOUT ME 화면이 다 나타났을 때만 버튼을 누를 수 있게
          aboutMe.classList.toggle('is-active', tl.time() > STEP.aboutMe.at + STEP.aboutMe.dur);
        },
        onRefresh: renderWheel,   // 창 크기가 바뀌면 원 위치 다시 계산
        // ABOUT 고정 구간 끝을 지나 아래로 더 스크롤하면 → 상세 페이지 열기 신호 (about-detail.js가 받아요)
        // end: 고정 구간이 끝나는 스크롤 위치 → 상세 페이지를 닫으면 이 자리(ABOUT 마지막 화면)로 돌아와요
        onLeave: (self) => {
          document.dispatchEvent(new CustomEvent('about:end', { detail: { end: self.end } }));
        },
      },
    });

    /* 02. WHO ← → AM I 분리 */
    tl.fromTo(who,
      { x: () => centerOffsets().whoX, y: () => centerOffsets().y },
      { x: 0, y: 0, duration: STEP.split.dur, ease: 'power2.inOut' },
      STEP.split.at
    );
    tl.fromTo(ami,
      { x: () => centerOffsets().amiX, y: () => centerOffsets().y },
      { x: 0, y: 0, duration: STEP.split.dur, ease: 'power2.inOut' },
      STEP.split.at
    );

    /* 02. 정육면체 등장: 작게 기울어진 상태에서 돌아오며 커져요 */
    tl.fromTo(cubeScene,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: STEP.split.dur, ease: 'power3.out' },
      STEP.split.at + 0.3
    );
    tl.fromTo(cube,
      { rotationY: -90, rotationX: -25 },
      { rotationY: 0, rotationX: 0, duration: STEP.split.dur, ease: 'power2.out' },
      STEP.split.at + 0.3
    );

    /* 03. 위로 90° 회전 → 아랫면이 정면으로 */
    tl.to(cube, { rotationX: 90, duration: STEP.rotate.dur, ease: SETTINGS.rotateEase }, STEP.rotate.at);
    // 돌아가는 동안 면의 밝기를 바꿔서 모서리가 보이게 (정면은 점점 밝게, 아랫면은 점점 검정으로)
    tl.fromTo('.cube__face--front', { '--shade': 0 }, { '--shade': 0.14, duration: STEP.rotate.dur, ease: SETTINGS.rotateEase }, STEP.rotate.at);
    tl.fromTo('.cube__face--bottom', { '--shade': 0.14 }, { '--shade': 0, duration: STEP.rotate.dur, ease: SETTINGS.rotateEase }, STEP.rotate.at);

    /* 04. 바꿔치기: 정육면체를 숨기고 같은 자리·같은 크기의 평평한 면을 보여줘요 */
    const swapAt = STEP.rotate.at + STEP.rotate.dur;
    tl.set(cubeScene, { autoAlpha: 0 }, swapAt);
    tl.set(plate, { autoAlpha: 1 }, swapAt);

    /* 04. 평평한 면을 화면 전체로 확대 (글자가 흐려지지 않도록 크기 자체를 늘려요) */
    tl.to(plate, {
      left: 0,
      top: 0,
      width: () => stage.clientWidth,
      height: () => stage.clientHeight,
      duration: STEP.expand.dur,
      ease: 'power2.inOut',
    }, STEP.expand.at);
    // 커지는 동안 큐브 색 → 검정 (다크모드의 흰 큐브가 불이 꺼지듯 검정 ABOUT ME 화면이 돼요)
    // 시작·끝 숫자를 둘 다 적어 두어서, 중간에 모드를 바꿔도 되돌아갈 때 색이 꼬이지 않아요
    tl.fromTo(plate, { '--plate-dark': 0 }, {
      '--plate-dark': 1, duration: STEP.expand.dur, ease: 'power2.inOut', immediateRender: false,
    }, STEP.expand.at);
    // 면 안의 ABOUT ME 글자와 주변 요소는 커지는 동안 사라져요
    tl.to(plateText, { opacity: 0, duration: 1.2 }, STEP.expand.at + 0.3);
    tl.to([who, ami, sentence], { opacity: 0, duration: 1 }, STEP.expand.at);
    tl.to([scroll, topBtn], { opacity: 0, duration: 0.5 }, STEP.expand.at);

    /* ABOUT ME 화면: 검정 화면 위에 내용이 나타나요 */
    const aboutAt = STEP.aboutMe.at;
    // 스크롤 아이콘·TOP 글자는 is-on-dark 클래스로 흰색이 돼요.
    // (색을 직접 넣으면 되돌아갈 때 LIGHT 때의 검정이 다시 들어가서, 다크모드에서 안 보여요)
    // 0→1 숫자 하나를 움직여서, 이 지점을 지나면 클래스를 붙이고 되돌아가면 떼요
    const onDarkEls = [scroll, ...document.querySelectorAll('.top-btn__label')];
    const onDark = { v: 0 };
    tl.fromTo(onDark, { v: 0 }, {
      v: 1, duration: 0.001, immediateRender: false,
      onUpdate: () => onDarkEls.forEach((el) => el.classList.toggle('is-on-dark', onDark.v > 0.5)),
    }, aboutAt);
    tl.set('.top-btn__img--black', { opacity: 0 }, aboutAt);
    tl.set('.top-btn__img--white', { opacity: 1 }, aboutAt);

    tl.fromTo('.about-me__title-inner',
      { yPercent: 110, y: 0 },
      { yPercent: 0, duration: STEP.aboutMe.dur, ease: 'power3.out' },
      aboutAt
    );
    tl.fromTo('.about-me [data-about-in]',
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'power2.out' },
      aboutAt + 0.3
    );
    tl.to([scroll, topBtn], { opacity: 1, duration: 0.6 }, aboutAt + 0.6);

    /* 05·06. 원 회전 → 키워드 변경 */
    const [w1, w2, w3] = wheelItems;
    const traits = section.querySelectorAll('.about-me__trait');

    addSpin(tl, STEP.spin1, [w2, w1, w3]);              // [02]가 위로 → CURIOSITY
    addTraitChange(tl, STEP.spin1, traits[0], traits[1]);

    addSpin(tl, STEP.spin2, [w3, w2, w1]);              // [03]이 위로 → PERSEVERANCE
    addTraitChange(tl, STEP.spin2, traits[1], traits[2]);

    // 마지막 화면에서 잠깐 머물렀다가 고정이 풀리도록 빈 시간 추가
    tl.to({}, { duration: STEP.end - (STEP.spin2.at + STEP.spin2.dur) });
    return tl;
  }

  /* ---------- WHO AM I에서 멈춤 → 휠 한 번 → 정육면체 등장 ----------
     인트로의 원형 텍스트가 다 지나가고 ABOUT이 화면에 고정되는 순간(WHO AM I가 가운데)에
     스크롤을 멈춰요. 이어서 들어오는 휠(쉬지 않고 굴려도 OK, 또는 ↓ 키)이면 정육면체가 다 나타날 때까지 저절로 이동하고,
     그 뒤로는 예전처럼 스크롤을 따라 진행돼요.
     위로 휠하면 멈춤이 풀리고 원형 텍스트 쪽으로 되돌아가요.
     ※ 메뉴로 이동 중이거나(지나쳐 가는 중) 움직임 줄이기 설정이면 멈추지 않아요 */
  function buildGate(tl) {
    if (typeof SmoothScroll === 'undefined' || !SmoothScroll.enabled()) return;

    const st = tl.scrollTrigger;
    // 정육면체 등장이 끝나는 시간 (등장은 split.at + 0.3에 시작해 split.dur 동안)
    const cubeDone = STEP.split.at + 0.3 + STEP.split.dur;
    const cubeY = () => st.start + (st.end - st.start) * (cubeDone / tl.duration());

    let gated = false;     // 지금 WHO AM I에서 멈춰 있는지
    let busy = false;      // 정육면체 쪽으로 이동하는 중인지
    let gatedAt = 0;       // 멈춘 시각 (gateHold가 지났는지 확인용)

    const anchoring = () => (SmoothScroll.anchoring ? SmoothScroll.anchoring() : null);

    function gate() {
      if (gated || busy) return;
      gated = true;
      gatedAt = performance.now();
      SmoothScroll.jumpTo(st.start);   // 미끄러지던 스크롤을 정확히 WHO AM I 자리에 세워요
      SmoothScroll.stop();
    }

    function goCube() {
      gated = false;
      busy = true;
      SmoothScroll.glide(cubeY(), {
        duration: SETTINGS.gateGlide,
        onComplete: () => { busy = false; },
      });
    }

    function goBack(dy) {
      gated = false;
      SmoothScroll.scrollBy(dy);
    }

    // 아래로 스크롤하다 ABOUT 고정 시작 지점을 지나는 순간 멈춰요
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      onEnter: (self) => {
        // 새로고침으로 훨씬 아래에서 시작한 경우 등은 제외 (바로 근처에서 지나칠 때만)
        if (anchoring() || Math.abs(self.scroll() - self.start) > window.innerHeight * 0.5) return;
        gate();
      },
    });

    // 메뉴의 ABOUT을 눌러 도착했을 때도 같은 자리에서 멈춰요
    document.addEventListener('smoothscroll:end', (e) => {
      if (e.detail && e.detail.id === '#about') gate();
    });

    window.addEventListener('wheel', (e) => {
      if (gated && Math.abs(window.scrollY - st.start) > 5) gated = false;   // 메뉴 등으로 이미 다른 곳에 갔으면 멈춤 해제
      if (!gated) return;
      // 멈춘 직후 gateHold 동안은 휠을 무시해서 잠깐 멈춰 보이게 해요 (위로 올리는 휠은 바로 반응)
      // 그 뒤로는 휠을 쉬지 않아도 바로 넘어가요
      if (Math.abs(e.deltaY) < 1) return;
      if (e.deltaY > 0 && performance.now() - gatedAt < SETTINGS.gateHold * 1000) return;
      if (e.deltaY > 0) goCube();
      else goBack(e.deltaY * 2);
    }, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (gated && Math.abs(window.scrollY - st.start) > 5) gated = false;
      if (!gated) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goCube(); }
      else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); goBack(-window.innerHeight * 0.3); }
    });
  }

  /* ---------- 원 위의 점 3개 준비 (처음 자리: [01] 위, [02] 오른쪽, [03] 왼쪽) ---------- */
  function setupWheel() {
    const startAngles = [WHEEL.top, WHEEL.right, WHEEL.left];
    wheelItems = [...section.querySelectorAll('.wheel-item')].map((el, i) => ({
      el,
      dot: el.querySelector('.wheel-item__dot'),
      label: el.querySelector('.wheel-item__label'),
      line: el.querySelector('.wheel-item__line'),
      color: el.dataset.color,
      t: startAngles[i],
      alpha: 1,
    }));
    renderWheel();
  }

  function init() {
    section = document.querySelector('.about');
    if (!section || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      // 라이브러리를 못 불러오면 ABOUT ME 화면만 그대로 보여주기
      document.documentElement.classList.remove('js');
      return;
    }

    stage = section.querySelector('.about__stage');
    who = section.querySelector('.about__title--who');
    ami = section.querySelector('.about__title--ami');
    cubeScene = section.querySelector('.cube-scene');
    cube = section.querySelector('.cube');
    plate = section.querySelector('.about__plate');
    plateText = section.querySelector('.about__plate-text');
    sentence = section.querySelector('.about__sentence');
    scroll = section.querySelector('.about__scroll');
    topBtn = section.querySelector('.top-btn');
    aboutMe = section.querySelector('.about-me');

    setupWheel();
    buildEnter();
    const pinned = buildPinned();
    buildGate(pinned);
  }

  // 인트로 아이리스 전환이 창문 안에 같은 WHO AM I를 그릴 때 써요 (intro.js)
  return { init, centerOffsets: () => (stage ? centerOffsets() : null) };
})();
