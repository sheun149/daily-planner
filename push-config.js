/* 데일리 플래너 — 공개 설정 (비밀키 아님)
   VAPID 공개키와 Supabase 프로젝트 주소, anon public key만 담습니다.
   anon key는 브라우저에서 쓰도록 공개된 키라서, 이 파일이 공개돼도 구독 정보·다른 표는 읽을 수 없습니다
   (서버 쪽에서 테이블 직접 권한을 막고 RPC 세 개만 anon에 열어 두었습니다).
   VAPID 비공개키는 절대 이 저장소에 넣지 마세요 (Supabase Edge Function 환경변수로). */
window.PLANNER_PUSH = {
  vapidPublicKey: 'BJE2n-sir8WvxnDugMs_pDbww_l9xiNkf-h4od1_eJweWGr86Y_H3waJKRWktOrbHY8AIaNR98D6dqnbvtKhLog',
  supabaseUrl: 'https://oagkbgwttywmkyiilxnw.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hZ2tiZ3d0dHl3bWt5aWlseG53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMTM5MTcsImV4cCI6MjExMTU4OTkxN30.74OAsbSCyph46bdusZUBACrJseNLm9NGWYdiBmooydI',
  jobsTable: 'planner_push_jobs'
};
