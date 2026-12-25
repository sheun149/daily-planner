# 데일리 플래너 ✓

하루를 가볍게 정리하는 개인용 데일리 플래너(PWA)입니다.
네오시티에 있던 원본 플래너의 기능과 파스텔 블루·라벤더 톤을 그대로 살리고, 모바일 사용성을 다듬었습니다.

- 라이브: https://sheun149.github.io/daily-planner/
- 데이터: 이 기기 브라우저(localStorage)에만 저장 — `pv3_todos`, `pv3_notes`, `pv3_pin` (할 일·메모·매일 고정)

## 기능

- **주간 스트립 · 월간 달력**: 주/월 이동, 날짜별 할 일 점(dot) 표시 (미완료 = 라벤더, 모두 완료 = 민트)
- **오늘 점프**: 헤더의 `오늘` 버튼 — 다른 날을 보고 있을 때만 선명하게 나타나 한 번에 오늘로 복귀
- **할 일**: 추가·수정·완료·중요·반복(일/주/개월, 횟수/종료일)·알림(날짜+시간)·형광펜 5색
- **음성 입력**: 추가 카드 입력칸 오른쪽 마이크 버튼 — 말하면 날짜·시간·중요 표현을 덜어 낸 제목과 "들은 말" 파싱 칩을 보여 주고, 기존 ☆ 중요·🔔 알림 토글과 연동 (Web Speech API, 한국어 자연어 파싱)
- **매일 고정**: 메모 위에 늘 같은 자리로 남는 고정 문장 — 날짜를 바꿔도 유지(`pv3_pin`), 누르거나 `수정`으로 저장/삭제
- **정리 도구**: 구분선, 선택이동(체크 열을 위아래로 쓸어 여러 개 선택 → 내일로/날짜 지정, 글씨 영역은 화면 스크롤), 드래그 순서 변경, 오른쪽으로 밀면 내일로
- **메모**: 날짜별 메모, 검색(할 일+메모), JSON 백업 내보내기/불러오기(매일 고정 포함)
- **PWA**: 홈 화면에 추가, 오프라인 캐시(sw.js), iOS safe-area 대응
- **Web Push**: iOS 홈 화면 앱에서 정시 푸시 알림 (Supabase 예약 → Edge Function 발송)

## 파일

```
index.html          앱 셸
styles.css          디자인 토큰 (파스텔 블루·라벤더)
app.js              상태·렌더링·제스처·푸시 클라이언트
sw.js               서비스 워커 (오프라인 + push / notificationclick)
manifest.json       PWA 매니페스트
push-config.js      공개 설정 (VAPID 공개키, Supabase URL)
icon-192/512.png    앱 아이콘 (apple-touch-icon.png 포함)
supabase/schema.sql planner_push_jobs 테이블 + RLS
supabase/functions/push-dispatch/index.ts  정시 발송 Edge Function (초안)
```

## Web Push 구성

1. **VAPID 키**: `push-config.js`의 `vapidPublicKey`는 공개키입니다.
   비공개키는 이 저장소에 절대 넣지 않습니다. (로컬 보관: `downloads/daily-planner-vapid.json`)
2. **테이블**: Supabase SQL Editor에서 `supabase/schema.sql` 실행 → `public.planner_push_jobs` + RPC 3종 + 1분 cron
3. **앱 설정**: `push-config.js`에 Supabase URL과 **Legacy anon key**(`eyJ...`)가 들어 있어 앱이 자동으로 연결됩니다.
   (따로 입력할 값 없음. 앱 → 🔔 알림 설정의 Supabase 카드에 `저장됨`으로 보입니다.)
   - anon key는 브라우저 공개용 키이고, 서버 쪽에서 표 직접 권한을 막아 두어 구독 정보는 읽히지 않습니다.
   - 예약 저장·취소는 `planner_upsert_job` · `planner_delete_job` · `planner_delete_jobs_by_endpoint` RPC로만 합니다.
     (anon에게 SELECT를 주면 `ON CONFLICT` upsert는 되지만, 그 순간 구독 endpoint·keys가 공개됩니다.)
4. **아이폰**: Safari 공유 → **홈 화면에 추가** → 홈 화면 아이콘으로 열기 → 🔔 알림 설정 → `아이폰 푸시 알림 연결`
   (일반 Safari 탭에서는 iOS가 푸시를 허용하지 않아 안내 문구가 뜹니다.)
5. **발송 서버**: Edge Function `push-dispatch` 배포 후 1분 주기 cron 등록 (둘 다 2026-12-04 적용 완료)
   - 환경변수: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (Supabase가 `SUPABASE_URL`·`SUPABASE_SERVICE_ROLE_KEY`는 자동 주입)
   - `verify_jwt = false`로 두고 `pg_cron` + `pg_net`이 `net.http_post`로 호출합니다.
   - due(`fire_at <= now`, `sent = false`) 작업을 보내고 `sent = true`, 404/410이면 row 삭제

앱은 알림 시간이 지정된 할 일을 저장할 때 `planner_upsert_job` RPC로
`todo_id, endpoint, subscription, title, fire_at`을 upsert 합니다.
완료·삭제·시간 변경 시 `planner_delete_job` / `planner_delete_jobs_by_endpoint`로 지웁니다.

## 배포

`main` 브랜치 루트를 GitHub Pages로 제공합니다. 정적 파일만 있으므로 빌드 단계는 없습니다.
