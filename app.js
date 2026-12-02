/* ==========================================================================
 * app.js · 개운록 開運錄 UI · 라우터 · 저장소
 * ========================================================================== */
(function () {
  'use strict';

  var S = window.SajuEngine;
  var I = window.Interpretation;
  var G = window.GaewunEngine;
  var AD = window.AdAdapter;

  /* ---------------- 저장소 ---------------- */
  var K = { profiles: 'gaewunrok:v1:profiles', current: 'gaewunrok:v1:current', settings: 'gaewunrok:v1:settings', missions: 'gaewunrok:v1:missions' };

  function lsGet(k, d) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  var savedSettings = lsGet(K.settings, {});
  /* 이전 버전에 저장된 AI 키·중계 서버 값은 더 이상 쓰지 않으므로 기기에서 지운다 */
  var hadAiKeys = ['provider', 'apiKey', 'relayUrl', 'model'].some(function (k) { return k in savedSettings; });
  ['provider', 'apiKey', 'relayUrl', 'model'].forEach(function (k) { delete savedSettings[k]; });
  var db = {
    profiles: lsGet(K.profiles, []),
    current: lsGet(K.current, null),
    settings: Object.assign({ adsenseClient: '', adsenseSlot: '', coupangId: '', houseAd: true }, savedSettings)
  };
  if (hadAiKeys) { try { localStorage.setItem(K.settings, JSON.stringify(db.settings)); } catch (e) { } }

  function saveProfiles() { lsSet(K.profiles, db.profiles); }
  function saveSettings() { lsSet(K.settings, db.settings); }

  function currentProfile() {
    var p = db.profiles.filter(function (x) { return x.id === db.current; })[0];
    if (!p && db.profiles.length) { p = db.profiles[0]; db.current = p.id; lsSet(K.current, db.current); }
    return p || null;
  }

  var cache = {};
  function analyze(profile) {
    if (!profile) return null;
    var sig = JSON.stringify([profile.calendar, profile.year, profile.month, profile.day, profile.leap, profile.hour, profile.minute, profile.timeUnknown, profile.hourRule, profile.longitudeAdjust, profile.gender]);
    if (cache[profile.id] && cache[profile.id].sig === sig) return cache[profile.id].data;
    var data = S.analyze({
      name: profile.name, gender: profile.gender, calendar: profile.calendar, leap: !!profile.leap,
      year: profile.year, month: profile.month, day: profile.day,
      hour: profile.hour, minute: profile.minute, timeUnknown: !!profile.timeUnknown,
      hourRule: profile.hourRule || 'jo', longitudeAdjust: profile.longitudeAdjust !== false
    });
    cache[profile.id] = { sig: sig, data: data };
    return data;
  }

  function currentAnalysis() { return analyze(currentProfile()); }

  /* ---------------- 유틸 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function uid() { return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36); }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2400);
  }

  /* 목적격 조사: '정통사주를' / '맞춤 개운법을' */
  function objParticle(word) {
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return word + '을(를)';
    return word + ((c - 0xAC00) % 28 ? '을' : '를');
  }

  /* 사주를 아직 입력하지 않은 상태에서 메뉴(온보딩 카드·탭바)를 누르면
   * 같은 안내로 입력 폼까지 데려간다: 폼으로 스크롤, 첫 입력칸 하이라이트, 안내 토스트.
   * 첫 입력칸에 직접 focus()를 주면 iOS에서 키보드가 올라와 안내 토스트를 가리므로
   * 폼 카드에 포커스를 두고 입력칸에는 테두리 하이라이트만 준다(키보드는 사용자가 열 때). */
  var TAB_GUIDE = { chart: '정통사주', fortune: '신년운세', gaewun: '맞춤 개운법', compat: '궁합·택일' };
  var formFlashTimer;
  function guideToForm(menuName) {
    menuName = menuName || '이 메뉴';
    toast('먼저 사주를 입력하면 ' + objParticle(menuName) + ' 바로 볼 수 있어요');
    var card = document.querySelector('.form-card');
    if (!card) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
    catch (e) { card.scrollIntoView(); }
    card.classList.remove('form-flash');
    void card.offsetWidth; /* 애니메이션 재시작 */
    card.classList.add('form-flash');
    if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '-1');
    try { card.focus({ preventScroll: true }); } catch (e2) { }
    var first = card.querySelector('input[name="name"]') || card.querySelector('.input, select');
    if (first) first.classList.add('field-hint');
    clearTimeout(formFlashTimer);
    formFlashTimer = setTimeout(function () {
      card.classList.remove('form-flash');
      if (first) first.classList.remove('field-hint');
    }, 2200);
  }

  function openSheet(html) {
    var s = document.getElementById('sheet'), b = document.getElementById('sheetBackdrop');
    s.innerHTML = '<div class="sheet-handle"></div>' + html;
    s.hidden = false; b.hidden = false;
    s.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    document.getElementById('sheet').hidden = true;
    document.getElementById('sheetBackdrop').hidden = true;
    document.body.style.overflow = '';
  }

  var gradSeq = 0;
  function ring(score, label, small) {
    var r = 52, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, score)) / 100);
    var gid = 'rg' + (++gradSeq);
    return '<div class="score-ring' + (small ? ' sm' : '') + '">' +
      '<svg viewBox="0 0 118 118" width="100%" height="100%">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f0d59a"/><stop offset="1" stop-color="#b08c46"/></linearGradient></defs>' +
      '<circle cx="59" cy="59" r="' + r + '" fill="none" stroke="rgba(255,255,255,.075)" stroke-width="7"/>' +
      '<circle cx="59" cy="59" r="' + r + '" fill="none" stroke="url(#' + gid + ')" stroke-width="7" stroke-linecap="round" ' +
      'stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
      '<div class="num"><b>' + score + '</b><span>' + esc(label) + '</span></div></div>';
  }

  function metric(label, val, color) {
    return '<div class="metric"><div class="m-top"><span>' + label + '</span></div>' +
      '<div class="m-val">' + val + '</div>' +
      '<div class="track"><div class="fill" style="width:' + val + '%;background:' + (color || 'linear-gradient(90deg,#8f6d2f,#f0d59a)') + '"></div></div></div>';
  }

  function elemBars(a) {
    var out = '<div class="elem-bars">';
    S.ELEM.forEach(function (name, i) {
      var pct = a.element.pct[i];
      out += '<div class="ebar"><span class="ename el-' + i + '">' + S.ELEM_HANJA[i] + '</span>' +
        '<div class="track"><div class="fill" style="width:' + Math.min(100, pct * 2.6) + '%;background:' + S.ELEM_COLOR[i] + ';opacity:.9"></div></div>' +
        '<span class="pct">' + pct + '%</span></div>';
    });
    return out + '</div>';
  }

  function pillarsTable(a, compact) {
    var P = a.pillars;
    var cols = [['year', '년주'], ['month', '월주'], ['day', '일주'], ['hour', '시주']];
    var html = '<div class="chart-table">';
    html += '<div class="ct-head"></div>';
    cols.forEach(function (c) { html += '<div class="ct-head">' + c[1] + '</div>'; });
    /* 천간 */
    html += '<div class="ct-rowlabel">天干</div>';
    cols.forEach(function (c) {
      var p = P[c[0]], unknown = c[0] === 'hour' && a.timeUnknown;
      if (unknown) { html += '<div class="ct-cell"><span class="gan dim">?</span><span class="gan-ko">시간 모름</span></div>'; return; }
      var ss = a.sipsung[c[0]].gan;
      html += '<div class="ct-cell' + (c[0] === 'day' ? ' day-pillar' : '') + '">' +
        '<span class="ss-small">' + (ss === '일간' ? '日主' : ss) + '</span>' +
        '<span class="gan el-' + S.GAN_ELEM[p.stem] + '">' + S.GAN[p.stem] + '</span>' +
        '<span class="gan-ko">' + S.GAN_KO[p.stem] + '</span></div>';
    });
    /* 지지 */
    html += '<div class="ct-rowlabel">地支</div>';
    cols.forEach(function (c) {
      var p = P[c[0]], unknown = c[0] === 'hour' && a.timeUnknown;
      if (unknown) { html += '<div class="ct-cell"><span class="zhi dim">?</span><span class="zhi-ko">·</span></div>'; return; }
      html += '<div class="ct-cell' + (c[0] === 'day' ? ' day-pillar' : '') + '">' +
        '<span class="ss-small">' + a.sipsung[c[0]].zhi[0] + '</span>' +
        '<span class="zhi el-' + S.ZHI_ELEM[p.branch] + '">' + S.ZHI[p.branch] + '</span>' +
        '<span class="zhi-ko">' + S.ZHI_KO[p.branch] + '·' + S.ZHI_ANIMAL[p.branch] + '</span></div>';
    });
    /* 지장간 */
    html += '<div class="ct-rowlabel">藏干</div>';
    cols.forEach(function (c) {
      var p = P[c[0]], unknown = c[0] === 'hour' && a.timeUnknown;
      if (unknown) { html += '<div class="ct-cell"><span class="hidden-stems">·</span></div>'; return; }
      html += '<div class="ct-cell"><span class="hidden-stems">' + S.HIDDEN[p.branch].map(function (h) { return S.GAN[h]; }).join(' ') + '</span></div>';
    });
    /* 12운성 */
    html += '<div class="ct-rowlabel">12運星</div>';
    cols.forEach(function (c) {
      var unknown = c[0] === 'hour' && a.timeUnknown;
      html += '<div class="ct-cell"><span class="twelve-small">' + (unknown ? '·' : a.sipsung[c[0]].twelve) + '</span></div>';
    });
    html += '</div>';
    return html;
  }

  function profileLabel(p) {
    var cal = p.calendar === 'lunar' ? '음력' : '양력';
    var leap = p.leap ? '(윤)' : '';
    var t = p.timeUnknown ? '시간 모름' : pad(p.hour) + ':' + pad(p.minute);
    return cal + leap + ' ' + p.year + '.' + pad(p.month) + '.' + pad(p.day) + ' ' + t;
  }

  /* ---------------- 라우터 ---------------- */
  /* 신년운세 기준 연도
   * 11월부터는 다음 해(정미년 등)를 기본으로 보여 준다. "한 달 먼저 대비"가 이 앱의 신년운세 콘셉트다.
   * 1~10월에는 그 해가 이미 진행 중이므로 올해를 기본으로 둔다. */
  function defaultFortuneYear() {
    var d = new Date();
    return d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear();
  }
  function yearGanZhi(y) {
    var idx = (((y - 4) % 60) + 60) % 60;
    return { idx: idx, ko: S.ganZhiKo(idx), hanja: S.GAN[idx % 10] + S.ZHI[idx % 12] };
  }

  var state = {
    screen: 'home', chartTab: 'wonguk', fortuneTab: 'today', year: defaultFortuneYear(),
    compatMode: 'compat', compatId: null, compatNew: null, compatForm: false, taekilPurpose: 'contract',
    monthSel: null, rxFilter: 'all'
  };

  var TABS = ['chart', 'fortune', 'gaewun', 'compat', 'vault'];

  function routeFromHash() {
    var h = (location.hash || '#/home').replace('#/', '');
    var parts = h.split('/');
    var scr = parts[0] || 'home';
    if (['home', 'dashboard', 'chart', 'fortune', 'gaewun', 'compat', 'vault', 'new', 'edit'].indexOf(scr) < 0) scr = 'home';
    state.screen = scr;
    if (scr === 'fortune' && parts[1]) state.fortuneTab = parts[1] === 'year' ? 'year' : 'today';
    if (scr === 'edit' && parts[1]) state.editId = parts[1];
  }

  function go(screen, sub) {
    var h = '#/' + screen + (sub ? '/' + sub : '');
    if (location.hash === h) render(); else location.hash = h;
  }

  window.addEventListener('hashchange', function () { routeFromHash(); render(); window.scrollTo(0, 0); });

  /* ---------------- 헤더/탭 ---------------- */
  function updateChrome() {
    var p = currentProfile();
    var a = p ? analyze(p) : null;
    document.getElementById('chipName').textContent = p ? (p.name || '이름 없음') : '사주 입력';
    var dot = document.getElementById('chipDot');
    if (a) { dot.style.background = S.ELEM_COLOR[a.dayElem]; dot.style.boxShadow = '0 0 8px ' + S.ELEM_COLOR[a.dayElem]; }
    else { dot.style.background = 'var(--gold)'; dot.style.boxShadow = '0 0 8px var(--gold)'; }
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      /* 메인(#/home)·대시보드(#/dashboard)는 탭바 다섯 개 중 어디에도 속하지 않으므로 어떤 탭도 억지로 켜지 않는다 */
      t.classList.toggle('active', t.dataset.tab === state.screen);
    });
  }

  /* ---------------- 화면: 메인 ---------------- */
  /* 메인(#/home)은 저장된 사주가 있어도 '누구나 사주를 입력할 수 있는 원래 화면'을 그대로 보여 준다.
   * 왼쪽 위 로고를 누르면 언제나 여기로 돌아온다. 개인의 오늘 운세는 #/dashboard 로 분리했다. */
  function screenHome() {
    var p = currentProfile();
    var html = '';
    html += heroHtml();
    if (p) html += savedBar(p);
    html += '<section class="section"><div class="card form-card">' +
      '<div class="section-head" style="margin-bottom:14px"><h2 class="section-title">사주 입력</h2><span class="section-sub">약 30초</span></div>' +
      formHtml({}) +
      '</div></section>';
    /* 사주를 입력하기 전에는 각 메뉴를 열 수 없으므로 누르면 입력 폼으로 안내하고,
     * 저장된 사주가 있으면 지금 보고 있는 사주 기준으로 해당 메뉴를 바로 연다. */
    html += '<section class="section"><div class="feature-grid">' +
      (p
        ? featureBtn('☰', '정통사주', '원국·십성·용신·대운', 'chart') +
          featureBtn('✦', '신년운세', yearLabel(), 'fortune', 'year') +
          featureBtn('✧', '맞춤 개운법', '오늘의 처방', 'gaewun') +
          featureBtn('♡', '궁합·택일', '인연과 길일', 'compat')
        : onboardCard('☰', '정통사주', '원국·십성·12운성·신살·대운') +
          onboardCard('✦', '신년운세', '2027 정미년 월별 흐름') +
          onboardCard('✧', '맞춤 개운법', '용신 기반 5대 처방') +
          onboardCard('♡', '궁합·택일', '인연 분석과 길일 Top 5')) +
      '</div></section>';
    html += '<p class="footer-note">입력한 정보는 이 기기(브라우저 저장소)에만 저장되며 외부로 전송되지 않습니다.<br>사주는 참고의 지혜이며, 결정은 언제나 당신의 몫입니다.</p>';
    return html;
  }

  function heroHtml() {
    return '<section class="hero">' +
      '<div class="hero-seal">命</div>' +
      '<h1>내 사주의 결을 알고<br><em>운을 여는 방법</em>까지</h1>' +
      '<p class="lead">정통 만세력으로 사주팔자를 세우고, 신년운세·오늘의 운세·궁합·택일부터 내 사주에만 맞춘 <b class="gold-text">개운법</b>까지 처방합니다.</p>' +
      '<div class="hero-tags">' +
      '<span class="badge">24절기 만세력</span><span class="badge">음력·윤달</span><span class="badge">시주 보정</span><span class="badge gold">정밀 개운법</span>' +
      '</div></section>';
  }

  /* 저장된 사주가 있을 때만 메인 상단에 놓는 '저장된 사주로 바로 보기' 바 */
  function savedBar(p) {
    var a = analyze(p);
    var html = '<section class="section" style="margin-top:-6px;margin-bottom:20px"><div class="saved-bar">' +
      '<div class="saved-top">' +
      '<span class="saved-pav el-' + a.dayElem + ' elbg-' + a.dayElem + '" aria-hidden="true">' + S.GAN[a.dayStem] + '</span>' +
      '<span class="saved-info"><span class="saved-kicker">저장된 사주</span>' +
      '<strong>' + esc(p.name || '이름 없음') + '</strong>' +
      '<span class="saved-meta">' + a.pillarText.day + '일생 · ' + profileLabel(p) + '</span></span></div>' +
      '<button class="btn primary block sm" type="button" data-act="go" data-screen="dashboard">내 사주 대시보드 열기 →</button>' +
      '</div>';
    if (db.profiles.length > 1) {
      html += '<div class="saved-chips">' + db.profiles.map(function (x) {
        var xa = analyze(x);
        return '<button type="button" class="saved-chip' + (x.id === db.current ? ' on' : '') + '" data-act="switchDash" data-id="' + x.id + '">' +
          '<span class="saved-chip-el el-' + xa.dayElem + '" aria-hidden="true">' + S.GAN[xa.dayStem] + '</span>' + esc(x.name || '이름 없음') + '</button>';
      }).join('') + '</div>';
    }
    return html + '</section>';
  }

  /* ---------------- 화면: 내 사주 대시보드 (#/dashboard) ---------------- */
  /* 개인별 화면: 오늘 운세·개운 미션·신년운세 프로모·4개 타일·내 사주 요약 */
  function screenDashboard() {
    var p = currentProfile();
    if (!p) {
      return '<section class="section"><p class="eyebrow">내 사주</p><h1 style="font-size:22px;margin:5px 0 12px">아직 저장된 사주가 없습니다</h1></section>' +
        '<div class="card"><p class="small muted">사주를 입력하면 오늘의 운세와 개운 미션을 이 화면에서 볼 수 있습니다.</p>' +
        '<button class="btn primary block" data-act="go" data-screen="home" style="margin-top:12px">사주 입력하러 가기</button></div>';
    }
    var a = analyze(p);
    var f = S.dayFortune(a, new Date());
    var sum = I.summary(a);
    var gs = G.summary(a);
    var missions = loadMissions(p, a);
    var done = missions.items.filter(function (m) { return m.done; }).length;

    var html = '';
    html += '<section class="section"><div class="section-head" style="align-items:flex-start;margin-bottom:0">' +
      '<div><p class="eyebrow">' + f.dateText + '</p>' +
      '<h1 style="font-size:22px;margin:6px 0 0">' + esc(p.name || '당신') + '님의 오늘</h1></div>' +
      '<button class="tiny dim" type="button" data-act="go" data-screen="home" aria-label="메인 화면으로">메인 ⌂</button></div>' +
      '<p class="small dim" style="margin:6px 2px 0">' + a.pillarText.year + ' ' + a.pillarText.month + ' ' + a.pillarText.day + ' ' + a.pillarText.hour +
      ' · ' + a.gyeok.name + ' · 용신 ' + S.ELEM[a.yong.yongsin] + '</p></section>';

    html += '<section class="card gold" style="margin-bottom:12px">' +
      '<div style="display:flex;gap:16px;align-items:center">' +
      ring(f.score, '오늘', true) +
      '<div style="flex:1;min-width:0">' +
      '<div class="tiny dim">' + f.ganZhi + '일 · ' + f.sipsung + '</div>' +
      '<div style="font-size:14.5px;font-weight:600;margin:3px 0 6px">' + dayHeadline(f) + '</div>' +
      '<div class="badges"><span class="badge gold">' + gs.fillName + ' 채우기</span><span class="badge">' + f.lucky.colors[0] + '</span><span class="badge">' + f.lucky.directions[0] + '</span></div>' +
      '</div></div>' +
      '<div class="divider"></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
      '<span class="small muted">오늘의 개운 미션 ' + done + '/' + missions.items.length + '</span>' +
      '<button class="btn sm" data-act="go" data-screen="gaewun">개운법 열기</button></div>' +
      '</section>';

    /* 2027 정미년 미리 보기: 9월부터 다음 해 신년운세를 "한 달 먼저" 콘셉트로 띄운다 */
    var promo = newYearPromo();
    if (promo) {
      html += '<section class="section"><button class="promo" data-act="go" data-screen="fortune" data-sub="year">' +
        '<span class="promo-top"><span class="promo-year">' + promo.year + ' ' + promo.g.ko + '년</span>' +
        '<span class="promo-tag">한 달 먼저</span></span>' +
        '<strong class="promo-title">' + promo.year + ' ' + promo.g.ko + '년, 남들보다 한 달 먼저 준비하는 신년운세</strong>' +
        '<span class="promo-sub">입춘(' + promo.year + '.2.4) 전에 월별 흐름과 세운을 미리 확인하세요</span>' +
        '<span class="promo-go">신년운세 열기 →</span></button></section>';
    }

    html += '<section class="section"><div class="feature-grid">' +
      featureBtn('☰', '정통사주', '원국·십성·용신·대운', 'chart') +
      featureBtn('✦', '신년운세', yearLabel(), 'fortune', 'year') +
      featureBtn('✧', '맞춤 개운법', '오늘의 처방', 'gaewun') +
      featureBtn('♡', '궁합·택일', '인연과 길일', 'compat') +
      '</div></section>';

    html += '<section class="section"><div class="section-head"><h2 class="section-title">내 사주 요약</h2>' +
      '<button class="tiny dim" data-act="go" data-screen="chart">자세히 →</button></div>' +
      '<div class="card">' + pillarsTable(a) +
      '<div class="badges" style="margin-top:12px">' +
      '<span class="badge gold">' + a.gyeok.name + '</span>' +
      '<span class="badge">' + a.strength.level + ' ' + a.strength.ratio + '</span>' +
      '<span class="badge green">용신 ' + S.ELEM[a.yong.yongsin] + '</span>' +
      '<span class="badge blue">희신 ' + S.ELEM[a.yong.huisin] + '</span>' +
      '<span class="badge red">기신 ' + S.ELEM[a.yong.gisin] + '</span>' +
      '</div></div></section>';

    if (db.profiles.length > 1) {
      html += '<section class="section"><div class="section-head"><h2 class="section-title">프로필</h2></div>' +
        db.profiles.map(profileRow).join('') + '</section>';
    }

    html += '<p class="footer-note">사주는 참고의 지혜입니다. 결정은 언제나 당신의 몫입니다.</p>';
    return html;
  }

  function dayHeadline(f) {
    if (f.score >= 85) return '흐름이 좋은 하루, 미뤄 둔 일을 시작하기 좋습니다';
    if (f.score >= 72) return '무난하게 풀리는 하루, 루틴을 지키면 이득';
    if (f.score >= 60) return '평범한 하루, 작은 결정에 집중하세요';
    if (f.score >= 45) return '기운이 흐트러지기 쉬운 하루, 무리하지 마세요';
    return '쉬어 가는 게 이로운 하루, 확인과 정리에 집중';
  }
  function yearLabel() {
    var y = defaultFortuneYear(), g = yearGanZhi(y);
    return y + ' ' + g.ko + '년 · 한 달 먼저';
  }

  function featureBtn(icon, title, sub, screen, tab) {
    return '<button type="button" class="feature" data-act="go" data-screen="' + screen + '"' + (tab ? ' data-sub="' + tab + '"' : '') + '>' +
      '<div class="fi">' + icon + '</div><strong>' + title + '</strong><span>' + sub + '</span></button>';
  }

  /* 9월 이후에만 다음 해 신년운세 배너를 띄운다 (입춘 전 한 달 먼저 대비 콘셉트) */
  function newYearPromo() {
    var d = new Date();
    if (d.getMonth() < 8) return null;
    var y = d.getFullYear() + 1;
    return { year: y, g: yearGanZhi(y) };
  }

  function profileRow(p) {
    var a = analyze(p);
    return '<div class="profile-row' + (p.id === db.current ? ' on' : '') + '">' +
      '<div class="pav el-' + a.dayElem + ' elbg-' + a.dayElem + '">' + S.GAN[a.dayStem] + '</div>' +
      '<div class="pinfo" data-act="switch" data-id="' + p.id + '">' +
      '<div class="pname">' + esc(p.name || '이름 없음') + (p.id === db.current ? '<span class="badge gold" style="padding:1px 6px;font-size:9.5px">현재</span>' : '') + '</div>' +
      '<div class="pmeta">' + profileLabel(p) + ' · ' + a.pillarText.day + '일</div></div>' +
      '<button class="icon-btn" data-act="editProfile" data-id="' + p.id + '" aria-label="수정">✎</button>' +
      '<button class="icon-btn" data-act="delProfile" data-id="' + p.id + '" aria-label="삭제">✕</button>' +
      '</div>';
  }

  /* ---------------- 화면: 온보딩 + 사주 입력 ---------------- */
  /* 온보딩 카드: 눌러도 되돌아오지 않게, 입력 폼으로 안내하는 버튼 */
  function onboardCard(icon, title, sub) {
    return '<button type="button" class="feature" data-act="onboardFeature" data-menu="' + title + '">' +
      '<div class="fi">' + icon + '</div><strong>' + title + '</strong><span>' + sub + '</span></button>';
  }

  function opt(v, label, sel) { return '<option value="' + v + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + label + '</option>'; }

  /* 연도 옵션
   * iOS Safari의 네이티브 <select> 피커는 '선택된 항목'이 있는 자리에서 열린다.
   * 그래서 자리표시자('연도 선택')를 맨 위(1900년 앞)에 두면 피커가 1900년에서 열려
   * 100여 칸을 스크롤해야 했다. 기본값은 비워 두되(자동 계산 없음), 자리표시자를
   * 2000년 바로 앞에 배치해 피커가 열리면 2000년이 한 칸 아래에 보이게 한다.
   * 연도는 1900~2050 오름차순 그대로 유지한다. */
  var YEAR_FROM = 1900, YEAR_TO = 2050, YEAR_ANCHOR = 2000;
  function yearOptions(sel) {
    var html = '', y;
    for (y = YEAR_FROM; y < YEAR_ANCHOR; y++) html += opt(y, y + '년', sel);
    html += opt('', '연도 선택', sel);
    for (y = YEAR_ANCHOR; y <= YEAR_TO; y++) html += opt(y, y + '년', sel);
    return html;
  }

  function formHtml(p, opts) {
    p = p || {};
    opts = opts || {};
    var nowY = new Date().getFullYear();
    var years = yearOptions(p.year != null ? p.year : '');
    var months = opt('', '선택', p.month != null ? p.month : ''), days = opt('', '선택', p.day != null ? p.day : '');
    for (var m = 1; m <= 12; m++) months += opt(m, m + '월', p.month);
    for (var d = 1; d <= 31; d++) days += opt(d, d + '일', p.day);
    var hours = '', mins = '';
    hours += opt('', '모름', p.timeUnknown ? '' : (p.hour != null ? p.hour : ''));
    for (var h = 0; h < 24; h++) hours += opt(h, pad(h) + '시', p.timeUnknown ? '' : p.hour);
    for (var mi = 0; mi < 60; mi += 1) mins += opt(mi, pad(mi) + '분', p.minute);

    /* 하단 버튼: 저장을 눈에 띄게
     * - 새 사주(내 정보·다른 사람): '저장하고 사주 보기' + '저장만 하기'
     * - 수정: '수정 저장'
     * - 궁합 상대 입력: '저장하고 궁합 보기' + '저장 없이 궁합 보기' */
    var actionBtns;
    if (opts.context === 'compatNew') {
      actionBtns = '<div class="btn-row">' +
        '<button class="btn primary" type="button" data-act="compatSaveSubmit">저장하고 궁합 보기</button>' +
        '<button class="btn ghost" type="button" data-act="compatDraftView">저장 없이 궁합 보기</button></div>';
    } else if (p.id) {
      actionBtns = '<button class="btn primary block" type="submit" data-act="submitForm">' + (opts.submitLabel || '수정 저장') + '</button>';
    } else {
      actionBtns = '<button class="btn primary block" type="submit" data-act="submitForm">' + (opts.submitLabel || '저장하고 사주 보기') + '</button>' +
        '<button class="btn block" type="button" data-act="saveOnly" style="margin-top:9px">저장만 하기</button>';
    }

    return '<form id="sajuForm" autocomplete="off"' + (opts.context ? ' data-context="' + opts.context + '"' : '') + '>' +
      '<div class="form-row"><div class="form-label"><span>이름 · 별칭</span><span>선택</span></div>' +
      '<input class="input" name="name" type="text" maxlength="20" placeholder="예: 홍길동 (선택)" value="' + esc(p.name || '') + '"></div>' +

      '<div class="form-row"><div class="form-label"><span>성별</span></div>' +
      '<div class="seg" data-seg="gender">' +
      '<button type="button" data-val="female" class="' + (p.gender === 'female' ? 'on' : '') + '">여성</button>' +
      '<button type="button" data-val="male" class="' + (p.gender === 'male' ? 'on' : '') + '">남성</button>' +
      '</div></div>' +

      '<div class="form-row"><div class="form-label"><span>달력</span></div>' +
      '<div class="seg" data-seg="calendar">' +
      '<button type="button" data-val="solar" class="' + (p.calendar !== 'lunar' ? 'on' : '') + '">양력</button>' +
      '<button type="button" data-val="lunar" class="' + (p.calendar === 'lunar' ? 'on' : '') + '">음력</button>' +
      '</div></div>' +

      '<div class="form-row" id="leapRow" style="display:' + (p.calendar === 'lunar' ? 'block' : 'none') + '">' +
      '<label class="check-line"><input type="checkbox" name="leap" ' + (p.leap ? 'checked' : '') + '> 윤달입니다</label></div>' +

      '<div class="form-row"><div class="form-label"><span>생년월일</span></div>' +
      '<div class="date-row">' +
      '<select class="select" name="year" aria-label="년">' + years + '</select>' +
      '<select class="select" name="month" aria-label="월">' + months + '</select>' +
      '<select class="select" name="day" aria-label="일">' + days + '</select>' +
      '</div></div>' +

      '<div class="form-row"><div class="form-label"><span>태어난 시각</span><span>모르면 비워 두세요</span></div>' +
      '<div class="date-row two">' +
      '<select class="select" name="hour" aria-label="시">' + hours + '</select>' +
      '<select class="select" name="minute" aria-label="분">' + mins + '</select>' +
      '</div></div>' +

      '<div class="form-row"><button type="button" class="adv-toggle" data-act="toggleAdv">' +
      '<span>고급 설정 (자시·경도 보정)</span><span>⌄</span></button>' +
      '<div class="adv" id="advBox">' +
      '<div class="form-label"><span>자시 처리</span></div>' +
      '<div class="seg" data-seg="hourRule" style="margin-bottom:12px">' +
      '<button type="button" data-val="jo" class="' + ((p.hourRule || 'jo') === 'jo' ? 'on' : '') + '">조자시(23시부터 다음날)</button>' +
      '<button type="button" data-val="ya" class="' + (p.hourRule === 'ya' ? 'on' : '') + '">야자시(그날로 계산)</button>' +
      '</div>' +
      '<label class="check-line"><input type="checkbox" name="longitudeAdjust" ' + (p.longitudeAdjust !== false ? 'checked' : '') + '> 한국 경도 보정 (-30분) 적용</label>' +
      '<p class="tiny dim" style="margin:2px 0 0">한국 표준시는 동경 135° 기준이라 실제 태양시보다 30분 빠릅니다. 정통 만세력은 실제 태양시로 시주를 잡습니다.</p>' +
      '</div></div>' +

      '<div class="form-row" style="margin-top:16px">' + actionBtns + '</div>' +
      '</form>';
  }

  /* ---------------- 화면: 정통사주 ---------------- */
  function screenChart() {
    var p = currentProfile();
    if (!p) return screenHome();
    var a = analyze(p);
    var tabs = [['wonguk', '원국'], ['sung', '성격'], ['jae', '재물'], ['jik', '직업'], ['yeon', '연애'], ['geon', '건강'], ['dae', '대운']];
    var html = '';
    html += '<section class="section">' +
      '<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px">' +
      '<div><p class="eyebrow">정통사주</p><h1 style="font-size:22px;margin:5px 0 3px">' + esc(p.name || '당신') + '</h1>' +
      '<p class="small dim">' + esc(profileLabel(p)) + ' · 음력 ' + (a.lunar.leap ? '윤' : '') + a.lunar.month + '.' + a.lunar.day + '</p></div>' +
      '<button class="btn sm ghost" data-act="editProfile" data-id="' + p.id + '">수정</button></div></section>';

    html += '<section class="card" style="margin-bottom:12px">' + pillarsTable(a) +
      '<div class="badges" style="margin-top:12px">' +
      '<span class="badge gold">' + a.gyeok.name + '</span>' +
      '<span class="badge">' + a.strength.level + ' ' + a.strength.ratio + '</span>' +
      '<span class="badge">' + a.monthJeol + ' ' + a.monthJeolTime + ' 이후</span>' +
      '</div></section>';

    html += '<div class="pill-row">' + tabs.map(function (t) {
      return '<button class="pill' + (state.chartTab === t[0] ? ' on' : '') + '" data-act="chartTab" data-val="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';

    if (state.chartTab === 'wonguk') {
      html += '<section class="card"><div class="card-title"><span class="ico">◍</span>오행 분포</div>' +
        elemBars(a) +
        '<p class="small muted" style="margin-top:12px">가장 강한 기운은 <b class="gold-text">' + S.ELEM[a.element.max] + '</b>(' + a.element.pct[a.element.max] + '%), 가장 약한 기운은 <b class="gold-text">' + S.ELEM[a.element.min] + '</b>(' + a.element.pct[a.element.min] + '%)입니다. ' +
        (a.element.missing.length ? S.ELEM[a.element.min] + ' 기운이 거의 없어 이 기운을 채우는 것이 개운의 출발점입니다.' : '오행이 비교적 고르게 퍼져 있습니다.') + '</p>' +
        '<div class="divider"></div>' +
        '<div class="kv-list">' +
        kv('일간', S.GAN[a.dayStem] + ' ' + S.ELEM[a.dayElem] + ' (' + S.GAN_KO[a.dayStem] + ')') +
        kv('신강/신약', a.strength.level + ' · ' + a.strength.ratio + '점 (월령 ' + a.strength.deukryeong + ')') +
        kv('격국', a.gyeok.name + ' · 월지 본기 ' + a.gyeok.mainSipsung) +
        kv('용신', I.YONGSIN_STRATEGY[a.yong.yongsin].split(' · ')[0]) +
        kv('희신 / 기신', S.ELEM[a.yong.huisin] + ' / ' + S.ELEM[a.yong.gisin]) +
        kv('계절', a.yong.season.name + ' · ' + a.yong.season.mood) +
        '</div></section>';

      html += '<section class="card"><div class="card-title"><span class="ico">✦</span>용신 처방</div>' +
        '<p class="small muted">' + a.yong.notes.join(' ') + '</p>' +
        '<div class="badges" style="margin-top:10px">' + a.yong.scores.map(function (v, i) {
          return '<span class="badge ' + (i === a.yong.yongsin ? 'gold' : '') + '">' + S.ELEM[i] + ' ' + (v > 0 ? '+' : '') + Math.round(v) + '</span>';
        }).join('') + '</div></section>';

      if (a.sals.length) {
        html += '<section class="card"><div class="card-title"><span class="ico">✧</span>신살</div>' +
          a.sals.map(function (s) {
            return '<div style="padding:9px 0;border-bottom:1px solid var(--line-soft)">' +
              '<div style="display:flex;gap:8px;align-items:center;margin-bottom:3px">' +
              '<span class="badge gold">' + s.name + ' ' + s.hanja + '</span><span class="tiny dim">' + s.where + '</span></div>' +
              '<div class="tiny muted">' + esc(s.note) + '</div></div>';
          }).join('') + '</section>';
      }

      html += '<section class="card"><div class="card-title"><span class="ico">☰</span>십성 분포</div>' +
        '<div class="kv-list">' + Object.keys(a.sipsungCounts).map(function (k) {
          return kv(k, a.sipsungCounts[k] + '개');
        }).join('') + '</div>' +
        '<p class="tiny dim" style="margin-top:10px">천간 3자 + 지지 본기 4자, 총 7글자 기준입니다.</p></section>';
    } else if (state.chartTab === 'sung') {
      html += cardFrom(I.personality(a));
    } else if (state.chartTab === 'jae') {
      html += cardFrom(I.wealth(a));
    } else if (state.chartTab === 'jik') {
      html += cardFrom(I.career(a));
    } else if (state.chartTab === 'yeon') {
      html += cardFrom(I.love(a));
    } else if (state.chartTab === 'geon') {
      html += cardFrom(I.health(a));
    } else if (state.chartTab === 'dae') {
      var d = I.daewoonText(a);
      html += '<section class="card"><div class="card-title"><span class="ico">◷</span>' + d.title + '</div>' +
        d.paragraphs.map(function (t) { return '<p class="small muted">' + t + '</p>'; }).join('') + '</section>';
      html += '<section class="card"><div class="card-title"><span class="ico">◈</span>대운 10주기</div>' +
        '<div class="kv-list">' + a.daewoon.duns.map(function (x) {
          var cur = d.current && d.current.index === x.index;
          return '<div class="kv-row" style="' + (cur ? 'background:rgba(217,181,107,.12);' : '') + '">' +
            '<span class="k">' + x.ganZhi + ' <span class="tiny">' + x.startAge + '~' + x.endAge + '세</span>' + (cur ? ' <span class="badge gold" style="padding:0 5px;font-size:9px">현재</span>' : '') + '</span>' +
            '<span class="v tiny">' + x.sipsung + ' · ' + x.twelve + '<br><span class="dim">' + x.startYear + '~' + x.endYear + '</span></span></div>';
        }).join('') + '</div></section>';
    }

    html += rxSection(a);

    html += '<section class="card" style="margin-top:12px"><div class="card-title"><span class="ico">✦</span>결과 카드</div>' +
      '<p class="small muted">내 사주와 개운 처방을 1080×1350 이미지로 저장합니다. 인스타그램·스토리에 그대로 올릴 수 있는 비율입니다.</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm" data-act="saveCard">결과 카드 저장</button></div></section>';

    return html;
  }

  function kv(k, v) { return '<div class="kv-row"><span class="k">' + k + '</span><span class="v">' + v + '</span></div>'; }

  function cardFrom(sec) {
    var html = '<section class="card"><div class="card-title"><span class="ico">✦</span>' + sec.title + '</div>' +
      sec.paragraphs.map(function (t) { return '<p class="small" style="color:var(--text-2);line-height:1.8;margin-bottom:12px">' + t + '</p>'; }).join('');
    if (sec.strengths) {
      html += '<div class="divider"></div><div class="tiny dim" style="margin-bottom:6px">강점</div><div class="badges">' +
        sec.strengths.map(function (s) { return '<span class="badge green">' + s + '</span>'; }).join('') + '</div>';
    }
    if (sec.pitfalls) {
      html += '<div class="tiny dim" style="margin:12px 0 6px">주의할 점</div><div class="badges">' +
        sec.pitfalls.map(function (s) { return '<span class="badge red">' + s + '</span>'; }).join('') + '</div>';
    }
    if (sec.jobs) {
      html += '<div class="tiny dim" style="margin:12px 0 6px">추천 직업군</div><div class="badges">' +
        sec.jobs.map(function (s) { return '<span class="badge">' + s + '</span>'; }).join('') + '</div>';
    }
    if (sec.advice) html += '<p class="note" style="margin-top:14px">' + sec.advice + '</p>';
    return html + '</section>';
  }

  /* ---------------- 항목별 실전 개운법 (처방) ---------------- */
  function rxSection(a) {
    var groups = G.prescriptions(a);
    var filt = state.rxFilter || 'all';
    var total = groups.reduce(function (n, g) { return n + g.act.length + g.mind.length + g.carry.length; }, 0);
    var html = '<section class="section rx-section">' +
      '<div class="section-head"><h2 class="section-title">항목별 실전 개운법</h2><span class="section-sub">' + total + '가지 처방</span></div>' +
      '<p class="rx-intro">항목마다 <b>① 해야 할 행동</b> · <b>② 가져야 할 마음</b> · <b>③ 지니고 둘 것</b>으로 나눴습니다. 내 사주에 걸린 살과 용신·오행에 맞춰 자동으로 골랐고, 항목을 누르면 그대로 펼쳐집니다.</p>' +
      '<div class="rx-filter">' +
      '<button class="pill' + (filt === 'all' ? ' on' : '') + '" data-act="rxFilter" data-val="all">전체</button>' +
      groups.map(function (g) {
        return '<button class="pill' + (filt === g.key ? ' on' : '') + '" data-act="rxFilter" data-val="' + g.key + '">' + g.icon + ' ' + g.title + '</button>';
      }).join('') + '</div>';

    groups.forEach(function (g, i) {
      var show = filt === 'all' || filt === g.key;
      var open = show && (filt !== 'all' || i === 0);
      html += '<div class="acc rx-group' + (open ? ' open' : '') + '" data-rx-group="' + g.key + '"' + (show ? '' : ' style="display:none"') + '>' +
        '<button class="acc-head" data-act="acc"><span class="ai">' + g.icon + '</span><span class="at">' + g.title + '</span>' +
        '<span class="rx-tag">' + g.tag + '</span><span class="ar">⌄</span></button>' +
        '<p class="acc-lead">' + g.lead + '</p>' +
        '<div class="acc-body">' +
        (g.basis && g.basis.filter(Boolean).length ? '<div class="rx-basis">' + g.basis.filter(Boolean).map(function (b) { return '<span>' + b + '</span>'; }).join('') + '</div>' : '') +
        rxBlock('act', '①', '해야 할 행동', g.act) +
        rxBlock('mind', '②', '가져야 할 마음', g.mind) +
        rxBlock('carry', '③', '지니고 둘 것', g.carry) +
        '</div></div>';
    });
    return html + '</section>';
  }

  function rxBlock(kind, num, label, items) {
    if (!items || !items.length) return '';
    return '<div class="rx-block ' + kind + '">' +
      '<div class="rx-bhead"><span class="rx-num">' + num + '</span>' + label + '<span class="rx-len">' + items.length + '</span></div>' +
      '<ul class="rx-list">' + items.map(function (it) {
        return '<li><b>' + it.t + '</b><span>' + it.w + '</span></li>';
      }).join('') + '</ul></div>';
  }

  /* ---------------- 화면: 운세 ---------------- */
  function screenFortune() {
    var p = currentProfile();
    if (!p) return screenHome();
    var a = analyze(p);
    var html = '';
    html += '<section class="section"><p class="eyebrow">' + (state.fortuneTab === 'year' ? '신년운세' : '운세') + '</p>' +
      '<h1 style="font-size:22px;margin:5px 0 12px">' + esc(p.name || '당신') + '의 흐름</h1>' +
      '<div class="seg" data-seg="fortuneTab" style="max-width:320px">' +
      '<button data-val="today" class="' + (state.fortuneTab === 'today' ? 'on' : '') + '">오늘의 운세</button>' +
      '<button data-val="year" class="' + (state.fortuneTab === 'year' ? 'on' : '') + '">신년운세</button>' +
      '</div></section>';

    if (state.fortuneTab === 'today') html += todayBlock(a, p);
    else html += yearBlock(a, p);
    return html;
  }

  function todayBlock(a, p) {
    var f = S.dayFortune(a, new Date());
    var t = I.dayText(a, f);
    var html = '';
    html += '<section class="card gold"><div class="center" style="margin-bottom:14px">' +
      '<p class="tiny dim" style="letter-spacing:.12em">' + f.dateText + '</p>' +
      '<p style="font-size:12.5px;color:var(--text-2);margin:4px 0 10px">일진 ' + f.ganZhi + ' · ' + f.sipsung + ' · ' + f.twelve + '</p>' +
      ring(f.score, '총운') +
      '<div style="font-family:var(--font-serif);font-size:15px;margin-top:12px;color:var(--gold-2)">' + dayHeadline(f) + '</div></div>' +
      '<div class="metric-grid">' +
      metric('재물', f.money) + metric('애정', f.love) + metric('직장', f.work) + metric('건강', f.health) +
      '</div></section>';

    html += '<section class="card"><div class="card-title"><span class="ico">✦</span>오늘의 풀이</div>' +
      t.paragraphs.map(function (x) { return '<p class="small" style="color:var(--text-2);line-height:1.8;margin-bottom:11px">' + x + '</p>'; }).join('') +
      '</section>';

    html += '<section class="card"><div class="card-title"><span class="ico">✧</span>오늘의 럭키</div>' +
      '<div class="kv-list">' +
      kv('컬러', f.lucky.colors.join(' · ')) +
      kv('숫자', f.lucky.numbers.join(' · ')) +
      kv('방위', f.lucky.directions.join(' · ')) +
      kv('기운', I.YONGSIN_STRATEGY[f.lucky.elem].split(' · ')[0]) +
      kv('피할 시간', f.avoidHour) +
      '</div>' +
      '<p class="tiny dim" style="margin-top:10px">피할 시간은 오늘 일진과 충하는 시진입니다. 이 시간대의 중요한 통화·결제는 미루는 편이 좋습니다.</p></section>';

    var gs = G.summary(a);
    html += '<section class="card"><div class="card-title"><span class="ico">◍</span>오늘의 개운 처방</div>' +
      '<p class="small muted">' + gs.headline + '</p>' +
      '<div class="badges" style="margin-top:10px"><span class="badge gold">' + gs.fillName + ' 채우기</span>' +
      '<span class="badge red">' + gs.drainName + ' 덜기</span></div>' +
      '<button class="btn sm" style="margin-top:12px" data-act="go" data-screen="gaewun">개운법 자세히</button></section>';
    return html;
  }

  function yearBlock(a, p) {
    var nowY = new Date().getFullYear();
    var years = [];
    for (var y = nowY - 1; y <= nowY + 3; y++) years.push(y);
    if (years.indexOf(state.year) < 0) state.year = defaultFortuneYear();
    var yf = I.yearFortune(a, state.year);
    var html = '';

    /* 한 달 먼저 대비: 다음 해 신년운세를 볼 때 입춘 기준을 짚어 준다 */
    if (state.year === nowY + 1) {
      var g = yearGanZhi(state.year);
      html += '<section class="card promo-note" style="margin-bottom:14px">' +
        '<div class="promo-note-top"><span class="promo-tag">한 달 먼저</span><span class="tiny dim">' + state.year + ' ' + g.ko + '년</span></div>' +
        '<p class="small" style="color:var(--text-2);line-height:1.85;margin:8px 0 0">사주에서 ' + state.year + ' ' + g.ko + '년은 1월 1일이 아니라 <b class="gold-text">입춘(' + state.year + '년 2월 4일 10시 46분)</b>부터 시작됩니다. 연말에 미리 흐름을 보고, 1월부터 한 달 먼저 준비해 두면 좋은 달을 놓치지 않습니다.</p></section>';
    }

    html += '<div class="form-row" style="margin-bottom:14px"><select class="select" id="yearSelect" aria-label="연도 선택">' +
      years.map(function (y) {
        var idx = (((y - 4) % 60) + 60) % 60;
        return '<option value="' + y + '"' + (state.year === y ? ' selected' : '') + '>' + y + '년 ' + S.ganZhiKo(idx) + '(' + S.GAN[idx % 10] + S.ZHI[idx % 12] + ')년</option>';
      }).join('') + '</select></div>';

    html += '<section class="card gold"><div class="center" style="margin-bottom:12px">' +
      '<p class="tiny dim" style="letter-spacing:.12em">' + yf.year + '년 ' + yf.ganZhi + '(' + S.ganZhiKo((((yf.year - 4) % 60) + 60) % 60) + ')년의 흐름</p>' +
      '<div style="font-family:var(--font-serif);font-size:15px;color:var(--gold-2);margin:4px 0 10px">' + yf.keyword + '</div>' +
      ring(yf.score, '총운') + '</div>' +
      '<div class="metric-grid">' + metric('재물', yf.money) + metric('직장', yf.work) + metric('연애', yf.love) + metric('건강', yf.health) + '</div>' +
      '</section>';

    html += '<section class="card"><div class="card-title"><span class="ico">✦</span>총평</div>' +
      yf.paragraphs.map(function (x) { return '<p class="small" style="color:var(--text-2);line-height:1.8;margin-bottom:11px">' + x + '</p>'; }).join('') +
      '</section>';

    /* 월별 그래프 */
    html += '<section class="card"><div class="card-title"><span class="ico">◫</span>월별 운세</div>' +
      '<div class="month-chart">' + yf.months.map(function (m) {
        var hgt = Math.max(8, Math.round((m.score - 25) / 75 * 100));
        var cls = m.score >= 72 ? '' : (m.score >= 58 ? ' mid' : ' low');
        return '<div class="mbar' + cls + (state.monthSel === m.month ? ' on' : '') + '" data-act="monthSel" data-val="' + m.month + '">' +
          '<div class="col" style="height:' + hgt + '%"></div><span class="mlb">' + m.month + '</span></div>';
      }).join('') + '</div>' +
      '<p class="tiny dim" style="margin-top:8px">막대를 누르면 그 달의 포인트를 볼 수 있습니다.</p>' +
      (function () {
        var sel = yf.months.filter(function (m) { return m.month === state.monthSel; })[0] || yf.months[new Date().getMonth()];
        return '<div class="divider"></div><div class="tiny dim">' + sel.month + '월 · ' + sel.ganZhi + ' · ' + sel.sipsung + ' · ' + sel.twelve + '</div>' +
          '<div class="small" style="margin-top:6px;color:var(--text-2)">' + sel.point + '</div>' +
          '<p class="tiny" style="margin-top:8px;color:var(--text-3)">' + sel.caution + '</p>' +
          '<div class="gauge" style="margin-top:10px"><div class="fill" style="width:' + sel.score + '%"></div></div>';
      })() +
      '</section>';

    /* 세운 리스트 */
    html += '<section class="card"><div class="card-title"><span class="ico">◈</span>앞으로 10년 세운</div>' +
      '<div class="kv-list">' + a.saeun.filter(function (s) { return s.year >= nowY; }).slice(0, 11).map(function (s) {
        return '<div class="kv-row" style="' + (s.year === state.year ? 'background:rgba(217,181,107,.12);' : '') + '">' +
          '<span class="k">' + s.year + ' <b style="color:var(--gold-2)">' + s.ganZhi + '</b></span>' +
          '<span class="v tiny">' + s.sipsung + ' · ' + s.twelve + '</span></div>';
      }).join('') + '</div></section>';

    if (state.year < nowY) html += '<p class="tiny dim center" style="margin-top:-8px">' + state.year + '년은 지난해 운세입니다. 참고용으로 보세요.</p>';
    return html;
  }

  /* ---------------- 화면: 개운법 ---------------- */
  function screenGaewun() {
    var p = currentProfile();
    if (!p) return screenHome();
    var a = analyze(p);
    var gs = G.summary(a);
    var domains = G.domains(a);
    var mres = loadMissions(p, a);
    var done = mres.items.filter(function (m) { return m.done; }).length;
    var pct = Math.round(done / mres.items.length * 100);
    var lt = G.luckyTimes(a);
    var items = G.items(a);
    var now = new Date();
    var mg = G.monthGaewun(a, now.getFullYear(), now.getMonth() + 1);

    var html = '';
    html += '<section class="section"><p class="eyebrow">맞춤 개운법</p>' +
      '<h1 style="font-size:22px;margin:5px 0 4px">' + esc(p.name || '당신') + '의 처방</h1>' +
      '<p class="small dim">용신 ' + gs.fillName + ' · 기신 ' + gs.drainName + ' 기준</p></section>';

    html += '<section class="card gold">' +
      '<div style="display:flex;gap:13px;align-items:flex-start;margin-bottom:12px">' +
      '<div style="flex:0 0 auto;width:52px;height:52px;border-radius:15px;display:grid;place-items:center;font-family:var(--font-serif);font-size:22px;background:' + gs.fillColor + '22;color:' + gs.fillColor + ';border:1px solid ' + gs.fillColor + '55">' + gs.fillHanja + '</div>' +
      '<div style="flex:1;min-width:0;padding-top:2px"><div class="tiny dim" style="letter-spacing:.06em">지금 채워야 할 기운</div>' +
      '<div style="font-family:var(--font-serif);font-size:20px;margin:1px 0 0">' + gs.fillName + '</div></div></div>' +
      '<div class="badges" style="margin-bottom:12px"><span class="badge red">덜어낼 기운 · ' + gs.drainName + '</span>' +
      '<span class="badge green">희신 · ' + gs.heeName + '</span>' +
      '<span class="badge">과다 · ' + gs.excessName + ' ' + gs.excessPct + '%</span></div>' +
      '<p class="small" style="color:var(--text-2);line-height:1.8">' + I.YONGSIN_STRATEGY[gs.fill].split(' · ')[1].trim() + '</p>' +
      '<p class="tiny" style="color:var(--gold-2);line-height:1.7;margin-top:8px">' + gs.oneLiner + '</p>' +
      '<div class="divider"></div>' +
      gs.reasons.map(function (r) { return '<p class="tiny" style="color:var(--text-3);line-height:1.7;margin-bottom:6px">· ' + r + '</p>'; }).join('') +
      '</section>';

    /* 오늘의 미션 */
    html += '<section class="card"><div class="card-head" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
      '<div class="card-title" style="margin:0"><span class="ico">✓</span>오늘의 개운 미션</div>' +
      '<span class="tiny dim">' + done + '/' + mres.items.length + '</span></div>' +
      '<div class="gauge-wrap"><div class="gauge"><div class="fill" style="width:' + pct + '%"></div></div>' +
      '<div class="gauge-num">' + pct + '%</div></div>' +
      mres.items.map(function (m, i) {
        return '<button class="mission' + (m.done ? ' done' : '') + '" data-act="mission" data-idx="' + i + '">' +
          '<span class="box">✓</span><span class="mtxt">' + (m.core ? '<span class="core">오늘의 핵심</span>' : '') + esc(m.text) + '</span></button>';
      }).join('') +
      '<p class="tiny dim" style="margin-top:8px">미션은 매일 바뀝니다. 3개 이상 체크하면 오늘의 기운이 정돈됩니다.</p></section>';

    /* 길시 */
    html += '<section class="card"><div class="card-title"><span class="ico">◷</span>오늘의 길한 시간</div>' +
      '<div class="kv-list">' + lt.map(function (t) { return kv(t.label, t.value + ' · ' + t.why); }).join('') + '</div></section>';

    /* 항목별 실전 개운법 */
    html += rxSection(a);

    /* 5대 영역 */
    html += '<section class="section"><div class="section-head"><h2 class="section-title">5대 영역 처방</h2></div>';
    domains.forEach(function (d, i) {
      html += '<div class="acc' + (i === 0 ? ' open' : '') + '">' +
        '<button class="acc-head" data-act="acc"><span class="ai">' + d.icon + '</span><span class="at">' + d.title + '</span><span class="ar">⌄</span></button>' +
        '<p class="acc-lead">' + d.lead + '</p>' +
        '<div class="acc-body">' + d.items.map(function (it) {
          return '<div class="kv"><span class="k">' + it.label + '</span><div>' + it.text + '</div></div>';
        }).join('') + '</div></div>';
    });
    html += '</section>';

    /* 이번 달 */
    html += '<section class="card"><div class="card-title"><span class="ico">◫</span>' + mg.title + '</div>' +
      mg.lines.map(function (l) { return '<p class="small" style="color:var(--text-2);line-height:1.8;margin-bottom:8px">' + l + '</p>'; }).join('') + '</section>';

    /* 개운템 */
    html += '<section class="section"><div class="section-head"><h2 class="section-title">맞춤 개운템</h2><span class="section-sub">' + gs.fillName + ' 기운 보강</span></div>' +
      '<div class="item-grid">' + items.map(function (it) {
        var link = AD.coupangSearch(it.keyword);
        return '<div class="item-card"><span class="itag">' + it.elem + '</span>' +
          '<div class="iname">' + it.name + '</div><div class="iwhy">' + it.why + '</div>' +
          (link ? '<a class="btn sm ghost" href="' + link + '" target="_blank" rel="sponsored noopener">제휴 검색</a>' : '<span class="tiny dim">' + it.keyword + '</span>') +
          '</div>';
      }).join('') + '</div>' +
      '<div class="ad-slot" id="adSlotGaewun"></div>' +
      '<p class="tiny dim" style="margin-top:8px">아이템은 기운을 보강하는 소품 예시입니다. 구매는 선택이며, 이 앱은 판매 수익과 무관하게 처방을 계산합니다.</p></section>';

    html += '<p class="footer-note">개운법은 사주 해석에 기반한 생활 제안입니다. 건강 문제는 의료진과 상담하세요.</p>';
    return html;
  }

  /* ---------------- 화면: 궁합·택일 ---------------- */
  function screenCompat() {
    var p = currentProfile();
    if (!p) return screenHome();
    var a = analyze(p);
    var html = '<section class="section"><p class="eyebrow">궁합 · 택일</p>' +
      '<h1 style="font-size:22px;margin:5px 0 12px">' + esc(p.name || '당신') + '의 인연과 길일</h1>' +
      '<div class="seg" data-seg="compatMode" style="max-width:320px">' +
      '<button data-val="compat" class="' + (state.compatMode === 'compat' ? 'on' : '') + '">궁합 보기</button>' +
      '<button data-val="taekil" class="' + (state.compatMode === 'taekil' ? 'on' : '') + '">길일 택일</button>' +
      '</div></section>';

    if (state.compatMode === 'taekil') return html + taekilBlock(a, p);
    return html + compatBlock(a, p);
  }

  /* 궁합 탭을 새로 열 때는 항상 '상대를 고르거나 입력하는 화면'에서 시작한다.
   * 화면 안에서 상대를 고르는 동안에는 state가 유지된다. */
  function prepareCompatEntry() {
    if (state.screen === 'compat') return;
    state.compatId = null;
    state.compatNew = null;
    state.compatForm = false;
    state.compatDraft = null;
  }

  /* 궁합: 같이 볼 사람을 고르거나 새로 입력하는 화면
   * - 저장된 상대가 없으면 궁합 탭을 누르자마자 입력 폼이 펼쳐져 있다(버튼을 한 번 더 누르지 않게).
   * - 저장된 상대가 있으면 이름·생년월일·성별·일간이 보이는 목록과 '새 상대 입력'을 같은 화면에 둔다.
   * - 상대를 골라 결과를 보는 중에도 '다른 상대'로 이 화면에 바로 돌아온다. */
  function compatPartnerRow(o) {
    var ob = analyze(o);
    var g = o.gender === 'male' ? '남' : (o.gender === 'female' ? '여' : '');
    return '<button type="button" class="compat-person" data-act="compatPick" data-id="' + o.id + '">' +
      '<span class="pav el-' + ob.dayElem + ' elbg-' + ob.dayElem + '" aria-hidden="true">' + S.GAN[ob.dayStem] + '</span>' +
      '<span class="pinfo"><span class="pname">' + esc(o.name || '이름 없음') + '</span>' +
      '<span class="pmeta">' + profileLabel(o) + (g ? ' · ' + g : '') + ' · ' + ob.pillarText.day + '일</span></span>' +
      '<span class="pgo" aria-hidden="true">›</span></button>';
  }

  function compatBlock(a, p) {
    var others = db.profiles.filter(function (x) { return x.id !== p.id; });
    var partner = state.compatNew ? state.compatNew
      : (state.compatId ? others.filter(function (o) { return o.id === state.compatId; })[0] || null : null);
    var showForm = !partner && (state.compatForm || !others.length);
    var html = '';

    html += '<section class="card" id="compatTop"><div class="card-title"><span class="ico">♡</span>' +
      (partner ? '상대' : (showForm ? '상대 사주 입력' : '같이 궁합 볼 사람')) + '</div>';

    if (partner) {
      var pb = analyze(partner);
      html += '<div class="profile-row on" style="margin-bottom:10px">' +
        '<div class="pav el-' + pb.dayElem + ' elbg-' + pb.dayElem + '">' + S.GAN[pb.dayStem] + '</div>' +
        '<div class="pinfo"><div class="pname">' + esc(partner.name || '상대') + '</div>' +
        '<div class="pmeta">' + profileLabel(partner) + ' · ' + pb.pillarText.day + '일</div></div></div>' +
        '<div class="btn-row"><button class="btn sm ghost" data-act="compatReset">다른 상대</button>' +
        (state.compatNew ? '<button class="btn sm primary" data-act="compatSave">이 사람 사주 저장하기</button>' : '') + '</div>';
    } else {
      if (others.length) {
        html += '<div class="seg" data-seg="compatSource" style="margin-bottom:14px">' +
          '<button type="button" data-val="pick" class="' + (showForm ? '' : 'on') + '">등록된 사람 ' + others.length + '</button>' +
          '<button type="button" data-val="new" class="' + (showForm ? 'on' : '') + '">새 상대 입력</button></div>';
      }
      if (showForm) {
        /* 저장된 사주를 궁합 상대로 바로 불러오는 진입점 */
        html += '<button type="button" class="btn sm block" data-act="compatLoadSaved" style="margin-bottom:12px">' +
          '저장된 사주에서 불러오기' + (others.length ? ' · ' + others.length + '명' : '') + '</button>' +
          formHtml(Object.assign({ hourRule: 'jo', longitudeAdjust: true }, state.compatDraft || {}), { context: 'compatNew', submitLabel: '궁합 보기' }) +
          '<p class="tiny dim" style="margin-top:8px">' + (others.length
            ? '상대 사주를 저장하면 다음부터 목록에서 바로 궁합을 볼 수 있습니다. 저장 없이 보려면 ‘저장 없이 궁합 보기’를 누르세요.'
            : '상대 사주를 저장하면 다음부터 목록에서 바로 궁합을 볼 수 있습니다.') + '</p>';
      } else {
        html += '<div class="compat-people">' + others.map(compatPartnerRow).join('') + '</div>' +
          '<button type="button" class="compat-add" data-act="compatPick" data-id="__new">＋ 새 상대 정보 입력</button>' +
          '<p class="tiny dim" style="margin-top:8px">저장된 사람을 고르면 바로 궁합이 계산됩니다.</p>';
      }
    }
    html += '</section>';

    if (!partner) {
      return html;
    }

    var b = analyze(partner);
    var c = S.compat(a, b);
    var txt = I.compatText(a, b, c);
    html += '<div id="compatResult"></div>';
    html += '<section class="card gold"><div class="center" style="margin-bottom:12px">' +
      '<p class="tiny dim">' + esc(a.input.name || '나') + ' ♡ ' + esc(b.input.name || '상대') + '</p>' +
      ring(c.score, '궁합') + '</div>' +
      '<div class="metric-grid">' + metric('성격', c.sub.personality) + metric('속궁합', c.sub.chemistry) +
      metric('재물', c.sub.money) + metric('현실', c.sub.reality) + '</div></section>';

    html += '<section class="card"><div class="card-title"><span class="ico">◍</span>두 사람의 원국</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      '<div><div class="tiny dim" style="margin-bottom:5px">' + esc(a.input.name || '나') + '</div>' + miniPillars(a) + '</div>' +
      '<div><div class="tiny dim" style="margin-bottom:5px">' + esc(b.input.name || '상대') + '</div>' + miniPillars(b) + '</div>' +
      '</div>' +
      '<div class="divider"></div>' +
      c.parts.map(function (x) {
        return '<div style="padding:8px 0;border-bottom:1px solid var(--line-soft)"><div style="display:flex;justify-content:space-between"><span class="small">' + x.label + '</span>' +
          '<span class="tiny ' + (x.value > 0 ? 'gold-text' : 'dim') + '">' + (x.value > 0 ? '+' : '') + x.value + '</span></div>' +
          '<div class="tiny dim" style="margin-top:2px">' + x.note + '</div></div>';
      }).join('') + '</section>';

    html += cardFrom({ title: '궁합 풀이', paragraphs: txt.paragraphs });
    html += compatGaewunCard(a, b, c);
    return html;
  }

  /* 궁합 결과 아래에 붙는 '두 사람 맞춤 개운 처방' 카드 */
  function compatGaewunCard(a, b, c) {
    var og = G.compatGaewun(a, b, c);
    var html = '<section class="card gold compat-rx" id="compatGaewun">' +
      '<div class="card-title"><span class="ico">✦</span>두 사람 맞춤 개운 처방</div>' +
      '<p class="crx-lead">' + esc(og.headline) + '</p>' +
      '<p class="crx-note">' + esc(og.lead) + '</p>' +
      '<div class="rx-basis">' + og.basis.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
      og.groups.map(function (g) {
        return '<div class="crx-block crx-' + g.key + '">' +
          '<div class="crx-head"><span class="crx-ico">' + g.icon + '</span>' + g.title + '</div>' +
          '<ul class="rx-list">' + g.items.map(function (it) {
            return '<li><b>' + esc(it.label) + '</b><span>' + esc(it.text) + '</span></li>';
          }).join('') + '</ul></div>';
      }).join('') +
      '</section>';
    return html;
  }

  function miniPillars(a) {
    var out = '<div class="chart-table" style="grid-template-columns:1fr 1fr 1fr 1fr;font-size:11px">';
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = a.pillars[k];
      var unk = k === 'hour' && a.timeUnknown;
      out += '<div class="ct-cell"><span class="gan el-' + (unk ? 3 : S.GAN_ELEM[p.stem]) + '" style="font-size:19px">' + (unk ? '?' : S.GAN[p.stem]) + '</span>' +
        '<span class="zhi el-' + (unk ? 3 : S.ZHI_ELEM[p.branch]) + '" style="font-size:19px">' + (unk ? '?' : S.ZHI[p.branch]) + '</span></div>';
    });
    return out + '</div>';
  }

  var PURPOSES = [['contract', '계약·창업'], ['move', '이사·입주'], ['meeting', '미팅·면접'], ['date', '데이트·고백'], ['travel', '여행 출발']];

  function taekilBlock(a, p) {
    var t = S.taekil(a, state.taekilPurpose, new Date(), 30);
    var txt = I.taekilText(a, t);
    var html = '';
    html += '<div class="pill-row wrap">' + PURPOSES.map(function (x) {
      return '<button class="pill' + (state.taekilPurpose === x[0] ? ' on' : '') + '" data-act="purpose" data-val="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>';

    html += '<section class="card gold"><div class="card-title"><span class="ico">◈</span>' + t.purposeName + ' 길일 Top 5</div>' +
      t.top.map(function (d, i) {
        return '<div style="display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line-soft)">' +
          '<div style="width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-family:var(--font-serif);font-size:12px;background:rgba(217,181,107,.16);color:var(--gold-2)">' + (i + 1) + '</div>' +
          '<div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600">' + d.dateText + '</div>' +
          '<div class="tiny dim">' + d.ganZhi + '일 · ' + d.sipsung + ' · ' + d.twelve + '</div>' +
          '<div class="tiny" style="color:var(--text-3);margin-top:3px">' + d.reasons.join(' · ') + '</div></div>' +
          '<div class="score-pill" style="font-family:var(--font-serif);font-size:16px;color:var(--gold-2)">' + d.score + '</div></div>';
      }).join('') + '</section>';

    html += '<section class="card"><div class="card-title"><span class="ico">✕</span>피하면 좋은 날</div>' +
      t.avoid.map(function (d) {
        return '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line-soft)">' +
          '<span class="small">' + d.dateText + ' <span class="tiny dim">' + d.ganZhi + '</span></span>' +
          '<span class="tiny dim">' + d.score + '점</span></div>';
      }).join('') + '</section>';

    html += cardFrom({ title: '택일 안내', paragraphs: txt.paragraphs });
    return html;
  }

  /* ---------------- 화면: 저장함/설정 ---------------- */
  function screenVault() {
    var p = currentProfile();
    var html = '<section class="section"><p class="eyebrow">저장함</p>' +
      '<h1 style="font-size:22px;margin:5px 0 12px">프로필과 설정</h1></section>';

    html += '<section class="card"><div class="card-title"><span class="ico">◈</span>내 사주 프로필</div>' +
      (db.profiles.length ? db.profiles.map(profileRow).join('') : '<p class="small dim">저장된 사주가 없습니다.</p>') +
      '<button class="btn block" data-act="go" data-screen="new" style="margin-top:10px">＋ 새 사주 저장하기</button></section>';

    if (p) {
      html += '<section class="card"><div class="card-title"><span class="ico">✦</span>결과 카드</div>' +
        '<p class="small muted">내 사주 원국과 개운 처방을 1080×1350 이미지로 저장합니다. 인스타그램·스토리에 그대로 올릴 수 있는 비율입니다.</p>' +
        '<button class="btn block" data-act="saveCard" style="margin-top:10px">결과 카드 만들기</button></section>';
    }

    html += '<section class="card"><div class="card-title"><span class="ico">⚙</span>개인정보·설정</div>' +
      '<p class="small muted">이 앱은 서버 없이 동작합니다. 입력한 사주와 저장된 기록은 이 기기 브라우저에만 남고 바깥으로 전송되지 않습니다.</p>' +
      '<div class="kv-list" style="margin-top:10px">' + kv('계산·해석', '이 기기에서 처리') + kv('외부 전송', '없음') + kv('오프라인', '지원') + '</div></section>';

    html += '<section class="card"><div class="card-title"><span class="ico">◫</span>광고·제휴 설정</div>' +
      '<p class="tiny dim">비워 두면 광고가 나오지 않습니다. 값은 이 기기에만 저장됩니다.</p>' +
      '<div class="form-row" style="margin-top:10px"><div class="form-label"><span>애드센스 클라이언트</span></div>' +
      '<input class="input" id="setAdClient" placeholder="ca-pub-..." value="' + esc(db.settings.adsenseClient) + '"></div>' +
      '<div class="form-row"><div class="form-label"><span>애드센스 슬롯</span></div>' +
      '<input class="input" id="setAdSlot" placeholder="1234567890" value="' + esc(db.settings.adsenseSlot) + '"></div>' +
      '<div class="form-row"><div class="form-label"><span>쿠팡 파트너스 ID</span></div>' +
      '<input class="input" id="setCoupang" placeholder="파트너스 ID" value="' + esc(db.settings.coupangId) + '"></div>' +
      '<button class="btn sm block" data-act="saveSettings">설정 저장</button></section>';

    html += '<section class="card"><div class="card-title"><span class="ico">ⓘ</span>앱 정보</div>' +
      '<div class="kv-list">' + kv('앱', '개운록 開運錄 v1.2.10') + kv('만세력', '24절기 천문 계산 · 1900~2050') + kv('저장', '이 기기 브라우저(localStorage)') + '</div>' +
      '<p class="tiny dim" style="margin-top:10px">팔마(PALMA)와는 별개의 독립 앱입니다. 오프라인에서도 계산이 동작하며, 입력한 사주는 외부로 전송되지 않습니다.</p>' +
      '<button class="btn sm ghost" data-act="resetAll" style="margin-top:12px">모든 데이터 삭제</button></section>';

    html += '<p class="footer-note">사주·운세는 참고의 지혜입니다. 의료·법률·재무 결정의 근거로 삼지 마세요.</p>';
    return html;
  }

  /* ---------------- 미션 저장 ---------------- */
  function loadMissions(profile, a) {
    var key = K.missions + ':' + profile.id + ':' + todayKey();
    var saved = lsGet(key, null);
    var base = G.missions(a, new Date());
    if (saved && saved.items && saved.items.length === base.items.length) {
      base.items.forEach(function (m, i) { m.done = !!saved.items[i].done; });
    }
    base._key = key;
    return base;
  }
  function saveMissions(profile, mres) {
    lsSet(mres._key, { items: mres.items.map(function (m) { return { done: !!m.done }; }) });
  }

  /* ---------------- 렌더 ---------------- */
  function render() {
    routeFromHash();
    var view = document.getElementById('view');
    var html = '';
    try {
      switch (state.screen) {
        case 'home': html = screenHome(); break;
        case 'dashboard': html = screenDashboard(); break;
        case 'new': html = '<section class="section"><p class="eyebrow">새 사주</p><h1 style="font-size:22px;margin:5px 0 12px">사주 입력</h1></section><div class="card form-card">' +
          formHtml({}) + '</div>'; break;
        case 'edit': {
          var ep = db.profiles.filter(function (x) { return x.id === state.editId; })[0];
          html = ep ? '<section class="section"><p class="eyebrow">프로필 수정</p><h1 style="font-size:22px;margin:5px 0 12px">' + esc(ep.name || '') + '</h1></section><div class="card form-card">' + formHtml(ep) + '</div>'
            : '<p class="empty">프로필을 찾을 수 없습니다.</p>';
          break;
        }
        case 'chart': html = screenChart(); break;
        case 'fortune': html = screenFortune(); break;
        case 'gaewun': html = screenGaewun(); break;
        case 'compat': html = screenCompat(); break;
        case 'vault': html = screenVault(); break;
      }
    } catch (e) {
      console.error(e);
      html = '<div class="card"><div class="card-title">오류</div><p class="small muted">화면을 그리는 중 문제가 발생했습니다: ' + esc(e.message) + '</p>' +
        '<p class="tiny dim">입력값(특히 음력·윤달 날짜)을 확인해 주세요.</p><button class="btn sm" data-act="go" data-screen="vault">저장함으로</button></div>';
    }
    view.className = 'view screen-' + state.screen;
    view.innerHTML = html;
    updateChrome();
    if (state.screen === 'gaewun') {
      var slot = document.getElementById('adSlotGaewun');
      AD.render(slot, 'inline');
    }
    /* 폼 상태 복원 */
    if (document.getElementById('sajuForm')) restoreFormState();
    view.scrollTop = 0;
  }

  /* ---------------- 폼 상태 ---------------- */
  var formState = {};
  function initFormState() {
    var f = document.getElementById('sajuForm');
    if (!f) return;
    formState = {
      gender: f.querySelector('[data-seg="gender"] .on') ? f.querySelector('[data-seg="gender"] .on').dataset.val : '',
      calendar: f.querySelector('[data-seg="calendar"] .on') ? f.querySelector('[data-seg="calendar"] .on').dataset.val : 'solar',
      hourRule: f.querySelector('[data-seg="hourRule"] .on') ? f.querySelector('[data-seg="hourRule"] .on').dataset.val : 'jo'
    };
  }
  function restoreFormState() { initFormState(); }

  function collectForm() {
    var f = document.getElementById('sajuForm');
    if (!f) return null;
    var fd = new FormData(f);
    var hourVal = fd.get('hour');
    var timeUnknown = hourVal === '' || hourVal === null;
    return {
      name: String(fd.get('name') || '').trim(),
      gender: formState.gender || '',
      calendar: formState.calendar || 'solar',
      leap: !!fd.get('leap'),
      year: parseInt(fd.get('year'), 10),
      month: parseInt(fd.get('month'), 10),
      day: parseInt(fd.get('day'), 10),
      hour: timeUnknown ? 12 : parseInt(hourVal, 10),
      minute: parseInt(fd.get('minute') || 0, 10),
      timeUnknown: timeUnknown,
      hourRule: formState.hourRule || 'jo',
      longitudeAdjust: !!fd.get('longitudeAdjust')
    };
  }

  function validateProfile(p) {
    if (p.gender !== 'male' && p.gender !== 'female') return '성별을 선택해 주세요.';
    if (!p.year || !p.month || !p.day) return '생년월일(연·월·일)을 선택해 주세요.';
    try {
      if (p.calendar === 'lunar') {
        var sol = S.lunarToSolar(p.year, p.month, p.day, p.leap);
        if (!sol) return '음력 날짜를 찾을 수 없습니다.';
      } else {
        var d = new Date(p.year, p.month - 1, p.day);
        if (d.getMonth() !== p.month - 1) return '존재하지 않는 날짜입니다.';
      }
    } catch (e) { return '날짜를 확인해 주세요. (음력·윤달)'; }
    return '';
  }

  function submitForm(mode) {
    var p = collectForm();
    if (!p) return;
    var err = validateProfile(p);
    if (err) { toast(err); return; }
    if (mode === 'compatNew') {
      state.compatDraft = p;
      state.compatNew = Object.assign({}, p, { id: '__newcmp' });
      state.compatId = null;
      state.compatForm = true;
      render();
      toast('궁합을 계산했습니다');
      var anchor = document.getElementById('compatTop') || document.getElementById('compatResult');
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (state.screen === 'edit' && state.editId) {
      var idx = db.profiles.map(function (x) { return x.id; }).indexOf(state.editId);
      if (idx >= 0) { p.id = state.editId; db.profiles[idx] = p; }
    } else {
      p.id = uid();
      p.createdAt = Date.now();
      db.profiles.push(p);
      db.current = p.id;
    }
    saveProfiles(); lsSet(K.current, db.current);
    delete cache[p.id];
    toast(p.name ? p.name + ' 사주를 저장했습니다' : '사주를 저장했습니다');
    /* 저장하면 그 사람의 개인 대시보드로 넘어간다 */
    go('dashboard');
  }

  /* 궁합 상대를 저장함(db.profiles)에 넣고 그 상대의 궁합 결과로 넘어간다.
   * 궁합 화면의 '이 사람 사주 저장하기'와 입력 폼의 '저장하고 궁합 보기'가 같이 쓴다. */
  function savePartner(p) {
    var np = Object.assign({}, p, { id: uid(), createdAt: Date.now() });
    db.profiles.push(np);
    saveProfiles();
    state.compatId = np.id;
    state.compatNew = null;
    state.compatForm = false;
    state.compatDraft = null;
    toast((np.name || '상대') + ' 사주를 저장했습니다');
    render();
    var anchor = document.getElementById('compatResult') || document.getElementById('compatTop');
    if (anchor) { try { anchor.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } }
  }

  /* '저장만 하기': 사주를 계산 화면으로 넘어가지 않고 저장함에만 넣는다. */
  function saveOnly() {
    var p = collectForm();
    if (!p) return;
    var err = validateProfile(p);
    if (err) { toast(err); return; }
    p.id = uid();
    p.createdAt = Date.now();
    db.profiles.push(p);
    db.current = p.id;
    saveProfiles(); lsSet(K.current, db.current);
    delete cache[p.id];
    toast(p.name ? p.name + ' 사주를 저장했습니다' : '사주를 저장했습니다');
    if (state.screen === 'new') go('vault'); else render();
  }

  /* ---------------- 결과 카드 (1080×1350) ---------------- */
  function saveCard() {
    var p = currentProfile();
    if (!p) return;
    var a = analyze(p);
    var gs = G.summary(a);
    var f = S.dayFortune(a, new Date());
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');

    /* 배경 */
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#100d1c'); bg.addColorStop(.55, '#0a0813'); bg.addColorStop(1, '#07060f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var glow = ctx.createRadialGradient(W / 2, 60, 40, W / 2, 60, 760);
    glow.addColorStop(0, 'rgba(217,181,107,.22)'); glow.addColorStop(1, 'rgba(217,181,107,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 760);
    ctx.strokeStyle = 'rgba(217,181,107,.35)'; ctx.lineWidth = 2; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.strokeStyle = 'rgba(217,181,107,.12)'; ctx.lineWidth = 1; ctx.strokeRect(56, 56, W - 112, H - 112);

    function font(size, weight, serif) {
      ctx.font = (weight || 400) + ' ' + size + 'px ' + (serif ? '"AppleMyungjo","Nanum Myeongjo",serif' : '-apple-system,"Apple SD Gothic Neo",sans-serif');
    }
    function center(text, y, size, color, weight, serif) {
      font(size, weight, serif); ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(text, W / 2, y);
    }

    center('開 運 錄', 150, 30, 'rgba(217,181,107,.75)', 400, true);
    center(p.name || '나의 사주', 235, 62, '#f2ead9', 600, true);
    center(profileLabel(p), 290, 27, 'rgba(236,229,215,.5)');

    /* 사주 4주 */
    var cols = ['year', 'month', 'day', 'hour'];
    var labels = ['년', '월', '일', '시'];
    var startX = W / 2 - 2 * 130 + 65;
    cols.forEach(function (k, i) {
      var x = startX + i * 130;
      var pv = a.pillars[k], unk = k === 'hour' && a.timeUnknown;
      font(24); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(236,229,215,.42)';
      ctx.fillText(labels[i], x, 400);
      font(88, 500, true);
      ctx.textAlign = 'center';
      ctx.fillStyle = unk ? 'rgba(236,229,215,.28)' : S.ELEM_COLOR[S.GAN_ELEM[pv.stem]];
      ctx.fillText(unk ? '?' : S.GAN[pv.stem], x, 495);
      ctx.fillStyle = unk ? 'rgba(236,229,215,.28)' : S.ELEM_COLOR[S.ZHI_ELEM[pv.branch]];
      ctx.fillText(unk ? '?' : S.ZHI[pv.branch], x, 590);
      font(22); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(236,229,215,.45)';
      ctx.fillText(unk ? '시간 모름' : S.GAN_KO[pv.stem] + S.ZHI_KO[pv.branch], x, 634);
    });

    /* 오행 바 */
    var barY = 700;
    S.ELEM.forEach(function (nm, i) {
      var y = barY + i * 58;
      font(30, 500, true); ctx.fillStyle = S.ELEM_COLOR[i]; ctx.textAlign = 'left';
      ctx.fillText(S.ELEM_HANJA[i], 150, y + 10);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(210, y - 8, 620, 18);
      ctx.fillStyle = S.ELEM_COLOR[i];
      ctx.fillRect(210, y - 8, Math.min(620, 620 * a.element.pct[i] / 50), 18);
      font(26); ctx.fillStyle = 'rgba(236,229,215,.6)'; ctx.textAlign = 'right';
      ctx.fillText(a.element.pct[i] + '%', 930, y + 8);
    });

    /* 배지 */
    font(28); ctx.textAlign = 'center';
    var badges = [a.gyeok.name, a.strength.level + ' ' + a.strength.ratio, '용신 ' + S.ELEM[a.yong.yongsin]];
    var bx = 150;
    badges.forEach(function (b) {
      var w = ctx.measureText(b).width + 44;
      ctx.fillStyle = 'rgba(217,181,107,.12)';
      roundRect(ctx, bx, 1010, w, 52, 26); ctx.fill();
      ctx.strokeStyle = 'rgba(217,181,107,.3)'; ctx.stroke();
      ctx.fillStyle = '#f0d59a'; ctx.fillText(b, bx + w / 2, 1045);
      bx += w + 16;
    });

    /* 개운 처방 */
    font(26, 600, true); ctx.fillStyle = 'rgba(217,181,107,.85)'; ctx.textAlign = 'left';
    ctx.fillText('오늘의 개운 처방', 150, 1125);
    font(31, 400); ctx.fillStyle = 'rgba(236,229,215,.9)';
    wrapText(ctx, gs.headline, 150, 1172, 780, 42);

    /* 오늘의 운 */
    font(24); ctx.fillStyle = 'rgba(236,229,215,.45)'; ctx.textAlign = 'right';
    ctx.fillText(f.ganZhi + '일 · 오늘의 총운 ' + f.score + '점', 930, 1268);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(236,229,215,.3)';
    ctx.fillText('개운록 · 정통 만세력 사주', 150, 1268);

    var dataUrl = cv.toDataURL('image/png');
    cardBlob = null;
    if (cv.toBlob) cv.toBlob(function (b) { cardBlob = b; }, 'image/png');
    var canShare = !!(navigator.canShare && window.File);
    openSheet('<div class="sheet-title">결과 카드</div>' +
      '<p class="tiny dim">이미지를 길게 눌러 사진 앱에 저장하거나, 아래 버튼으로 내려받으세요.</p>' +
      '<img src="' + dataUrl + '" alt="사주 결과 카드" style="border-radius:12px;margin:12px 0;width:100%">' +
      (canShare ? '<button class="btn block" data-act="shareCard">공유하기</button>' : '') +
      '<a class="btn block' + (canShare ? ' ghost' : '') + '" style="margin-top:8px" download="gaewunrok-' + todayKey() + '.png" href="' + dataUrl + '">PNG 내려받기</a>' +
      '<button class="btn block ghost" style="margin-top:8px" data-act="closeSheet">닫기</button>');
  }

  var cardBlob = null;
  function shareCard() {
    if (!cardBlob || !navigator.canShare) { toast('이 브라우저에서는 공유를 지원하지 않습니다. 이미지를 길게 눌러 저장하세요.'); return; }
    var file = new File([cardBlob], 'gaewunrok-' + todayKey() + '.png', { type: 'image/png' });
    if (!navigator.canShare({ files: [file] })) { toast('이 브라우저에서는 이미지 공유를 지원하지 않습니다.'); return; }
    navigator.share({ files: [file], title: '개운록 · 내 사주 카드', text: '개운록 · 정통 만세력 사주' }).catch(function () { });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrapText(ctx, text, x, y, maxW, lh) {
    var words = String(text).split(' ');
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y); line = words[i]; y += lh;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, y);
  }

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-act], [data-seg] button, .tab') : null;
    if (!t) return;

    if (t.classList && t.classList.contains('tab')) {
      /* 사주 미입력 상태에서 결과 화면 탭을 누르면 카드와 똑같이 입력 폼으로 안내 */
      var tabGuide = TAB_GUIDE[t.dataset.tab];
      if (tabGuide && !currentProfile()) {
        go('home');
        setTimeout(function () { guideToForm(tabGuide); }, 80);
        return;
      }
      if (t.dataset.tab === 'compat') prepareCompatEntry();
      go(t.dataset.tab);
      return;
    }

    /* 세그먼트 버튼 */
    if (t.parentElement && t.parentElement.dataset.seg && !t.dataset.act) {
      var seg = t.parentElement;
      Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.classList.remove('on'); });
      t.classList.add('on');
      var kind = seg.dataset.seg, val = t.dataset.val;
      if (kind === 'gender' || kind === 'hourRule') formState[kind] = val;
      if (kind === 'calendar') {
        formState.calendar = val;
        var leapRow = document.getElementById('leapRow');
        if (leapRow) leapRow.style.display = val === 'lunar' ? 'block' : 'none';
      }
      if (kind === 'fortuneTab') { state.fortuneTab = val; render(); }
      if (kind === 'compatMode') { state.compatMode = val; render(); }
      if (kind === 'compatSource') {
        state.compatForm = val === 'new';
        state.compatId = null;
        state.compatNew = null;
        render();
      }
      return;
    }

    var act = t.dataset.act;
    if (!act) return;
    ev.preventDefault();

    switch (act) {
      case 'go':
        if (t.dataset.screen === 'compat') prepareCompatEntry();
        go(t.dataset.screen, t.dataset.sub); break;
      case 'onboardFeature': guideToForm(t.dataset.menu); break;
      case 'toggleAdv': {
        var box = document.getElementById('advBox');
        if (box) box.classList.toggle('open');
        break;
      }
      case 'submitForm': {
        var f = document.getElementById('sajuForm');
        if (f) f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        break;
      }
      case 'chartTab': state.chartTab = t.dataset.val; render(); break;
      case 'setYear': state.year = parseInt(t.dataset.val, 10); state.monthSel = null; render(); break;
      case 'monthSel': state.monthSel = parseInt(t.dataset.val, 10); render(); break;
      case 'acc': t.parentElement.classList.toggle('open'); break;
      case 'switch': {
        db.current = t.dataset.id; lsSet(K.current, db.current); cache = {};
        toast('프로필을 전환했습니다');
        /* 저장함에서 다른 사람을 골랐으면 그 사주로 대시보드를 연다 (대시보드 안에서는 그대로) */
        if (state.screen === 'vault') go('dashboard'); else render();
        break;
      }
      case 'switchDash': {
        /* 메인 상단 프로필 칩: 고른 사주로 대시보드 열기 */
        db.current = t.dataset.id; lsSet(K.current, db.current); cache = {};
        go('dashboard'); break;
      }
      case 'editProfile': go('edit', t.dataset.id); break;
      case 'delProfile': {
        var id = t.dataset.id;
        var pr = db.profiles.filter(function (x) { return x.id === id; })[0];
        openSheet('<div class="sheet-title">프로필 삭제</div><p class="small muted">' + esc(pr ? pr.name || '이름 없음' : '') + ' 프로필을 삭제할까요? 저장된 미션 기록도 함께 지워집니다.</p>' +
          '<div class="btn-row" style="margin-top:16px"><button class="btn ghost" data-act="closeSheet">취소</button>' +
          '<button class="btn" data-act="confirmDel" data-id="' + id + '">삭제</button></div>');
        break;
      }
      case 'confirmDel': {
        var did = t.dataset.id;
        db.profiles = db.profiles.filter(function (x) { return x.id !== did; });
        if (db.current === did) db.current = db.profiles[0] ? db.profiles[0].id : null;
        saveProfiles(); lsSet(K.current, db.current); delete cache[did];
        closeSheet(); toast('삭제했습니다'); go(db.profiles.length ? 'vault' : 'home');
        break;
      }
      case 'mission': {
        var p2 = currentProfile(); if (!p2) break;
        var a2 = analyze(p2);
        var mres = loadMissions(p2, a2);
        var idx = parseInt(t.dataset.idx, 10);
        mres.items[idx].done = !mres.items[idx].done;
        saveMissions(p2, mres);
        render();
        var d2 = mres.items.filter(function (m) { return m.done; }).length;
        if (d2 === mres.items.length) toast('오늘의 개운 미션 완료 ✦ 기운이 정돈되었습니다');
        break;
      }
      case 'compatPick': {
        var pickId = t.dataset.id;
        state.compatNew = null;
        if (pickId === '__new') {
          state.compatForm = true;
          state.compatId = null;
        } else {
          state.compatForm = false;
          state.compatId = pickId;
          state.compatDraft = null;
        }
        render(); break;
      }
      case 'compatReset': {
        /* 새로 입력해 보던 상대였으면 입력값을 살려 폼으로, 저장된 사람이었으면 목록으로 돌아간다 */
        var wasNew = !!state.compatNew;
        state.compatNew = null;
        state.compatId = null;
        state.compatForm = wasNew;
        render(); break;
      }
      case 'compatSave': {
        if (!state.compatNew) break;
        savePartner(state.compatNew);
        break;
      }
      case 'compatSaveSubmit': {
        var csp = collectForm();
        if (!csp) break;
        var cserr = validateProfile(csp);
        if (cserr) { toast(cserr); break; }
        savePartner(csp);
        break;
      }
      case 'compatDraftView': {
        submitForm('compatNew');
        break;
      }
      case 'compatLoadSaved': {
        var me = currentProfile();
        var savedOthers = db.profiles.filter(function (x) { return !me || x.id !== me.id; });
        if (!savedOthers.length) {
          toast('저장된 다른 사주가 아직 없어요. 먼저 사주를 저장하면 여기서 바로 불러올 수 있어요.');
          break;
        }
        state.compatForm = false;
        state.compatNew = null;
        state.compatId = null;
        state.compatDraft = null;
        render();
        var loadTop = document.getElementById('compatTop');
        if (loadTop) { try { loadTop.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } }
        break;
      }
      case 'saveOnly': saveOnly(); break;
      case 'purpose': state.taekilPurpose = t.dataset.val; render(); break;
      case 'rxFilter': {
        var rv = t.dataset.val;
        state.rxFilter = rv;
        var sec = t.closest('.rx-section');
        if (!sec) break;
        Array.prototype.forEach.call(sec.querySelectorAll('.rx-filter .pill'), function (b) {
          b.classList.toggle('on', b.dataset.val === rv);
        });
        Array.prototype.forEach.call(sec.querySelectorAll('[data-rx-group]'), function (el) {
          var on = rv === 'all' || el.dataset.rxGroup === rv;
          el.style.display = on ? '' : 'none';
          if (on && rv !== 'all') el.classList.add('open');
        });
        break;
      }
      case 'saveSettings': {
        var ac = document.getElementById('setAdClient');
        var as = document.getElementById('setAdSlot');
        var cp = document.getElementById('setCoupang');
        if (ac) db.settings.adsenseClient = ac.value.trim();
        if (as) db.settings.adsenseSlot = as.value.trim();
        if (cp) db.settings.coupangId = cp.value.trim();
        saveSettings(); applyAdConfig(); toast('설정을 저장했습니다'); render();
        break;
      }
      case 'saveCard': saveCard(); break;
      case 'shareCard': shareCard(); break;
      case 'closeSheet': closeSheet(); break;
      case 'resetAll': {
        openSheet('<div class="sheet-title">모든 데이터 삭제</div><p class="small muted">저장된 사주·설정·미션 기록이 이 기기에서 모두 삭제됩니다. 되돌릴 수 없습니다.</p>' +
          '<div class="btn-row" style="margin-top:16px"><button class="btn ghost" data-act="closeSheet">취소</button>' +
          '<button class="btn" data-act="confirmReset">삭제</button></div>');
        break;
      }
      case 'confirmReset': {
        try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('gaewunrok:') === 0) localStorage.removeItem(k); }); } catch (e) { }
        db.profiles = []; db.current = null; cache = {};
        closeSheet(); toast('모두 삭제했습니다'); go('home'); break;
      }
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.id === 'yearSelect') {
      state.year = parseInt(t.value, 10);
      state.monthSel = null;
      render();
    }
  });

  document.addEventListener('submit', function (ev) {
    if (ev.target && ev.target.id === 'sajuForm') {
      ev.preventDefault();
      var asCompat = ev.target.dataset.context === 'compatNew' && state.compatMode === 'compat';
      submitForm(asCompat ? 'compatNew' : 'form');
    }
  }, true);

  /* 왼쪽 위 로고: 언제 눌러도 메인(#/home)으로. 메인은 사주가 있어도 입력 화면 그대로다.
   * 이미 홈에 있으면 해시가 바뀌지 않아 hashchange가 없으므로 직접 다시 그리고 맨 위로 올린다. */
  document.getElementById('brandBtn').addEventListener('click', function () {
    if ((location.hash || '#/home') === '#/home') render();
    else go('home');
    window.scrollTo(0, 0);
  });
  /* 오른쪽 위 칩: 저장된 사주가 있으면 그 사주의 대시보드로, 없으면 사주 입력으로 */
  document.getElementById('profileChip').addEventListener('click', function () {
    if (db.profiles.length) go('dashboard'); else go('new');
  });
  document.getElementById('sheetBackdrop').addEventListener('click', closeSheet);

  function applyAdConfig() {
    AD.configure({
      adsense: { client: db.settings.adsenseClient, slot: db.settings.adsenseSlot },
      coupang: { id: db.settings.coupangId },
      houseEnabled: true
    });
    AD.ensureAdsScript();
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    applyAdConfig();
    if (!location.hash) location.replace('#/home');
    routeFromHash();
    render();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { });
      });
    }
  }
  init();
})();
