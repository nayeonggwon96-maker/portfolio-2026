/* =========================================================
   theme-toggle.js — LIGHT / DARK 토글 버튼

   [동작]
   - 페이지 첫 진입: 작은 원으로 나타났다가 → 가운데를 기준으로 좌우로 펼쳐져요 (intro.js가 펼쳐요)
   - 그 뒤로는 LIGHT · DARK 모두 펼쳐진 캡슐 그대로예요 (다시 원으로 접히지 않아요)
   - 클릭할 때마다 검정 알약이 반대 모드로 미끄러져요
   - 헤더와 ABOUT 상세 패널의 토글은 같은 모드를 함께 보여줘요

   - 누르면 <html data-theme="light|dark">가 바뀌고, 사이트 색이 다크모드로 바뀌어요
     (색 값은 css/variables.css, 그림 뒤집기는 css/common.css의 "다크모드" 부분)
   - 바뀔 때는 누른 토글 위치에서 원이 퍼지면서 새 색이 화면을 덮어요
   - 새로고침하면 항상 LIGHT로 시작해요 (선택을 기억하지 않아요)
   토글 모양·속도는 css/common.css의 "LIGHT / DARK 토글" 부분에서 바꿔요.
   ========================================================= */

const ThemeToggle = (() => {

  /* ★ 수정하기 쉬운 설정값 */
  const SETTINGS = {
    revealDuration: 1000,                      // 원이 화면 전체로 퍼지는 시간 (1000 = 1초)
    revealEase: 'cubic-bezier(0.65, 0, 0.35, 1)', // 천천히 시작 → 빨라졌다가 → 부드럽게 멈춤
  };

  let mode = 'light';
  let switching = false;   // 원이 퍼지는 중에는 다시 눌러도 무시해요
  let toggles = [];

  // 모든 토글에 지금 모드를 표시해요
  function render() {
    document.documentElement.dataset.theme = mode;
    toggles.forEach((btn) => {
      btn.classList.toggle('is-dark', mode === 'dark');
      btn.setAttribute('aria-pressed', String(mode === 'dark'));
      btn.setAttribute('aria-label', `화면 모드: ${mode === 'dark' ? 'DARK' : 'LIGHT'} (눌러서 바꾸기)`);
    });
  }

  // 원 → 좌우로 펼치기 (intro.js의 첫 등장 애니메이션에서도 써요)
  function expand(btn) {
    if (btn) btn.classList.add('is-expanded');
  }

  function onClick(e) {
    const btn = e.currentTarget;
    // 아직 원이면(첫 등장 애니메이션 도중에 누른 경우) 먼저 펼치기만
    if (!btn.classList.contains('is-expanded')) {
      expand(btn);
      return;
    }
    // 펼쳐져 있으면 → 반대 모드로 (알약이 미끄러지고, 원이 퍼지며 사이트 색이 바뀌어요)
    switchMode(btn);
  }

  // 모드 바꾸기: 누른 버튼 가운데에서 원이 퍼지며 새 색이 나타나요
  function switchMode(btn) {
    if (switching) return;
    const flip = () => {
      mode = mode === 'dark' ? 'light' : 'dark';
      render();
    };

    // 이 기능이 없는 브라우저이거나, '동작 줄이기' 설정이면 → 효과 없이 바로 바꾸기
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) {
      flip();
      return;
    }

    // 원의 중심 = 누른 토글의 가운데, 반지름 = 거기서 가장 먼 화면 모서리까지
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    switching = true;
    const transition = document.startViewTransition(flip);
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: SETTINGS.revealDuration, easing: SETTINGS.revealEase, pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
    transition.finished.finally(() => { switching = false; });
  }

  function init() {
    toggles = [...document.querySelectorAll('.theme-toggle')];
    toggles.forEach((btn) => {
      btn.removeAttribute('aria-expanded');
      btn.addEventListener('click', onClick);
      // 페이지 맨 위 헤더 토글은 원으로 두었다가 intro.js가 펼쳐요. 나머지는 처음부터 펼친 상태로
      if (!btn.matches('body > .header .theme-toggle')) expand(btn);
    });
    render();
  }

  return { init, expand };
})();
