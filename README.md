# PORTFOLIO — Kwon Na Yeong

웹디자인 포트폴리오 사이트 (HTML · CSS · JavaScript, PC 버전)

## 미리보기

VS Code에서 `index.html`을 열고, 오른쪽 아래 **Go Live**(Live Server 확장)를 누르세요.
저장할 때마다 브라우저가 자동으로 새로고침돼요.

## 폴더 구조

```
index.html                  전체 페이지
css/
  reset.css                 브라우저 기본 스타일 초기화 (수정할 일 거의 없음)
  variables.css             ★ 색상·폰트·여백 (디자인 수정은 주로 여기서)
  common.css                헤더, 메뉴, LIGHT/DARK 토글
  sections/intro.css        INTRO 섹션
  sections/preloader.css    첫 화면 로딩 화면
  sections/about.css        ABOUT 섹션 (정육면체, ABOUT ME 화면)
  sections/about-detail.css ABOUT ME 상세 패널 (카드 3장, 자격증)
  sections/works.css        WORKS 섹션
  sections/contact.css      CONTACT 섹션 (태그 더미, THE END?, THANK YOU)
js/
  main.js                   시작점: 로딩 화면 → 각 섹션 기능 실행
  sections/preloader.js     로딩 화면 (진행률, 흰 막대 확장 전환)
  sections/about.js         ABOUT 스크롤 인터랙션 (고정 → 분리 → 회전 → 확대 → 원 회전)
  sections/about-detail.js  View → 상세 패널 열기/닫기, 카드 쌓기, 자격증 펼치기
  sections/works.js         WORKS 이미지 빨려 들어감 → 프로젝트 넘기기
  sections/contact.js       CONTACT 스크롤 장면 (문구 → 태그 낙하 → THE END? → THANK YOU)
  smooth-scroll.js          부드러운 스크롤(Lenis) + 메뉴·TOP 버튼 이동
  sections/intro-posters.js INTRO 3D 포스터
  sections/intro.js         INTRO 글자 등장 애니메이션
assets/
  images/posters/           3D 포스터 이미지
  icons/                    아이콘 (Figma에서 받은 SVG)
```

## 크기 단위 규칙

**1rem = Figma의 10px** (1920px 화면 기준) → **Figma 값 ÷ 10 = rem**
예) 글자 50px → `5rem`, 위치 x=43px → `4.3rem`
다른 크기의 모니터에서도 Figma와 같은 비율로 자동 축소·확대돼요.

## 자주 바꿀 만한 것

| 바꾸고 싶은 것 | 파일 | 어디를 |
|---|---|---|
| 색상, 폰트 | `css/variables.css` | `:root` 안의 값 |
| 포스터 이미지 교체·추가 | `js/sections/intro-posters.js` | 맨 위 `POSTERS` 목록의 `src` |
| 포스터 회전 속도 | `js/sections/intro-posters.js` | `SETTINGS.autoSpeed` |
| 포스터 원통 크기·기울기 | `js/sections/intro-posters.js` | `SETTINGS.radius`, `tilt`, `yaw` |
| 드래그·스크롤 감도 | `js/sections/intro-posters.js` | `SETTINGS.dragPower`, `scrollPower` |
| 원형 텍스트 회전 속도 | `css/sections/intro.css` | `.circle-text__svg`의 `24s` |
| 원형 텍스트 문구 | `index.html` | `<textPath>` 안의 글자 |
| 메인 문구 등장 속도·간격 | `js/sections/intro.js` | `SETTINGS` |
| 로딩 화면 시간·깜빡임·확장 속도 | `js/sections/preloader.js` | `SETTINGS` |
| ABOUT 고정 구간 길이 (스크롤 양) | `js/sections/about.js` | `SETTINGS.pinLength` |
| ABOUT 단계별 순서·길이 | `js/sections/about.js` | `STEP` (분리·회전·확대·등장·원 회전 2번) |
| 원 위 점 색 / 키워드 문구 | `index.html` | `.wheel-item`의 `data-color`, `.about-me__trait` |
| 원 위 점 자리·번호 거리 | `js/sections/about.js` | `WHEEL` |
| 상세 패널 원형 전환·카드 크기·카드 쌓기·내용 등장·자격증 나오는 모습 | `js/sections/about-detail.js` | `SETTINGS` |
| 자격증 카드 펼친 모양 (위치·기울기) | `js/sections/about-detail.js` | `FAN` |
| 상세 패널 스크롤 길이 | `css/sections/about-detail.css` | `.about-detail__track`의 `height` |
| 프로필 사진 넣기 | `index.html` | `.profile__photo` 안에 `<img>` 추가 (주석 참고) |
| 정육면체 면 글자 | `index.html` | `.cube__face--front`, `.cube__face--bottom` |
| 정육면체 입체감 (원근) | `css/sections/about.css` | `.cube-scene`의 `perspective` |
| CONTACT 전체 길이·속도·순서 | `js/sections/contact.js` | `SETTINGS` (`unitVh`가 전체 스크롤 길이) |
| CONTACT 메인 문구 타이핑 속도·형광펜 단어 | `js/sections/contact.js` | `SETTINGS.typeGap`, `SETTINGS.highlight` |
| CONTACT 형광펜 색·두께 | `css/sections/contact.css` | `.contact__marker`의 `background`, `height` |
| CONTACT 태그 자동 낙하 속도 | `js/sections/contact.js` | `SETTINGS.autoSec` (작을수록 빨리 떨어져요) |
| CONTACT 태그 위치·기울기·문구 | `index.html` | `.contact__tag`의 `--x`, `--y`, `--r`, 글자 |
| CONTACT 어두운 막 색 | `css/sections/contact.css` | `.contact__overlay`의 `background` |
| 스크롤 부드러움 | `js/smooth-scroll.js` | `SETTINGS.duration` |
| 로딩 화면 하단 문구 | `index.html` | `.preloader__copy` 안의 글자 |
| 로딩 화면 다시 보기 (테스트용) | 브라우저 | 새 탭에서 열기 (같은 탭에서는 처음 한 번만 나와요) |

## 사용한 외부 리소스

- 폰트: Raleway, Rammetto One, Inter (Google Fonts), Pretendard (한글)
- 폰트 추가: Ramabhadra (ABOUT ME 화면)
- 라이브러리: GSAP 3.12.5 + ScrollTrigger (애니메이션·스크롤 연동), Lenis 1.1.18 (부드러운 스크롤)
