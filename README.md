# 데일리 플래너 ✓

하루를 가볍게 정리하는 개인용 데일리 플래너(PWA)입니다.
네오시티에 있던 원본 플래너의 기능과 파스텔 블루·라벤더 톤을 그대로 살리고, 모바일 사용성을 다듬었습니다.

- 라이브: https://sheun149.github.io/daily-planner/
- 데이터: 이 기기 브라우저(localStorage)에만 저장 — `pv3_todos`, `pv3_notes` (원본 앱과 같은 키·형식)

## 기능

- **주간 스트립 · 월간 달력**: 주/월 이동, 날짜별 할 일 점(dot) 표시 (미완료 = 라벤더, 모두 완료 = 민트)
- **오늘 점프**: 헤더의 `오늘` 버튼 — 다른 날을 보고 있을 때만 선명하게 나타나 한 번에 오늘로 복귀
- **할 일**: 추가·수정·완료·중요·반복(일/주/개월, 횟수/종료일)·알림(날짜+시간)·형광펜 5색
- **정리 도구**: 구분선, 선택이동(다중 선택 → 내일로/날짜 지정), 드래그 순서 변경, 오른쪽으로 밀면 내일로
- **메모**: 날짜별 메모, 검색(할 일+메모), JSON 백업 내보내기/불러오기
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
2. **테이블**: Supabase SQL Editor에서 `supabase/schema.sql` 실행 → `public.planner_push_jobs` 생성
3. **앱 설정**: 앱 → 🔔 알림 설정 → Supabase 프로젝트 URL과 **Legacy anon key**(`eyJ...`) 입력 → 저장
   - URL 기본값: `https://oagkbgwttywmkyiilxnw.supabase.co`
   - 키는 브라우저 localStorage(`dp_settings`)에만 저장됩니다.
4. **아이폰**: Safari 공유 → **홈 화면에 추가** → 홈 화면 아이콘으로 열기 → 🔔 알림 설정 → `아이폰 푸시 알림 연결`
   (일반 Safari 탭에서는 iOS가 푸시를 허용하지 않아 안내 문구가 뜹니다.)
5. **발송 서버**: Edge Function `push-dispatch` 배포 후 1분 주기 cron 등록
   - 환경변수: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `verify_jwt = false`로 두고 cron/Scheduler에서 호출합니다.
   - due(`fire_at <= now`, `sent = false`) 작업을 보내고 `sent = true`, 404/410이면 row 삭제

앱은 알림 시간이 지정된 할 일을 저장할 때 `planner_push_jobs`에
`todo_id, endpoint, subscription, title, fire_at, sent`를 upsert 합니다.
완료·삭제·시간 변경 시 해당 job을 갱신하거나 지웁니다.

## 배포

`main` 브랜치 루트를 GitHub Pages로 제공합니다. 정적 파일만 있으므로 빌드 단계는 없습니다.
