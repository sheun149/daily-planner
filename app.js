/* 데일리 플래너 — app.js
   데이터는 이 기기(localStorage)에 저장됩니다. 키: pv3_todos / pv3_notes (기존 앱과 호환) */
(function () {
  'use strict';

  /* ───────────── utils ───────────── */
  const pad = n => String(n).padStart(2, '0');
  const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
  const addMonths = (d, n) => { const r = new Date(d); r.setDate(1); r.setMonth(r.getMonth() + n); return r; };
  const startOfWeek = d => addDays(d, -d.getDay());
  const isSameDay = (a, b) => toKey(a) === toKey(b);
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const MN = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36);
  const todayKey = () => toKey(new Date());
  const fmtLong = k => { const d = parseKey(k); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`; };
  const fmtShort = k => { const d = parseKey(k); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ───────────── icons ───────────── */
  const P = {
    left: '<path d="M15 18l-6-6 6-6"/>',
    right: '<path d="M9 18l6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    star: '<path d="M12 2.6l2.95 5.98 6.6.96-4.78 4.66 1.13 6.57L12 17.67l-5.9 3.1 1.13-6.57L2.45 9.54l6.6-.96L12 2.6z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
    repeat: '<path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"/>',
    cal: '<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M21 21l-4.4-4.4"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    note: '<path d="M9 4.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-13a2 2 0 0 0-2-2h-2"/><rect x="9" y="2.5" width="6" height="4" rx="1.2"/><path d="M8.5 12h7M8.5 16h4.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    grip: '<circle cx="9" cy="6" r="1.1"/><circle cx="15" cy="6" r="1.1"/><circle cx="9" cy="12" r="1.1"/><circle cx="15" cy="12" r="1.1"/><circle cx="9" cy="18" r="1.1"/><circle cx="15" cy="18" r="1.1"/>',
    chksq: '<path d="M9 11.4l2.6 2.6L22 4.6"/><path d="M21 12.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    sq: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    updown: '<path d="M8.5 9.5L12 6l3.5 3.5M8.5 14.5L12 18l3.5-3.5"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/>',
    more: '<circle cx="12" cy="5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.6" fill="currentColor" stroke="none"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    cloud: '<path d="M17.5 19H6.5A4.5 4.5 0 0 1 6 10.05 6.5 6.5 0 0 1 18.7 9.4 4.8 4.8 0 0 1 17.5 19z"/>',
    share: '<path d="M12 16V3M7.5 7.5L12 3l4.5 4.5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6h.01"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    bookmark: '<path d="M6.5 3.6h11A1.9 1.9 0 0 1 19.4 5.5v15.3a.6.6 0 0 1-.93.5L12 17.4l-6.47 3.9a.6.6 0 0 1-.93-.5V5.5A1.9 1.9 0 0 1 6.5 3.6z"/>',
    noteLine: '<rect x="4.6" y="3.6" width="14.8" height="16.8" rx="3.2"/><path d="M8.6 9.4h6.8M8.6 13.4h4.4"/>',
    /* 음성 입력 (v13) */
    mic: '<rect x="9" y="2.6" width="6" height="10.8" rx="3"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0"/><path d="M12 17.8v3.4"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="3.2" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 1.9"/>',
    sparkle: '<path d="M12 3.2l1.7 4.6 4.6 1.7-4.6 1.7L12 15.8l-1.7-4.6-4.6-1.7 4.6-1.7L12 3.2z"/><path d="M18.6 15.4l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1z"/>'
  };
  function icon(name, size = 18, sw = 1.9) {
    const p = P[name] || '';
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }
  function waveHtml(cls, n, max) {
    let h = '';
    for (let i = 0; i < n; i++) {
      const v = 0.22 + 0.78 * Math.abs(Math.sin(i * 1.37 + 0.6) * Math.cos(i * 0.53 + 0.2));
      const px = Math.round(4 + (max - 4) * v);
      h += `<i style="height:${px}px;animation-delay:${((i % 7) * 0.09).toFixed(2)}s"></i>`;
    }
    return `<span class="${cls}" aria-hidden="true">${h}</span>`;
  }
  const fmtElapsed = sec => pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);

  /* ───────────── 음성 입력 · 한국어 자연어 파서 (v13) ───────────── */
  /* 날짜: 오늘·내일·모레·글피, 이번주/다음주/다다음주 요일, 요일만, M월 D일, M/D, D일, N일 후, N주 후
     시간: 오전/오후/아침/점심/저녁/밤/새벽 N시(반·M분), N시(반·M분), NN:NN → 알림 시간
     중요: 중요(한), 별표, 꼭 → important
     인식된 표현은 제목에서 덜어 내고, 남는 텍스트가 없으면 원문을 그대로 쓴다. */
  const KO_HOUR = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 열한: 11, 열두: 12 };
  const VP_PART = '(?:은|는|에|에는|에도|까지|부터|쯤)?';
  function parseVoiceInput(raw) {
    const heard = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let s = heard;
    let date = null, time = null, important = false;
    const cut = (re, fn) => {
      const m = re.exec(s);
      if (!m) return false;
      if (fn(m) === false) return false;
      s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim();
      return true;
    };
    /* 1) 시간 */
    const setTime = (h, mi, q) => {
      if (!(h >= 0 && h <= 24) || !(mi >= 0 && mi <= 59)) return false;
      if (q === '오전' || q === '아침' || q === '새벽') { if (h === 12) h = 0; }
      else if (q === '오후' || q === '저녁' || q === '밤' || q === '점심') { if (h < 12) h += 12; }
      else if (h >= 1 && h <= 6) h += 12;   /* 수식어 없이 '3시'라고 하면 보통 오후 */
      if (h === 24) h = 0;
      if (h > 23) return false;
      time = pad(h) + ':' + pad(mi);
      return true;
    };
    cut(/(오전|오후|아침|점심|저녁|밤|새벽)?\s*(\d{1,2}|열두|열한|열|아홉|여덟|일곱|여섯|다섯|네|세|두|한)\s*시(?!간)(?:\s*(반(?=\s|$|에|에는|에도|까지|부터|쯤|[,.]|$))|\s*(\d{1,2})\s*분)?\s*(?:에|에는|에도|까지|부터|쯤)?/, m => {
      const h = /^\d+$/.test(m[2]) ? Number(m[2]) : (KO_HOUR[m[2]] != null ? KO_HOUR[m[2]] : -1);
      let mi = 0;
      if (m[3] === '반') mi = 30;
      else if (m[4] != null) mi = Number(m[4]);
      return setTime(h, mi, m[1] || '');
    });
    if (!time) {
      cut(/(?:^|\s)(\d{1,2}):(\d{2})(?:\s*(?:에|에는|에도|까지|부터|쯤))?(?=\s|$)/, m => setTime(Number(m[1]), Number(m[2]), ''));
    }
    /* 2) 날짜 */
    const at = (y, mo, da) => {
      const dt = new Date(y, mo - 1, da);
      return (dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === da) ? dt : null;
    };
    const setDate = d => { date = toKey(d); return true; };
    const explicitDate = (mo, da) => {
      let dt = at(today.getFullYear(), mo, da);
      if (!dt) return false;
      if (dt < today) dt = at(today.getFullYear() + 1, mo, da);
      return dt ? setDate(dt) : false;
    };
    if (!date) {
      cut(new RegExp('내일\\s*모레' + VP_PART), () => setDate(addDays(today, 2)));
      if (!date) cut(new RegExp('글피' + VP_PART), () => setDate(addDays(today, 3)));
      if (!date) cut(new RegExp('모레' + VP_PART), () => setDate(addDays(today, 2)));
      if (!date) cut(new RegExp('(?:내일|명일)' + VP_PART), () => setDate(addDays(today, 1)));
      if (!date) cut(new RegExp('(?:오늘|금일)' + VP_PART), () => setDate(today));
    }
    if (!date) {
      /* M월 D일 */
      cut(/(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*(?:은|는|에|에는|에도|까지|부터|쯤)?/, m => {
        const mo = Number(m[1]), da = Number(m[2]);
        if (mo < 1 || mo > 12 || da < 1 || da > 31) return false;
        return explicitDate(mo, da);
      });
    }
    if (!date) {
      /* M/D */
      cut(/(?:^|\s)(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*(?:은|는|에|에는|까지|부터|쯤))?(?=\s|$)/, m => {
        const mo = Number(m[1]), da = Number(m[2]);
        if (mo < 1 || mo > 12 || da < 1 || da > 31) return false;
        return explicitDate(mo, da);
      });
    }
    if (!date) {
      /* N일 후/뒤, N주 후/뒤 */
      cut(/(\d{1,2})\s*일\s*(?:후|뒤)\s*(?:에|에는|쯤)?/, m => {
        const n = Number(m[1]); return n >= 1 && n <= 60 ? setDate(addDays(today, n)) : false;
      });
    }
    if (!date) {
      cut(/(\d{1,2})\s*주\s*(?:후|뒤)\s*(?:에|에는|쯤)?/, m => {
        const n = Number(m[1]); return n >= 1 && n <= 8 ? setDate(addDays(today, n * 7)) : false;
      });
    }
    if (!date) {
      /* 이번주/다음주/다다음주 + 요일 (앱 주간 바처럼 일요일 시작) */
      cut(new RegExp('(이번|다음|다다음)\\s*주\\s*([일월화수목금토])\\s*요일\\s*' + VP_PART), m => {
        const wd = '일월화수목금토'.indexOf(m[2]);
        const off = m[1] === '이번' ? 0 : m[1] === '다음' ? 7 : 14;
        return setDate(addDays(startOfWeek(today), off + wd));
      });
    }
    if (!date) {
      /* 요일만 — 오늘 포함 가장 가까운 해당 요일 */
      cut(new RegExp('([일월화수목금토])\\s*요일\\s*' + VP_PART), m => {
        const wd = '일월화수목금토'.indexOf(m[1]);
        const diff = (wd - today.getDay() + 7) % 7;
        return setDate(addDays(today, diff));
      });
    }
    if (!date) {
      cut(new RegExp('(다다음|다음)\\s*주\\s*' + VP_PART), m => setDate(addDays(today, m[1] === '다음' ? 7 : 14)));
    }
    if (!date) {
      /* D일 — 이번 달 기준, 이미 지났으면 다음 달 */
      cut(/(\d{1,2})\s*일\s*(?:은|는|에|에는|에도|까지|부터|쯤)?(?!\s*(?:동안|간|마다|씩|짜리|치|분|번))/, m => {
        const da = Number(m[1]);
        if (da < 1 || da > 31) return false;
        const y = today.getFullYear(), mo0 = today.getMonth();
        let dt = at(y, mo0 + 1, da);
        if (!dt) return false;
        if (da < today.getDate()) dt = at(y, mo0 + 2, da);
        return dt ? setDate(dt) : false;
      });
    }
    /* 3) 중요 */
    const IR = /(?:중요(?:한|하게|해서|해|히|표시)?|별표(?:\s*표시)?|별\s*표시|꼭)/g;
    const hitImp = IR.test(s);
    IR.lastIndex = 0;
    if (hitImp) { important = true; s = s.replace(IR, ' '); }
    /* 4) 제목 정리 — 남는 텍스트가 없으면 원문 유지 */
    let text = s.replace(/\s+/g, ' ').replace(/^[\s,·./~\-:;]+|[\s,·./~\-:;]+$/g, '').trim();
    if (!text) text = heard;
    return { heard, text, date, time, important };
  }
  function relDayLabel(k) {
    const diff = Math.round((parseKey(k) - parseKey(todayKey())) / 86400000);
    return diff === 0 ? '오늘' : diff === 1 ? '내일' : diff === 2 ? '모레' : diff === 3 ? '글피' : '';
  }
  function dateChipText(k) {
    const rel = relDayLabel(k), d = parseKey(k);
    return `${rel ? rel + ' ' : ''}${fmtShort(k)} (${WD[d.getDay()]})`;
  }
  function timeChipText(hhmm) {
    const [h, m] = String(hhmm).split(':').map(Number);
    const ampm = h < 12 ? '오전' : '오후';
    let h12 = h % 12; if (!h12) h12 = 12;
    return `${ampm} ${h12}:${pad(m || 0)}`;
  }

  /* ───────────── storage & state ───────────── */
  const CFG = window.PLANNER_PUSH || {};
  const store = {
    get(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : (fb === undefined ? null : fb); } catch (e) { return fb; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const blankForm = () => ({
    text: '', important: false, highlight: 'none',
    reminderEnabled: false, reminderDate: state.selDate, reminderTime: '09:00',
    date: '',   /* 음성 인식으로 정해진 할 일 날짜 (비어 있으면 선택한 날) */
    recurEnabled: false, recurUnit: 'day', recurInterval: 1, recurEndMode: 'count', recurCount: 5, recurUntil: ''
  });

  /* 매일 고정 — 날짜와 무관하게 유지되는 다짐 항목 목록
     예전 형식(pv3_pin = { text } 또는 문자열)은 줄바꿈으로 나눠 항목으로 옮긴다. */
  const PIN_MAX = 60;
  function mkPinItem(text) { return { id: 'p' + uid(), text: String(text) }; }
  function splitPinText(t) {
    return String(t == null ? '' : t).replace(/\r/g, '').split('\n').map(s => s.trim()).filter(Boolean);
  }
  function normalizePinItems(v) {
    if (!v) return [];
    if (typeof v === 'string') return splitPinText(v).map(mkPinItem);
    if (Array.isArray(v.items)) {
      return v.items
        .map(it => typeof it === 'string' ? it : (it && typeof it.text === 'string' ? it.text : ''))
        .map(s => String(s).trim()).filter(Boolean).map(mkPinItem);
    }
    if (typeof v.text === 'string') return splitPinText(v.text).map(mkPinItem);
    return [];
  }
  function readPinItems() { return normalizePinItems(store.get('pv3_pin', null)); }

  const state = {
    todos: store.get('pv3_todos', []),
    notes: store.get('pv3_notes', []),
    pinItems: readPinItems(),
    pinEditing: null,   /* 수정 중인 항목 id */
    pinAdding: false,   /* 헤더 + 추가 로 열린 입력 줄 */
    pinDraft: '',
    selDate: todayKey(),
    weekAnchor: new Date(),
    addOpen: false,
    form: null,
    selMode: false,
    selIds: new Set(),
    modal: null,
    detailId: null,
    modalOpenedAt: 0,
    modalSeen: null,
    detailForm: null,
    detailCalOpen: false,
    detailCalMonth: new Date(),
    memoId: undefined,
    memoDraft: { title: '', text: '' },
    calMonth: new Date(),
    searchQ: '',
    sbDraft: { url: '', key: '' },
    settings: (() => {
      const s = store.get('dp_settings', null) || {};
      return { sbUrl: s.sbUrl || CFG.supabaseUrl || '', sbKey: s.sbKey || CFG.anonKey || '' };
    })(),
    pushSub: store.get('dp_push_sub', null),
    pushMsg: null,
    moveDate: '',
    dividerAnchor: null,
    voice: null,        /* 마지막 음성 인식 결과 { heard, text, date, time, important } */
    mic: { on: false, elapsed: 0, interim: '' }
  };
  state.form = blankForm();

  const els = {
    hdrSub: document.getElementById('hdrSub'),
    btnToday: document.getElementById('btnToday'),
    btnBell: document.getElementById('btnBell'),
    weekbar: document.getElementById('weekbar'),
    dayHead: document.getElementById('dayHead'),
    list: document.getElementById('list'),
    modals: document.getElementById('modals'),
    toast: document.getElementById('toast'),
    app: document.getElementById('app')
  };

  function saveTodos() { store.set('pv3_todos', state.todos); }
  function saveNotes() { store.set('pv3_notes', state.notes); }

  function toast(msg, iconName) {
    els.toast.innerHTML = `<div class="toast">${icon(iconName || 'check', 15, 2.4)}<span>${esc(msg)}</span></div>`;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => { els.toast.innerHTML = ''; }, 2600);
  }

  /* ───────────── derived ───────────── */
  function dayTodos(key) { return state.todos.filter(t => t.date === key).sort((a, b) => (a.order || 0) - (b.order || 0)); }
  function dotMap() {
    const m = {};
    state.todos.forEach(t => {
      if (t.type === 'divider') return;
      const o = m[t.date] || (m[t.date] = { total: 0, done: 0 });
      o.total++; if (t.completed) o.done++;
    });
    return m;
  }

  /* ───────────── week / header ───────────── */
  function renderHeader() {
    const d = parseKey(state.selDate);
    els.hdrSub.textContent = `${d.getFullYear()}.${pad(d.getMonth() + 1)}`;
    const isToday = state.selDate === todayKey();
    els.btnToday.classList.toggle('is-today', isToday);
    els.btnBell.classList.toggle('on', !!state.pushSub);
    els.btnBell.innerHTML = icon('bell', 19);
    document.querySelector('[data-act="open-search"]').innerHTML = icon('search', 19);
    document.querySelector('[data-act="open-more"]').innerHTML = icon('more', 20, 2);
  }

  function renderWeek() {
    const ws = startOfWeek(state.weekAnchor);
    const dates = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
    const dm = dotMap();
    let html = `<button class="wnav" data-act="week-prev" aria-label="이전 주">${icon('left', 16)}</button><div class="day-tabs" id="dayTabs">`;
    dates.forEach(d => {
      const k = toKey(d), sel = k === state.selDate, tod = isSameDay(d, new Date());
      const o = dm[k];
      let dot = '';
      if (o && o.total) dot = `<i class="ddot${o.done >= o.total ? ' done' : ''}"></i>`;
      html += `<div class="dtab${sel ? ' sel' : ''}${tod ? ' tod' : ''}" data-act="pick-date" data-key="${k}" role="button" aria-label="${fmtLong(k)}">
        <span class="dw">${WD[d.getDay()]}</span>
        <div class="dn-wrap"><span class="dn">${d.getDate()}</span></div>
        <div class="ddot-wrap">${dot}</div>
      </div>`;
    });
    html += `</div><button class="cal-icb" data-act="open-calendar" aria-label="월간 달력">${icon('cal', 18)}</button>`;
    els.weekbar.innerHTML = html;
    bindWeekSwipe();
  }

  function bindWeekSwipe() {
    const el = document.getElementById('dayTabs');
    if (!el || el._bound) return;
    el._bound = true;
    let p = null;
    /* setPointerCapture 를 쓰면 안드로이드 일부 브라우저에서 탭의 click 대상이 컨테이너로
       바뀌어 날짜 선택이 씹힌다. 캡처 없이 스와이프만 감지한다. */
    el.addEventListener('pointerdown', e => {
      p = { x: e.clientX, y: e.clientY, dir: null };
    });
    el.addEventListener('pointermove', e => {
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (!p.dir && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) p.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'h' : 'v';
    });
    el.addEventListener('pointerup', e => {
      if (!p) return;
      const dx = e.clientX - p.x;
      if (p.dir === 'h' && Math.abs(dx) > 40) {
        /* 주가 바뀌면 이어서 오는 click 이 예전 탭의 날짜를 골라 되돌리는 일을 막는다 */
        el._noClick = true;
        setTimeout(() => { el._noClick = false; }, 400);
        shiftDay(dx < 0 ? 7 : -7);
      }
      p = null;
    });
    el.addEventListener('click', e => {
      if (el._noClick) { e.stopPropagation(); e.preventDefault(); el._noClick = false; }
    }, true);
    el.addEventListener('pointercancel', () => { p = null; });
  }

  function shiftDay(delta) {
    const next = addDays(parseKey(state.selDate), delta);
    state.selDate = toKey(next);
    state.weekAnchor = next;
    resetSelection();
    renderAll();
  }

  function pickDate(k) {
    state.selDate = k;
    state.weekAnchor = parseKey(k);
    state.form.baseDate = k;
    if (!state.form.reminderEnabled) state.form.reminderDate = k;
    resetSelection();
    renderAll();
  }

  function resetSelection() { micClear(); state.voice = null; state.selMode = false; state.selIds = new Set(); state.addOpen = false; clearSelDrag(); }

  /* ───────────── day header ───────────── */
  function renderDay() {
    const list = dayTodos(state.selDate).filter(t => t.type !== 'divider');
    const done = list.filter(t => t.completed).length;
    let sub;
    if (!list.length) sub = '아직 할 일이 없어요';
    else if (done === list.length) sub = `<b>${list.length}</b>개 모두 완료했어요`;
    else sub = `<b>${list.length - done}</b>개 남음 · ${done}/${list.length} 완료`;
    els.dayHead.innerHTML = `
      <div class="day-left">
        <div class="day-title">${fmtLong(state.selDate)}</div>
        <div class="day-sub">${sub}</div>
      </div>
      <div class="day-actions">
        <button class="pill${state.selMode ? ' on' : ''}" data-act="toggle-select">${state.selMode ? '선택취소' : '선택이동'}</button>
        <button class="pill" data-act="open-divider">${icon('minus', 12, 2.4)}구분선</button>
        <button class="pill" data-act="toggle-add">${icon('plus', 12, 2.4)}추가</button>
      </div>`;
  }

  /* ───────────── list ───────────── */
  function hlClass(t) { return t.highlight && t.highlight !== 'none' ? ` hl hl-${t.highlight}` : ''; }

  function reminderBadge(t) {
    if (!t.reminderTime) return '';
    const d = t.reminderDate && t.reminderDate !== t.date ? `${fmtShort(t.reminderDate)} ` : '';
    return `<span class="badge sky">${icon('bell', 9, 2.2)}${d}${t.reminderTime}</span>`;
  }

  function todoRow(t, section) {
    if (state.selMode) {
      /* v17 — 일반 행과 같은 골격(sel-grip 16px = grip 자리 · check · row-main+meta · row-acts 자리)으로 렌더해
         행 높이·세로 위치·긴 제목 줄바꿈까지 일반 모드와 똑같이 유지한다. 선택 체크박스(.sel-check)는 CSS 로 grip 자리 위에 절대 배치.
         오른쪽 .sel-acts 는 별표·복사 자리(54px)만 잡는 빈 자리표시 — 별표·복사 버튼은 선택모드에서 없다(v12). */
      const on = state.selIds.has(t.id);
      return `<div class="sel-row${on ? ' selected' : ''}" data-id="${t.id}">
        <span class="sel-grip" aria-hidden="true"></span>
        <div class="sel-check${on ? ' on' : ''}"><span class="sc-off">${icon('sq', 19, 1.8)}</span><span class="sc-on">${icon('chksq', 19, 2)}</span></div>
        <div class="check${t.completed ? ' done' : ''}">${t.completed ? icon('check', 12, 3.2) : ''}</div>
        <div class="row-main"><span class="tx${t.completed ? ' done' : ''}${hlClass(t)}">${esc(t.text)}</span><div class="meta">${reminderBadge(t)}${t.recurringGroupId ? `<span class="badge lav">${icon('repeat', 9, 2.2)}${esc(t.recurringLabel || '반복')}</span>` : ''}</div></div>
        <span class="sel-acts" aria-hidden="true"></span>
      </div>`;
    }
    return `<div class="row" data-id="${t.id}" data-sec="${section}">
      <span class="grip" data-drag="${t.id}">${icon('grip', 15, 1)}</span>
      <button class="check${t.completed ? ' done' : ''}" data-act="toggle-todo" data-id="${t.id}" aria-label="완료">${t.completed ? icon('check', 12, 3.2) : ''}</button>
      <div class="row-main" data-open="${t.id}">
        <span class="tx${t.completed ? ' done' : ''}${hlClass(t)}">${esc(t.text)}</span>
        <div class="meta">${reminderBadge(t)}${t.recurringGroupId ? `<span class="badge lav">${icon('repeat', 9, 2.2)}${esc(t.recurringLabel || '반복')}</span>` : ''}</div>
      </div>
      <div class="row-acts">
        <button class="star${t.important ? ' on' : ''}" data-act="toggle-imp" data-id="${t.id}" aria-label="${t.important ? '중요한 일 해제' : '중요한 일로 표시'}" aria-pressed="${t.important ? 'true' : 'false'}">${icon('star', 14, 1.8)}</button>
        <button class="copy" data-act="copy" data-id="${t.id}" aria-label="복사">${icon('copy', 14, 1.8)}</button>
      </div>
    </div>`;
  }

  function dividerRow(t) {
    return `<div class="div-row" data-id="${t.id}">
      <button class="div-del" data-act="del-divider" data-id="${t.id}">삭제</button>
      <div class="div-inner" data-divider="${t.id}">
        <span class="div-grip" data-drag="${t.id}">${icon('grip', 13, 1)}</span>
        <div class="div-line"></div>
      </div>
    </div>`;
  }

  function voicePanelHtml() {
    const f = state.form, v = state.voice;
    if (!v) return '';
    const chips = [];
    if (v.date) chips.push(`<span class="pchip lav">${icon('cal', 10, 2)}${esc(dateChipText(v.date))}</span>`);
    if (v.time) chips.push(`<span class="pchip sky${f.reminderEnabled ? '' : ' off'}">${icon('clock', 10, 2)}${esc(timeChipText(v.time))}</span>`);
    if (v.important) chips.push(`<span class="pchip lav${f.important ? '' : ' off'}">${icon('star', 10, 2)}중요</span>`);
    let h = `<div class="voice-panel">`
      + `<div class="vp-row"><span class="vp-tag mic">${icon('mic', 10, 2)}들은 말</span><span class="vp-quote">“${esc(v.heard)}”</span></div>`;
    if (chips.length) h += `<div class="vp-row"><span class="vp-tag aic">${icon('sparkle', 11, 1.8)}정리</span><span class="vp-chips">${chips.join('')}</span></div>`;
    h += `</div>`;
    return h;
  }

  function addFormHtml() {
    const f = state.form;
    const rec = !!state.mic.on;
    const HLS = [['none', '없음', '#fff'], ['yellow', '노랑', '#FEF6C9'], ['pink', '분홍', '#FDE7EF'], ['sky', '하늘', '#DEF2FD'], ['green', '연두', '#E3F8E3'], ['purple', '보라', '#EEE8FF']];
    return `<div class="add-card is-voice">
      <div class="add-row${rec ? ' is-rec' : (state.voice ? ' is-focus' : '')}">
        <input class="add-in" id="addText" placeholder="할 일을 입력하세요" value="${esc(f.text)}" autocomplete="off" enterkeyhint="done"/>
        <button class="mic-ib${rec ? ' is-rec' : (state.voice ? ' on' : '')}" type="button" data-act="mic" aria-label="${rec ? '음성 인식 중지' : '음성으로 입력'}" aria-pressed="${rec ? 'true' : 'false'}">${rec ? icon('stop', 13, 2) : icon('mic', 16, 1.9)}</button>
      </div>
      ${rec ? `<div class="vrec-line"><span class="vrec-dot"></span>${waveHtml('wave rec', 14, 15)}<span class="vrec-tx" id="vrecTx">${esc(state.mic.interim || '듣는 중…')}</span><span class="vrec-time" id="vrecTime">${fmtElapsed(state.mic.elapsed)}</span></div>` : voicePanelHtml()}
      <div class="chips">
        <button class="chip${f.important ? ' imp' : ''}" data-act="form-imp">${icon('star', 11, 2)}중요</button>
        <button class="chip${f.recurEnabled ? ' on' : ''}" data-act="form-recur">${icon('repeat', 11, 2)}반복</button>
        <button class="chip${f.reminderEnabled ? ' on' : ''}" data-act="form-remind">${icon('bell', 11, 2)}알림</button>
      </div>
      <div class="hl-row"><span class="hl-label">형광펜</span>
        ${HLS.map(([k, label, bg]) => k === 'none'
      ? `<button class="hl-none${f.highlight === k ? ' sel' : ''}" data-act="form-hl" data-hl="none" aria-label="형광펜 없음">✕</button>`
      : `<button class="hl-dot${f.highlight === k ? ' sel' : ''}" style="background:${bg}" data-act="form-hl" data-hl="${k}" aria-label="형광펜 ${label}"></button>`).join('')}
      </div>
      ${f.reminderEnabled ? `<div class="sub-panel">
        <div class="sub-row"><span>날짜</span><input type="date" value="${f.reminderDate || state.selDate}" data-f="reminderDate"/></div>
        <div class="sub-row"><span>시간</span><input type="time" value="${f.reminderTime || '09:00'}" data-f="reminderTime"/>
          <span class="hint" style="margin:0">${state.pushSub ? '알림 시간에 아이폰으로 알려드려요' : '기기 알림으로 알려드려요'}</span></div>
      </div>` : ''}
      ${f.recurEnabled ? `<div class="sub-panel">
        <div class="sub-row"><span>주기</span>
          <input type="number" min="1" class="num-in" value="${f.recurInterval}" data-f="recurInterval"/>
          <select data-f="recurUnit">
            <option value="day"${f.recurUnit === 'day' ? ' selected' : ''}>일마다</option>
            <option value="week"${f.recurUnit === 'week' ? ' selected' : ''}>주마다</option>
            <option value="month"${f.recurUnit === 'month' ? ' selected' : ''}>개월마다</option>
          </select>
        </div>
        <div class="sub-row"><label class="rl"><input type="radio" name="rem" ${f.recurEndMode === 'count' ? 'checked' : ''} data-radio="count"/>횟수</label>
          <input type="number" min="1" class="num-in" value="${f.recurCount}" data-f="recurCount" ${f.recurEndMode !== 'count' ? 'disabled' : ''}/><span>회</span></div>
        <div class="sub-row"><label class="rl"><input type="radio" name="rem" ${f.recurEndMode === 'until' ? 'checked' : ''} data-radio="until"/>종료일</label>
          <input type="date" value="${f.recurUntil}" data-f="recurUntil" ${f.recurEndMode !== 'until' ? 'disabled' : ''}/></div>
      </div>` : ''}
      <div class="add-foot">
        <button class="g-btn" data-act="add-cancel">취소</button>
        <button class="p-btn" data-act="add-save">추가</button>
      </div>
    </div>`;
  }

  /* ───────────── 매일 고정 (항목형) ───────────── */
  function pinItemsHtml() {
    if (!state.pinItems.length) {
      return state.pinAdding ? '' : `<button class="pin-empty" type="button" data-act="pin-add-start">매일 지키고 싶은 다짐을 적어 보세요</button>`;
    }
    return state.pinItems.map(it => {
      if (state.pinEditing === it.id) {
        return `<div class="pin-item is-open" data-id="${it.id}">
          <div class="pin-row">
            <span class="pin-bullet"></span>
            <div class="pin-tx is-edit" contenteditable="true" role="textbox" aria-label="다짐 수정" data-pinedit="${it.id}">${esc(it.text)}</div>
          </div>
          <div class="pin-acts">
            <button class="pin-act del" type="button" data-act="pin-del" data-id="${it.id}">삭제</button>
            <button class="pin-act save" type="button" data-act="pin-save-item" data-id="${it.id}">저장</button>
          </div>
        </div>`;
      }
      return `<div class="pin-item" data-id="${it.id}">
        <div class="pin-row">
          <span class="pin-bullet"></span>
          <button class="pin-tx" type="button" data-act="pin-open" data-id="${it.id}">${esc(it.text)}</button>
        </div>
      </div>`;
    }).join('');
  }

  function pinNewHtml() {
    if (!state.pinAdding) return '';
    return `<div class="pin-new${state.pinDraft ? '' : ' is-blank'}" id="pinNew">
      <span class="pin-new-dot"></span>
      <div class="pin-new-in" id="pinNewText" contenteditable="true" role="textbox" aria-label="다짐 추가" data-ph="다짐 추가...">${esc(state.pinDraft)}</div>
      <button class="pin-new-ok" type="button" data-act="pin-add-ok" aria-label="추가">${icon('check', 13, 2.6)}</button>
    </div>`;
  }

  function pinBlockHtml() {
    const n = state.pinItems.length;
    return `<div class="pin-block" id="pinBlock">
      <div class="pin-head">
        <span class="pin-lbl">${icon('bookmark', 15, 1.9)}<span>매일 고정</span></span>
        ${n ? `<span class="pin-cnt" id="pinCnt">${n}</span>` : ''}
        <button class="pin-addbtn${state.pinAdding ? ' is-open' : ''}" type="button" data-act="pin-add-toggle" aria-label="매일 고정 항목 추가">${icon('plus', 11, 2.2)}추가</button>
      </div>
      <div class="pin-box${n ? '' : ' is-empty'}" id="pinBox">
        <div class="pin-list" id="pinList">${pinItemsHtml()}</div>
        ${pinNewHtml()}
      </div>
    </div>`;
  }

  function renderList() {
    clearSelDrag();
    els.list.style.paddingBottom = '';
    const all = dayTodos(state.selDate);
    const imp = all.filter(t => t.important);
    const norm = all.filter(t => !t.important);
    const dayNotes = state.notes.filter(n => n.date === state.selDate);
    let html = '';
    if (state.addOpen) html += addFormHtml();
    const hasContent = all.length || dayNotes.length;
    if (!hasContent && !state.addOpen) {
      html += `<div class="empty"><div class="ring">${icon('check', 26, 1.8)}</div>
        <p>오늘의 할 일을 적어 보세요<span>완료하면 점이 초록색으로 바뀌어요</span></p></div>`;
    }
    const secTag = state.selMode ? `<span class="sel-scroll-tag">${icon('updown', 10, 2.2)}글씨 영역: 화면 스크롤</span>` : '';
    const rowsCls = state.selMode ? 'rows sel-rows' : 'rows';
    if (imp.length) {
      html += `<div class="sec imp"><span class="sec-badge">${icon('star', 11, 2)}중요한 일</span><span class="cnt">${imp.filter(t => t.type !== 'divider').length}</span>${secTag}</div><div class="${rowsCls}" data-sec="imp">`;
      html += imp.map(t => t.type === 'divider' ? dividerRow(t) : todoRow(t, 'imp')).join('');
      html += `</div>`;
    }
    if (imp.length && norm.length) html += `<div class="sec-gap"></div>`;
    if (norm.length) {
      html += `<div class="sec"><span class="sec-badge">${icon('list', 11, 2)}할 일</span><span class="cnt">${norm.filter(t => t.type !== 'divider').length}</span>${secTag}</div><div class="${rowsCls}" data-sec="norm">`;
      html += norm.map(t => t.type === 'divider' ? dividerRow(t) : todoRow(t, 'norm')).join('');
      html += `</div>`;
    }
    html += pinBlockHtml();
    html += `<div class="memo-lbl">${icon('noteLine', 15, 1.9)}<span class="txt">메모</span>
      <button class="add" data-act="memo-new">${icon('plus', 11, 2.2)}추가</button></div>`;
    if (!dayNotes.length) {
      html += `<button class="memo-add" data-act="memo-new">${icon('plus', 12, 2.2)}이 날의 메모를 남겨 보세요</button>`;
    } else {
      html += dayNotes.map(n => `<div class="memo-item">
        <div class="memo-top">
          <div style="flex:1;min-width:0">
            ${n.title ? `<div class="memo-title">${esc(n.title)}</div>` : ''}
            ${n.text ? `<div class="memo-body">${esc(n.text)}</div>` : ''}
          </div>
          <div class="memo-acts">
            <button class="memo-mini" data-act="memo-edit" data-id="${n.id}">편집</button>
            <button class="memo-mini" data-act="memo-del" data-id="${n.id}" style="color:#C069A0">삭제</button>
          </div>
        </div></div>`).join('');
    }
    html += `<div class="bottom-space"></div>`;
    els.list.innerHTML = html;
    bindRows();
    bindAddForm();
    if (state.addOpen) {
      const inp = document.getElementById('addText');
      if (inp && !state.form._typed) inp.focus({ preventScroll: true });
      state.form._typed = false;
    }
  }

  function bindAddForm() {
    const addText = document.getElementById('addText');
    if (addText && !addText._bound) {
      addText._bound = true;
      addText.addEventListener('input', e => { state.form.text = e.target.value; state.form._typed = true; });
      addText.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTodo(); } });
    }
    document.querySelectorAll('.add-card [data-f]').forEach(el => {
      if (el._bound) return; el._bound = true;
      const h = e => {
        const k = el.dataset.f;
        let v = e.target.value;
        if (k === 'recurInterval' || k === 'recurCount') v = Number(v) || 1;
        state.form[k] = v; state.form._typed = true;
      };
      el.addEventListener('input', h);
      el.addEventListener('change', h);
    });
    document.querySelectorAll('.add-card [data-radio]').forEach(el => {
      if (el._bound) return; el._bound = true;
      el.addEventListener('change', () => { state.form.recurEndMode = el.dataset.radio; state.form._typed = true; renderList(); });
    });
  }

  /* ───────────── row gestures ───────────── */
  /* 탭 열기는 표준 click 으로 처리한다.
     안드로이드(크롬·삼성인터넷)는 탭하는 동안 손가락 면적 때문에 8~10px 흔들리거나
     스크롤 감지로 pointercancel 이 먼저 와서, 예전 pointerup 판정(7px)이 탭을 계속 놓쳤다.
     또 pointerup 에서 모달을 열면 브라우저가 뒤따라 보내는 click 이 방금 깔린 오버레이에
     떨어져 모달이 곧바로 닫혔다. → 스와이프만 포인터로 보고, 열기는 click 으로. */
  const TAP_SLOP = 12;   /* 이만큼 움직이면 탭이 아니라 제스처로 본다(px) */
  const SWIPE_X = 56;    /* 오른쪽으로 이만큼 밀면 내일로 */

  function bindRows() {
    els.list.querySelectorAll('.row-main[data-open]').forEach(el => {
      let p = null, moved = false, swiped = false;
      el.addEventListener('pointerdown', e => {
        p = { x: e.clientX, y: e.clientY, dir: null };
        moved = false; swiped = false;
      });
      el.addEventListener('pointermove', e => {
        if (!p || swiped) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        if (!moved && (Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP)) moved = true;
        if (!p.dir && (Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP)) p.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'h' : 'v';
        if (p.dir !== 'h') return;
        if (dx > SWIPE_X) {
          swiped = true;
          const row = el.closest('.row');
          if (row) { row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 360); }
          moveTomorrow(el.dataset.open);
          if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) { }
        }
      });
      el.addEventListener('pointerup', () => { p = null; });
      el.addEventListener('pointercancel', () => { p = null; });
      el.addEventListener('click', () => {
        if (swiped) { swiped = false; return; }        /* 밀어서 옮긴 뒤 따라오는 click 무시 */
        if (moved) { moved = false; return; }          /* 스와이프·스크롤이었으면 열지 않는다 */
        openDetail(el.dataset.open);
      });
    });

    els.list.querySelectorAll('.div-inner[data-divider]').forEach(el => {
      let p = null, open = false, sx = 0, swiped = false;
      const setOpen = v => { open = v; el.classList.toggle('open', v); };
      el.addEventListener('pointerdown', e => {
        if (e.target.closest('[data-drag]')) return;
        p = { x: e.clientX, y: e.clientY, dir: null, ox: open ? -60 : 0 };
        sx = e.clientX;
        swiped = false;
        try { el.setPointerCapture(e.pointerId); } catch (_) { }
      });
      el.addEventListener('pointermove', e => {
        if (!p || swiped) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        if (!p.dir && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) p.dir = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
        if (p.dir !== 'h') return;
        /* 닫힌 구분선을 오른쪽으로 밀면 할 일 행처럼 내일로 이동 (왼쪽 스와이프 = 삭제 버튼 그대로) */
        if (!open && p.ox === 0 && dx > SWIPE_X) {
          swiped = true;
          el.classList.add('flash');
          moveTomorrow(el.dataset.divider);
          if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) { }
          return;
        }
        const t = Math.max(-64, Math.min(0, p.ox + (e.clientX - sx)));
        el.style.transition = 'none';
        el.style.transform = `translateX(${t}px)`;
        el.dataset.tx = t;
      });
      const end = () => {
        if (!p) return;
        if (swiped) { swiped = false; p = null; delete el.dataset.tx; return; }
        const t = Number(el.dataset.tx || 0);
        el.style.transition = '';
        el.style.transform = '';
        setOpen(t < -30);
        p = null;
        delete el.dataset.tx;
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    });

    els.list.querySelectorAll('[data-drag]').forEach(el => {
      let d = null;
      el.addEventListener('pointerdown', e => {
        e.stopPropagation();
        const row = el.closest('.row, .div-row');
        const section = el.closest('.rows');
        const sec = (section && section.dataset.sec) || 'norm';
        const rows = Array.from(section.querySelectorAll(':scope > .row, :scope > .div-row'));
        const index = rows.indexOf(row);
        d = { id: el.dataset.drag, row, sec, index, y: e.clientY, h: (row.offsetHeight || 40) + 2, dy: 0, rows };
        row.classList.add('dragging');
        try { el.setPointerCapture(e.pointerId); } catch (_) { }
      });
      el.addEventListener('pointermove', e => {
        if (!d) return;
        /* 화면 위·아래 끝에 닿으면 스크롤을 굴려 긴 목록에서도 끝까지 옮길 수 있게 한다 */
        const rect = els.list.getBoundingClientRect();
        let delta = 0;
        if (e.clientY < rect.top + 58 && els.list.scrollTop > 0) delta = -11;
        else if (e.clientY > rect.bottom - 58) delta = 11;
        if (delta) {
          const before = els.list.scrollTop;
          els.list.scrollTop = before + delta;
          d.y -= (els.list.scrollTop - before);   /* 굴러간 만큼 기준점도 같이 움직인다 */
        }
        d.dy = e.clientY - d.y;
        d.row.style.transform = `translateY(${d.dy}px)`;
        d.row.style.transition = 'none';
      });
      const end = () => {
        if (!d) return;
        const shift = Math.round(d.dy / d.h);
        d.row.classList.remove('dragging');
        d.row.style.transform = '';
        d.row.style.transition = '';
        if (shift) reorder(d.id, d.sec, shift);
        d = null;
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    });

    bindSelList();
  }

  /* ── 선택이동(v14) — 체크 열만 드래그해서 여러 개 선택 ──
     · setPointerCapture 는 쓰지 않는다(안드로이드에서 탭·히트테스트가 씹힘).
     · 드래그는 .sel-check(왼쪽 체크 열)에서 시작한 것만 인정한다 — 글씨 영역(.row-main, touch-action: pan-y)에서
       시작하면 브라우저가 그대로 세로 스크롤한다.
     · .sel-check 는 touch-action: none + iOS Safari 대비 touchmove(preventDefault) 로 스크롤을 막는다.
     · 이동 중 실제 행은 elementFromPoint 로 찾고, 빠르게 쓸어도 6px 간격으로 훑어 중간 행을 건너뛰지 않는다. */
  let selDrag = null;            /* { pid, startId, adding, sx, sy, lx, ly, lastId, painting } */
  let selSuppressClick = false;  /* 드래그 뒤 따라오는 click 한 번 무시 */
  let selSuppressTimer = null;
  const SEL_SLOP = 6;

  function clearSelDrag() {
    if (selSuppressTimer) { clearTimeout(selSuppressTimer); selSuppressTimer = null; }
    selDrag = null;
    selSuppressClick = false;
  }

  function selMoveTo(x, y) {
    const d = selDrag;
    if (!d) return;
    if (!d.painting) {
      if (Math.abs(x - d.sx) <= SEL_SLOP && Math.abs(y - d.sy) <= SEL_SLOP) return;
      d.painting = true;
      selSuppressClick = true;
      applySel(d.startId, d.adding);
    }
    const dist = Math.hypot(x - d.lx, y - d.ly);
    const n = Math.max(1, Math.ceil(dist / 6));
    for (let i = 1; i <= n; i++) {
      const t = document.elementFromPoint(d.lx + (x - d.lx) * i / n, d.ly + (y - d.ly) * i / n);
      const row = t && t.closest ? t.closest('.sel-row') : null;
      if (!row) continue;
      const id = row.dataset.id;
      if (id === d.lastId) continue;
      d.lastId = id;
      applySel(id, d.adding);
    }
    d.lx = x; d.ly = y;
  }

  function bindSelList() {
    if (els.list._selBound) return;
    els.list._selBound = true;

    els.list.addEventListener('pointerdown', e => {
      if (!state.selMode || !e.isPrimary) return;
      if (selSuppressTimer) { clearTimeout(selSuppressTimer); selSuppressTimer = null; }
      selSuppressClick = false;
      const chk = e.target.closest && e.target.closest('.sel-check');
      if (!chk) return;   /* 글씨 영역·여백에서 시작 → 선택 드래그 아님(화면 스크롤) */
      const row = chk.closest('.sel-row');
      if (!row) return;
      selDrag = {
        pid: e.pointerId, startId: row.dataset.id, adding: !state.selIds.has(row.dataset.id),
        sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lastId: row.dataset.id, painting: false
      };
    });

    window.addEventListener('pointermove', e => {
      if (!selDrag || e.pointerId !== selDrag.pid) return;
      selMoveTo(e.clientX, e.clientY);
    });
    const selEnd = e => {
      if (!selDrag || e.pointerId !== selDrag.pid) return;
      const painted = selDrag.painting;
      selDrag = null;
      if (painted) {
        if (selSuppressTimer) clearTimeout(selSuppressTimer);
        selSuppressTimer = setTimeout(() => { selSuppressClick = false; selSuppressTimer = null; }, 450);
      }
    };
    window.addEventListener('pointerup', selEnd);
    window.addEventListener('pointercancel', selEnd);

    /* iOS Safari 가 체크 열 드래그를 스크롤로 가져가지 못하게 */
    els.list.addEventListener('touchmove', e => {
      if (!selDrag) return;
      if (e.cancelable) e.preventDefault();
      const t = e.touches && e.touches[0];
      if (t) selMoveTo(t.clientX, t.clientY);
    }, { passive: false });

    /* 선택 토글은 click 으로 처리한다 — 안드로이드에서 pointercancel 이 나도 탭이 살아남는다.
       드래그로 여러 개를 쓸어 고른 뒤 따라오는 click 은 한 번만 삼킨다. */
    els.list.addEventListener('click', e => {
      if (!state.selMode) return;
      if (selSuppressClick) {
        selSuppressClick = false;
        if (selSuppressTimer) { clearTimeout(selSuppressTimer); selSuppressTimer = null; }
        e.preventDefault(); e.stopPropagation();
        return;
      }
      const row = e.target.closest && e.target.closest('.sel-row');
      if (!row) return;
      applySel(row.dataset.id, !state.selIds.has(row.dataset.id));
    }, true);
  }

  function reorder(id, sec, shift) {
    const list = state.todos.filter(t => t.date === state.selDate && (sec === 'imp' ? t.important : !t.important))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const i = list.findIndex(t => t.id === id);
    if (i < 0) return;
    const [it] = list.splice(i, 1);
    list.splice(Math.max(0, Math.min(list.length, i + shift)), 0, it);
    list.forEach((t, idx) => { t.order = idx; });
    saveTodos();
    renderAll();
  }

  /* ───────────── 음성 입력 (Web Speech API · v13) ───────────── */
  let recog = null, micStopping = false, micByUser = false, micErr = false, micNote = '';
  let micFin = '', micInt = '', micHeard = false;
  let micTick = null, micWatch = null;

  function micClear() {
    if (micTick) { clearInterval(micTick); micTick = null; }
    if (micWatch) { clearTimeout(micWatch); micWatch = null; }
    const r = recog; recog = null;
    if (r) {
      try { r.onstart = null; r.onresult = null; r.onerror = null; r.onend = null; } catch (_) { }
      try { r.abort(); } catch (_) { }
    }
    micStopping = false; micByUser = false; micErr = false;
    micFin = ''; micInt = ''; micHeard = false; micNote = '';
    state.mic.on = false; state.mic.elapsed = 0; state.mic.interim = '';
  }

  function applyVoiceResult(heard) {
    const p = parseVoiceInput(heard);
    state.voice = p;
    state.form.text = p.text;
    state.form.important = !!p.important;
    state.form.date = p.date || '';
    state.form.reminderEnabled = !!p.time;
    state.form.reminderTime = p.time || '09:00';
    state.form.reminderDate = p.date || state.selDate;
  }

  /* 무음·멈춤 워치독 — 결과가 한 번도 안 오거나 확정 뒤 onend가 안 오면 스스로 마무리 */
  function micArm(ms, final) {
    if (micWatch) clearTimeout(micWatch);
    micWatch = setTimeout(() => {
      micWatch = null;
      if (!recog || micStopping) return;
      if (final) { micFinish('end'); return; }
      micNote = '말소리가 들리지 않았어요 · 다시 눌러 말해 주세요';
      micStop(false);
    }, ms);
  }

  function micFinish(kind) {
    if (!recog && !state.mic.on) return;
    const heard = (micFin + ' ' + micInt).replace(/\s+/g, ' ').trim();
    const had = micHeard && heard;
    const note = micNote;
    micClear();
    if (had) {
      applyVoiceResult(heard);
      state.form._typed = true;   /* 결과를 보여 준 뒤 키보드가 튀어 오르지 않게 */
      if (state.addOpen) renderList();
      if (note) toast(note, 'info');
      return;
    }
    if (state.addOpen) renderList();
    if (note) toast(note, 'info');
    else if (kind === 'user') toast('음성 인식을 멈췄어요', 'info');
    else if (kind !== 'error') toast('잘 못 들었어요 · 다시 눌러 말해 주세요', 'info');
  }

  function micStop(byUser) {
    if (!recog || micStopping) return;
    micStopping = true; micByUser = !!byUser;
    const r = recog;
    try { r.stop(); } catch (_) { micFinish(byUser ? 'user' : 'end'); return; }
    /* stop() 뒤 onend가 오지 않는 경우(iOS)를 대비한 2차 정리 */
    setTimeout(() => { if (recog === r) micFinish(byUser ? 'user' : 'end'); }, 900);
  }

  function startMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('이 브라우저는 음성 인식을 지원하지 않아요 · 키보드로 입력해 주세요', 'info'); return; }
    micClear();   /* iOS Safari는 인스턴스를 다시 쓰면 두 번째부터 결과를 못 준다 → 누를 때마다 새로 */
    let r;
    try { r = new SR(); } catch (_) { toast('마이크를 열 수 없어요 · 잠시 뒤 다시 눌러 주세요', 'info'); return; }
    r.lang = 'ko-KR';
    r.interimResults = true;
    r.continuous = false;   /* 한 문장을 말하고 쉬면 자동으로 끝난다 */
    r.maxAlternatives = 1;
    recog = r;
    state.mic.on = true; state.mic.elapsed = 0; state.mic.interim = '';
    state.form._typed = true;   /* 녹을 중에는 입력칸으로 키보드가 올라오지 않게 */
    const ae = document.activeElement;
    if (ae && ae.id === 'addText' && ae.blur) ae.blur();   /* 녹을 중 키보드를 내려 패널을 보이게 */
    renderList();
    micTick = setInterval(() => {
      if (!state.mic.on) return;
      state.mic.elapsed++;
      const el = document.getElementById('vrecTime');
      if (el) el.textContent = fmtElapsed(state.mic.elapsed);
    }, 1000);
    micArm(7000, false);
    const paint = () => {
      const tx = (micFin + ' ' + micInt).replace(/\s+/g, ' ').trim();
      state.mic.interim = tx;
      const el = document.getElementById('vrecTx');
      if (el) el.textContent = tx || '듣는 중…';
    };
    r.onstart = () => { if (recog === r) micArm(7000, false); };
    r.onresult = ev => {
      if (recog !== r) return;
      micHeard = true;
      const rs = (ev && ev.results) || [];
      const fin = [], int = [];
      for (let i = 0; i < rs.length; i++) {
        const res = rs[i]; if (!res) continue;
        const t = ((res[0] && res[0].transcript) || '').trim();
        if (!t) continue;
        (res.isFinal ? fin : int).push(t);
      }
      micFin = fin.join(' '); micInt = int.join(' ');
      paint();
      /* 확정 문장만 남았으면 자마 마무리(iOS가 onend를 안 보낼 때 대비) */
      if (micFin && !micInt.replace(/\s+/g, '')) micArm(1200, true);
      else micArm(7000, false);
    };
    r.onerror = ev => {
      if (recog !== r) return;
      const err = (ev && ev.error) || '';
      const map = {
        'not-allowed': '마이크 권한을 허용해 주세요 · 설정에서 마이크를 켜 주세요',
        'service-not-allowed': '이 환경에서는 음성 인식을 쓸 수 없어요 · 키보드로 입력해 주세요',
        'audio-capture': '마이크를 찾지 못했어요 · 통화·녹을 중인 앱이 있는지 확인해 주세요',
        'network': '음성 인식 서버에 연결하지 못했어요 · 잠시 뒤 다시 눌러 주세요',
        'no-speech': '잘 못 들었어요 · 다시 눌러 말해 주세요',
        'aborted': ''
      };
      micNote = map[err] != null ? map[err] : '음성 인식을 마치지 못했어요 · 다시 눌러 주세요';
      micErr = err !== 'aborted';
      micStopping = true;
      setTimeout(() => { if (recog === r) micFinish(micErr ? 'error' : 'user'); }, 350);
    };
    r.onend = () => {
      if (recog !== r) return;
      micFinish(micErr ? 'error' : (micByUser ? 'user' : 'end'));
    };
    try { r.start(); } catch (_) {
      micClear();
      if (state.addOpen) renderList();
      toast('음성 인식을 시작할 수 없어요 · 잠시 뒤 다시 눌러 주세요', 'info');
    }
  }
  function toggleMic() { if (state.mic.on) micStop(true); else startMic(); }

  function voiceToastText(v, f) {
    const parts = [];
    if (v.date) parts.push(dateChipText(v.date));
    if (v.time && f.reminderEnabled) parts.push(timeChipText(f.reminderEnabled && f.reminderTime ? f.reminderTime : v.time));
    const imp = v.important && f.important;
    if (!parts.length && !imp) return '할 일을 추가했어요';
    if (imp) return (parts.length ? parts.join(' · ') + ' · ' : '') + '중요한 일로 추가했어요';
    return parts.join(' · ') + ' · 추가했어요';
  }

  /* ───────────── todo actions ───────────── */
  function addTodo() {
    const f = state.form;
    const text = (f.text || '').trim();
    if (!text) { document.getElementById('addText')?.focus(); return; }
    const baseDate = f.date || state.selDate;
    if (f.recurEnabled) {
      const dates = genDates(baseDate, f.recurUnit, f.recurInterval, f.recurEndMode, f.recurCount, f.recurUntil);
      const gid = uid();
      const meta = { unit: f.recurUnit, interval: Number(f.recurInterval) || 1, endMode: f.recurEndMode, count: Number(f.recurCount) || 1, until: f.recurUntil };
      const label = rLbl(meta.unit, meta.interval), base = Date.now();
      const added = dates.map((date, i) => ({
        id: uid(), text, date, important: f.important, highlight: f.highlight || 'none', completed: false,
        order: base + i, reminderTime: f.reminderEnabled ? (f.reminderTime || null) : null,
        reminderDate: f.reminderEnabled ? (f.reminderDate || date) : null, notified: false,
        recurringGroupId: gid, recurMeta: meta, recurringLabel: label
      }));
      state.todos = [...state.todos, ...added];
      saveTodos();
      added.forEach(syncJobFor);
    } else {
      const t = {
        id: uid(), text, date: baseDate, important: f.important, highlight: f.highlight || 'none',
        completed: false, order: Date.now(), reminderTime: f.reminderEnabled ? (f.reminderTime || null) : null,
        reminderDate: f.reminderEnabled ? (f.reminderDate || baseDate) : null, notified: false,
        recurringGroupId: null, recurMeta: null, recurringLabel: null
      };
      state.todos = [...state.todos, t];
      saveTodos();
      syncJobFor(t);
    }
    const voice = state.voice;
    state.form = blankForm();
    micClear();
    state.voice = null;
    state.addOpen = false;
    if (voice && f.date && f.date !== state.selDate) { state.selDate = f.date; state.weekAnchor = parseKey(f.date); }
    renderAll();
    toast(voice ? voiceToastText(voice, f) : '할 일을 추가했어요', 'check');
  }

  function genDates(sk, unit, interval, endMode, count, untilKeyV) {
    const out = [], step = Math.max(1, Number(interval) || 1);
    let cur = parseKey(sk), i = 0;
    const until = endMode === 'until' && untilKeyV ? parseKey(untilKeyV) : null;
    while (out.length < 366) {
      if (until && cur > until) break;
      out.push(toKey(cur)); i++;
      if (endMode === 'count' && i >= Math.max(1, Number(count) || 1)) break;
      if (unit === 'day') cur = addDays(cur, step);
      else if (unit === 'week') cur = addDays(cur, step * 7);
      else cur = addMonths(cur, step);
    }
    return out;
  }
  const rLbl = (u, n) => { const N = Number(n) || 1, un = u === 'day' ? '일' : u === 'week' ? '주' : '개월'; return N > 1 ? `${N}${un}마다` : u === 'day' ? '매일' : u === 'week' ? '매주' : '매월'; };

  function toggleTodo(id) {
    const t = state.todos.find(x => x.id === id);
    if (!t) return;
    t.completed = !t.completed;
    t.notified = t.completed ? true : false;
    saveTodos();
    syncJobFor(t);
    renderAll();
  }

  function toggleImportant(id) {
    const t = state.todos.find(x => x.id === id);
    if (!t || t.type === 'divider') return;
    t.important = !t.important;
    saveTodos();
    renderAll();
    toast(t.important ? '중요한 일로 옮겼어요' : '중요한 일에서 뺐어요', 'star');
  }

  function moveTomorrow(id) {
    const t = state.todos.find(x => x.id === id);
    if (!t) return;
    t.date = toKey(addDays(parseKey(t.date), 1));
    t.order = Date.now();
    t.notified = false;
    saveTodos();
    syncJobFor(t);
    renderAll();
    toast('내일로 옮겼어요', 'arrow');
  }

  function moveSelected(k) {
    if (!k || !state.selIds.size) return;
    const n = state.selIds.size;
    state.todos.forEach(t => {
      if (state.selIds.has(t.id)) { t.date = k; t.order = Date.now(); t.notified = false; syncJobFor(t); }
    });
    saveTodos();
    state.selIds = new Set(); state.selMode = false;
    state.selDate = k; state.weekAnchor = parseKey(k);
    renderAll();
    toast(`${n}개를 ${fmtLong(k)}로 옮겼어요`, 'arrow');
  }

  function applySel(id, want) {
    if (want) state.selIds.add(id); else state.selIds.delete(id);
    const row = els.list.querySelector(`.sel-row[data-id="${id}"]`);
    if (row) {
      row.classList.toggle('selected', want);
      const c = row.querySelector('.sel-check');
      if (c) c.classList.toggle('on', want);
    }
    renderSelBar();
  }

  function delTodo(id) {
    const t = state.todos.find(x => x.id === id);
    state.todos = state.todos.filter(x => x.id !== id);
    state.selIds.delete(id);
    saveTodos();
    if (t) removeJob(t.id);
    renderAll();
  }

  function addDivider(important) {
    state.todos = [...state.todos, {
      id: uid(), type: 'divider', text: '', date: state.selDate, important, completed: false,
      order: Date.now(), reminderTime: null, reminderDate: null, notified: false,
      recurringGroupId: null, recurMeta: null, recurringLabel: null
    }];
    saveTodos();
    state.modal = null;
    renderAll();
  }

  /* ───────────── detail modal ───────────── */
  function openDetail(id) {
    const t = state.todos.find(x => x.id === id);
    if (!t) return;
    state.detailId = id;
    state.detailForm = {
      text: t.text, important: !!t.important, highlight: t.highlight || 'none',
      date: t.date,
      reminderEnabled: !!t.reminderTime,
      reminderDate: t.reminderDate || t.date,
      reminderTime: t.reminderTime || '09:00',
      recurEnabled: !!t.recurringGroupId,
      recurUnit: (t.recurMeta && t.recurMeta.unit) || 'day',
      recurInterval: (t.recurMeta && t.recurMeta.interval) || 1,
      recurEndMode: (t.recurMeta && t.recurMeta.endMode) || 'count',
      recurCount: (t.recurMeta && t.recurMeta.count) || 5,
      recurUntil: (t.recurMeta && t.recurMeta.until) || ''
    };
    state.detailCalOpen = false;
    state.detailCalMonth = parseKey(t.date);
    state.modal = 'detail';
    renderModals();
  }

  function saveDetail() {
    const item = state.todos.find(t => t.id === state.detailId);
    const f = state.detailForm;
    if (!item || !f) return;
    const text = (f.text || '').trim() || item.text;
    const wasR = !!item.recurringGroupId, willR = !!f.recurEnabled;
    const newDate = f.date || item.date;
    const moved = newDate !== item.date;
    let upd = Object.assign({}, item, {
      text, important: !!f.important, highlight: f.highlight || 'none',
      date: newDate,
      reminderTime: f.reminderEnabled ? (f.reminderTime || null) : null,
      reminderDate: f.reminderEnabled ? (f.reminderDate || newDate) : null,
      notified: false
    });
    if (moved) upd.order = Date.now();
    let created = null;
    if (!wasR && willR) {
      const gid = uid();
      const meta = { unit: f.recurUnit, interval: Number(f.recurInterval) || 1, endMode: f.recurEndMode, count: Number(f.recurCount) || 1, until: f.recurUntil };
      upd.recurringGroupId = gid; upd.recurMeta = meta; upd.recurringLabel = rLbl(meta.unit, meta.interval);
      const dates = genDates(newDate, meta.unit, meta.interval, meta.endMode, meta.count, meta.until);
      created = dates.slice(1).map((d, i) => ({
        id: uid(), text: upd.text, date: d, important: upd.important, completed: false, order: Date.now() + i,
        highlight: upd.highlight, reminderTime: upd.reminderTime, reminderDate: null, notified: false,
        recurringGroupId: gid, recurMeta: meta, recurringLabel: upd.recurringLabel
      }));
    } else if (wasR && !willR) {
      upd.recurringGroupId = null; upd.recurMeta = null; upd.recurringLabel = null;
    }
    state.todos = state.todos.map(t => t.id === item.id ? upd : t);
    if (created) state.todos = [...state.todos, ...created];
    saveTodos();
    syncJobFor(upd);
    if (created) created.forEach(syncJobFor);
    state.modal = null; state.detailId = null; state.detailCalOpen = false;
    renderAll();
    toast(moved ? `${fmtLong(newDate)}로 옮겼어요` : '저장했어요', moved ? 'arrow' : 'check');
  }

  /* ───────────── modals ───────────── */
  const sheetWrap = (title, sub, body, extraHead = '', headCls = '') => `<div class="overlay" data-close="1">
    <div class="sheet" role="dialog" aria-modal="true">
      <div class="sheet-grab"></div>
      <div class="sheet-head${headCls ? ' ' + headCls : ''}">
        <div><div class="sheet-title">${title}</div>${sub ? `<div class="sheet-sub">${sub}</div>` : ''}</div>
        ${extraHead}<button class="x-btn" data-act="close-modal" aria-label="닫기">${icon('x', 16)}</button>
      </div>
      ${body}
    </div></div>`;

  function renderModals() {
    if (!state.modal) { els.modals.innerHTML = ''; state.modalSeen = null; return; }
    if (state.modalSeen !== state.modal) { state.modalSeen = state.modal; state.modalOpenedAt = Date.now(); }
    let html = '';
    if (state.modal === 'calendar') html = calendarHtml();
    else if (state.modal === 'detail') html = detailHtml();
    else if (state.modal === 'memo') html = memoHtml();
    else if (state.modal === 'search') html = searchHtml();
    else if (state.modal === 'more') html = moreHtml();
    else if (state.modal === 'data') html = dataHtml();
    else if (state.modal === 'push') html = pushHtml();
    else if (state.modal === 'divider') html = dividerHtml();
    els.modals.innerHTML = html;
    bindModal();
  }

  function calendarHtml() {
    const m = state.calMonth, y = m.getFullYear(), mo = m.getMonth();
    const first = new Date(y, mo, 1);
    const cells = Array.from({ length: 42 }, (_, i) => addDays(startOfWeek(first), i));
    const dm = dotMap();
    const body = `<div class="cal-head">
      <button class="icb" data-act="cal-prev" aria-label="이전 달">${icon('left', 18)}</button>
      <span class="cal-title">${y}년 ${MN[mo]}</span>
      <button class="icb" data-act="cal-next" aria-label="다음 달">${icon('right', 18)}</button></div>
      <div class="cal-grid">${WD.map(w => `<div class="wd">${w}</div>`).join('')}</div>
      <div class="cal-grid">${cells.map(d => {
      const k = toKey(d), o = dm[k];
      const dot = o && o.total ? `<i class="cal-dot${o.done >= o.total ? ' done' : ''}"></i>` : '';
      return `<button class="cc${d.getMonth() !== mo ? ' dim' : ''}${k === state.selDate ? ' sel' : ''}${isSameDay(d, new Date()) ? ' tod' : ''}" data-act="cal-pick" data-key="${k}">${d.getDate()}${dot}</button>`;
    }).join('')}</div>
      <div class="cal-legend"><span>● 미완료</span><span style="color:#2E7C56">● 모두 완료</span></div>`;
    return sheetWrap('월간 달력', '날짜를 눌러 이동하세요', body);
  }

  function detailCalHtml(selectedKey) {
    const m = state.detailCalMonth, y = m.getFullYear(), mo = m.getMonth();
    const first = new Date(y, mo, 1);
    const cells = Array.from({ length: 42 }, (_, i) => addDays(startOfWeek(first), i));
    const dm = dotMap();
    return `<div class="dcal" id="detailCal" role="group" aria-label="날짜 선택">
      <div class="cal-head">
        <button class="icb" data-act="detail-cal-prev" aria-label="이전 달">${icon('left', 16)}</button>
        <span class="cal-title">${y}년 ${MN[mo]}</span>
        <button class="icb" data-act="detail-cal-next" aria-label="다음 달">${icon('right', 16)}</button></div>
      <div class="cal-grid">${WD.map(w => `<div class="wd">${w}</div>`).join('')}</div>
      <div class="cal-grid">${cells.map(d => {
      const k = toKey(d), o = dm[k];
      const dot = o && o.total ? `<i class="cal-dot${o.done >= o.total ? ' done' : ''}"></i>` : '';
      return `<button class="cc${d.getMonth() !== mo ? ' dim' : ''}${k === selectedKey ? ' sel' : ''}${isSameDay(d, new Date()) ? ' tod' : ''}" data-act="detail-cal-pick" data-key="${k}" aria-label="${fmtLong(k)}">${d.getDate()}${dot}</button>`;
    }).join('')}</div>
      <div class="dcal-hint">날짜를 누르면 이 할 일이 그 날로 옮겨져요</div>
    </div>`;
  }

  function detailHtml() {
    const item = state.todos.find(t => t.id === state.detailId);
    if (!item) return '';
    const f = state.detailForm;
    const curDate = f.date || item.date;
    const dateBtn = `<button class="date-btn${state.detailCalOpen ? ' open' : ''}" type="button" data-act="detail-date-toggle" aria-expanded="${state.detailCalOpen ? 'true' : 'false'}" aria-label="날짜 변경: ${fmtLong(curDate)}">${icon('cal', 15, 2)}<span>${fmtLong(curDate)}</span><span class="date-cv">${icon('down', 13, 2.4)}</span></button>`;
    const HLS = [['none', '없음', '#fff'], ['yellow', '노랑', '#FEF6C9'], ['pink', '분홍', '#FDE7EF'], ['sky', '하늘', '#DEF2FD'], ['green', '연두', '#E3F8E3'], ['purple', '보라', '#EEE8FF']];
    const body = `
      ${state.detailCalOpen ? detailCalHtml(curDate) : ''}
      <input class="add-in" id="detailText" value="${esc(f.text)}" style="margin-bottom:4px"/>
      <div class="chips">
        <button class="chip${f.important ? ' imp' : ''}" data-act="detail-imp">${icon('star', 11, 2)}중요</button>
        <button class="chip${f.recurEnabled ? ' on' : ''}" data-act="detail-recur">${icon('repeat', 11, 2)}반복</button>
        <button class="chip${f.reminderEnabled ? ' on' : ''}" data-act="detail-remind">${icon('bell', 11, 2)}알림</button>
        <button class="chip del" data-act="detail-del">${icon('trash', 11, 2)}삭제</button>
      </div>
      <div class="hl-row"><span class="hl-label">형광펜</span>
        ${HLS.map(([k, label, bg]) => k === 'none'
      ? `<button class="hl-none${f.highlight === k ? ' sel' : ''}" data-act="detail-hl" data-hl="none" aria-label="형광펜 없음">✕</button>`
      : `<button class="hl-dot${f.highlight === k ? ' sel' : ''}" style="background:${bg}" data-act="detail-hl" data-hl="${k}" aria-label="형광펜 ${label}"></button>`).join('')}
      </div>
      ${f.reminderEnabled ? `<div class="sub-panel">
        <div class="sub-row"><span>날짜</span><input type="date" value="${f.reminderDate}" data-df="reminderDate"/></div>
        <div class="sub-row"><span>시간</span><input type="time" value="${f.reminderTime}" data-df="reminderTime"/>
          <span class="hint" style="margin:0">${state.pushSub ? '아이폰 푸시로 보내드려요' : '기기 알림으로 알려드려요'}</span></div>
      </div>` : ''}
      ${f.recurEnabled ? `<div class="sub-panel">
        <div class="sub-row"><span>주기</span>
          <input type="number" min="1" class="num-in" value="${f.recurInterval}" data-df="recurInterval"/>
          <select data-df="recurUnit">
            <option value="day"${f.recurUnit === 'day' ? ' selected' : ''}>일마다</option>
            <option value="week"${f.recurUnit === 'week' ? ' selected' : ''}>주마다</option>
            <option value="month"${f.recurUnit === 'month' ? ' selected' : ''}>개월마다</option>
          </select></div>
        <div class="sub-row"><label class="rl"><input type="radio" name="drem" ${f.recurEndMode === 'count' ? 'checked' : ''} data-dradio="count"/>횟수</label>
          <input type="number" min="1" class="num-in" value="${f.recurCount}" data-df="recurCount" ${f.recurEndMode !== 'count' ? 'disabled' : ''}/><span>회</span></div>
        <div class="sub-row"><label class="rl"><input type="radio" name="drem" ${f.recurEndMode === 'until' ? 'checked' : ''} data-dradio="until"/>종료일</label>
          <input type="date" value="${f.recurUntil}" data-df="recurUntil" ${f.recurEndMode !== 'until' ? 'disabled' : ''}/></div>
      </div>` : ''}
      <div class="add-foot"><button class="g-btn" data-act="close-modal">취소</button><button class="p-btn" data-act="detail-save">저장</button></div>`;
    return sheetWrap(dateBtn, '할 일 수정', body, '', 'detail-head');
  }

  function memoHtml() {
    const note = state.memoId ? state.notes.find(n => n.id === state.memoId) : null;
    const d = state.memoDraft;
    const body = `<input class="add-in" id="memoTitle" placeholder="제목 (선택)" value="${esc(d.title)}"/>
      <textarea class="memo-ta" id="memoText" placeholder="메모를 입력하세요...">${esc(d.text)}</textarea>
      <div class="add-foot"><button class="g-btn" data-act="close-modal">취소</button><button class="p-btn" data-act="memo-save">저장</button></div>`;
    return sheetWrap(note ? '메모 편집' : '메모 추가', fmtLong(state.selDate), body);
  }

  function searchHtml() {
    return sheetWrap('검색', '할 일과 메모를 한 번에 찾아요', `<div class="search-head">${icon('search', 16)}<input class="search-in" id="searchInput" placeholder="검색어를 입력하세요" value="${esc(state.searchQ)}" autocomplete="off"/></div><div class="search-results" id="searchResults">${searchResultsHtml()}</div>`);
  }

  function searchResultsHtml() {
    const q = state.searchQ.trim().toLowerCase();
    if (!q) return `<div class="search-empty">검색어를 입력하세요</div>`;
    const t = state.todos.filter(x => x.type !== 'divider' && (x.text || '').toLowerCase().includes(q)).map(x => ({ kind: 'todo', ...x }));
    const n = state.notes.filter(x => (x.text || '').toLowerCase().includes(q) || (x.title || '').toLowerCase().includes(q)).map(x => ({ kind: 'note', ...x }));
    const r = [...t, ...n].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (!r.length) return `<div class="search-empty">결과가 없습니다</div>`;
    return r.slice(0, 60).map(x => `<button class="s-item" data-act="search-pick" data-date="${x.date}">
      ${icon(x.kind === 'todo' ? 'list' : 'note', 14, 1.9)}
      <div class="s-body"><span class="s-text">${esc(x.kind === 'note' && x.title ? x.title : x.text)}</span>
      ${x.kind === 'note' && x.title && x.text ? `<span class="s-sub">${esc(x.text.slice(0, 50))}</span>` : ''}</div>
      <div class="s-right"><span class="s-date">${fmtLong(x.date)}</span>
      ${x.kind === 'todo' ? `<span class="s-status${x.completed ? ' done' : ''}">${x.completed ? '완료' : '미완'}</span>` : ''}</div>
    </button>`).join('');
  }

  function moreHtml() {
    const body = `
      <button class="row-btn" data-act="open-search"><div class="ico" style="background:#EDE8FB">${icon('search', 19)}</div>
        <div class="rb-t"><span class="rb-title">검색</span><span class="rb-desc">할 일·메모에서 찾기</span></div></button>
      <button class="row-btn" data-act="open-data"><div class="ico" style="background:#DFF0FB">${icon('cloud', 19)}</div>
        <div class="rb-t"><span class="rb-title">데이터 백업</span><span class="rb-desc">JSON으로 내보내기 · 불러오기</span></div></button>
      <button class="row-btn" data-act="open-push"><div class="ico" style="background:#E4F6EC">${icon('bell', 19)}</div>
        <div class="rb-t"><span class="rb-title">알림 설정</span><span class="rb-desc">${state.pushSub ? '아이폰 푸시 연결됨' : '정시 푸시 알림 연결하기'}</span></div></button>
      <div class="divider-line"></div>
      <button class="row-btn" data-act="install"><div class="ico" style="background:#F2F0FB">${icon('share', 19)}</div>
        <div class="rb-t"><span class="rb-title">홈 화면에 추가</span><span class="rb-desc">아이폰 Safari → 공유 → 홈 화면에 추가</span></div></button>
      <div class="hint" style="text-align:center;margin:14px 0 4px">데일리 플래너 v1.0 · 데이터는 이 기기에 저장됩니다</div>`;
    return sheetWrap('더보기', '', body);
  }

  function dataHtml() {
    const body = `
      <button class="row-btn" data-act="export-json"><div class="ico" style="background:#EDE8FB">${icon('upload', 19)}</div>
        <div class="rb-t"><span class="rb-title">백업 파일 내보내기</span><span class="rb-desc">할 일·메모·매일 고정을 JSON 파일로 저장합니다</span></div></button>
      <button class="row-btn" data-act="import-json"><div class="ico" style="background:#DFF0FB">${icon('download', 19)}</div>
        <div class="rb-t"><span class="rb-title">백업 파일 불러오기</span><span class="rb-desc">기존 데이터가 백업 파일로 교체됩니다</span></div></button>
      <input type="file" id="importFile" accept=".json,application/json" style="display:none"/>
      <p class="hint">네오시티 플래너에서 내보낸 백업 파일도 그대로 불러올 수 있어요.</p>`;
    return sheetWrap('데이터 관리', '', body);
  }

  function pushHtml() {
    const supported = pushSupported();
    const standalone = isStandalone();
    const iosc = isiOS();
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    const on = !!state.pushSub;
    const status = on ? `<span class="push-status on">● 연결됨</span>` : `<span class="push-status">● 꺼짐</span>`;
    const msg = state.pushMsg ? `<div class="push-msg ${state.pushMsg.type}">${esc(state.pushMsg.text)}</div>` : '';
    const s = state.sbDraft;
    const body = `
      <div class="push-card">
        <div class="push-top">${icon('bell', 17)}<span class="push-title">아이폰 푸시 알림</span>${status}</div>
        <p class="push-desc">앱을 닫아 두어도 알림 시간에 맞춰 알려드려요. 홈 화면에 추가한 앱에서만 켤 수 있어요.</p>
        <button class="push-btn${on ? ' off' : ''}" data-act="${on ? 'push-off' : 'push-on'}">${on ? '연결 해제' : '아이폰 푸시 알림 연결'}</button>
        ${on ? `<button class="push-btn off" data-act="push-test" style="margin-top:7px">테스트 알림 보내기</button>` : ''}
        <div class="hint">권한: ${perm === 'granted' ? '허용됨' : perm === 'denied' ? '차단됨 (설정에서 알림 허용 필요)' : '아직 허용 안 함'} · ${supported ? '이 브라우저 지원됨' : '이 브라우저는 푸시 미지원'}</div>
        ${state.pushMsg && state.pushMsg.area !== 'sb' ? msg : ''}
      </div>
      <div class="push-card" style="background:#fff">
        <div class="push-top">${icon('cloud', 17)}<span class="push-title">Supabase 연결</span>
          <span class="push-status${s.url && s.key ? ' on' : ''}">● ${s.url && s.key ? '저장됨' : '필요'}</span></div>
        <p class="push-desc">알림 예약 정보를 저장할 서버예요. 살림루틴에서 쓰는 Supabase 프로젝트를 그대로 씁니다.</p>
        <div class="field" style="margin-top:9px"><label>프로젝트 URL</label><input id="sbUrl" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://xxxx.supabase.co" value="${esc(s.url)}"/></div>
        <div class="field"><label>anon public key</label><input id="sbKey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="eyJhbGciOi..." value="${esc(s.key)}"/></div>
        <button class="push-btn off" data-act="sb-save">서버 설정 저장</button>
        <div class="hint">키는 이 기기 브라우저에만 저장되고 GitHub에는 올라가지 않아요.</div>
        ${msg && state.pushMsg && state.pushMsg.area === 'sb' ? msg : ''}
      </div>`;
    return sheetWrap('알림 설정', '정시 푸시 알림', body);
  }

  function dividerHtml() {
    const body = `
      <button class="row-btn" data-act="divider-add" data-imp="1">
        <div class="ico" style="background:#EDE8FB">${icon('star', 18)}</div>
        <div class="rb-t"><span class="rb-title">중요한 일</span><span class="rb-desc">중요한 일 섹션에 구분선을 넣어요</span></div></button>
      <button class="row-btn" data-act="divider-add" data-imp="0" style="margin-bottom:0">
        <div class="ico" style="background:#F2F0FB">${icon('list', 18)}</div>
        <div class="rb-t"><span class="rb-title">할 일 목록</span><span class="rb-desc">할 일 목록 섹션에 구분선을 넣어요</span></div></button>`;
    return sheetWrap('구분선 추가', '어느 섹션에 넣을까요?', body);
  }

  /* ───────────── modal binding ───────────── */
  function bindModal() {
    const root = els.modals;
    root.querySelectorAll('.overlay[data-close]').forEach(o => {
      o.addEventListener('click', e => {
        if (e.target !== o) return;
        /* 방금 열린 모달에 뒤따라 오는 click·연속 탭으로 곧바로 닫히지 않게 */
        if (Date.now() - (state.modalOpenedAt || 0) < 350) return;
        closeModal();
      });
    });
    const detailText = document.getElementById('detailText');
    if (detailText) detailText.addEventListener('input', e => { state.detailForm.text = e.target.value; });

    const dt = document.querySelectorAll('[data-df]');
    const dHandler = e => {
      const el = e.target;
      const k = el.dataset.df;
      let v = el.value;
      if (k === 'recurInterval' || k === 'recurCount') v = Number(v) || 1;
      state.detailForm[k] = v;
    };
    dt.forEach(el => { el.addEventListener('input', dHandler); el.addEventListener('change', dHandler); });
    document.querySelectorAll('[data-dradio]').forEach(el => el.addEventListener('change', () => {
      state.detailForm.recurEndMode = el.dataset.dradio;
      renderModals();
    }));

    const memoTitle = document.getElementById('memoTitle');
    if (memoTitle) memoTitle.addEventListener('input', e => { state.memoDraft.title = e.target.value; });
    const memoText = document.getElementById('memoText');
    if (memoText) memoText.addEventListener('input', e => { state.memoDraft.text = e.target.value; });

    const si = document.getElementById('searchInput');
    if (si) {
      si.addEventListener('input', e => {
        state.searchQ = e.target.value;
        const r = document.getElementById('searchResults');
        if (r) r.innerHTML = searchResultsHtml();
      });
      setTimeout(() => si.focus(), 40);
    }
    const sbUrl = document.getElementById('sbUrl');
    if (sbUrl) sbUrl.addEventListener('input', e => { state.sbDraft.url = e.target.value.trim(); });
    const sbKey = document.getElementById('sbKey');
    if (sbKey) sbKey.addEventListener('input', e => { state.sbDraft.key = e.target.value.trim(); });
    const fi = document.getElementById('importFile');
    if (fi) fi.addEventListener('change', doImport);
  }

  function closeModal() {
    state.modal = null; state.detailId = null; state.detailCalOpen = false; state.memoId = undefined;
    state.pushMsg = null;
    renderModals();
  }

  function openModal(name) {
    state.modal = name;
    if (name === 'calendar') state.calMonth = parseKey(state.selDate);
    if (name === 'memo') { state.memoId = null; state.memoDraft = { title: '', text: '' }; }
    if (name === 'push') {
      state.sbDraft = { url: state.settings.sbUrl || CFG.supabaseUrl || '', key: state.settings.sbKey || '' };
      state.pushMsg = null;
    }
    renderModals();
  }

  /* ───────────── render all ───────────── */
  function renderAll() {
    renderHeader();
    renderWeek();
    renderDay();
    renderList();
    renderModals();
    renderSelBar();
  }

  function renderSelBar() {
    let bar = document.getElementById('selbar');
    if (!(state.selMode && state.selIds.size)) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'selbar'; bar.className = 'selbar';
      els.app.appendChild(bar);
    }
    const defMove = toKey(addDays(parseKey(state.selDate), 1));
    bar.innerHTML = `<span class="n">${state.selIds.size}개 선택됨</span>
      <button class="sb-btn go" data-act="sel-tomorrow">내일로</button>
      <input type="date" id="moveDate" value="${state.moveDate || defMove}"/>
      <button class="sb-btn go" data-act="sel-move">이동</button>
      <button class="sb-btn" data-act="sel-cancel">취소</button>`;
    const md = document.getElementById('moveDate');
    if (md) md.addEventListener('change', e => { state.moveDate = e.target.value; });
    const bs = getComputedStyle(document.documentElement).getPropertyValue('--sb');
    els.list.style.paddingBottom = `calc(78px + ${bs || '0px'})`;
  }

  /* ───────────── data backup ───────────── */
  function doExport() {
    const pinTexts = state.pinItems.map(i => i.text);
    const payload = { version: 3, exportedAt: new Date().toISOString(), todos: state.todos, notes: state.notes, pin: { text: pinTexts.join('\n'), items: pinTexts } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `planner_backup_${todayKey()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast('백업 파일을 내보냈어요', 'download');
  }

  function doImport(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!Array.isArray(data.todos) || !Array.isArray(data.notes)) { toast('파일 형식이 올바르지 않아요', 'x'); return; }
        state.todos = data.todos; state.notes = data.notes;
        // 매일 고정: 백업에 pin 필드가 있을 때만 복원 (예전 백업으로 지워지지 않게)
        // 예전 형식(pin: '문장', { text })과 새 형식({ items }) 모두 읽는다.
        if (Object.prototype.hasOwnProperty.call(data, 'pin')) {
          state.pinItems = normalizePinItems(data.pin);
          state.pinEditing = null;
          state.pinAdding = false;
          state.pinDraft = '';
          savePinItems();
        }
        saveTodos(); saveNotes();
        state.modal = null;
        renderAll();
        toast('백업을 불러왔어요', 'check');
      } catch (err) { toast('파일을 읽을 수 없어요', 'x'); }
    };
    reader.readAsText(file);
  }

  /* ───────────── 매일 고정 — 추가·수정·삭제 ───────────── */
  function savePinItems() {
    const texts = state.pinItems.map(i => i.text);
    store.set('pv3_pin', { items: state.pinItems, text: texts.join('\n') });
  }

  function readPinElText(el) {
    return (el ? (el.innerText || el.textContent || '') : '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function renderPin(focus) {
    const cur = document.getElementById('pinBlock');
    if (!cur) { renderList(); return; }
    const tmp = document.createElement('div');
    tmp.innerHTML = pinBlockHtml();
    cur.parentNode.replaceChild(tmp.firstElementChild, cur);
    if (focus === 'edit' && state.pinEditing) focusPinEdit(state.pinEditing);
    if (focus === 'add') focusPinAdd();
  }

  function focusPinEdit(id) {
    const node = document.querySelector(`[data-pinedit="${id}"]`);
    if (!node) return;
    const put = () => {
      if (state.pinEditing !== id || !node.isConnected) return;
      node.focus({ preventScroll: true });
      const r = document.createRange();
      r.selectNodeContents(node); r.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(r);
    };
    put();                              /* 사용자 제스처 안에서 바로 포커스 — 안드로이드 키보드가 확실히 올라온다 */
    requestAnimationFrame(put);
    setTimeout(put, 70);
  }

  function focusPinAdd() {
    const node = document.getElementById('pinNewText');
    if (!node) return;
    const put = () => {
      if (!state.pinAdding || !node.isConnected) return;
      node.focus({ preventScroll: true });
      const r = document.createRange();
      r.selectNodeContents(node); r.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(r);
      if (node.scrollIntoView) try { node.scrollIntoView({ block: 'nearest' }); } catch (_) { }
    };
    put();
    requestAnimationFrame(put);
    setTimeout(put, 70);
  }

  function openPinAdd() {
    state.pinAdding = true;
    renderPin('add');
  }

  function closePinAdd() {
    const node = document.getElementById('pinNewText');
    state.pinAdding = false;
    state.pinDraft = '';
    if (node) node.textContent = '';
    renderPin();
  }

  function addPinItem() {
    const el = document.getElementById('pinNewText');
    const t = (el ? readPinElText(el) : state.pinDraft).slice(0, PIN_MAX);
    if (!t) { if (el) el.focus(); return; }
    state.pinItems.push(mkPinItem(t));
    state.pinDraft = '';
    savePinItems();
    renderPin('add');          /* 이어서 여러 개 적을 수 있게 입력 줄은 열어 둔다 */
    toast('다짐을 추가했어요', 'check');
  }

  function findPinItem(id) { return state.pinItems.find(x => x.id === id); }

  function startPinEdit(id) {
    if (state.pinEditing === id) return;
    commitPinEdit();           /* 열려 있던 항목은 먼저 저장 */
    const addEl = document.getElementById('pinNewText');
    if (addEl) state.pinDraft = readPinElText(addEl);
    state.pinAdding = false;
    state.pinEditing = id;
    renderPin('edit');
  }

  function commitPinEdit() {
    if (!state.pinEditing) return;
    const id = state.pinEditing;
    const node = document.querySelector(`[data-pinedit="${id}"]`);
    if (!node) { state.pinEditing = null; renderPin(); return; }
    const it = findPinItem(id);
    const t = readPinElText(node);            /* 고쳐 쓴 글은 자르지 않는다(예전 긴 문장 보존) */
    state.pinEditing = null;
    if (!it) { renderPin(); return; }
    if (!t) { renderPin(); return; }          /* 비우고 저장하면 그냥 원래대로 */
    if (t !== it.text) { it.text = t; savePinItems(); toast('다짐을 수정했어요', 'check'); }
    renderPin();
  }

  function cancelPinEdit() {
    state.pinEditing = null;
    renderPin();
  }

  function removePinItem(id) {
    const it = findPinItem(id);
    if (!it) return;
    const row = document.querySelector(`.pin-item[data-id="${id}"]`);
    state.pinItems = state.pinItems.filter(x => x.id !== id);
    state.pinEditing = null;
    savePinItems();
    if (row) {
      row.classList.add('removing');
      setTimeout(() => renderPin(), 150);
    } else renderPin();
    toast('다짐을 삭제했어요', 'trash');
  }

  /* ───────────── memos ───────────── */
  function saveMemo() {
    const d = state.memoDraft;
    if (!d.title.trim() && !d.text.trim()) { closeModal(); return; }
    if (state.memoId) {
      state.notes = state.notes.map(n => n.id === state.memoId ? Object.assign({}, n, { title: d.title.trim(), text: d.text }) : n);
    } else {
      state.notes = [...state.notes, { id: uid(), date: state.selDate, title: d.title.trim(), text: d.text }];
    }
    saveNotes();
    state.modal = null;
    renderAll();
    toast('메모를 저장했어요', 'note');
  }

  /* ───────────── push (Web Push / VAPID) ───────────── */
  const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && typeof Notification !== 'undefined';
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isiOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function b64uToU8(s) {
    const padS = '='.repeat((4 - (s.length % 4)) % 4);
    const raw = atob((s + padS).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
  }
  const setPushMsg = (text, type, area) => { state.pushMsg = { text, type: type || '', area: area || 'push' }; renderModals(); };

  async function enablePush() {
    if (isiOS() && !isStandalone()) {
      setPushMsg("아이폰에서는 공유 버튼 → '홈 화면에 추가' 후 열어야 알림을 켤 수 있어요", '', 'push');
      return;
    }
    if (!pushSupported()) { setPushMsg('이 브라우저는 푸시 알림을 지원하지 않아요. 아이폰은 홈 화면에 추가한 앱에서 열어 주세요.', 'err', 'push'); return; }
    if (!CFG.vapidPublicKey) { setPushMsg('푸시 공개키가 설정되지 않았어요.', 'err', 'push'); return; }
    // iOS는 '사용자 제스처' 안에서 권한을 물어야 하므로 await 앞에서 바로 호출합니다.
    let permPromise = null;
    try { if (Notification.permission === 'default') permPromise = Notification.requestPermission(); } catch (_) { }
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
      let perm = Notification.permission;
      if (perm === 'default' && permPromise) perm = await permPromise;
      if (perm !== 'granted') { setPushMsg('알림 권한을 허용해야 푸시를 받을 수 있어요. 아이폰 설정 → 알림에서 허용해 주세요.', 'err', 'push'); return; }
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToU8(CFG.vapidPublicKey) });
      }
      state.pushSub = typeof sub.toJSON === 'function' ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
      store.set('dp_push_sub', state.pushSub);
      await syncAllJobs();
      setPushMsg('푸시 알림이 연결됐어요. 알림 시간이 되면 아이폰으로 알려드릴게요.', 'ok', 'push');
      renderHeader();
    } catch (err) {
      setPushMsg('푸시 연결에 실패했어요: ' + (err && err.message ? err.message : err), 'err', 'push');
    }
  }

  async function disablePush() {
    try {
      if (pushSupported()) {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = reg && await reg.pushManager.getSubscription();
        if (sub) {
          await removeJobsByEndpoint(sub.endpoint);
          await sub.unsubscribe();
        }
      }
    } catch (_) { }
    state.pushSub = null;
    localStorage.removeItem('dp_push_sub');
    renderHeader();
    setPushMsg('푸시 알림 연결을 해제했어요.', '', 'push');
  }

  async function testPush() {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification('데일리 플래너', {
        body: '알림이 잘 도착해요 🔔',
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'dp-test'
      });
      setPushMsg('테스트 알림을 보냈어요. 화면에 안 보이면 아이폰 설정 → 알림 → 데일리 플래너를 확인해 주세요.', 'ok', 'push');
    } catch (err) { setPushMsg('테스트 알림을 보낼 수 없어요: ' + err.message, 'err', 'push'); }
  }

  /* ── Supabase planner_push_jobs ── */
  const sbReady = () => !!(state.settings.sbUrl && state.settings.sbKey);
  function sbHeaders() {
    return {
      'apikey': state.settings.sbKey,
      'Authorization': 'Bearer ' + state.settings.sbKey,
      'Content-Type': 'application/json'
    };
  }
  function fireAtIso(t) {
    const date = t.reminderDate || t.date;
    if (!t.reminderTime || !date) return null;
    const d = new Date(`${date}T${t.reminderTime}:00+09:00`);
    if (isNaN(d.getTime())) return null;
    return d.toISOString();
  }
  async function savePushJob(t) {
    if (!state.pushSub) return;
    const iso = fireAtIso(t);
    if (!iso || t.completed || t.type === 'divider') { removeJob(t.id); return; }
    if (new Date(iso).getTime() <= Date.now()) return;
    const job = {
      todo_id: t.id,
      endpoint: state.pushSub.endpoint,
      subscription: state.pushSub,
      title: t.text,
      body: t.text,
      fire_at: iso,
      sent: false,
      updated_at: new Date().toISOString()
    };
    if (!sbReady()) { queueJob(job); return; }
    try { await postJob(job); } catch (err) { queueJob(job); }
  }
  // 서버에는 RPC로만 씁니다(구독 정보는 anon에게 비공개, 테이블 직접 읽기/쓰기 권한 없음).
  async function postJob(job) {
    const r = await fetch(`${state.settings.sbUrl.replace(/\/$/, '')}/rest/v1/rpc/planner_upsert_job`, {
      method: 'POST',
      headers: sbHeaders(),
      body: JSON.stringify({
        p_todo_id: job.todo_id,
        p_endpoint: job.endpoint,
        p_subscription: job.subscription,
        p_title: job.title,
        p_body: job.body,
        p_fire_at: job.fire_at
      })
    });
    if (!r.ok) throw new Error('upsert ' + r.status);
  }
  function queueJob(job) {
    const q = store.get('dp_pending_jobs', []).filter(j => j.todo_id !== job.todo_id);
    q.push(job); store.set('dp_pending_jobs', q);
  }
  async function removeJob(id) {
    const q = store.get('dp_pending_jobs', []).filter(j => j.todo_id !== id);
    store.set('dp_pending_jobs', q);
    if (!sbReady()) return;
    try {
      await fetch(`${state.settings.sbUrl.replace(/\/$/, '')}/rest/v1/rpc/planner_delete_job`, {
        method: 'POST', headers: sbHeaders(), body: JSON.stringify({ p_todo_id: id })
      });
    } catch (_) { }
  }
  async function removeJobsByEndpoint(ep) {
    if (!sbReady()) return;
    try {
      await fetch(`${state.settings.sbUrl.replace(/\/$/, '')}/rest/v1/rpc/planner_delete_jobs_by_endpoint`, {
        method: 'POST', headers: sbHeaders(), body: JSON.stringify({ p_endpoint: ep })
      });
    } catch (_) { }
  }
  function syncJobFor(t) { if (!t) return; savePushJob(t); }
  async function syncAllJobs() {
    for (const t of state.todos) {
      if (t.type === 'divider' || !t.reminderTime || t.completed) continue;
      await savePushJob(t);
    }
    await flushPendingJobs();
  }
  async function flushPendingJobs() {
    if (!sbReady()) return;
    const q = store.get('dp_pending_jobs', []);
    if (!q.length) return;
    const left = [];
    for (const job of q) {
      try { await postJob(job); } catch (_) { left.push(job); }
    }
    store.set('dp_pending_jobs', left);
  }

  function saveSupabase() {
    const url = (state.sbDraft.url || '').trim();
    const key = (state.sbDraft.key || '').trim();
    if (!/^https?:\/\//.test(url) || !key) { setPushMsg('URL과 anon key를 모두 넣어 주세요.', 'err', 'sb'); return; }
    state.settings = { sbUrl: url, sbKey: key };
    store.set('dp_settings', state.settings);
    setPushMsg('서버 설정을 저장했어요. 예약된 알림을 서버에 올릴게요.', 'ok', 'sb');
    flushPendingJobs().then(() => syncAllJobs());
  }

  /* ───────────── reminder ticker ───────────── */
  function tick() {
    const now = new Date();
    const nk = toKey(now);
    const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    let changed = false;
    state.todos.forEach(t => {
      if (t.type === 'divider' || t.completed || !t.reminderTime) return;
      const rd = t.reminderDate || t.date;
      if (rd === nk && t.reminderTime === hm && !t.notified) {
        t.notified = true; changed = true;
        fire(t);
        removeJob(t.id);
      }
    });
    if (changed) saveTodos();
  }
  function fire(t) {
    toast(`🔔 ${t.text}`, 'bell');
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && !state.pushSub) {
        navigator.serviceWorker.ready.then(reg => reg.showNotification('데일리 플래너', { body: t.text, icon: './icon-192.png', tag: t.id })).catch(() => { });
      }
    } catch (_) { }
  }

  /* ───────────── global events ───────────── */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    switch (act) {
      case 'today':
        state.selDate = todayKey(); state.weekAnchor = new Date();
        if (state.addOpen) { micClear(); state.voice = null; }
        state.addOpen = false; renderAll();
        toast('오늘로 돌아왔어요', 'cal');
        break;
      case 'week-prev': shiftDay(-7); break;
      case 'week-next': shiftDay(7); break;
      case 'pick-date': pickDate(el.dataset.key); break;
      case 'open-calendar': openModal('calendar'); break;
      case 'cal-prev': state.calMonth = addMonths(state.calMonth, -1); renderModals(); break;
      case 'cal-next': state.calMonth = addMonths(state.calMonth, 1); renderModals(); break;
      case 'cal-pick': pickDate(el.dataset.key); state.modal = null; renderAll(); break;
      case 'toggle-select':
        state.selMode = !state.selMode;
        if (!state.selMode) state.selIds = new Set();
        if (state.addOpen) { micClear(); state.voice = null; }
        state.addOpen = false;
        renderAll();
        break;
      case 'open-divider': state.modal = 'divider'; renderModals(); break;
      case 'divider-add': addDivider(el.dataset.imp === '1'); break;
      case 'del-divider': delTodo(el.dataset.id); break;
      case 'toggle-add':
        micClear(); state.voice = null;
        state.addOpen = !state.addOpen;
        state.form = blankForm();
        if (state.selMode) { state.selMode = false; state.selIds = new Set(); }
        renderAll();
        break;
      case 'add-cancel': micClear(); state.voice = null; state.addOpen = false; state.form = blankForm(); renderList(); renderSelBar(); renderDay(); break;
      case 'add-save': addTodo(); break;
      case 'mic': toggleMic(); break;
      case 'toggle-todo': toggleTodo(el.dataset.id); break;
      case 'toggle-imp': toggleImportant(el.dataset.id); break;
      case 'copy': copyText(el.dataset.id, el); break;
      case 'open-search': state.searchQ = ''; openModal('search'); break;
      case 'open-more': openModal('more'); break;
      case 'open-data': openModal('data'); break;
      case 'open-push': openModal('push'); break;
      case 'close-modal': closeModal(); break;
      case 'form-imp': state.form.important = !state.form.important; state.form._typed = true; renderList(); break;
      case 'form-recur': state.form.recurEnabled = !state.form.recurEnabled; state.form._typed = true; renderList(); break;
      case 'form-remind':
        state.form.reminderEnabled = !state.form.reminderEnabled;
        if (state.form.reminderEnabled) {
          state.form.reminderDate = (state.voice && state.voice.date) || state.form.date || state.selDate;
          if (!state.form.reminderTime) state.form.reminderTime = (state.voice && state.voice.time) || '09:00';
        }
        state.form._typed = true; renderList(); break;
      case 'form-hl': state.form.highlight = el.dataset.hl; state.form._typed = true; renderList(); break;
      case 'detail-imp': state.detailForm.important = !state.detailForm.important; renderModals(); break;
      case 'detail-recur': state.detailForm.recurEnabled = !state.detailForm.recurEnabled; renderModals(); break;
      case 'detail-remind':
        state.detailForm.reminderEnabled = !state.detailForm.reminderEnabled;
        if (state.detailForm.reminderEnabled) { const it = state.todos.find(t => t.id === state.detailId); state.detailForm.reminderDate = state.detailForm.reminderDate || state.detailForm.date || (it && it.date) || state.selDate; }
        renderModals(); break;
      case 'detail-hl': state.detailForm.highlight = el.dataset.hl; renderModals(); break;
      case 'detail-date-toggle':
        state.detailCalOpen = !state.detailCalOpen;
        if (state.detailCalOpen) state.detailCalMonth = parseKey(state.detailForm.date || state.selDate);
        renderModals(); break;
      case 'detail-cal-prev': state.detailCalMonth = addMonths(state.detailCalMonth, -1); renderModals(); break;
      case 'detail-cal-next': state.detailCalMonth = addMonths(state.detailCalMonth, 1); renderModals(); break;
      case 'detail-cal-pick': {
        const df = state.detailForm, k = el.dataset.key, prev = df.date;
        df.date = k;
        if (!df.reminderDate || df.reminderDate === prev) df.reminderDate = k;
        state.detailCalOpen = false;
        renderModals(); break;
      }
      case 'detail-save': saveDetail(); break;
      case 'detail-del': { const id = state.detailId; state.modal = null; delTodo(id); toast('삭제했어요', 'trash'); break; }
      case 'memo-new': openModal('memo'); break;
      case 'pin-add-toggle':
        if (state.pinAdding) closePinAdd();
        else { commitPinEdit(); openPinAdd(); }
        break;
      case 'pin-add-start': commitPinEdit(); openPinAdd(); break;
      case 'pin-add-ok': addPinItem(); break;
      case 'pin-open': startPinEdit(el.dataset.id); break;
      case 'pin-save-item':
        if (!state.pinEditing) state.pinEditing = el.dataset.id;   /* 편집 상태가 풀렸어도 저장은 되게 */
        commitPinEdit(); break;
      case 'pin-del': removePinItem(el.dataset.id); break;
      case 'memo-edit': state.memoId = el.dataset.id; { const n = state.notes.find(x => x.id === el.dataset.id); state.memoDraft = { title: n ? n.title : '', text: n ? n.text : '' }; } state.modal = 'memo'; renderModals(); break;
      case 'memo-del': state.notes = state.notes.filter(n => n.id !== el.dataset.id); saveNotes(); renderAll(); toast('메모를 삭제했어요', 'trash'); break;
      case 'memo-save': saveMemo(); break;
      case 'search-pick': pickDate(el.dataset.date); state.modal = null; renderAll(); break;
      case 'export-json': doExport(); break;
      case 'import-json': document.getElementById('importFile')?.click(); break;
      case 'install': toast("Safari 공유 버튼 → '홈 화면에 추가'", 'share'); break;
      default: break;
    }
    if (el.dataset.act.startsWith('sel-')) {
      if (act === 'sel-cancel') { state.selMode = false; state.selIds = new Set(); renderAll(); }
      else if (act === 'sel-tomorrow') moveSelected(toKey(addDays(parseKey(state.selDate), 1)));
      else if (act === 'sel-move') moveSelected(state.moveDate || toKey(addDays(parseKey(state.selDate), 1)));
    }
  });

  // push / supabase actions need async handlers
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'push-on') { await enablePush(); }
    else if (act === 'push-off') { await disablePush(); }
    else if (act === 'push-test') { await testPush(); }
    else if (act === 'sb-save') { saveSupabase(); }
  });

  function copyText(id, el) {
    const t = state.todos.find(x => x.id === id);
    if (!t) return;
    const done = () => {
      el.classList.add('done');
      el.innerHTML = icon('check', 14, 2.6);
      setTimeout(() => { el.classList.remove('done'); el.innerHTML = icon('copy', 14, 1.8); }, 1400);
      toast('복사했어요', 'copy');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t.text).then(done).catch(() => fallbackCopy(t.text, done));
    } else fallbackCopy(t.text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (_) { }
    ta.remove();
  }

  /* keyboard: 매일 고정 입력행·수정 Enter/Escape, Esc closes sheet */
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t || t.id !== 'pinNewText') return;
    state.pinDraft = readPinElText(t);
    const wrap = document.getElementById('pinNew');
    if (wrap) wrap.classList.toggle('is-blank', !state.pinDraft);
  });

  document.addEventListener('keydown', e => {
    const t = e.target;
    if (t && t.id === 'pinNewText') {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); addPinItem(); }
      else if (e.key === 'Escape') { e.preventDefault(); closePinAdd(); }
      return;
    }
    if (t && t.dataset && t.dataset.pinedit) {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); commitPinEdit(); }
      else if (e.key === 'Escape') { e.preventDefault(); cancelPinEdit(); }
      return;
    }
    if (e.key === 'Escape' && state.modal) closeModal();
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openModal('search'); }
  });

  /* ───────────── boot ───────────── */
  /* 화면을 떠나거나 앱이 가려지면 마이크 세션을 확실히 끊는다 */
  window.addEventListener('pagehide', () => { micClear(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && (state.mic.on || recog)) {
      micClear();
      if (state.addOpen) renderList();
    }
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { });
    });
  }
  renderAll();
  setInterval(tick, 20000);
  setTimeout(tick, 1200);
  if (state.pushSub && sbReady()) setTimeout(() => flushPendingJobs(), 2500);
})();
