# 미리 가계부 (GitHub Pages + PWA + 구글 시트 동기화)

## 1. GitHub Pages로 올리고 앱 설치하기
1. 이 폴더 안의 파일(`index.html`, `manifest.json`, `sw.js`, `icon.svg`, `icon-192.png`, `icon-512.png`)을 GitHub 저장소에 올립니다.
2. 저장소 **Settings → Pages → Branch: main** 으로 배포합니다.
3. 배포된 주소로 접속하면:
   - **안드로이드 Chrome / PC Chrome**: 상단 **앱 설치** 버튼 클릭
   - **아이폰 Safari**: 하단 공유 버튼 → **홈 화면에 추가**

## 2. 구글 시트 동기화 연결하기 (3분)
1. 구글 드라이브에서 새 **구글 스프레드시트**를 만듭니다.
2. 상단 메뉴 **확장 프로그램 → Apps Script**를 엽니다.
3. 기존 코드를 지우고 `google-apps-script/Code.gs` 내용을 그대로 붙여넣습니다. (원하면 첫 줄 `SECRET_KEY`에 나만의 비밀번호를 적으세요.)
4. 우측 상단 **배포 → 새 배포 → 유형: 웹 앱** 선택
   - 실행 주체: **나**
   - 액세스 권한이 있는 사용자: **모든 사용자**
5. 발급된 `https://script.google.com/macros/s/.../exec` 주소를 복사해 앱의 **동기화 · 설정**에 붙여넣고 **연동 저장**을 누르면 끝!
