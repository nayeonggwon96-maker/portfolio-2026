#!/bin/bash
# =========================================================
# 포트폴리오 업데이트 배포 스크립트
# 사용법 (VS Code 터미널에서):
#   ./deploy.sh "수정한 내용 메모"
#   예) ./deploy.sh "WORKS 03 프로젝트 추가"
#
# 하는 일: 바뀐 파일을 모두 GitHub에 올려요 → 1~2분 뒤 아래 주소에 자동 반영
#   https://nayeonggwon96-maker.github.io/portfolio-2026/
# ※ images/ 폴더(Figma 참고 이미지)와 .DS_Store는 올라가지 않아요 (.gitignore)
# =========================================================

cd "$(dirname "$0")" || exit 1

MESSAGE="${1:-포트폴리오 수정}"   # 메모를 안 적으면 '포트폴리오 수정'으로 기록돼요

if [ -z "$(git status --porcelain)" ]; then
  echo "바뀐 파일이 없어요. 수정 후 저장했는지 확인해 주세요."
  exit 0
fi

# 브라우저가 예전 CSS·JS를 기억해 두고 새 버전을 안 받는 문제 방지:
# index.html·pethouse.html·nonfiction.html·onstage.html의 css/js 주소 뒤 ?v=… 를 지금 시각으로 바꿔요
VERSION=$(date +%Y%m%d%H%M)
sed -i '' -E "s/\?v=[0-9a-z]+\"/?v=${VERSION}\"/g" index.html pethouse.html nonfiction.html onstage.html

echo "바뀐 파일:"
git status --short

git add -A
git commit -q -m "$MESSAGE" || exit 1
git push -q || { echo "올리기 실패: 인터넷 연결이나 GitHub 로그인(gh auth status)을 확인해 주세요."; exit 1; }

echo ""
echo "올리기 완료! 1~2분 뒤 새로고침하면 반영돼요:"
echo "https://nayeonggwon96-maker.github.io/portfolio-2026/"
