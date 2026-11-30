/* ==========================================================================
 * gaewunEngine.js — 맞춤 개운법(開運法) 엔진
 * --------------------------------------------------------------------------
 *  용신·희신·기신, 부족/과다 오행, 조후(한난조습), 충살·신살을 근거로
 *  "그래서 오늘 무엇을 바꾸면 운이 트이는가"를 5개 영역으로 처방한다.
 * ========================================================================== */
(function (global) {
  'use strict';

  function S() { return global.SajuEngine; }
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) | 0; } return Math.abs(h); }

  /* 오행별 개운 데이터 */
  var ELEM_DATA = {
    0: {
      name: '목(木)', key: 'wood', direction: '동쪽', directionAlt: '동남쪽',
      colors: ['그린', '올리브', '연두', '청록'], hex: ['#3ecf8e', '#7cb342', '#a5d6a7', '#00897b'],
      avoidColors: ['화이트', '실버', '금속광'],
      materials: ['면·린넨', '원목', '가죽(식물성)', '대나무', '종이'],
      taste: '신맛', foods: ['레몬·라임', '식초 절임', '키위', '그린 샐러드', '녹차', '브로콜리'],
      drinks: ['녹차', '레몬물', '미지근한 물에 레몬 한 조각'],
      exercise: '스트레칭·요가·산책·등산처럼 몸을 길게 늘이는 운동',
      hobby: '식물 기르기, 독서, 글쓰기, 악기 배우기',
      space: ['관엽식물(스투키·몬스테라) 화분', '원목 소품', '대나무 발', '초록 계열 쿠션'],
      human: '성장하려는 사람, 배우는 사람, 교육·출판·콘텐츠 쪽 사람',
      animals: ['호랑이', '토끼'],
      items: [
        { name: '스투키·몬스테라 화분', why: '목 기운을 매일 눈에 보이게 채워 주는 가장 손쉬운 개운템', keyword: '관엽식물 화분' },
        { name: '원목 트레이·원목 시계', why: '책상 위 목 기운을 안정적으로 공급', keyword: '원목 트레이' },
        { name: '그린 계열 스카프·가방', why: '외출할 때 목 기운을 몸에 두르는 효과', keyword: '그린 스카프' },
        { name: '대나무·편백 디퓨저', why: '공간의 목 기운과 집중력을 함께 올림', keyword: '편백 디퓨저' }
      ]
    },
    1: {
      name: '화(火)', key: 'fire', direction: '남쪽', directionAlt: '남동쪽',
      colors: ['레드', '코랄', '오렌지', '푸시아'], hex: ['#ff5f56', '#ff8a65', '#ffb74d', '#ec407a'],
      avoidColors: ['네이비', '블랙', '짙은 남색'],
      materials: ['울·실크', '가죽(광택)', '메탈 포인트', '벨벳'],
      taste: '쓴맛', foods: ['다크초콜릿', '커피(오전)', '고추·고춧가루', '쑥갓', '토마토', '붉은 과일'],
      drinks: ['따뜻한 홍차', '생강차', '아메리카노(오전 한 잔)'],
      exercise: '달리기·줄넘기·복싱처럼 심박을 올리는 유산소, 햇빛 아래 운동',
      hobby: '공연·전시 보기, 사람 만나기, 노래·춤, 발표가 있는 모임',
      space: ['붉은 계열 조명·무드등', '향초(따뜻한 계열)', '액자 속 밝은 그림', '남쪽 창가 자리'],
      human: '표현이 밝은 사람, 나를 소개해 주는 사람, 마케팅·방송·영업 쪽 사람',
      animals: ['뱀', '말'],
      items: [
        { name: '따뜻한 색 무드등', why: '공간의 화 기운을 부드럽게 올려 기분과 의욕을 살림', keyword: '무드등 따뜻한 색' },
        { name: '레드·코랄 립 또는 소품', why: '얼굴 가까이 화 기운을 두면 표정과 말에 힘이 실림', keyword: '코랄 립스틱' },
        { name: '향초·디퓨저(시트러스 계열)', why: '냄새로 공간의 온도를 올리는 개운법', keyword: '시트러스 향초' },
        { name: '붉은 계열 노트·다이어리', why: '매일 손에 쥐는 물건으로 화 기운을 반복 노출', keyword: '레드 다이어리' }
      ]
    },
    2: {
      name: '토(土)', key: 'earth', direction: '중앙·남서쪽', directionAlt: '북동쪽',
      colors: ['베이지', '머스터드', '테라코타', '브라운'], hex: ['#d7b98e', '#e6b64c', '#c1683f', '#8d6e63'],
      avoidColors: ['형광색', '쨍한 원색'],
      materials: ['도자기', '황토·테라코타', '무광 세라믹', '코튼'],
      taste: '단맛', foods: ['고구마', '단호박', '밤', '잡곡밥', '대추', '두부'],
      drinks: ['보리차', '대추차', '따뜻한 물'],
      exercise: '맨발 걷기·플랭크·스쿼트처럼 몸의 중심을 잡는 운동',
      hobby: '도자기·요리·정리정돈·텃밭·서예',
      space: ['도자기 화병', '황토·테라코타 소품', '러그·패브릭', '남서쪽에 무거운 가구'],
      human: '든든한 사람, 말을 지키는 사람, 부동산·금융·행정 쪽 사람',
      animals: ['소', '양', '용', '개'],
      items: [
        { name: '도자기 화병·도자기 트레이', why: '토 기운을 안정적으로 오래 두는 소품', keyword: '도자기 화병' },
        { name: '테라코타·황토 인테리어 소품', why: '공간의 중심을 잡아 주는 개운템', keyword: '테라코타 소품' },
        { name: '베이지·브라운 러그', why: '발밑에서 토 기운을 받쳐 주어 안정감을 줌', keyword: '베이지 러그' },
        { name: '대추차·보리차 티백', why: '단맛으로 기운을 채우는 가장 쉬운 방법', keyword: '대추차 티백' }
      ]
    },
    3: {
      name: '금(金)', key: 'metal', direction: '서쪽', directionAlt: '서북쪽',
      colors: ['화이트', '실버', '골드', '샴페인'], hex: ['#f5f7fa', '#c9d1d9', '#d4af37', '#e8d8b0'],
      avoidColors: ['레드', '오렌지'],
      materials: ['메탈', '스틸', '실버 주얼리', '가죽', '새틴'],
      taste: '매운맛', foods: ['생강', '마늘', '무', '배', '버섯', '흰살 생선'],
      drinks: ['배차', '도라지차', '생강차'],
      exercise: '근력 운동·클라이밍·정리된 루틴의 조깅',
      hobby: '정리정돈, 미니멀 인테리어, 악기(금관·현), 장부 관리',
      space: ['금속 액자·거울', '화이트 수납', '서쪽 창가', '금속 쟁반'],
      human: '원칙이 분명한 사람, 일을 정확히 끝내는 사람, 법률·의료·엔지니어 쪽 사람',
      animals: ['원숭이', '닭'],
      items: [
        { name: '실버·스틸 액세서리', why: '몸에 직접 금 기운을 두는 가장 빠른 방법', keyword: '실버 목걸이' },
        { name: '화이트 수납함·정리 트레이', why: '공간을 정리해 금 기운의 결단력을 높임', keyword: '화이트 수납함' },
        { name: '금속 거울·메탈 프레임', why: '서쪽에 두면 금 기운을 보강', keyword: '메탈 거울' },
        { name: '배차·도라지차', why: '매운맛·흰색 식재료로 폐와 금 기운을 보강', keyword: '배차 티백' }
      ]
    },
    4: {
      name: '수(水)', key: 'water', direction: '북쪽', directionAlt: '북서쪽',
      colors: ['네이비', '블랙', '스카이블루', '민트'], hex: ['#1e3a8a', '#111827', '#64b5f6', '#4db6ac'],
      avoidColors: ['베이지', '머스터드'],
      materials: ['유리', '세라믹(광택)', '데님', '니트', '가죽(블랙)'],
      taste: '짠맛', foods: ['해조류', '검은콩', '굴·조개', '미역국', '블루베리', '오이'],
      drinks: ['물(충분히)', '오미자차', '보리차', '미지근한 물'],
      exercise: '수영·걷기·자전거처럼 리듬이 일정한 유산소, 물가 산책',
      hobby: '물가 걷기, 음악 감상, 여행 계획, 일기 쓰기, 수집',
      space: ['어항·수경재배', '유리 화병에 물', '북쪽에 물그릇', '블루 계열 쿠션'],
      human: '지혜로운 사람, 흐름을 읽는 사람, 유통·무역·IT 쪽 사람',
      animals: ['쥐', '돼지'],
      items: [
        { name: '유리 화병·수경재배', why: '물과 유리로 수 기운을 매일 채우는 대표 개운템', keyword: '수경재배 유리 화병' },
        { name: '작은 어항·물그릇', why: '북쪽 자리에 두면 수 기운이 머무름 (관리 가능한 크기로)', keyword: '미니 어항' },
        { name: '네이비·블루 소품', why: '가방·파우치처럼 매일 드는 물건으로 수 기운을 접촉', keyword: '네이비 파우치' },
        { name: '오미자차·블루베리', why: '짠맛·검은색 식재료로 신장과 수 기운을 보강', keyword: '오미자차' }
      ]
    }
  };

  var ELEM_HOUR = {
    0: { range: '05:30~09:30', label: '인시·묘시(새벽~아침)', why: '목 기운이 올라오는 시간' },
    1: { range: '09:30~13:30', label: '사시·오시(오전~정오)', why: '화 기운이 가장 강한 시간' },
    2: { range: '13:30~15:30 · 19:30~21:30', label: '미시·술시(환절기 시간)', why: '토 기운이 머무는 시간' },
    3: { range: '15:30~19:30', label: '신시·유시(오후~저녁)', why: '금 기운이 결실을 맺는 시간' },
    4: { range: '21:30~01:30', label: '해시·자시(밤)', why: '수 기운이 깊어지는 시간' }
  };

  /* ---- 처방 요약 ---- */
  function summary(a) {
    var y = a.yong;
    var fill = y.yongsin, drain = y.gisin;
    var reasons = [];
    if (a.element.missing.length) {
      reasons.push('원국에 ' + a.element.missing.map(function (e) { return S().ELEM[e]; }).join('·') + ' 기운이 거의 없습니다.');
    }
    reasons.push('신강도 ' + a.strength.ratio + '(' + a.strength.level + ') — ' + y.notes[0] + '.');
    if (y.notes[1]) reasons.push(y.notes[1] + '.');
    reasons.push('가장 강한 오행은 ' + S().ELEM[a.element.max] + ' ' + a.element.pct[a.element.max] + '%로, 이 기운이 넘치면 판단이 한쪽으로 쏠립니다.');
    return {
      fill: fill, fillName: S().ELEM[fill], fillHanja: S().ELEM_HANJA[fill], fillColor: S().ELEM_COLOR[fill],
      drain: drain, drainName: S().ELEM[drain], drainHanja: S().ELEM_HANJA[drain], drainColor: S().ELEM_COLOR[drain],
      hee: y.huisin, heeName: S().ELEM[y.huisin],
      excess: a.element.max, excessName: S().ELEM[a.element.max], excessPct: a.element.pct[a.element.max],
      lacking: a.element.min, lackingName: S().ELEM[a.element.min], lackingPct: a.element.pct[a.element.min],
      reasons: reasons,
      headline: S().ELEM[fill] + ' 기운을 채우고 ' + S().ELEM[drain] + ' 기운을 덜어내는 것이 지금의 개운 방향입니다.',
      oneLiner: ELEM_DATA[fill].direction + ' 방향, ' + ELEM_DATA[fill].colors[0] + ' 색, ' + ELEM_DATA[fill].taste + ' — 이 세 가지가 오늘의 축입니다.'
    };
  }

  /* ---- 5대 영역 ---- */
  function domains(a) {
    var y = a.yong;
    var fillD = ELEM_DATA[y.yongsin], heeD = ELEM_DATA[y.huisin], drainD = ELEM_DATA[y.gisin];
    var hour = ELEM_HOUR[y.yongsin];
    var out = [];

    /* 1. 생활·시간대 */
    out.push({
      key: 'routine', icon: '⏰', title: '생활·시간대 루틴',
      lead: '용신 ' + fillD.name + ' 기운이 살아나는 시간대에 중요한 일을 배치하십시오.',
      items: [
        { label: '기상', text: '평소보다 20분 일찍 일어나 창문을 열고 ' + fillD.direction + ' 쪽을 바라보며 세 번 깊게 호흡하십시오. 하루의 첫 5분이 그날의 기운 방향을 정합니다.' },
        { label: '집중 골든타임', text: hour.range + '(' + hour.label + ') — ' + hour.why + '라 집중과 판단이 가장 잘 되는 시간입니다. 가장 중요한 결정·계약·통화를 이 안에 넣으십시오.' },
        { label: '운동', text: fillD.exercise + '. 주 3회, 25분 이상이면 충분합니다. 무리한 고강도보다 꾸준함이 이 사주에는 훨씬 효과적입니다.' },
        { label: '수면', text: '자는 시간을 일정하게 유지하는 것이 이 사주의 핵심 개운법입니다. 잠들기 30분 전에는 화면을 내려놓고, 방 온도를 약간 서늘하게 두십시오.' },
        { label: '호흡법', text: '4초 들이마시고 6초 내쉬기를 10회. 불안하거나 결정이 안 될 때 이 호흡을 먼저 하면 판단이 정리됩니다.' },
        { label: '피할 습관', text: '아침 공복에 찬 음료, 밤 11시 이후의 업무·식사, 그리고 ' + drainD.name + ' 기운만 가득한 공간(장식·색·소품이 한쪽으로 쏠린 방)입니다.' }
      ]
    });

    /* 2. 색상·패션 */
    out.push({
      key: 'style', icon: '🎨', title: '색상·패션·소재',
      lead: '옷은 하루 종일 몸에 닿는 기운입니다. ' + fillD.name + ' 색을 기본으로 두고 ' + heeD.name + ' 색을 포인트로 쓰십시오.',
      palette: { main: fillD.colors.concat(heeD.colors), mainHex: fillD.hex.concat(heeD.hex), avoid: drainD.colors.concat(drainD.avoidColors) },
      items: [
        { label: '기본 컬러', text: fillD.colors.join(' · ') + ' — 상의나 가방처럼 몸의 중심에 가까운 곳에 배치하십시오.' },
        { label: '포인트 컬러', text: heeD.colors.join(' · ') + ' — 신발·액세서리·손 소품처럼 작게 반복하십시오.' },
        { label: '피할 컬러', text: drainD.colors.join(' · ') + ' — 이 색은 기신(' + drainD.name + ')을 키웁니다. 전신을 이 색으로 맞추는 날은 중요한 약속을 피하십시오.' },
        { label: '소재', text: fillD.materials.join(', ') + ' 소재가 기운을 보강합니다. 합성 소재보다 자연 소재가 오래갑니다.' },
        { label: '매일 루틴', text: '외출 전 거울을 볼 때 "오늘 내 기운은 ' + fillD.name + '"이라고 한 번 말해 보십시오. 말이 기운을 실제로 끌어옵니다.' }
      ]
    });

    /* 3. 공간·풍수 */
    out.push({
      key: 'space', icon: '🏡', title: '공간·풍수 배치',
      lead: '집과 책상의 방향을 ' + fillD.direction + ' 기준으로 잡으면 기운이 정체되지 않습니다.',
      items: [
        { label: '책상', text: '앉았을 때 ' + fillD.direction + '을 바라보거나, ' + fillD.direction + ' 쪽에 내 물건을 두십시오. 정면에 벽이 가까우면 벽에서 30cm 이상 떨어져 앉는 것이 좋습니다.' },
        { label: '침대 머리', text: '머리를 ' + fillD.direction + '으로 두는 것이 이상적입니다. 어려우면 ' + fillD.direction + ' 쪽에 ' + fillD.space[0] + ' 하나를 두는 것만으로도 대체 효과가 있습니다.' },
        { label: '현관', text: '현관은 기운이 들어오는 입구입니다. 신발을 정리하고, ' + fillD.direction + ' 쪽에 ' + fillD.space[1] + '을 두십시오. 어두운 현관에는 따뜻한 조명을 더하십시오.' },
        { label: '책상 위', text: fillD.space.join(', ') + ' 중 두 가지만 골라 배치하십시오. 너무 많이 두면 오히려 기운이 무거워집니다.' },
        { label: '정리 규칙', text: '주 1회, ' + fillD.direction + ' 방향의 물건부터 정리하십시오. 공간이 비면 기운이 흐릅니다.' }
      ]
    });

    /* 4. 식단·취미·멘탈 */
    out.push({
      key: 'food', icon: '🍵', title: '식단·취미·멘탈',
      lead: '몸의 맛과 감정의 결이 곧 기운입니다. ' + fillD.taste + '을 기본으로, ' + heeD.taste + '을 곁들이십시오.',
      items: [
        { label: '보충 맛', text: fillD.taste + ' — 음식으로는 ' + fillD.foods.slice(0, 4).join(', ') + '가 좋습니다.' },
        { label: '음료', text: fillD.drinks.join(' · ') + '. 하루 물 섭취는 1.5L 이상으로 유지하십시오.' },
        { label: '피할 음식', text: drainD.name + ' 기운을 키우는 ' + drainD.foods.slice(0, 3).join(', ') + '의 과다 섭취와 늦은 밤의 단 음식입니다.' },
        { label: '취미', text: fillD.hobby + '. 주 1회, 결과물이 남는 취미를 고르면 성취감이 기운을 밀어 올립니다.' },
        { label: '멘탈 루틴', text: '잠들기 전 오늘 잘된 일 세 가지를 적으십시오. 이 사주는 부정 감정이 오래 머무는 구조라, 하루를 닫는 문장이 필요합니다.' }
      ]
    });

    /* 5. 인간관계·일 전략 */
    var bugi = S().GAN_ELEM[a.pillars.day.stem];
    out.push({
      key: 'people', icon: '🤝', title: '인간관계·일 전략',
      lead: '귀인은 ' + fillD.name + ' 기운을 가진 사람입니다. 나를 돕는 사람의 결을 알면 사람을 고르는 기준이 생깁니다.',
      items: [
        { label: '귀인 오행·띠', text: fillD.name + ', 띠로는 ' + fillD.animals.join('·') + '띠가 많습니다. 이 기운의 사람이 소개·추천·중재를 할 때 일이 잘 풀립니다.' },
        { label: '협업 방식', text: '일은 혼자 완성하지 말고 ' + fillD.human + '과 짝을 이루십시오. 이 사주는 그 조합에서 결과가 두 배가 됩니다.' },
        { label: '재물이 모이는 방식', text: (a.sipsungCounts['식상'] > 0 ? '내가 만든 결과물을 다른 사람이 유통하게 하십시오. 직접 팔기보다 잘 파는 사람과 붙는 쪽이 남습니다.' : '신뢰를 오래 쌓아 계약으로 바꾸는 방식이 맞습니다. 급하게 성과를 요구하는 자리는 오래 못 갑니다.') },
        { label: '갈등 예방', text: (a.sipsungCounts['비겁'] >= 2 ? '비겁이 강해 같은 편끼리 부딪히기 쉽습니다. 역할과 지분을 처음에 문서로 정하십시오.' : '불만을 늦게 말하는 것이 이 사주의 갈등 원인입니다. 서운함은 48시간 안에 말로 꺼내십시오.') },
        { label: '피해야 할 사람', text: drainD.name + ' 기운이 지나친 사람, 즉 ' + drainD.colors[0] + ' 계열만 고집하거나 소모적인 대화만 하는 사람과 오래 있으면 기운이 빠집니다.' }
      ]
    });
    return out;
  }

  /* ---- 오늘의 미션 ---- */
  var MISSION_POOL = {
    routine: [
      '기상 후 창문 열고 {dir} 쪽 바라보며 3회 깊게 호흡하기',
      '{golden} 사이에 가장 중요한 결정·연락 하나 끝내기',
      '자기 전 30분 화면 끄고 {taste} 한 모금 마시기'
    ],
    style: [
      '{color} 소품 하나 챙겨 외출하기',
      "{color} 계열 옷으로 하루 입어보기",
      '{material} 소재 물건을 가까이 두기'
    ],
    space: [
      '{dir} 방향 책상·창가 5분 정리하기',
      '{spaceItem} 하나 {dir} 쪽에 두기',
      '현관 신발 정리하고 조명 켜 두기'
    ],
    food: [
      '{food} 한 번 먹기',
      '{drink} 마시기',
      '잠들기 전 잘된 일 세 가지 적기'
    ],
    people: [
      '{animal}띠 또는 {fillName} 기운의 사람에게 먼저 연락하기',
      '고마운 사람 한 명에게 짧게 인사 보내기',
      '오늘의 서운함 48시간 규칙 — 한 문장으로 말해 두기'
    ]
  };

  function missions(a, date) {
    date = date || new Date();
    var sm = summary(a);
    var d = ELEM_DATA[sm.fill];
    var hour = ELEM_HOUR[sm.fill];
    var seed = hash(date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() + '-' + a.dayStem);
    var fill = function (t) {
      return t.replace('{dir}', d.direction).replace('{color}', d.colors[0]).replace('{material}', d.materials[0])
        .replace('{spaceItem}', d.space[0]).replace('{food}', d.foods[0]).replace('{drink}', d.drinks[0])
        .replace('{golden}', hour.range.split('·')[0].trim()).replace('{animal}', d.animals[0])
        .replace('{fillName}', d.name).replace('{taste}', d.taste);
    };
    var keys = ['routine', 'style', 'space', 'food', 'people'];
    var out = [];
    /* 오늘 일진이 기신이면 정리 미션 추가, 용신이면 확장 미션 */
    var f = global.SajuEngine.dayFortune(a, date);
    var focus = (f.sipsung === '정관' || f.sipsung === '정재') ? 'space' : (f.sipsung === '식신' || f.sipsung === '상관') ? 'style' : 'routine';
    for (var i = 0; i < 5; i++) {
      var k = keys[(i + seed) % keys.length];
      var pool = MISSION_POOL[k];
      var text = fill(pool[(seed + i) % pool.length]);
      out.push({ id: k + '-' + ((seed + i) % pool.length) + '-' + i, area: k, text: text, done: false });
    }
    /* 날짜별 고정 1개는 오늘의 핵심 미션 */
    out[0].core = true;
    out[0].text = fill('{dir} 방향으로 10분 걷기 — 오늘의 핵심 개운');
    return { items: out, focus: focus, date: date };
  }

  /* ---- 길한 시진 ---- */
  function luckyTimes(a) {
    var sm = summary(a);
    var d = ELEM_DATA[sm.fill];
    var out = [];
    var hourOf = ELEM_HOUR[sm.fill];
    out.push({ label: '최고 길시', value: hourOf.range, why: hourOf.why + ' — 용신 ' + d.name });
    var heeHour = ELEM_HOUR[a.yong.huisin];
    out.push({ label: '보조 길시', value: heeHour.range, why: heeHour.why + ' — 희신 기운' });
    return out;
  }

  /* ---- 개운템 추천 ---- */
  function items(a) {
    var sm = summary(a);
    var d = ELEM_DATA[sm.fill];
    var heeD = ELEM_DATA[a.yong.huisin];
    var list = d.items.map(function (it) { return Object.assign({}, it, { elem: sm.fillName }); });
    list = list.concat(heeD.items.slice(0, 1).map(function (it) { return Object.assign({}, it, { elem: heeD.name }); }));
    return list;
  }

  /* ---- 이번 달 개운 포인트 ---- */
  function monthGaewun(a, year, month) {
    var months = S().monthlyLuck(year, a.dayStem, a.pillarsForLuck || a.pillars);
    var m = months[month - 1];
    var sm = summary(a);
    var d = ELEM_DATA[sm.fill];
    var rel = m.relations.map(function (r) { return r.pos + ' ' + r.type; }).join(', ');
    return {
      month: month, ganZhi: m.ganZhi, sipsung: m.sipsung,
      title: month + '월(' + m.ganZhi + ') 개운 포인트',
      lines: [
        m.sipsung + ' 기운이 들어오는 달입니다. ' + (global.Interpretation.monthPoint(m, 0)),
        rel ? '원국과는 ' + rel + '로 맞물립니다. ' + (m.relations.some(function (r) { return r.type === '충'; }) ? '충이 걸린 달이니 이동·계약 전에 한 번 더 확인하십시오.' : '합이 되는 달이라 먼저 연락하고 먼저 제안하는 쪽이 유리합니다.') : '원국과 큰 충돌 없이 흐르는 달입니다.',
        '이번 달은 ' + d.direction + ' 방향, ' + d.colors[0] + ' 색, ' + d.taste + '을 의식적으로 쓰십시오.',
        '월초에 ' + d.space[0] + '을 ' + d.direction + ' 쪽에 두면 한 달 기운이 안정됩니다.'
      ]
    };
  }

  global.GaewunEngine = {
    ELEM_DATA: ELEM_DATA, ELEM_HOUR: ELEM_HOUR,
    summary: summary, domains: domains, missions: missions, luckyTimes: luckyTimes,
    items: items, monthGaewun: monthGaewun
  };
})(typeof window !== 'undefined' ? window : this);
