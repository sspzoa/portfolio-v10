<h3 align="center">
  Seungpyo Suh
  - Product Engineer
</h3>

<p align="center">
   <a href="https://github.com/horang-corp">Horang</a>
 • Dongguk University • Korea Digital Media High School
</p>

<p align="center">
  Portfolio: <a href="https://sspzoa.io">sspzoa.io</a>
</p>

<br />

<h3 align="center">Tech Stack</h3>

<p align="center">
  <img src="https://skillicons.dev/icons?i=ts,solidjs,css,notion,vite,bun,nodejs" alt="TypeScript, SolidJS, CSS, Notion, Vite, Bun, Node.js" />
</p>

<br />

<h3 align="center">Fonts</h3>

<p align="center">
  <a href="https://github.com/hyper-type/hahmlet">Hahmlet</a> © 2020 The Hahmlet Project Authors<br />
  <a href="https://github.com/wanteddev/wanted-sans">Wanted Sans</a> © 2024 The Wanted Sans Project Authors<br />
  Both are subsets distributed under the SIL Open Font License 1.1, included in <code>public/fonts</code>.
</p>

## 로컬 실행

Node.js 24와 Bun을 사용합니다. `bun install` 후 `bun run dev`를 실행하고 [로컬 포트폴리오](http://127.0.0.1:3000)를 엽니다. `.env.local`에 `NOTION_TOKEN`이 없으면 저장소의 스냅샷으로 페이지를 구성합니다.

## 데이터 흐름

| 단계 | 담당 코드 | 역할 |
| --- | --- | --- |
| Notion 조회 | [server/notion](src/lib/server/notion) | 요청 재시도, 응답과 페이지네이션 검증, 속성 읽기 |
| 콘텐츠 변환 | [sources.ts](src/lib/server/content/sources.ts), [schemas.ts](src/lib/content/schemas.ts) | 섹션별 속성 매핑과 행 검증, 프로젝트 링크와 색상 처리 |
| 캐시와 복구 | [load.ts](src/lib/server/content/load.ts), [middleware.ts](src/middleware.ts) | 동시 요청이 한 번의 갱신을 공유하고, 대체 데이터를 쓴 응답은 캐시에서 제외 |
| 페이지 구성 | [projects.ts](src/lib/content/projects.ts), [server/views.ts](src/lib/server/views.ts) | 장면 순서와 결제 수치 계산, Markdown 렌더링, 이미지와 수상 기록 연결 |
| 화면 표시 | [queries.ts](src/lib/queries.ts), [routes](src/routes), [components](src/components) | 홈과 작업 상세 페이지가 [뷰 타입](src/lib/views.ts)에 정의된 데이터로 HTML을 렌더링 |

Notion에서 일부 행의 형식이 잘못되면 해당 행만 건너뜁니다. 섹션 전체를 읽지 못하면 마지막으로 성공한 값이나 [스냅샷](src/lib/server/content/snapshot.json)을 씁니다. 갱신이 4초를 넘으면 기존 데이터로 먼저 응답하고 갱신은 계속합니다.

## 변경 후 확인

- Notion 문구를 바꿨다면 개발 서버를 켠 상태에서 `bun run snapshot`과 `bun run fonts`를 차례로 실행합니다.
- 캡처나 상장 사진을 추가했다면 `bun run media`를 실행합니다. 장면 순서나 색상이 바뀌었다면 스냅샷 갱신 후 `bun run social`로 아이콘을 만듭니다.
- `bun run check`로 Biome 검사, 타입 검사, 프로덕션 빌드를 실행합니다. 빌드한 사이트는 `bun run start`로 확인합니다.
