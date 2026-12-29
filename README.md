# 날씨 탐험 대시보드

고등학생용 반응형 기상 데이터 탐색 웹앱입니다. 정적 프런트엔드는 GitHub Pages, 인증키를 사용하는 API 프록시는 Cloudflare Workers에 배포합니다.

## 구성
- `index.html`, `styles.css`, `app.js`: GitHub Pages 프런트엔드
- `worker/src/index.js`: Cloudflare Worker API 프록시
- `worker/wrangler.toml`: Worker 배포 설정

## 보안 구조
기상청 인증키를 프런트엔드 코드나 GitHub 저장소에 넣지 마세요. Cloudflare Worker secret으로만 등록합니다.

## 배포
1. GitHub에 새 저장소를 만들고 이 폴더의 루트 파일을 업로드합니다.
2. 저장소 Settings → Pages → Deploy from a branch → `main` / `/ (root)`를 선택합니다.
3. Cloudflare 계정에서 Wrangler를 설치하고 `worker` 폴더에서 로그인합니다.
4. `wrangler.toml`의 `ALLOWED_ORIGIN`을 실제 GitHub Pages 주소로 바꿉니다. 예: `https://사용자명.github.io`
5. `wrangler secret put KMA_API_KEY` 명령으로 기상청 API 인증키를 등록합니다.
6. `npx wrangler deploy`로 Worker를 배포합니다.
7. 대시보드 우측 상단 설정(⚙)에서 Worker 주소를 저장하고 연결을 테스트합니다.

## 데이터 연동 주의
기상청 API허브는 분류별로 서로 다른 요청 인자와 응답 형식을 사용합니다. Worker의 `ROUTES`는 허용 경로만 중계하는 보안 기본 골격이며, 개별 API의 최신 명세에 따라 매개변수를 조정해야 합니다. 특히 레이더·위성 자료는 이미지/파일 목록·다운로드 처리, 예특보는 예보구역 코드와 발표시각, 항공기상은 ICAO 공항코드가 필요합니다. 현재 기본 UI는 원본 응답을 읽기 쉽게 보여주는 형태이며, 모든 분야의 데이터 매핑·영상 렌더링을 완성하려면 실제 발급 인증키로 각 API를 검증해야 합니다.

공식 API 문서: https://apihub.kma.go.kr/specs/openapi.yml
