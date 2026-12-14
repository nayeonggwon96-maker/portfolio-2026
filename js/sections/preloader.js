/* =========================================================
   preloader.js — 첫 화면 로딩 화면

   [흐름]
   1. 폰트·포스터 이미지·페이지가 실제로 다 불러와질 때까지 진행률을 세요
      (최소 1.2초는 보여주고, 최대 5초가 지나면 넘어가요)
   2. 100%가 되면 LOADING 글자가 짧게 깜빡여요
   3. 글자가 위로 빠지고, 흰 막대가 화면 전체로 커져요
   4. 화면이 완전히 흰색이 되면 로딩 화면을 지우고 INTRO를 시작해요

   같은 창에서는 처음 한 번만 보여줘요 (sessionStorage에 기록).
   ========================================================= */

const Preloader = (() => {

  /* ★ 수정하기 쉬운 설정값 */
  const SETTINGS = {
    minDuration: 1.2,    // 최소로 보여줄 시간 (초)
    maxDuration: 5,      // 이 시간이 지나면 로딩이 덜 끝나도 넘어가요 (초)
    flickerCount: 3,     // 100%일 때 깜빡이는 횟수
    expandDuration: 1,   // 흰 막대가 화면 전체로 커지는 시간 (초)
  };

  // 진행률을 셀 폰트 목록 (CSS에서 쓰는 폰트들)
  const FONTS = ['400 1em Raleway', '400 1em "Rammetto One"', '400 1em Inter', '400 1em Pretendard', '400 1em Ramabhadra', '600 1em Rajdhani'];   // Rajdhani: WORKS 키워드·기호 조각

  let el, contentEl, percentEl, fillEl, copyEl, coverEl, messageEl;
  let loaded = 0;        // 다 불러온 개수
  let total = 0;         // 불러와야 할 전체 개수
  let shown = 0;         // 화면에 표시 중인 진행률 (0~100)

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 불러와야 할 것들을 목록으로 만들기 ---------- */
  function createTasks() {
    const tasks = [];

    // 1) 폰트
    FONTS.forEach((font) => tasks.push(document.fonts.load(font)));

    // 2) 포스터 이미지 (intro-posters.js의 목록을 가져와요)
    IntroPosters.getImageSources().forEach((src) => {
      tasks.push(new Promise((resolve) => {
        const img = new Image();
        img.onload = img.onerror = resolve;   // 실패해도 멈추지 않고 넘어가요
        img.src = src;
      }));
    });

    // 3) 페이지 전체 (스크립트·스타일 등)
    tasks.push(new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    }));

    return tasks;
  }

  /* ---------- 진행률 표시 ---------- */
  function render() {
    percentEl.textContent = Math.round(shown);
    fillEl.style.width = `${shown}%`;
  }

  /* ---------- 0 → 100% 세기 ---------- */
  function countUp() {
    return new Promise((resolve) => {
      const tasks = createTasks();
      total = tasks.length;
      tasks.forEach((task) => task.catch(() => {}).then(() => loaded++));

      const start = performance.now();

      gsap.ticker.add(function update() {
        const elapsed = (performance.now() - start) / 1000;

        // 실제 진행률 (최대 시간이 지나면 강제로 100%)
        const real = elapsed >= SETTINGS.maxDuration ? 1 : loaded / total;
        // 최소 시간보다 빨리 100%가 되지 않도록 시간 진행률과 비교해서 작은 값 사용
        const goal = Math.min(real, elapsed / SETTINGS.minDuration) * 100;

        // 목표 숫자를 부드럽게 따라가며 세어 올라가기
        shown += (goal - shown) * 0.2;
        if (goal === 100 && shown > 99.5) shown = 100;
        render();

        if (shown === 100) {
          gsap.ticker.remove(update);
          resolve();
        }
      });
    });
  }

  /* ---------- 100% 이후: 깜빡임 → 글자 퇴장 → 흰 막대 확장 ---------- */
  function exit() {
    return new Promise((resolve) => {
      // 움직임 줄이기 설정: 확대 없이 부드럽게 사라지기만
      if (reduceMotion) {
        gsap.to(el, { opacity: 0, duration: 0.4, onComplete: resolve });
        return;
      }

      const tl = gsap.timeline({ onComplete: resolve });

      // 1) LOADING 글자 깜빡임 (전광판 느낌)
      tl.to(messageEl, {
        opacity: 0.15,
        duration: 0.06,
        repeat: SETTINGS.flickerCount * 2 - 1,
        yoyo: true,
        ease: 'none',
      });

      // 2) 글자와 하단 문구가 위로 빠지며 사라짐, 막대 테두리도 사라짐
      tl.to([messageEl, copyEl], {
        y: -20,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
      }, '+=0.15');
      tl.to('.preloader__bar', { borderColor: 'rgba(255,255,255,0)', duration: 0.3 }, '<');

      // 3) 흰 막대 자리에 흰 막(cover)을 똑같은 모양으로 겹친 뒤 화면 전체로 넓히기
      //    clip: 화면 가장자리에서 안쪽으로 잘라낼 거리 (위·오른쪽·아래·왼쪽, 모서리 둥글기)
      const clip = { top: 0, right: 0, bottom: 0, left: 0, radius: 0 };
      const applyClip = () => {
        coverEl.style.clipPath =
          `inset(${clip.top}px ${clip.right}px ${clip.bottom}px ${clip.left}px round ${clip.radius}px)`;
      };

      tl.add(() => {
        const r = fillEl.getBoundingClientRect();
        clip.top = r.top;
        clip.right = window.innerWidth - r.right;
        clip.bottom = window.innerHeight - r.bottom;
        clip.left = r.left;
        clip.radius = r.height / 2;
        applyClip();
        coverEl.style.visibility = 'visible';
        fillEl.style.visibility = 'hidden';
      });
      tl.to(clip, {
        top: 0, right: 0, bottom: 0, left: 0, radius: 0,
        duration: SETTINGS.expandDuration,
        ease: 'power4.inOut',   // 천천히 시작 → 빨라졌다가 → 부드럽게 멈춤
        onUpdate: applyClip,
      });
    });
  }

  /* ---------- 정리: 로딩 화면 지우고 스크롤 풀기 ---------- */
  function finish() {
    el.remove();
    document.documentElement.classList.remove('is-loading');
    try { sessionStorage.setItem('preloaderShown', '1'); } catch (e) {}
  }

  /* ---------- 실행 (끝나면 INTRO를 시작할 수 있도록 Promise를 돌려줘요) ---------- */
  function run() {
    el = document.querySelector('.preloader');

    // 이미 봤거나 로딩 화면이 없으면 → 폰트만 기다렸다가 바로 INTRO
    if (!el || document.documentElement.classList.contains('no-preloader')) {
      if (el) el.remove();
      return document.fonts.ready;
    }

    // GSAP를 못 불러왔으면 → 로딩 화면을 바로 지우고 INTRO
    if (typeof gsap === 'undefined') {
      finish();
      return document.fonts.ready;
    }

    contentEl = el.querySelector('.preloader__content');
    messageEl = el.querySelector('.preloader__message');
    percentEl = el.querySelector('.preloader__percent');
    fillEl = el.querySelector('.preloader__fill');
    copyEl = el.querySelector('.preloader__copy');
    coverEl = el.querySelector('.preloader__cover');

    // 새로고침해도 항상 맨 위에서 시작
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    // Raleway가 준비되면(최대 0.4초 대기) 글자·막대를 부드럽게 보여주기
    const fontReady = Promise.race([
      document.fonts.load(FONTS[0]),
      new Promise((r) => setTimeout(r, 400)),
    ]);

    return fontReady
      .then(() => {
        gsap.to([contentEl, copyEl], { opacity: 1, duration: 0.4 });
        return countUp();
      })
      .then(exit)
      .then(finish);
  }

  return { run };
})();
