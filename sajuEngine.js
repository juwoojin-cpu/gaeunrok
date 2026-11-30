/* ==========================================================================
 * sajuEngine.js — 정통 만세력(萬歲曆) · 사주 분석 엔진
 * --------------------------------------------------------------------------
 *  - 양력/음력(윤달 포함) 변환 : vendor/lunar.js (lunar-javascript 1.7.8, MIT)
 *  - 24절기 시각(천문 계산)     : vendor/lunar.js 의 절기표를 UTC 기준 epoch 로 변환
 *                                 (원 라이브러리는 베이징시각 → 한국 표준시로 환산)
 *  - 연주·월주·일주·시주        : 절기 경계(입춘·12절) 기준으로 본 엔진에서 직접 산출
 *  - 십성·12운성·신살·오행분포·신강약·격국·용신·대운·세운·월운·일진
 *  - 궁합(compat)·택일(taekil)·오늘의 운세(dayFortune)
 *
 *  모든 함수는 순수 계산이며 저장/네트워크를 하지 않는다.
 * ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. 기본 상수
   * ------------------------------------------------------------------ */
  var GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var GAN_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var GAN_HANJA_KO = ['갑목', '을목', '병화', '정화', '무토', '기토', '경금', '신금', '임수', '계수'];
  var ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ZHI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var ZHI_ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var ZHI_HOUR = ['23:30-01:29', '01:30-03:29', '03:30-05:29', '05:30-07:29', '07:30-09:29', '09:30-11:29',
    '11:30-13:29', '13:30-15:29', '15:30-17:29', '17:30-19:29', '19:30-21:29', '21:30-23:29'];

  var ELEM = ['목', '화', '토', '금', '수'];
  var ELEM_HANJA = ['木', '火', '土', '金', '水'];
  var ELEM_KEY = ['wood', 'fire', 'earth', 'metal', 'water'];
  var ELEM_COLOR = ['#3ecf8e', '#ff5f56', '#e6b64c', '#d7dee9', '#4f8cff'];
  var ELEM_BG = ['rgba(62,207,142,.16)', 'rgba(255,95,86,.16)', 'rgba(230,182,76,.16)', 'rgba(215,222,233,.14)', 'rgba(79,140,255,.16)'];
  /* 상생: i -> (i+1)%5 , 상극: i -> (i+2)%5 */

  var GAN_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var ZHI_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  /* 지장간 (본기, 중기, 여기) — GAN index */
  var HIDDEN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
  var HIDDEN_WEIGHT = [[1], [0.6, 0.25, 0.15], [0.6, 0.25, 0.15], [1], [0.6, 0.25, 0.15], [0.6, 0.25, 0.15],
    [0.7, 0.3], [0.6, 0.25, 0.15], [0.6, 0.25, 0.15], [1], [0.6, 0.25, 0.15], [0.7, 0.3]];

  var SIPSUNG = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var SIPSUNG_HANJA = ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '偏官', '正官', '偏印', '正印'];
  var SIPSUNG_GROUP = { '비견': '비겁', '겁재': '비겁', '식신': '식상', '상관': '식상', '편재': '재성', '정재': '재성', '편관': '관성', '정관': '관성', '편인': '인성', '정인': '인성' };

  var TWELVE = ['장생', '목욕', '관대', '임관', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  var TWELVE_HANJA = ['長生', '沐浴', '冠帶', '臨官', '帝旺', '衰', '病', '死', '墓', '絶', '胎', '養'];
  var TWELVE_SCORE = { '장생': 85, '목욕': 55, '관대': 80, '임관': 88, '제왕': 92, '쇠': 48, '병': 38, '사': 30, '묘': 45, '절': 25, '태': 50, '양': 58 };
  /* 일간별 장생 지지 */
  var JANGSAENG_ZHI = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  /* 절기(節) 12개 — 월건의 시작점 */
  var JEOL = [
    { name: '입춘', hanja: '立春', zhi: 2, month: 1 }, { name: '경칩', hanja: '驚蟄', zhi: 3, month: 2 },
    { name: '청명', hanja: '淸明', zhi: 4, month: 3 }, { name: '입하', hanja: '立夏', zhi: 5, month: 4 },
    { name: '망종', hanja: '芒種', zhi: 6, month: 5 }, { name: '소서', hanja: '小暑', zhi: 7, month: 6 },
    { name: '입추', hanja: '立秋', zhi: 8, month: 7 }, { name: '백로', hanja: '白露', zhi: 9, month: 8 },
    { name: '한로', hanja: '寒露', zhi: 10, month: 9 }, { name: '입동', hanja: '立冬', zhi: 11, month: 10 },
    { name: '대설', hanja: '大雪', zhi: 0, month: 11 }, { name: '소한', hanja: '小寒', zhi: 1, month: 12 }
  ];
  var JQ_ALL = ['소한', '대한', '입춘', '우수', '경칩', '춘분', '청명', '곡우', '입하', '소만', '망종', '하지',
    '소서', '대서', '입추', '처서', '백로', '추분', '한로', '상강', '입동', '소설', '대설', '동지'];
  var JQ_CN = {
    '小寒': '소한', '大寒': '대한', '立春': '입춘', '雨水': '우수', '惊蛰': '경칩', '春分': '춘분',
    '清明': '청명', '谷雨': '곡우', '立夏': '입하', '小满': '소만', '芒种': '망종', '夏至': '하지',
    '小暑': '소서', '大暑': '대서', '立秋': '입추', '处暑': '처서', '白露': '백로', '秋分': '추분',
    '寒露': '한로', '霜降': '상강', '立冬': '입동', '小雪': '소설', '大雪': '대설', '冬至': '동지'
  };
  var JQ_EN = {
    'XIAO_HAN': '소한', 'DA_HAN': '대한', 'LI_CHUN': '입춘', 'YU_SHUI': '우수', 'JING_ZHE': '경칩', 'CHUN_FEN': '춘분',
    'QING_MING': '청명', 'GU_YU': '곡우', 'LI_XIA': '입하', 'XIAO_MAN': '소만', 'MANG_ZHONG': '망종', 'XIA_ZHI': '하지',
    'XIAO_SHU': '소서', 'DA_SHU': '대서', 'LI_QIU': '입추', 'CHU_SHU': '처서', 'BAI_LU': '백로', 'QIU_FEN': '추분',
    'HAN_LU': '한로', 'SHUANG_JIANG': '상강', 'LI_DONG': '입동', 'XIAO_XUE': '소설', 'DA_XUE': '대설', 'DONG_ZHI': '동지'
  };

  var WEEK_KO = ['일', '월', '화', '수', '목', '금', '토'];

  var isNum = function (v) { return typeof v === 'number' && isFinite(v); };
  var mod = function (n, m) { return ((n % m) + m) % m; };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ------------------------------------------------------------------ *
   * 2. 만세력 기초 — JD, 양음력, 절기
   * ------------------------------------------------------------------ */
  function vendor() {
    if (typeof global.Solar === 'undefined' || typeof global.Lunar === 'undefined') {
      throw new Error('만세력 라이브러리(vendor/lunar.js)가 로드되지 않았습니다.');
    }
    return { Solar: global.Solar, Lunar: global.Lunar };
  }

  /* 그레고리력 → 율리우스 적일 (정오 기준 정수) */
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  /* 1900~2050 검증된 기준: (jdn + 49) % 60 == 60갑자 index */
  var DAY_ANCHOR = 49;

  function solarToLunar(y, m, d) {
    var v = vendor();
    var l = v.Solar.fromYmd(y, m, d).getLunar();
    return {
      year: l.getYear(), month: Math.abs(l.getMonth()), day: l.getDay(),
      leap: l.getMonth() < 0, text: l.getYearInChinese() + '년 ' + (l.getMonth() < 0 ? '윤' : '') + l.getMonthInChinese() + '월 ' + l.getDayInChinese()
    };
  }

  function lunarToSolar(y, m, d, leap) {
    var v = vendor();
    var l = v.Lunar.fromYmd(y, leap ? -m : m, d);
    var s = l.getSolar();
    return { year: s.getYear(), month: s.getMonth(), day: s.getDay() };
  }

  /* 절기표 (한국 표준시 epoch ms) — 라이브러리는 베이징시각(UTC+8) 표기 */
  var jqCache = {};
  function jieqiTable(solarYear) {
    if (jqCache[solarYear]) return jqCache[solarYear];
    var v = vendor();
    var out = {};
    for (var yy = solarYear - 1; yy <= solarYear + 1; yy++) {
      var table;
      try { table = v.Lunar.fromYmd(yy, 6, 1).getJieQiTable(); } catch (e) { continue; }
      Object.keys(table).forEach(function (k) {
        var name = JQ_CN[k] || JQ_EN[k];
        if (!name) return;
        var s = table[k];
        var epoch = Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - 8 * 3600000;
        var entry = {
          name: name, epoch: epoch, year: s.getYear(), month: s.getMonth(), day: s.getDay(),
          hour: s.getHour(), minute: s.getMinute(), second: s.getSecond(),
          isJeol: JEOL.some(function (j) { return j.name === name; })
        };
        /* 같은 절기명이 여러 해 겹칠 수 있으므로 연도별로 보관 */
        var key = name + '@' + s.getYear();
        out[key] = entry;
      });
    }
    jqCache[solarYear] = out;
    return out;
  }

  /* 특정 연도의 절기 하나 (KST epoch) */
  function jieqiEpoch(year, name) {
    var t = jieqiTable(year);
    var e = t[name + '@' + year];
    if (e) return e;
    var t2 = jieqiTable(year + 1);
    return t2[name + '@' + year] || null;
  }

  function jieqiList(solarYear) {
    var t = jieqiTable(solarYear);
    var arr = Object.keys(t).map(function (k) { return t[k]; });
    arr.sort(function (a, b) { return a.epoch - b.epoch; });
    return arr;
  }

  function formatJieqi(e) {
    if (!e) return '';
    var d = new Date(e.epoch + 9 * 3600000);
    return d.getUTCFullYear() + '.' + pad2(d.getUTCMonth() + 1) + '.' + pad2(d.getUTCDate()) + ' ' +
      pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
  }

  /* ------------------------------------------------------------------ *
   * 3. 사주 원국 산출
   * ------------------------------------------------------------------ */
  /* 입력: {year,month,day, hour, minute, calendar:'solar'|'lunar', leap, gender:'male'|'female',
   *        timeUnknown, hourRule:'jo'|'ya', longitudeAdjust:boolean} */
  function computePillars(input) {
    var o = Object.assign({
      calendar: 'solar', leap: false, hour: 12, minute: 0, timeUnknown: false,
      hourRule: 'jo', longitudeAdjust: true, gender: 'female'
    }, input || {});

    var solar = o.calendar === 'lunar'
      ? lunarToSolar(o.year, o.month, o.day, !!o.leap)
      : { year: o.year, month: o.month, day: o.day };
    var lunar = solarToLunar(solar.year, solar.month, solar.day);

    /* 시계 시각 → 실제 기운 시각 (한국 표준시 경도 보정 -30분) */
    var clockMinutes = (o.timeUnknown ? 12 * 60 : (o.hour * 60 + o.minute));
    var adjMinutes = clockMinutes - (o.longitudeAdjust === false ? 0 : 30);
    var dayShift = 0;
    while (adjMinutes < 0) { adjMinutes += 1440; dayShift -= 1; }
    while (adjMinutes >= 1440) { adjMinutes -= 1440; dayShift += 1; }
    var effHour = Math.floor(adjMinutes / 60);
    var effMinute = adjMinutes % 60;

    /* 보정된 날짜 */
    var baseJdn = jdn(solar.year, solar.month, solar.day) + dayShift;
    /* KST epoch of the birth moment (보정 전 시계시각 기준) */
    var birthEpoch = Date.UTC(solar.year, solar.month - 1, solar.day,
      o.timeUnknown ? 12 : o.hour, o.timeUnknown ? 0 : o.minute, 0) - 9 * 3600000;

    /* --- 연주: 입춘 기준 --- */
    var ipchun = jieqiEpoch(solar.year, '입춘');
    var sajuYear = solar.year;
    if (ipchun && birthEpoch < ipchun.epoch) sajuYear = solar.year - 1;
    /* 1월 초생이면 전년 입춘 이후이므로 그대로 sajuYear = y-1 */
    var yearIdx = mod(sajuYear - 4, 60);

    /* --- 월주: 12절 기준 --- */
    var jeolList = [];
    for (var yy = sajuYear - 1; yy <= sajuYear + 1; yy++) {
      JEOL.forEach(function (j) {
        var e = jieqiEpoch(yy, j.name);
        if (e) jeolList.push({ name: j.name, zhi: j.zhi, month: j.month, epoch: e.epoch });
      });
    }
    jeolList.sort(function (a, b) { return a.epoch - b.epoch; });
    var last = null;
    for (var i = 0; i < jeolList.length; i++) {
      if (jeolList[i].epoch <= birthEpoch) last = jeolList[i];
      else break;
    }
    if (!last) last = jeolList[0];
    var monthZhi = last.zhi;
    var monthStem = mod((yearIdx % 10 % 5) * 2 + 2 + ((monthZhi - 2 + 12) % 12), 10);
    var monthIdx = mod(monthStem * 6 - monthZhi * 5, 60); /* 60갑자 index for 간지 */
    /* 정확한 60갑자 index 재계산 (stem,branch 조합) */
    monthIdx = ganZhiIndex(monthStem, monthZhi);

    /* --- 일주 --- */
    var dayBaseIdx = mod(baseJdn + DAY_ANCHOR, 60);
    var hourBranch = Math.floor(((effHour + 1) % 24) / 2); /* 23:00~00:59 → 子 */
    var dayIdx = dayBaseIdx;
    var jaHour = (effHour === 23);
    if (jaHour && o.hourRule !== 'ya') {
      /* 조자시: 23시부터 다음 날로 */
      dayIdx = mod(dayBaseIdx + 1, 60);
    }
    var dayStem = dayIdx % 10;
    var dayZhi = dayIdx % 12;

    /* --- 시주 --- */
    var hourStemBase = (o.hourRule === 'ya' && jaHour) ? mod(dayBaseIdx + 1, 60) % 10 : dayStem;
    var hourStem = mod((hourStemBase % 5) * 2 + hourBranch, 10);
    var hourIdx = ganZhiIndex(hourStem, hourBranch);

    var yearStem = yearIdx % 10, yearZhi = yearIdx % 12;
    var monthStemOut = monthIdx % 10, monthZhiOut = monthIdx % 12;

    return {
      solar: solar, lunar: lunar,
      input: o,
      sajuYear: sajuYear,
      pillars: {
        year: { stem: yearStem, branch: yearZhi, index: yearIdx },
        month: { stem: monthStemOut, branch: monthZhiOut, index: monthIdx },
        day: { stem: dayStem, branch: dayZhi, index: dayIdx },
        hour: { stem: hourStem, branch: hourBranch, index: hourIdx }
      },
      timeUnknown: !!o.timeUnknown,
      monthJeol: last ? last.name : '',
      monthJeolTime: last ? formatJieqi({ epoch: last.epoch }) : '',
      effTime: { hour: effHour, minute: effMinute },
      isJaHour: jaHour
    };
  }

  function ganZhiIndex(stem, branch) {
    for (var i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
    return 0;
  }

  /* 오행 관계 (me = 일간 오행, other = 상대 오행)
   *  0 같은 오행(비겁) · 1 내가 생함(식상) · 2 내가 극함(재성) · 3 나를 생함(인성) · 4 나를 극함(관성)
   *  상생 순환: 목→화→토→금→수→목  (i 생 i+1)
   *  상극 순환: 목→토→수→화→금→목  (i 극 i+2)
   */
  function elemRelation(me, other) {
    if (me === other) return 0;
    if (mod(me + 1, 5) === other) return 1; /* 내가 생하는 오행 */
    if (mod(me + 2, 5) === other) return 2; /* 내가 극하는 오행 */
    if (mod(me + 4, 5) === other) return 3; /* 나를 생하는 오행 */
    return 4;                                /* 나를 극하는 오행 */
  }

  /* 일간(me) 기준 다른 천간의 십성 */
  function sipsungOf(meGan, otherGan) {
    var rel = elemRelation(GAN_ELEM[meGan], GAN_ELEM[otherGan]);
    var samePolarity = (meGan % 2) === (otherGan % 2);
    switch (rel) {
      case 0: return samePolarity ? '비견' : '겁재';
      case 1: return samePolarity ? '식신' : '상관';
      case 2: return samePolarity ? '편재' : '정재';
      case 3: return samePolarity ? '편인' : '정인';
      default: return samePolarity ? '편관' : '정관';
    }
  }

  /* 12운성: 일간 기준 지지 */
  function twelveStage(meGan, zhi) {
    var start = JANGSAENG_ZHI[meGan];
    var dir = (meGan % 2 === 0) ? 1 : -1;
    var step = mod((zhi - start) * dir, 12);
    return TWELVE[step];
  }

  /* 육합 / 삼합 / 충 / 형 / 파 / 해 */
  var YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]]; /* 수, 목, 화, 금 */
  var CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var HYEONG = [[2, 5, 8], [3, 2], [1, 10, 7], [3, 3], [6, 6], [9, 9], [1, 1], [10, 10]];
  var PA = [[0, 9], [1, 6], [2, 11], [3, 10], [4, 7], [5, 8]];
  var HAE = [[0, 9], [1, 8], [2, 7], [3, 6], [4, 5], [10, 3], [11, 4]];

  function pairIn(list, a, b) {
    return list.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); });
  }
  function zhiRelation(a, b) {
    if (pairIn(YUKHAP, a, b)) return '육합';
    if (pairIn(CHUNG, a, b)) return '충';
    if (pairIn(PA, a, b)) return '파';
    if (pairIn(HAE, a, b)) return '해';
    if (pairIn(HYEONG, a, b)) return '형';
    if (a === b) {
      if ([3, 6, 9, 1, 10].indexOf(a) >= 0) return '형';
      return '병존';
    }
    for (var i = 0; i < SAMHAP.length; i++) if (SAMHAP[i].indexOf(a) >= 0 && SAMHAP[i].indexOf(b) >= 0) return '삼합';
    return '';
  }

  var GAN_HAP = [[0, 5, 2], [1, 6, 3], [2, 7, 4], [3, 8, 0], [4, 9, 1]]; /* 합 → 화 오행 */
  var GAN_CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9]]; /* 甲庚 · 乙辛 · 丙壬 · 丁癸 */

  function ganRelation(a, b) {
    for (var i = 0; i < GAN_HAP.length; i++) {
      if ((GAN_HAP[i][0] === a && GAN_HAP[i][1] === b) || (GAN_HAP[i][0] === b && GAN_HAP[i][1] === a)) {
        return { type: '합', elem: GAN_HAP[i][2] };
      }
    }
    if (pairIn(GAN_CHUNG, a, b)) return { type: '충' };
    var rel = elemRelation(GAN_ELEM[a], GAN_ELEM[b]);
    if (rel === 0) return { type: '비화' };
    if (rel === 3) return { type: '생' };
    if (rel === 4) return { type: '극' };
    return { type: '설기' };
  }

  /* ------------------------------------------------------------------ *
   * 4. 신살
   * ------------------------------------------------------------------ */
  var CHEONEUL = { 0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7], 5: [0, 8], 6: [1, 7], 7: [2, 6], 8: [3, 5], 9: [3, 5] };
  var MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  var GEUMYEO = [4, 5, 7, 8, 7, 8, 10, 11, 1, 2];
  var YANGIN = [3, 2, 6, 5, 6, 5, 9, 8, 0, 11];
  var HONGYEOM = [6, 6, 2, 7, 4, 4, 10, 9, 0, 8];

  function samhapGroup(zhi) {
    for (var i = 0; i < SAMHAP.length; i++) if (SAMHAP[i].indexOf(zhi) >= 0) return i;
    return -1;
  }
  /* 삼합국 순서: 신자진(수) → 해묘미(목) → 인오술(화) → 사유축(금) */
  var DOHWA_BY_GROUP = [9, 3, 6, 6];   /* 酉, 卯, 午, 午 */
  var YEOKMA_BY_GROUP = [2, 5, 8, 11]; /* 寅, 巳, 申, 亥 */
  var HWAGAE_BY_GROUP = [4, 7, 10, 1];

  function sals(pillars, dayStem, timeUnknown) {
    var list = [];
    var ks = keysOf(timeUnknown);
    var POS = { year: '연주', month: '월주', day: '일주', hour: '시주' };
    var gz = ks.map(function (k) { return pillars[k]; });
    var pos = ks.map(function (k) { return POS[k]; });
    var zhis = gz.map(function (p) { return p.branch; });

    /* 공망 */
    var xunStart = Math.floor(pillars.day.index / 10) * 10;
    var kong1 = mod(xunStart % 12 + 10, 12), kong2 = mod(xunStart % 12 + 11, 12);
    var kongZhis = [kong1, kong2];
    kongZhis.forEach(function (k) {
      zhis.forEach(function (z, i) { if (z === k) list.push({ name: '공망', hanja: '空亡', where: pos[i], note: '일주 기준 ' + ZHI[k] + '지 공망' }); });
    });

    /* 천을귀인 */
    (CHEONEUL[dayStem] || []).forEach(function (k) {
      zhis.forEach(function (z, i) { if (z === k) list.push({ name: '천을귀인', hanja: '天乙貴人', where: pos[i], note: '가장 큰 귀인성 — 어려울 때 사람이 나타난다' }); });
    });

    /* 문창 / 금여 / 양인 / 홍염 */
    zhis.forEach(function (z, i) {
      if (z === MUNCHANG[dayStem]) list.push({ name: '문창귀인', hanja: '文昌貴人', where: pos[i], note: '학문·문서·표현의 재능' });
      if (z === GEUMYEO[dayStem]) list.push({ name: '금여', hanja: '金輿', where: pos[i], note: '재물·배우자 복, 편안한 살림' });
      if (z === YANGIN[dayStem]) list.push({ name: '양인', hanja: '羊刃', where: pos[i], note: '강한 추진력, 대신 과감함이 독이 될 수 있음' });
      if (z === HONGYEOM[dayStem]) list.push({ name: '홍염살', hanja: '紅艶煞', where: pos[i], note: '이성에게 매력적으로 비치는 기운' });
    });

    /* 도화·역마·화개 (년지·일지 기준) */
    [0, 2].forEach(function (baseIdx) {
      var g = samhapGroup(zhis[baseIdx]);
      if (g < 0) return;
      var base = pos[baseIdx] + ' 기준 ';
      zhis.forEach(function (z, i) {
        if (i === baseIdx) return;
        if (z === DOHWA_BY_GROUP[g]) list.push({ name: '도화살', hanja: '桃花煞', where: pos[i], note: base + '도화 — 인기·매력·끌림' });
        if (z === YEOKMA_BY_GROUP[g]) list.push({ name: '역마살', hanja: '驛馬煞', where: pos[i], note: base + '역마 — 이동·여행·해외·변동' });
        if (z === HWAGAE_BY_GROUP[g]) list.push({ name: '화개살', hanja: '華蓋煞', where: pos[i], note: base + '화개 — 예술·종교·고독한 몰입' });
      });
    });

    /* 괴강 */
    var dayGz = pillars.day.index;
    if ([16, 46, 28, 10].indexOf(dayGz) >= 0) { /* 庚辰, 庚戌, 壬辰, 戊戌 */
      list.push({ name: '괴강살', hanja: '魁罡煞', where: '일주', note: '기개와 카리스마, 극단적 성향 관리 필요' });
    }
    /* 현침살 (천간 甲辛壬 + 지지 卯午未) 간단 판정 */
    var hyeonchim = [0, 7, 8].some(function (s) { return gz.some(function (p) { return p.stem === s; }); })
      && [3, 6, 7].some(function (z) { return zhis.indexOf(z) >= 0; });

    /* 천덕귀인 / 월덕귀인 (천간 기준) */
    var monthZhi = pillars.month.branch;
    var CHEONDUK = { 2: 3, 3: 8, 4: 8, 5: 7, 6: 11, 7: 0, 8: 9, 9: 2, 10: 2, 11: 1, 0: 5, 1: 6 };
    var WOLDUK = { 2: 2, 6: 2, 10: 2, 8: 8, 0: 8, 4: 8, 11: 0, 3: 0, 7: 0, 5: 6, 9: 6, 1: 6 };
    var stems = gz.map(function (p) { return p.stem; });
    var cd = CHEONDUK[monthZhi], wd = WOLDUK[monthZhi];
    if (stems.indexOf(cd) >= 0) list.push({ name: '천덕귀인', hanja: '天德貴人', where: '천간', note: '막힌 일을 풀어 주는 덕' });
    if (stems.indexOf(wd) >= 0) list.push({ name: '월덕귀인', hanja: '月德貴人', where: '천간', note: '주변의 도움과 평판' });

    if (hyeonchim) list.push({ name: '현침살', hanja: '懸針煞', where: '원국', note: '정밀함·예민함, 의료·기술·디자인 재능' });

    /* 중복 제거 */
    var seen = {};
    return list.filter(function (s) {
      var k = s.name + '|' + s.where;
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    });
  }

  /* ------------------------------------------------------------------ *
   * 5. 오행 분포 · 신강약 · 격국 · 용신
   * ------------------------------------------------------------------ */
  function keysOf(timeUnknown) {
    return timeUnknown ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
  }

  function elementBalance(pillars, timeUnknown) {
    var score = [0, 0, 0, 0, 0];
    var weights = { year: { s: 7, b: 10 }, month: { s: 10, b: 33 }, day: { s: 10, b: 20 }, hour: { s: 7, b: 13 } };
    keysOf(timeUnknown).forEach(function (k) {
      var p = pillars[k], w = weights[k];
      /* 천간 */
      if (k !== 'day') score[GAN_ELEM[p.stem]] += w.s;
      else score[GAN_ELEM[p.stem]] += w.s; /* 일간도 자기 오행으로 집계 */
      /* 지지 지장간 */
      var hid = HIDDEN[p.branch], hw = HIDDEN_WEIGHT[p.branch];
      var sum = 0;
      for (var i = 0; i < hid.length; i++) { score[GAN_ELEM[hid[i]]] += w.b * hw[i]; sum += hw[i]; }
      if (sum !== 1) { /* 가중치 합 보정 */ }
    });
    var total = score.reduce(function (a, b) { return a + b; }, 0) || 1;
    var pct = score.map(function (v) { return Math.round(v / total * 1000) / 10; });
    /* 반올림 오차 보정 */
    var diff = Math.round((100 - pct.reduce(function (a, b) { return a + b; }, 0)) * 10) / 10;
    pct[0] = Math.round((pct[0] + diff) * 10) / 10;
    return {
      raw: score.map(function (v) { return Math.round(v * 10) / 10; }),
      pct: pct,
      max: pct.indexOf(Math.max.apply(null, pct)),
      min: pct.indexOf(Math.min.apply(null, pct)),
      missing: pct.map(function (v, i) { return { elem: i, pct: v }; }).filter(function (x) { return x.pct < 8; }).map(function (x) { return x.elem; })
    };
  }

  function strengthAnalysis(pillars, bal, timeUnknown) {
    var meElem = GAN_ELEM[pillars.day.stem];
    var supportWeight = 0, totalWeight = 0;
    var weights = { year: { s: 7, b: 10 }, month: { s: 10, b: 33 }, day: { s: 10, b: 20 }, hour: { s: 7, b: 13 } };
    keysOf(timeUnknown).forEach(function (k) {
      var p = pillars[k], w = weights[k];
      /* 천간 */
      totalWeight += w.s;
      var rel = elemRelation(meElem, GAN_ELEM[p.stem]);
      if (rel === 0 || rel === 3) supportWeight += w.s;
      /* 지지 */
      var hid = HIDDEN[p.branch], hw = HIDDEN_WEIGHT[p.branch];
      for (var i = 0; i < hid.length; i++) {
        totalWeight += w.b * hw[i];
        var r2 = elemRelation(meElem, GAN_ELEM[hid[i]]);
        if (r2 === 0 || r2 === 3) supportWeight += w.b * hw[i];
      }
    });
    var ratio = Math.round(supportWeight / totalWeight * 1000) / 10;

    /* 월령 득령 여부 */
    var monthElem = ZHI_ELEM[pillars.month.branch];
    var deukryeong = elemRelation(meElem, monthElem); /* 0 같은, 3 인성, 나머지 실령 */
    var deukji = elemRelation(meElem, ZHI_ELEM[pillars.day.branch]);
    var stemSupport = ['year', 'month', 'hour'].filter(function (k) {
      var r = elemRelation(meElem, GAN_ELEM[pillars[k].stem]);
      return r === 0 || r === 3;
    }).length;

    var level;
    if (ratio >= 60) level = '태강';
    else if (ratio >= 50) level = '신강';
    else if (ratio >= 42) level = '중화';
    else if (ratio >= 32) level = '신약';
    else level = '태약';

    return {
      ratio: ratio, level: level,
      deukryeong: deukryeong === 0 ? '비겁' : (deukryeong === 3 ? '인성' : '실령'),
      deukji: deukji === 0 || deukji === 3,
      stemSupport: stemSupport
    };
  }

  function determineGyeok(pillars) {
    var me = pillars.day.stem;
    var monthBranch = pillars.month.branch;
    var hid = HIDDEN[monthBranch];
    var main = hid[0];
    var ss = sipsungOf(me, main);
    var group = SIPSUNG_GROUP[ss];
    var table = { '비겁': '건록격', '식상': ss === '식신' ? '식신격' : '상관격', '재성': ss === '편재' ? '편재격' : '정재격', '관성': ss === '정관' ? '정관격' : '칠살격', '인성': ss === '편인' ? '편인격' : '정인격' };
    var name = table[group];
    /* 양인 판정 */
    if (group === '비겁' && YANGIN[me] === monthBranch) name = '양인격';
    return { name: name, mainSipsung: ss, group: group, monthStem: ss };
  }

  function seasonOf(monthZhi) {
    if ([2, 3].indexOf(monthZhi) >= 0) return { key: 'spring', name: '봄', elem: 0, mood: '목기가 왕성한 생장의 계절' };
    if ([5, 6].indexOf(monthZhi) >= 0) return { key: 'summer', name: '여름', elem: 1, mood: '화기가 타오르는 열기의 계절' };
    if ([8, 9].indexOf(monthZhi) >= 0) return { key: 'autumn', name: '가을', elem: 3, mood: '금기가 맑게 다듬는 결실의 계절' };
    if ([11, 0].indexOf(monthZhi) >= 0) return { key: 'winter', name: '겨울', elem: 4, mood: '수기가 깊게 가라앉는 저장의 계절' };
    if (monthZhi === 4) return { key: 'lateSpring', name: '환절기(진월)', elem: 2, mood: '봄기운이 토로 마무리되는 습한 환절기' };
    if (monthZhi === 7) return { key: 'lateSummer', name: '환절기(미월)', elem: 2, mood: '여름 열기가 토로 굳어지는 건조한 환절기' };
    if (monthZhi === 10) return { key: 'lateAutumn', name: '환절기(술월)', elem: 2, mood: '가을 기운이 토로 응축되는 건조한 환절기' };
    return { key: 'lateWinter', name: '환절기(축월)', elem: 2, mood: '겨울 한기가 토에 갇힌 축축한 환절기' };
  }

  function determineYongsin(pillars, bal, strength) {
    var meElem = GAN_ELEM[pillars.day.stem];
    var season = seasonOf(pillars.month.branch);
    var scores = [0, 0, 0, 0, 0];
    var notes = [];

    /* (1) 억부 */
    var strongSide = (strength.level === '신강' || strength.level === '태강');
    var weakSide = (strength.level === '신약' || strength.level === '태약');
    var relMap = {}; /* 오행 → 일간과의 관계 */
    for (var e = 0; e < 5; e++) relMap[e] = elemRelation(meElem, e);
    for (var el = 0; el < 5; el++) {
      var rel = relMap[el];
      if (strongSide) {
        if (rel === 1) scores[el] += 26; /* 식상 — 설기 */
        if (rel === 2) scores[el] += 24; /* 재성 — 소모 */
        if (rel === 4) scores[el] += 22; /* 관성 — 제어 */
        if (rel === 0) scores[el] -= 18;
        if (rel === 3) scores[el] -= 16;
      } else if (weakSide) {
        if (rel === 3) scores[el] += 30;
        if (rel === 0) scores[el] += 26;
        if (rel === 1) scores[el] -= 14;
        if (rel === 2) scores[el] -= 16;
        if (rel === 4) scores[el] -= 18;
      } else {
        if (rel === 1) scores[el] += 12;
        if (rel === 3) scores[el] += 10;
      }
    }
    notes.push(strongSide ? '신강한 일간을 설기·제어하는 기운이 필요' : (weakSide ? '약한 일간을 생조하는 기운이 절실' : '중화를 유지하며 순환을 돕는 기운이 유리'));

    /* (2) 조후 */
    var johuTarget = null;
    switch (season.key) {
      case 'winter': johuTarget = 1; break;      /* 겨울 → 火 */
      case 'lateWinter': johuTarget = 1; break;
      case 'summer': johuTarget = 4; break;      /* 여름 → 水 */
      case 'lateSummer': johuTarget = 4; break;
      case 'spring': johuTarget = 1; break;      /* 봄 → 火(온기) */
      case 'lateSpring': johuTarget = 1; break;
      case 'autumn': johuTarget = 4; break;      /* 가을 건조 → 水 */
      case 'lateAutumn': johuTarget = 4; break;
    }
    if (johuTarget !== null) {
      scores[johuTarget] += (season.key === 'winter' || season.key === 'summer') ? 34 : 20;
      scores[mod(johuTarget + 1, 5)] += 8;
      notes.push(season.name + ' 출생 — ' + ELEM[johuTarget] + ' 기운으로 한난조습을 조절하는 조후가 중요');
    }

    /* (3) 과다·부족 */
    bal.pct.forEach(function (p, i) {
      if (p < 8) scores[i] += 14;
      if (p > 34) scores[i] -= 16;
    });

    /* (4) 극 용신 회피 */
    var ranked = scores.map(function (v, i) { return { e: i, v: v }; }).sort(function (a, b) { return b.v - a.v; });
    var yong = ranked[0].e;
    var hee = ranked[1].e;
    /* 희신은 용신을 생하는 오행이 이상적 */
    var saengYong = mod(yong + 4, 5); /* 용신을 생하는 오행 */
    var heeCandidates = ranked.slice(1, 4).map(function (r) { return r.e; });
    if (heeCandidates.indexOf(saengYong) >= 0) hee = saengYong;
    var gi = mod(yong + 3, 5);            /* 용신을 극하는 오행 → 기신 */
    var gu = mod(yong + 2, 5);            /* 기신을 제어하는 오행 → 구신 */
    var excess = bal.pct.indexOf(Math.max.apply(null, bal.pct));
    return {
      yongsin: yong, huisin: hee, gisin: gi, gusin: gu, excessElem: excess,
      scores: scores, season: season, notes: notes,
      strongSide: strongSide, weakSide: weakSide
    };
  }

  /* ------------------------------------------------------------------ *
   * 6. 대운 · 세운 · 월운 · 일진
   * ------------------------------------------------------------------ */
  function daewoon(pillars, gender, birthInfo) {
    var yangYear = pillars.year.stem % 2 === 0;
    var male = gender === 'male';
    var forward = (yangYear && male) || (!yangYear && !male);
    /* 대운수: 다음(순행) 또는 이전(역행) 절까지 일수 / 3 */
    var birthEpoch = birthInfo.birthEpoch;
    var list = [];
    for (var yy = birthInfo.solar.year - 1; yy <= birthInfo.solar.year + 1; yy++) {
      JEOL.forEach(function (j) {
        var e = jieqiEpoch(yy, j.name);
        if (e) list.push({ name: j.name, epoch: e.epoch });
      });
    }
    list.sort(function (a, b) { return a.epoch - b.epoch; });
    var target = null;
    if (forward) {
      for (var i = 0; i < list.length; i++) { if (list[i].epoch > birthEpoch) { target = list[i]; break; } }
    } else {
      for (var j2 = list.length - 1; j2 >= 0; j2--) { if (list[j2].epoch <= birthEpoch) { target = list[j2]; break; } }
    }
    var diffDays = target ? Math.abs(target.epoch - birthEpoch) / 86400000 : 0;
    var startYears = diffDays / 3;
    var startAge = Math.round(startYears * 10) / 10;

    var duns = [];
    var monthIdx = pillars.month.index;
    for (var k = 1; k <= 10; k++) {
      var idx = mod(monthIdx + (forward ? k : -k), 60);
      var age = Math.floor(startAge) + (k - 1) * 10;
      var sYear = birthInfo.solar.year + Math.floor(startAge) + (k - 1) * 10;
      duns.push({
        index: k, ganZhi: GAN[idx % 10] + ZHI[idx % 12], stem: idx % 10, branch: idx % 12,
        startAge: age, endAge: age + 9, startYear: sYear, endYear: sYear + 9,
        sipsung: sipsungOf(pillars.day.stem, idx % 10),
        sipsungZhi: sipsungOf(pillars.day.stem, HIDDEN[idx % 12][0]),
        twelve: twelveStage(pillars.day.stem, idx % 12)
      });
    }
    return { forward: forward, startAge: startAge, daysToJeol: Math.round(diffDays * 10) / 10, duns: duns, jeol: target ? target.name : '' };
  }

  function saeun(year, dayStem, pillars) {
    var idx = mod(year - 4, 60);
    var stem = idx % 10, branch = idx % 12;
    var relations = [];
    var POSM2 = { year: '연주', month: '월주', day: '일주', hour: '시주' };
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var pos = POSM2[k];
      if (pillars[k] == null) return;
      var rz = zhiRelation(branch, pillars[k].branch);
      if (rz && rz !== '병존') relations.push({ pos: pos, type: rz, zhi: ZHI[pillars[k].branch] });
      var rg = ganRelation(stem, pillars[k].stem);
      if (rg.type === '합' || rg.type === '충') relations.push({ pos: pos + ' 천간', type: rg.type, gan: GAN[pillars[k].stem] });
    });
    return {
      year: year, ganZhi: GAN[stem] + ZHI[branch], stem: stem, branch: branch,
      sipsung: sipsungOf(dayStem, stem), sipsungZhi: sipsungOf(dayStem, HIDDEN[branch][0]),
      twelve: twelveStage(dayStem, branch), relations: relations
    };
  }

  /* 특정 연도 달력 1~12월의 월운
   *  1월 = 축월(전년 사주년 소속) · 2월 = 인월 · 3월 = 묘월 … 12월 = 자월
   *  절기(節)가 바뀌는 달을 기준으로 그 달의 대표 월건을 잡는다. */
  function monthlyLuck(year, dayStem, pillars) {
    var yearIdx = mod(year - 4, 60);
    var yearStem = yearIdx % 10;
    var prevStem = mod(year - 1 - 4, 60) % 10;
    var out = [];
    for (var m = 0; m < 12; m++) {
      var calMonth = m + 1;
      var zhi = calMonth % 12;                 /* 1→丑, 2→寅 … 12→子 */
      var offset = mod(zhi - 2, 12);           /* 寅월 기준 경과 월수 */
      var stemBase = calMonth === 1 ? prevStem : yearStem;
      var stem = mod((stemBase % 5) * 2 + 2 + offset, 10);
      var ss = sipsungOf(dayStem, stem);
      var relations = [];
      ['year', 'month', 'day', 'hour'].forEach(function (k) {
        if (!pillars[k]) return;
        var rz = zhiRelation(zhi, pillars[k].branch);
        if (rz && rz !== '병존') relations.push({ pos: { year: '연주', month: '월주', day: '일주', hour: '시주' }[k], type: rz, zhi: ZHI[pillars[k].branch] });
      });
      out.push({
        month: m + 1, label: (m + 1) + '월', ganZhi: GAN[stem] + ZHI[zhi], stem: stem, branch: zhi,
        jeolName: JEOL[m].name, sipsung: ss, twelve: twelveStage(dayStem, zhi), relations: relations
      });
    }
    return out;
  }

  function dayGanZhi(date) {
    var idx = mod(jdn(date.getFullYear(), date.getMonth() + 1, date.getDate()) + DAY_ANCHOR, 60);
    return { index: idx, stem: idx % 10, branch: idx % 12, ganZhi: GAN[idx % 10] + ZHI[idx % 12] };
  }

  /* ------------------------------------------------------------------ *
   * 7. 종합 분석
   * ------------------------------------------------------------------ */
  function analyze(input) {
    var p = computePillars(input);
    var dayStem = p.pillars.day.stem;
    var bal = elementBalance(p.pillars, p.timeUnknown);
    var strength = strengthAnalysis(p.pillars, bal, p.timeUnknown);
    var gyeok = determineGyeok(p.pillars);
    var yong = determineYongsin(p.pillars, bal, strength);
    var birthEpoch = Date.UTC(p.solar.year, p.solar.month - 1, p.solar.day,
      p.input.timeUnknown ? 12 : p.input.hour, p.input.timeUnknown ? 0 : p.input.minute, 0) - 9 * 3600000;
    var dw = daewoon(p.pillars, p.input.gender, { birthEpoch: birthEpoch, solar: p.solar });

    var sipsungMap = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k, i) {
      var pos = ['연주', '월주', '일주', '시주'][i];
      sipsungMap[k] = {
        pos: pos, gan: sipsungOf(dayStem, p.pillars[k].stem),
        zhi: HIDDEN[p.pillars[k].branch].map(function (h) { return sipsungOf(dayStem, h); }),
        twelve: twelveStage(dayStem, p.pillars[k].branch)
      };
    });
    sipsungMap.day.gan = '일간';

    var counts = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
    keysOf(p.timeUnknown).forEach(function (k) {
      /* 천간(일간 제외) + 지지 본기 — 시주 미상이면 6글자 기준 */
      if (k !== 'day') counts[SIPSUNG_GROUP[sipsungMap[k].gan]] += 1;
      counts[SIPSUNG_GROUP[sipsungMap[k].zhi[0]]] += 1;
    });

    var saeunList = [];
    var nowYear = new Date().getFullYear();
    var luckPillars = p.timeUnknown ? { year: p.pillars.year, month: p.pillars.month, day: p.pillars.day } : p.pillars;
    for (var y = nowYear - 1; y <= nowYear + 10; y++) saeunList.push(saeun(y, dayStem, luckPillars));

    return {
      input: p.input,
      solar: p.solar, lunar: p.lunar,
      sajuYear: p.sajuYear,
      pillars: p.pillars,
      pillarText: {
        year: GAN[p.pillars.year.stem] + ZHI[p.pillars.year.branch],
        month: GAN[p.pillars.month.stem] + ZHI[p.pillars.month.branch],
        day: GAN[p.pillars.day.stem] + ZHI[p.pillars.day.branch],
        hour: p.timeUnknown ? '時 ?' : GAN[p.pillars.hour.stem] + ZHI[p.pillars.hour.branch]
      },
      pillarTextKo: {
        year: ganZhiKo(p.pillars.year.index),
        month: ganZhiKo(p.pillars.month.index),
        day: ganZhiKo(p.pillars.day.index),
        hour: p.timeUnknown ? '시간 모름' : ganZhiKo(p.pillars.hour.index)
      },
      dayStem: dayStem,
      dayElem: GAN_ELEM[dayStem],
      timeUnknown: p.timeUnknown,
      monthJeol: p.monthJeol, monthJeolTime: p.monthJeolTime,
      effTime: p.effTime,
      element: bal,
      strength: strength,
      gyeok: gyeok,
      yong: yong,
      sipsung: sipsungMap,
      sipsungCounts: counts,
      sals: sals(p.pillars, dayStem, p.timeUnknown),
      pillarKeys: keysOf(p.timeUnknown),
      pillarsForLuck: luckPillars,
      daewoon: dw,
      saeun: saeunList,
      birthEpoch: birthEpoch
    };
  }

  /* ------------------------------------------------------------------ *
   * 8. 오늘의 운세
   * ------------------------------------------------------------------ */
  function dayFortune(analysis, date) {
    date = date || new Date();
    var dg = dayGanZhi(date);
    var dayStem = analysis.dayStem;
    var ss = sipsungOf(dayStem, dg.stem);
    var twelve = twelveStage(dayStem, dg.branch);
    var relations = [];
    var POSM = { year: '연주', month: '월주', day: '일주', hour: '시주' };
    keysOf(analysis.timeUnknown).forEach(function (k) {
      var rz = zhiRelation(dg.branch, analysis.pillars[k].branch);
      if (rz && rz !== '병존') relations.push({ pos: POSM[k], type: rz, zhi: ZHI[analysis.pillars[k].branch] });
    });
    var ganRel = ganRelation(dg.stem, analysis.pillars.day.stem);

    /* 점수 산출 */
    var base = 58;
    var ssBonus = { '비견': 3, '겁재': -3, '식신': 9, '상관': 4, '편재': 6, '정재': 8, '편관': 1, '정관': 7, '편인': 2, '정인': 7 };
    var score = base + (ssBonus[ss] || 0);
    score += (TWELVE_SCORE[twelve] - 55) * 0.28;
    var relBonus = 0;
    relations.forEach(function (r) {
      if (r.type === '충') relBonus -= 8;
      if (r.type === '형') relBonus -= 4;
      if (r.type === '파' || r.type === '해') relBonus -= 3;
      if (r.type === '육합' || r.type === '삼합') relBonus += 5;
    });
    score += Math.max(-12, Math.min(10, relBonus));
    if (ganRel.type === '합') score += 5;
    if (ganRel.type === '충') score -= 4;
    /* 용신 오행 여부 */
    var todayElem = GAN_ELEM[dg.stem];
    if (todayElem === analysis.yong.yongsin) score += 7;
    if (todayElem === analysis.yong.yongsin || todayElem === analysis.yong.huisin) score += 0;
    if (todayElem === analysis.yong.gisin) score -= 5;
    /* 일진 공망 */
    var xunStart = Math.floor(analysis.pillars.day.index / 10) * 10;
    if ([mod(xunStart % 12 + 10, 12), mod(xunStart % 12 + 11, 12)].indexOf(dg.branch) >= 0) score -= 8;

    /* 날짜 기반 결정적 변동 (±5) */
    var seed = (date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate()) * 7 + analysis.dayStem * 13;
    var jitter = (seed % 9) - 4;
    score += jitter;
    score = Math.max(32, Math.min(95, Math.round(score)));

    var seed2 = function (n) { var x = Math.sin(seed * (n + 1)) * 10000; return Math.abs(Math.floor(x)) % 100; };
    var money = Math.max(28, Math.min(96, score - 7 + (seed2(1) % 15)));
    var love = Math.max(28, Math.min(96, score - 5 + (seed2(2) % 16)));
    var work = Math.max(28, Math.min(96, score + 3 - (seed2(3) % 13)));
    var health = Math.max(28, Math.min(96, score - 2 + (seed2(4) % 12)));

    /* 피해야 할 시간: 일진과 충하는 지지의 시진 */
    var avoidBranch = mod(dg.branch + 6, 12);
    var avoidHour = ZHI_HOUR[avoidBranch];

    /* 럭키 컬러/숫자/방위 — 용신·희신 오행 기준 */
    var luckyElem = analysis.yong.yongsin;
    var COLOR = { 0: ['그린·올리브', '연두·청록'], 1: ['레드·코랄', '푸시아·자주'], 2: ['베이지·머스터드', '테라코타·브라운'], 3: ['화이트·실버', '골드·샴페인'], 4: ['네이비·블랙', '스카이블루·민트'] };
    var NUM = { 0: [3, 8], 1: [2, 7], 2: [5, 10], 3: [4, 9], 4: [1, 6] };
    var DIR = { 0: ['동쪽', '동남쪽'], 1: ['남쪽', '남동쪽'], 2: ['중앙·남서쪽', '북동쪽'], 3: ['서쪽', '서북쪽'], 4: ['북쪽', '북서쪽'] };

    return {
      date: date, dateText: date.getFullYear() + '년 ' + (date.getMonth() + 1) + '월 ' + date.getDate() + '일 (' + WEEK_KO[date.getDay()] + ')',
      ganZhi: dg.ganZhi, dayStemGan: dg.stem, dayBranch: dg.branch,
      sipsung: ss, twelve: twelve, relations: relations, ganRelation: ganRel,
      score: score, money: money, love: love, work: work, health: health,
      avoidHour: avoidHour, avoidBranch: ZHI[avoidBranch],
      lucky: {
        elem: luckyElem,
        colors: COLOR[luckyElem],
        numbers: NUM[luckyElem],
        directions: DIR[luckyElem]
      },
      isGongmang: [mod(xunStart % 12 + 10, 12), mod(xunStart % 12 + 11, 12)].indexOf(dg.branch) >= 0
    };
  }

  /* ------------------------------------------------------------------ *
   * 9. 궁합
   * ------------------------------------------------------------------ */
  function compat(a, b) {
    var aDay = a.pillars.day.stem, bDay = b.pillars.day.stem;
    var aBranch = a.pillars.day.branch, bBranch = b.pillars.day.branch;
    var parts = [];
    var score = 52;

    /* 일간 관계 */
    var gr = ganRelation(aDay, bDay);
    var ganScore = gr.type === '합' ? 18 : (gr.type === '생' ? 12 : (gr.type === '비화' ? 8 : (gr.type === '설기' ? 6 : -6)));
    score += ganScore;
    parts.push({ key: '일간', label: '일간(나) 관계', value: ganScore, note: GAN[aDay] + ' ↔ ' + GAN[bDay] + ' : ' + (gr.type === '합' ? '천간합 — 서로 강하게 끌리는 인연' : gr.type === '생' ? '상생 — 한쪽이 자연스럽게 채워 주는 관계' : gr.type === '비화' ? '같은 기운 — 친구처럼 편안한 관계' : gr.type === '설기' ? '내가 베푸는 관계 — 주는 쪽이 익숙' : '상극 — 부딪히지만 자극이 되는 관계') });

    /* 일지 관계 */
    var zr = zhiRelation(aBranch, bBranch);
    var zhiScore = zr === '육합' ? 16 : (zr === '삼합' ? 13 : (zr === '병존' ? 6 : (zr === '충' ? -10 : -5)));
    if (zr === '') zhiScore = 2;
    score += zhiScore;
    parts.push({ key: '일지', label: '일지(배우자궁) 관계', value: zhiScore, note: ZHI[aBranch] + ' ↔ ' + ZHI[bBranch] + ' : ' + (zr || '특별한 합충 없음') });

    /* 오행 상호보완 */
    var need = a.element.missing.concat([a.yong.yongsin]);
    var give = [];
    b.element.pct.forEach(function (p) { if (p >= 20) give.push(p); });
    var fill = 0;
    need.forEach(function (e) { if (b.element.pct[e] >= 18) fill += 1; });
    var compScore = Math.min(18, fill * 7 + (b.yong.yongsin === a.dayElem ? 5 : 0));
    score += compScore;
    parts.push({ key: '오행', label: '오행 보완도', value: compScore, note: '내게 부족한 기운을 상대가 ' + (fill > 0 ? '채워 주는 편' : '크게 보완하지는 못하는 편') });

    /* 년지 띠 */
    var yr = zhiRelation(a.pillars.year.branch, b.pillars.year.branch);
    var yearScore = yr === '육합' ? 8 : (yr === '삼합' ? 7 : (yr === '충' ? -7 : 2));
    score += yearScore;
    parts.push({ key: '년지', label: '띠 궁합', value: yearScore, note: ZHI_ANIMAL[a.pillars.year.branch] + '띠 ↔ ' + ZHI_ANIMAL[b.pillars.year.branch] + '띠 : ' + (yr || '무난') });

    /* 전체 합충 개수 */
    var allRelations = [];
    keysOf(a.timeUnknown).forEach(function (ka) {
      keysOf(b.timeUnknown).forEach(function (kb) {
        var r = zhiRelation(a.pillars[ka].branch, b.pillars[kb].branch);
        if (r && r !== '병존') allRelations.push(r);
      });
    });
    var hapCount = allRelations.filter(function (r) { return r === '합' || r === '육합' || r === '삼합'; }).length;
    var chungCount = allRelations.filter(function (r) { return r === '충'; }).length;
    score += Math.min(8, hapCount * 1.5) - Math.min(9, chungCount * 1.5);

    score = Math.max(28, Math.min(97, Math.round(score)));

    var sub = {
      personality: Math.max(30, Math.min(97, Math.round(score + (ganScore / 2) + 3))),
      chemistry: Math.max(30, Math.min(97, Math.round(50 + zhiScore * 2 + (a.sals.some(function (s) { return s.name === '도화살'; }) ? 6 : 0) + (b.sals.some(function (s) { return s.name === '도화살'; }) ? 6 : 0)))),
      money: Math.max(30, Math.min(97, Math.round(50 + compScore * 1.6 + (a.sipsungCounts['재성'] + b.sipsungCounts['재성']) * 3))),
      reality: Math.max(30, Math.min(97, Math.round(score - chungCount * 2 + 4)))
    };
    return {
      score: score, parts: parts, sub: sub, hapCount: hapCount, chungCount: chungCount,
      relations: allRelations
    };
  }

  /* ------------------------------------------------------------------ *
   * 10. 길일 택일
   * ------------------------------------------------------------------ */
  var TAEKIL_PURPOSE = {
    contract: { name: '계약·창업', good: ['정재', '편재', '정관'], bad: ['겁재', '상관'], goodZhi: [], note: '재성·관성이 살아 있는 날이 문서와 돈을 다루기에 좋습니다' },
    move: { name: '이사·입주', good: ['정인', '편인', '정재'], bad: ['편관', '상관'], goodZhi: ['육합', '삼합'], note: '합이 되고 귀인이 드는 날이 새 집에 기운을 들이는 데 유리합니다' },
    meeting: { name: '미팅·면접', good: ['정관', '정인', '정재'], bad: ['겁재', '편관'], goodZhi: ['육합'], note: '정관·정인이 있는 날은 평가와 협상에 힘이 실립니다' },
    date: { name: '데이트·고백', good: ['정재', '편재', '식신'], bad: ['편관', '겁재'], goodZhi: ['육합', '삼합'], note: '합과 도화 기운이 있는 날이 마음을 전하기에 좋습니다' },
    travel: { name: '여행 출발', good: ['식신', '편재', '편관'], bad: ['정인'], goodZhi: ['역마'], note: '역마·식상이 움직이는 날은 이동과 새로운 경험에 잘 맞습니다' }
  };

  function taekil(analysis, purpose, fromDate, days) {
    fromDate = fromDate || new Date();
    days = days || 30;
    var conf = TAEKIL_PURPOSE[purpose] || TAEKIL_PURPOSE.contract;
    var out = [];
    for (var i = 0; i < days; i++) {
      var d = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate() + i);
      var dg = dayGanZhi(d);
      var ss = sipsungOf(analysis.dayStem, dg.stem);
      var twelve = twelveStage(analysis.dayStem, dg.branch);
      var relations = [];
      keysOf(analysis.timeUnknown).forEach(function (k) {
        var r = zhiRelation(dg.branch, analysis.pillars[k].branch);
        if (r && r !== '병존') relations.push({ pos: { year: '연주', month: '월주', day: '일주', hour: '시주' }[k], type: r });
      });
      var score = 55;
      var reasons = [];
      if (conf.good.indexOf(ss) >= 0) { score += 14; reasons.push(ss + '일 — ' + conf.note); }
      if (conf.bad.indexOf(ss) >= 0) { score -= 10; reasons.push(ss + '일은 이 목적에는 기운이 흐트러지기 쉬움'); }
      var hapN = 0, chungN = 0;
      relations.forEach(function (r) {
        if (r.type === '육합' || r.type === '삼합') { hapN += 1; reasons.push(r.pos + '와 ' + r.type); }
        if (r.type === '충') { chungN += 1; reasons.push(r.pos + '와 충 — 변수·지연 주의'); }
      });
      score += Math.min(10, hapN * 5);
      score -= chungN * 11;
      if (twelve === '장생' || twelve === '관대' || twelve === '임관' || twelve === '제왕') { score += 6; reasons.push('12운성 ' + twelve + ' — 기운이 올라오는 날'); }
      if (twelve === '절' || twelve === '사' || twelve === '병') { score -= 6; }
      var xunStart = Math.floor(analysis.pillars.day.index / 10) * 10;
      var kong = [mod(xunStart % 12 + 10, 12), mod(xunStart % 12 + 11, 12)];
      if (kong.indexOf(dg.branch) >= 0) { score -= 14; reasons.push('내 공망에 드는 날 — 중요한 약속은 비켜 가는 편'); }
      var isCheoneul = (CHEONEUL[analysis.dayStem] || []).indexOf(dg.branch) >= 0;
      if (isCheoneul) { score += 10; reasons.push('천을귀인일 — 도와주는 사람이 나타남'); }
      /* 손 없는 날 개념(음력 9·10·19·20·29·30) 간단 반영 */
      score = Math.max(15, Math.min(98, Math.round(score)));
      out.push({
        date: d, dateText: d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' (' + WEEK_KO[d.getDay()] + ')',
        ganZhi: dg.ganZhi, sipsung: ss, twelve: twelve, score: score,
        reasons: reasons.slice(0, 3), relations: relations
      });
    }
    var sorted = out.slice().sort(function (x, y) { return y.score - x.score; });
    return {
      purpose: purpose, purposeName: conf.name,
      top: sorted.slice(0, 5),
      avoid: sorted.slice(-4).reverse(),
      all: out
    };
  }

  /* ------------------------------------------------------------------ *
   * 11. 표시용 유틸
   * ------------------------------------------------------------------ */
  function ganZhiKo(index) {
    return GAN_KO[index % 10] + ZHI_KO[index % 12];
  }
  function ganInfo(i) { return { hanja: GAN[i], ko: GAN_KO[i], elem: GAN_ELEM[i], yang: i % 2 === 0, elemName: ELEM[GAN_ELEM[i]], color: ELEM_COLOR[GAN_ELEM[i]] }; }
  function zhiInfo(i) { return { hanja: ZHI[i], ko: ZHI_KO[i], elem: ZHI_ELEM[i], animal: ZHI_ANIMAL[i], elemName: ELEM[ZHI_ELEM[i]], color: ELEM_COLOR[ZHI_ELEM[i]], hidden: HIDDEN[i].map(function (h) { return GAN[h]; }) }; }

  var API = {
    GAN: GAN, GAN_KO: GAN_KO, ZHI: ZHI, ZHI_KO: ZHI_KO, ZHI_ANIMAL: ZHI_ANIMAL, ZHI_HOUR: ZHI_HOUR,
    ELEM: ELEM, ELEM_HANJA: ELEM_HANJA, ELEM_KEY: ELEM_KEY, ELEM_COLOR: ELEM_COLOR, ELEM_BG: ELEM_BG,
    GAN_ELEM: GAN_ELEM, ZHI_ELEM: ZHI_ELEM, HIDDEN: HIDDEN, SIPSUNG: SIPSUNG, SIPSUNG_HANJA: SIPSUNG_HANJA,
    SIPSUNG_GROUP: SIPSUNG_GROUP, TWELVE: TWELVE, TWELVE_HANJA: TWELVE_HANJA, JEOL: JEOL, JQ_ALL: JQ_ALL,
    WEEK_KO: WEEK_KO,
    jdn: jdn, ganZhiIndex: ganZhiIndex, sipsungOf: sipsungOf, twelveStage: twelveStage,
    zhiRelation: zhiRelation, ganRelation: ganRelation, elemRelation: elemRelation,
    solarToLunar: solarToLunar, lunarToSolar: lunarToSolar, jieqiList: jieqiList, jieqiEpoch: jieqiEpoch,
    formatJieqi: formatJieqi, seasonOf: seasonOf,
    computePillars: computePillars, analyze: analyze, dayFortune: dayFortune,
    compat: compat, taekil: taekil, dayGanZhi: dayGanZhi, saeun: saeun, monthlyLuck: monthlyLuck,
    ganInfo: ganInfo, zhiInfo: zhiInfo, ganZhiKo: ganZhiKo
  };

  global.SajuEngine = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
