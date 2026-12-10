/* =========================================================
   main.js — 시작점
   각 섹션 파일에서 만든 기능을 여기서 순서대로 실행해요.
   새 섹션을 만들면 아래에 한 줄씩 추가하면 돼요.
   ========================================================= */

// 1) 로딩 화면이 끝나면 (이미 봤다면 폰트만 준비되면) → 2) 사이트 시작
Preloader.run().then(() => {
  SmoothScroll.init();  // 부드러운 스크롤 + 메뉴 이동
  ThemeToggle.init();   // 헤더 LIGHT / DARK 토글 (원 ↔ 좌우로 펼치기)

  IntroPosters.init();  // 1. INTRO - 3D 포스터
  Intro.init();         // 1. INTRO - 헤더·글자 등장
  About.init();         // 2. ABOUT - WHO AM I → 정육면체 → ABOUT ME → 원 회전
  AboutDetail.init();   // 2. ABOUT - View 버튼 → 상세 패널 (카드 세로 스크롤)

  // Skills.init();     // 3. SKILLS  (다음 단계)
  Works.init();         // 3. WORKS - 이미지가 중앙으로 빨려 들어감 → 프로젝트 화면 (픽셀 전환)
  Contact.init();       // 4. CONTACT - 메인 문구·태그 낙하 → THE END? → THANK YOU (스크롤 진행)
  ScrollProgress.init(); // 스크롤 진행바 - ABOUT 화면에서 내려온 만큼 차오름

  // 모든 스크롤 애니메이션을 만든 뒤 위치를 한 번 다시 계산
  if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
});
