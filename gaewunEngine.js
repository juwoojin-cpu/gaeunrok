/* ==========================================================================
 * gaewunEngine.js · 맞춤 개운법(開運法) 엔진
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
    reasons.push('신강도 ' + a.strength.ratio + '(' + a.strength.level + ') · ' + y.notes[0] + '.');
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
      oneLiner: ELEM_DATA[fill].direction + ' 방향, ' + ELEM_DATA[fill].colors[0] + ' 색, ' + ELEM_DATA[fill].taste + ' · 이 세 가지가 오늘의 축입니다.'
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
        { label: '집중 골든타임', text: hour.range + '(' + hour.label + ') · ' + hour.why + '라 집중과 판단이 가장 잘 되는 시간입니다. 가장 중요한 결정·계약·통화를 이 안에 넣으십시오.' },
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
        { label: '기본 컬러', text: fillD.colors.join(' · ') + ' · 상의나 가방처럼 몸의 중심에 가까운 곳에 배치하십시오.' },
        { label: '포인트 컬러', text: heeD.colors.join(' · ') + ' · 신발·액세서리·손 소품처럼 작게 반복하십시오.' },
        { label: '피할 컬러', text: drainD.colors.join(' · ') + ' · 이 색은 기신(' + drainD.name + ')을 키웁니다. 전신을 이 색으로 맞추는 날은 중요한 약속을 피하십시오.' },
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
        { label: '보충 맛', text: fillD.taste + ' · 음식으로는 ' + fillD.foods.slice(0, 4).join(', ') + '가 좋습니다.' },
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
      '오늘의 서운함 48시간 규칙 · 한 문장으로 말해 두기'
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
    out[0].text = fill('{dir} 방향으로 10분 걷기 · 오늘의 핵심 개운');
    return { items: out, focus: focus, date: date };
  }

  /* ---- 길한 시진 ---- */
  function luckyTimes(a) {
    var sm = summary(a);
    var d = ELEM_DATA[sm.fill];
    var out = [];
    var hourOf = ELEM_HOUR[sm.fill];
    out.push({ label: '최고 길시', value: hourOf.range, why: hourOf.why + ' · 용신 ' + d.name });
    var heeHour = ELEM_HOUR[a.yong.huisin];
    out.push({ label: '보조 길시', value: heeHour.range, why: heeHour.why + ' · 희신 기운' });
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

  /* ==========================================================================
   * 궁합 개운 처방 · 두 사람을 한 원국으로 놓고 보는 개운법
   * --------------------------------------------------------------------------
   *  두 사람의 오행 합산 비율, 각자의 용신·기신, 일간·일지 관계,
   *  궁합의 합·충 개수(c)를 근거로 다섯 가지 처방을 만든다.
   *  1) 개운 데이트법  2) 개운 행동  3) 개운법(원리·근거)  4) 개운 물건  5) 개운 장소
   * ========================================================================== */
  var COUPLE_DATE = {
    0: {
      first: '수목원이나 식물원에서 시작해 공원 산책으로 이어지는 코스',
      loop: '서점에서 책 한 권씩 골라 서로에게 건네고 고른 이유를 말해 주는 데이트',
      trip: '숲·계곡·등산처럼 나무가 많은 곳',
      spot: '공원·정원·수목원·산책로',
      vibe: '창문이 크고 식물이 있는 밝은 공간, 낮 시간대'
    },
    1: {
      first: '해 질 무렵 전망 좋은 곳에서 노을을 보고 전시나 공연으로 이어지는 코스',
      loop: '서로의 취향을 하나씩 소개하는 전시·공연 관람',
      trip: '바다나 노을이 보이는 해안, 온천',
      spot: '전망 카페·루프탑·미술관·공연장',
      vibe: '조명이 따뜻한 실내, 남쪽 창가 자리, 사람이 적당히 있는 곳'
    },
    2: {
      first: '도자기·공방 체험을 하고 전통시장이나 맛집 골목으로 이어지는 코스',
      loop: '함께 요리하거나 공방에서 물건 하나를 같이 만드는 데이트',
      trip: '한옥마을·농촌 체험 마을·온천',
      spot: '공방·전통시장·한옥 카페·맛집 골목',
      vibe: '낮은 조도, 원목과 도자기 소품, 바닥에 앉는 자리'
    },
    3: {
      first: '미술관이나 서점을 천천히 돌고 정리된 카페에서 오래 이야기하는 코스',
      loop: '미술관·서점·호텔 라운지처럼 조용하고 정돈된 곳에서 대화 중심으로',
      trip: '도시 여행, 건축 답사, 정돈된 호텔 스테이',
      spot: '미술관·서점·호텔 라운지·조용한 카페',
      vibe: '정리된 공간, 화이트와 금속 소품, 소리가 적은 자리'
    },
    4: {
      first: '물가를 따라 걷고 영화관이나 야경 산책으로 마무리하는 코스',
      loop: '비 오는 날의 실내 데이트, 영화·음악·야경처럼 흐름을 따라가는 데이트',
      trip: '바다·호수·섬, 물이 보이는 숙소',
      spot: '한강·호수·바닷가·영화관·야경 명소',
      vibe: '어두운 조명, 유리와 거울, 물소리가 들리는 자리'
    }
  };

  function combineElements(a, b) {
    var raw = [0, 0, 0, 0, 0];
    for (var i = 0; i < 5; i++) raw[i] = a.element.raw[i] + b.element.raw[i];
    var total = raw.reduce(function (x, y) { return x + y; }, 0) || 1;
    var pct = raw.map(function (v) { return Math.round(v / total * 1000) / 10; });
    var diff = Math.round((100 - pct.reduce(function (x, y) { return x + y; }, 0)) * 10) / 10;
    pct[0] = Math.round((pct[0] + diff) * 10) / 10;
    return {
      raw: raw, pct: pct,
      max: pct.indexOf(Math.max.apply(null, pct)),
      min: pct.indexOf(Math.min.apply(null, pct)),
      missing: pct.map(function (v, i) { return { elem: i, pct: v }; })
        .filter(function (x) { return x.pct < 8; }).map(function (x) { return x.elem; })
    };
  }

  function dirPhrase(d) { return /쪽$/.test(d) ? d + '으로' : d + ' 쪽으로'; }

  function compatGaewun(a, b, c) {
    var E = S().ELEM;
    var co = combineElements(a, b);
    var nameA = (a.input && a.input.name) || '나';
    var nameB = (b.input && b.input.name) || '상대';
    var A = nameA, B = nameB;

    /* 둘의 보완 오행: 합산에서 가장 적은 오행. 두 사람 모두의 기신이면 다음 후보로 */
    var order = [0, 1, 2, 3, 4].sort(function (x, y) { return co.pct[x] - co.pct[y]; });
    var fill = order[0];
    for (var i = 0; i < order.length; i++) {
      if (!(a.yong.gisin === order[i] && b.yong.gisin === order[i])) { fill = order[i]; break; }
    }
    var gi = co.max;
    if (gi === fill) gi = order[order.length - 1];

    var fillD = ELEM_DATA[fill], giD = ELEM_DATA[gi];
    var aY = a.yong.yongsin, bY = b.yong.yongsin;
    var aD = ELEM_DATA[aY], bD = ELEM_DATA[bY];
    var aGi = a.yong.gisin, bGi = b.yong.gisin;
    var aGiN = E[aGi], bGiN = E[bGi];
    var fillName = E[fill], giName = E[gi];
    var sharedYong = aY === bY;
    var sharedGi = aGi === bGi;
    var giveToA = b.element.pct[aY] >= 18;
    var giveToB = a.element.pct[bY] >= 18;
    var mutual = giveToA && giveToB;
    var cross = aY === bGi && bY === aGi;
    var gr = S().ganRelation(a.pillars.day.stem, b.pillars.day.stem);
    var zr = S().zhiRelation(a.pillars.day.branch, b.pillars.day.branch);
    var zrText = zr || '특별한 합충 없음';
    var cd = COUPLE_DATE[fill];
    var hour = ELEM_HOUR[fill];
    var hourShort = hour.label.replace(/\(.*\)$/, '');
    var pctText = E.map(function (e, i) { return e + ' ' + co.pct[i] + '%'; }).join(' · ');

    var basis = [
      '두 사람 합산 오행 ' + pctText,
      '보완 오행 ' + fillName + ' ' + co.pct[fill] + '% · 과다 ' + giName + ' ' + co.pct[gi] + '%' +
        (co.missing.length ? ' · 둘 다 거의 없는 ' + co.missing.map(function (e) { return E[e]; }).join('·') : ''),
      A + ' 용신 ' + E[aY] + '·기신 ' + aGiN + ' / ' + B + ' 용신 ' + E[bY] + '·기신 ' + bGiN,
      '일간 ' + josa(a.pillarTextKo.day, '과', '와') + ' ' + b.pillarTextKo.day + '의 관계는 ' + gr.type + ' · 일지 ' + zrText +
        ' · 합 ' + c.hapCount + ' · 충 ' + c.chungCount + ' · 궁합 ' + c.score + '점'
    ];

    var groups = [];

    /* 1) 개운 데이트법 */
    var dateLoop;
    if (cross) {
      dateLoop = josa(A, '이', '가') + ' 좋아하는 ' + E[aY] + ' 기운과 ' + josa(B, '이', '가') + ' 좋아하는 ' + E[bY] + ' 기운이 서로에게는 과한 기운입니다. 하루를 한쪽 기운으로 다 채우지 말고, ' + E[aY] + ' 반나절과 ' + E[bY] + ' 반나절로 나누십시오.';
    } else if (mutual) {
      dateLoop = '두 사람이 서로의 용신(' + E[aY] + '·' + E[bY] + ')을 채워 주는 조합입니다. ' + josa(A, '이', '가') + ' 원하는 ' + E[aY] + ' 장소와 ' + josa(B, '이', '가') + ' 원하는 ' + E[bY] + ' 장소를 번갈아 가십시오. 한 사람만 맞추는 데이트가 반복되면 그쪽이 먼저 지칩니다.';
    } else if (giveToA) {
      dateLoop = josa(B, '이', '가') + ' ' + A + '에게 모자란 ' + E[aY] + ' 기운을 채워 주는 조합입니다. 장소는 ' + josa(A, '이', '가') + ' 고르고 날짜는 ' + B + '의' + ' 컨디션이 좋은 날로 잡으십시오. 주는 쪽이 지치면 관계가 먼저 흔들립니다.';
    } else if (giveToB) {
      dateLoop = josa(A, '이', '가') + ' ' + B + '에게 모자란 ' + E[bY] + ' 기운을 채워 주는 조합입니다. 장소는 ' + josa(B, '이', '가') + ' 고르게 하고, ' + josa(A, '은', '는') + ' 무리해서 맞추지 마십시오. ' + cd.loop + '처럼 ' + B + '의' + ' 흐름을 따라가는 코스가 맞습니다.';
    } else {
      dateLoop = '두 사람 모두 상대의 용신을 크게 채워 주지는 못하는 조합입니다. 그래서 데이트에 ' + E[aY] + '과 ' + E[bY] + ' 기운이 함께 들어와야 합니다. ' + cd.loop + '처럼 두 기운이 같이 오는 코스를 고르십시오.';
    }
    groups.push({
      key: 'date', icon: '💞', title: '개운 데이트법',
      items: [
        { label: '첫 코스 · ' + fillD.direction, text: '두 사람을 합치면 ' + fillName + ' 기운이 ' + co.pct[fill] + '%로 가장 적습니다. 데이트는 ' + cd.first + '로 잡으십시오. ' + fillD.direction + ' 방향으로 움직이면 두 사람이 함께 모자란 ' + josa(fillName, '을', '를') + ' 채우게 됩니다.' },
        { label: '만나는 시간', text: hour.range + ' ' + hourShort + '에 만나기 시작하십시오. ' + hour.why + '이고, 두 사람의 보완 기운이 가장 살아 있는 시간입니다. 길게 늘어놓기보다 2~3시간으로 끊는 편이 기운이 남습니다.' },
        { label: '반복 데이트', text: dateLoop }
      ]
    });

    /* 2) 개운 행동 */
    var conflict;
    if (c.chungCount >= 2) {
      conflict = '원국 전체에 충이 ' + c.chungCount + '개 걸린 조합입니다. 화가 올라온 그날 결론을 내지 마십시오. 하루를 두고 다시 말하면 같은 말이 훨씬 부드럽게 들어갑니다. 밤 10시 이후의 긴 대화는 피하십시오.';
    } else if (c.hapCount >= 2) {
      conflict = '합이 ' + c.hapCount + '개로 많은 조합입니다. 갈등이 오래가지 않는 대신 불편한 것을 미루기 쉽습니다. 서운한 것은 그 자리에서 한 문장으로 말하고 넘기십시오.';
    } else {
      conflict = '합 ' + c.hapCount + '개, 충 ' + c.chungCount + '개인 조합입니다. 결정이 필요한 이야기는 낮에, 감정 이야기는 저녁에 나누면 부딪힘이 줄어듭니다.';
    }
    var roleText;
    if (gr.type === '합') {
      roleText = '일간이 천간합입니다. 끌림이 강해 초반 몰입이 빠른 대신 생활 리듬은 늦게 맞춰집니다. 수면 시간·지출 기준·연락 빈도를 첫 두 달 안에 정해 두십시오. 나중에 맞추려면 훨씬 비쌉니다.';
    } else if (gr.type === '생') {
      roleText = josa(B, '이', '가') + ' ' + josa(A, '을', '를') + ' 채워 주는 결입니다. ' + josa(A, '이', '가') + ' 받는 것에 익숙해지면 ' + josa(B, '이', '가') + ' 조용히 지칩니다. 받은 만큼을 말과 행동으로 돌려주십시오.';
    } else if (gr.type === '설기') {
      roleText = josa(A, '이', '가') + ' ' + josa(B, '을', '를') + ' 채워 주는 결입니다. ' + josa(A, '이', '가') + ' 먼저 챙기고 먼저 양보하는 자리가 반복되면 서운함이 쌓입니다. ' + josa(B, '이', '가') + ' 먼저 물어보는 습관을 들이십시오.';
    } else if (gr.type === '비화') {
      roleText = '일간이 같은 기운입니다. 친구처럼 편하지만 양보가 없으면 자존심 싸움이 됩니다. 결정은 번갈아 맡기고, 돈은 처음부터 각자 기준을 정해 두십시오.';
    } else if (gr.type === '극') {
      roleText = B + '의' + ' 기운이 ' + josa(A, '을', '를') + ' 누르는 결입니다. 자극이 강해 끌리지만 말이 날카로워지기 쉽습니다. 지적은 사실만, 감정은 시간을 두고 나누십시오.';
    } else {
      roleText = '일간이 충하는 결입니다. 다른 점이 선명해 초반에는 매력으로, 나중에는 갈등으로 나타납니다. 다름을 고치려 들지 말고 역할로 나누십시오.';
    }
    var energyText;
    if (cross) {
      energyText = '서로의 용신이 상대에게는 기신인 조합입니다. ' + A + '의 ' + E[aY] + ' 기운과 ' + B + '의 ' + E[bY] + ' 기운을 하루에 100%씩 맞추지 마십시오. 60%만 함께 쓰고 40%는 각자 채우는 방식이 오래갑니다.';
    } else if (sharedYong) {
      energyText = '두 사람의 용신이 같은 ' + E[aY] + '입니다. 그 기운을 함께 채우는 취미를 하나 정하십시오. ' + aD.exercise + ' 같은 것을 주 1회 함께 하면 관계의 방향이 같아집니다.';
    } else if (sharedGi) {
      energyText = '두 사람 모두 ' + aGiN + '이 기신입니다. 함께 있으면 ' + aGiN + ' 기운이 겹쳐 과열됩니다. ' + ELEM_DATA[aGi].colors[0] + ' 계열로 둘 다 맞춰 입는 날, 늦은 밤까지 이어지는 약속, ' + ELEM_DATA[aGi].foods[0] + ' 위주의 식사를 줄이십시오.';
    } else {
      energyText = '두 사람의 기신이 서로 다릅니다(' + A + ' ' + aGiN + ' · ' + B + ' ' + bGiN + '). 상대가 싫어하는 기운을 내가 반복하지 않는 것만으로 갈등의 절반이 줄어듭니다. ' + josa(A, '은', '는') + ' ' + bGiN + ' 기운의 말과 행동을, ' + josa(B, '은', '는') + ' ' + aGiN + ' 기운의 말과 행동을 줄이십시오.';
    }
    groups.push({
      key: 'act', icon: '🤝', title: '개운 행동',
      items: [
        { label: '갈등이 생겼을 때', text: conflict },
        { label: '역할 나누기', text: roleText },
        { label: '기운 관리', text: energyText }
      ]
    });

    /* 3) 개운법: 원리와 근거 */
    groups.push({
      key: 'rule', icon: '✧', title: '개운법',
      items: [
        { label: '핵심 원리', text: '두 사람을 한 원국으로 놓으면 ' + pctText + '입니다. 가장 적은 기운은 ' + fillName + ', 가장 넘치는 기운은 ' + giName + '입니다. 그래서 두 사람의 개운은 하나로 모입니다. ' + josa(fillName, '을', '를') + ' 함께 채우고 ' + josa(giName, '을', '를') + ' 함께 덜어내는 것. ' + A + '의 용신 ' + E[aY] + ', ' + B + '의 용신 ' + E[bY] + '도 이 축 안에서 함께 움직입니다.' },
        { label: '근거', text: '일간 ' + josa(a.pillarTextKo.day, '과', '와') + ' ' + b.pillarTextKo.day + '의 관계는 ' + gr.type + ', 일지는 ' + zrText + '입니다. 원국 전체에서 합 ' + c.hapCount + '개, 충 ' + c.chungCount + '개, 궁합 ' + c.score + '점. ' + josa(A, '은', '는') + ' ' + josa(E[aY], '을', '를') + ' 채우고 ' + josa(aGiN, '을', '를') + ' 덜어내야 하고, ' + josa(B, '은', '는') + ' ' + josa(E[bY], '을', '를') + ' 채우고 ' + josa(bGiN, '을', '를') + ' 덜어내야 합니다. 두 처방이 겹치는 지점이 위의 ' + fillName + '입니다.' },
        { label: '피할 패턴', text: '같은 날 각자 다른 약속을 잡고 늦게 만나는 방식이 이 조합에 가장 나쁩니다. ' + dirPhrase(giD.direction) + ' 향하는 장거리를 함께 하는 날, ' + giD.colors[0] + ' 계열로 둘 다 맞춰 입는 날, ' + giD.foods[0] + ' 위주의 식사가 겹치면 기운이 부딪히기 쉽습니다. 중요한 결정은 ' + hour.range + '에 하십시오.' }
      ]
    });

    /* 4) 개운 물건 */
    var pairText;
    if (aY === bY) {
      pairText = '두 사람의 용신이 같으니 같은 색으로 맞춰도 됩니다. ' + aD.colors[0] + ' 계열 카드지갑·폰케이스·팔찌를 같은 디자인으로 맞추십시오. 같은 기운이 두 배로 쌓이는 조합입니다.';
    } else {
      pairText = josa(A, '은', '는') + ' ' + aD.colors[0] + ', ' + josa(B, '은', '는') + ' ' + bD.colors[0] + '. 같은 디자인의 카드지갑·폰케이스·팔찌를 다른 색으로 맞추면 커플로 보이면서 각자의 용신(' + E[aY] + '·' + E[bY] + ')을 따로 채웁니다.';
    }
    groups.push({
      key: 'item', icon: '🎁', title: '개운 물건',
      items: [
        { label: '커플 기본템', text: '두 사람의 공통 보완 기운은 ' + fillName + '입니다. ' + fillD.colors.slice(0, 2).join('·') + ' 색, ' + fillD.materials[0] + ' 소재의 커플 머그나 담요를 하나 두십시오. 매일 손에 닿는 물건이라 효과가 오래갑니다.' },
        { label: '같은 디자인 다른 색', text: pairText },
        { label: '개운석', text: ELEM_STONE[fill].name + ' 커플 팔찌나 열쇠고리. ' + ELEM_STONE[fill].why + '. ' + josa(A, '과', '와') + ' ' + josa(B, '이', '가') + ' 하나씩 나눠 지니십시오.' }
      ]
    });

    /* 5) 개운 장소 */
    groups.push({
      key: 'place', icon: '🗺', title: '개운 장소',
      items: [
        { label: '방위', text: '두 사람이 함께 오래 머무는 자리는 ' + fillD.direction + '(보조 ' + fillD.directionAlt + ')에 두십시오. 소파·식탁·침대 머리를 그쪽으로 두면 모자란 ' + fillName + ' 기운이 매일 채워집니다. ' + giD.direction + '은 오래 앉는 자리로 쓰지 마십시오.' },
        { label: '공간 분위기', text: cd.vibe + '. ' + fillD.space[0] + ' 하나와 ' + fillD.colors[0] + ' 계열 쿠션·조명으로 마무리하십시오. 둘이 같이 쓰는 공간은 물건이 적을수록 기운이 잘 돕습니다.' },
        { label: '나들이·여행', text: '가까운 나들이는 ' + cd.spot + ', 하루 이상이면 ' + cd.trip + ' 쪽이 맞습니다. ' + (c.chungCount >= 2 ? '충이 많은 조합이라 먼 일정은 하루에 하나만 잡으십시오.' : '일정은 하루에 두 곳까지만 잡으십시오.') + ' 숙소는 ' + fillD.direction + ' 방, 창문이 있는 방으로 고르십시오.' }
      ]
    });

    return {
      combined: co, fill: fill, fillName: fillName, gi: gi, giName: giName,
      sharedYong: sharedYong, sharedGi: sharedGi, mutual: mutual, cross: cross,
      headline: '두 사람의 개운은 ' + fillName + ' 기운을 함께 채우고 ' + giName + ' 기운을 함께 덜어내는 쪽으로 모입니다.',
      lead: A + '와 ' + B + '의 원국을 합쳐 본 처방입니다. 다섯 항목 모두 두 사람의 용신·기신과 궁합의 충·합에서 뽑았습니다.',
      basis: basis, groups: groups
    };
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

  /* ==========================================================================
   * 항목별 실전 개운법 (Rx) · 「무엇을 하고 · 어떤 마음을 갖고 · 무엇을 지닐까」
   * --------------------------------------------------------------------------
   *  재물 · 직장/사업 · 연애/결혼 · 건강/액땜 · 문서/이사/관재 · 공부/시험
   *  + 신살(백호·양인·괴강·역마·도화·귀문·공망 등) 맞춤 액땜
   *  + 용신/희신/기신·부족/과다 오행 맞춤
   * ========================================================================== */
  var SAL_BAEKHO = { 0: 4, 1: 7, 2: 10, 3: 1, 4: 4, 5: 7, 6: 10, 7: 1, 8: 4, 9: 7 };
  var GWIMUN_PAIRS = [[0, 9], [1, 6], [2, 7], [3, 8], [4, 11], [5, 10]];

  var ELEM_STONE = {
    0: { name: '그린 제이드(경옥)', kw: '제이드 팔찌', why: '목 기운의 돌 · 성장과 인연을 열어 주는 색' },
    1: { name: '카넬리안·루비', kw: '카넬리안 팔찌', why: '화 기운의 돌 · 의욕과 존재감을 올림' },
    2: { name: '황수정(시트린)', kw: '황수정 팔찌', why: '토 기운의 돌 · 재물과 안정을 붙잡는 대표 개운석' },
    3: { name: '백수정·실버', kw: '백수정 팔찌', why: '금 기운의 돌 · 잡생각을 정리하고 결단을 돕습니다' },
    4: { name: '라피스라줄리·청금석', kw: '청금석 팔찌', why: '수 기운의 돌 · 흐름과 지혜, 말의 신뢰를 지킵니다' }
  };

  var ELEM_PERFUME = {
    0: '숲·우디·베티버 계열',
    1: '시트러스·핑크페퍼 계열',
    2: '바닐라·앰버·샌달우드 계열',
    3: '파우더리·아이리스·화이트플로럴 계열',
    4: '아쿠아·머린·라벤더 계열'
  };

  var ELEM_HANJI = { 0: '청색·녹색', 1: '붉은색', 2: '황색·갈색', 3: '흰색·금색', 4: '검은색·남색' };

  function gongmangOf(a) {
    var idx = a.pillars.day.index;
    var x = idx - (idx % 10);
    var k1 = (x + 10) % 12, k2 = (k1 + 1) % 12;
    var hit = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k, i) {
      var p = a.pillars[k]; if (!p) return;
      if (p.branch === k1 || p.branch === k2) hit.push(['연주', '월주', '일주', '시주'][i]);
    });
    return { k1: k1, k2: k2, hit: hit };
  }

  function rxContext(a) {
    var sm = summary(a);
    var d = ELEM_DATA[sm.fill], h = ELEM_DATA[sm.hee], g = ELEM_DATA[sm.drain];
    var now = new Date();
    var sy = null;
    (a.saeun || []).forEach(function (s) { if (s.year === now.getFullYear()) sy = s; });
    var syTypes = sy ? sy.relations.map(function (r) { return r.type; }) : [];
    var names = {}, where = {};
    (a.sals || []).forEach(function (s) { names[s.name] = true; where[s.name] = s.where; });

    var positions = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k, i) {
      if (a.pillars[k]) positions.push({ pos: ['연주', '월주', '일주', '시주'][i], z: a.pillars[k].branch });
    });
    var baekho = positions.some(function (x) { return SAL_BAEKHO[a.pillars.day.stem] === x.z; });
    var gwimun = false;
    for (var i = 0; i < positions.length; i++) {
      for (var j = i + 1; j < positions.length; j++) {
        for (var p = 0; p < GWIMUN_PAIRS.length; p++) {
          var pr = GWIMUN_PAIRS[p];
          if ((pr[0] === positions[i].z && pr[1] === positions[j].z) || (pr[1] === positions[i].z && pr[0] === positions[j].z)) gwimun = true;
        }
      }
    }
    var gm = gongmangOf(a);

    var age = Math.floor((Date.now() - a.birthEpoch) / 31557600000);
    var dun = (a.daewoon && a.daewoon.duns || []).filter(function (x) { return age >= x.startAge && age <= x.endAge; })[0] || null;

    var c = {
      fill: sm.fill, fillName: sm.fillName, fillHanja: sm.fillHanja, fillColorHex: sm.fillColor,
      fillColor: d.colors[0], fillColors: d.colors, fillDir: d.direction, fillDirAlt: d.directionAlt,
      fillMat: d.materials[0], fillMats: d.materials, fillTaste: d.taste,
      fillFood: d.foods.slice(0, 3).join(' · '), fillDrink: d.drinks[0], fillSpace: d.space[0],
      fillExercise: d.exercise, fillHobby: d.hobby, fillHuman: d.human, fillAnimals: d.animals,
      hee: sm.hee, heeName: sm.heeName, heeColor: h.colors[0], heeColors: h.colors, heeTaste: h.taste,
      gi: sm.drain, giName: sm.drainName, giColor: g.colors[0], giColors: g.colors, giDir: g.direction,
      giFood: g.foods.slice(0, 3).join(' · '), giSpace: g.space[0],
      excess: a.element.max, excessName: sm.excessName, excessPct: sm.excessPct,
      lackingName: sm.lackingName, lackingPct: sm.lackingPct,
      missing: (a.element.missing || []).map(function (e) { return S().ELEM[e]; }),
      counts: a.sipsungCounts,
      strength: a.strength.level, ratio: a.strength.ratio, gyeok: a.gyeok.name,
      strong: !!a.yong.strongSide, weak: !!a.yong.weakSide,
      dayElemName: S().ELEM[a.dayElem], dayHanja: S().GAN[a.dayStem],
      stone: ELEM_STONE[sm.fill], perfume: ELEM_PERFUME[sm.fill],
      thisYear: now.getFullYear(),
      sy: sy, syTypes: syTypes,
      chung: syTypes.indexOf('충') >= 0, hyeong: syTypes.indexOf('형') >= 0,
      pa: syTypes.indexOf('파') >= 0, hae: syTypes.indexOf('해') >= 0,
      hap: syTypes.indexOf('육합') >= 0 || syTypes.indexOf('삼합') >= 0,
      dun: dun,
      sal: names, salWhere: where,
      baekho: baekho, gwimun: gwimun, gongmang: gm,
      yangin: !!names['양인'], goegang: !!names['괴강살'], yeokma: !!names['역마살'],
      dohwa: !!names['도화살'], hyeonchim: !!names['현침살'], hongyeom: !!names['홍염살'],
      cheoneul: !!names['천을귀인'], munchang: !!names['문창귀인'], geumyeo: !!names['금여'],
      hwagae: !!names['화개살']
    };
    c.syText = sy ? sy.year + '년 ' + sy.ganZhi + '(' + sy.sipsung + ')' : now.getFullYear() + '년';
    var uniq = [];
    syTypes.forEach(function (t) { if (uniq.indexOf(t) < 0) uniq.push(t); });
    c.relText = uniq.length ? uniq.join('·') : '무난';
    return c;
  }

  function rxFill(str, c) {
    return String(str)
      .replace(/\{fill\}/g, c.fillName)
      .replace(/\{fillHanja\}/g, c.fillHanja)
      .replace(/\{fillColor\}/g, c.fillColor)
      .replace(/\{fillColors\}/g, c.fillColors.join('·'))
      .replace(/\{fillDir\}/g, c.fillDir)
      .replace(/\{fillMat\}/g, c.fillMat)
      .replace(/\{fillTaste\}/g, c.fillTaste)
      .replace(/\{fillFood\}/g, c.fillFood)
      .replace(/\{fillDrink\}/g, c.fillDrink)
      .replace(/\{fillSpace\}/g, c.fillSpace)
      .replace(/\{fillHuman\}/g, c.fillHuman)
      .replace(/\{hee\}/g, c.heeName)
      .replace(/\{heeColor\}/g, c.heeColor)
      .replace(/\{gi\}/g, c.giName)
      .replace(/\{giColor\}/g, c.giColor)
      .replace(/\{giDir\}/g, c.giDir)
      .replace(/\{lacking\}/g, c.lackingName)
      .replace(/\{excess\}/g, c.excessName)
      .replace(/\{excessPct\}/g, c.excessPct)
      .replace(/\{stone\}/g, c.stone.name)
      .replace(/\{day\} /g, c.dayHanja + ' ')
      .replace(/\{year\}/g, c.thisYear);
  }

  /* 받침에 맞춘 조사 · '수'를 / '목'을 */
  function josa(word, withBatchim, withoutBatchim) {
    var w = String(word);
    var ch = w.charCodeAt(w.length - 1);
    var has = ch >= 0xAC00 && ch <= 0xD7A3 ? ((ch - 0xAC00) % 28) !== 0 : false;
    return w + (has ? withBatchim : withoutBatchim);
  }

  function fixGroup(g, c) {
    ['act', 'mind', 'carry'].forEach(function (k) {
      g[k] = (g[k] || []).map(function (it) {
        return { t: rxFill(it.t, c), w: rxFill(it.w, c) };
      });
    });
    g.basis = (g.basis || []).map(function (b) { return rxFill(b, c); });
    g.lead = rxFill(g.lead, c);
    return g;
  }

  /* ---------------- ① 재물·금전운 ---------------- */
  function rxMoney(a, c) {
    var rc = c.counts['재성'] || 0;
    var lead = rc === 0
      ? '원국에 재성이 거의 없습니다. 돈은 통장에서 저절로 불어나기보다 사람·평판·기회를 타고 들어오는 구조입니다. 쥐어짜기보다 소문이 나게 하는 쪽이 빠릅니다.'
      : (rc >= 3
        ? '재성이 ' + rc + '개로 입구가 여럿입니다. 들어오는 돈도 많지만 새는 곳도 함께 늘어나는 구조라, 버는 기술보다 지키는 그릇이 승부처입니다.'
        : (c.strong
          ? '재성이 ' + rc + '개로 무난합니다. 다만 신강한 일간이 재물을 직접 쥐려 할수록 흩어지니, 맡기고 나누는 방식이 유리합니다.'
          : '재성이 ' + rc + '개입니다. 들어오는 돈을 지킬 힘을 먼저 길러야 하는 구조라, 지갑과 통장의 정리가 곧 개운입니다.'));

    var act = [
      { t: '낡고 헤진 지갑 바꾸기', w: '지갑은 재물의 집입니다. 모서리가 닳고 카드칸이 늘어난 지갑은 "돈이 머물 집이 낡았다"는 뜻으로 봅니다. ' + c.fillColor + ' 계열 가죽 지갑으로 바꾸고, 첫날 신권 한 장을 넣어 두십시오.' },
      { t: '지폐 방향 맞추고 신권 세 장 두기', w: '지갑 속 지폐를 모두 같은 방향, 앞면이 위로 오게 정리하십시오. 신권 세 장은 쓰지 않는 칸에 종자돈으로 넣어 두면 "지갑에 늘 돈이 있다"는 상태가 유지됩니다.' },
      { t: '현관 신발 정리하고 현관등 켜 두기', w: '재물은 문으로 들어옵니다. 문 앞에 신발이 흩어져 있으면 기운이 새고, 어두운 현관은 들어올 자리를 못 찾습니다. 밤에는 작은 불을 켜 두십시오.' },
      { t: '부엌(食복) 청결 유지', w: '부엌은 곳간입니다. 싱크대 물때, 냉장고 속 상한 음식, 설거지 안 한 그릇은 재물이 머물 자리를 흐리는 대표적인 모습입니다. 주 1회 냉장고 안까지 비우고 닦으십시오.' },
      { t: '깨진 그릇·안 쓰는 물건 버리기', w: '깨진 컵, 짝 잃은 그릇, 몇 해째 안 쓰는 물건을 버리는 것 자체가 "작은 소모로 액을 떼는" 액땜입니다. 한 번에 세 개 이상, 부엌과 현관부터.' },
      { t: '물 새는 곳 바로 고치기', w: '수도꼭지·변기에서 물이 새는 것은 재물이 새는 모습 그대로입니다. "나중에"가 가장 비싼 습관이니 이번 주 안에 수리하십시오.' },
      { t: '쌀통·양념통 채워 두기', w: '곳간이 비면 재물이 오지 않는다고 봅니다. 쌀·소금·기름 같은 기본 식량을 여유 있게 두고, 소금은 굵은 소금으로 채우십시오.' },
      { t: '구독·자동결제·미납 정리', w: '새는 구멍을 막는 것이 채우는 것보다 빠릅니다. 안 쓰는 구독을 해지하고 미납·연체를 정리하면 그 달의 현금 흐름이 눈에 띄게 달라집니다.' },
      { t: '들어온 돈의 10% 먼저 떼어 두기', w: '수입이 들어오면 쓰기 전에 10%를 저축·기부·감사 몫으로 분리하십시오. 이 사주는 남는 돈을 모으는 방식보다 먼저 떼어 두는 방식이 훨씬 잘 맞습니다.' },
      { t: '굵은 소금·팥 주머니로 정화', w: '지갑·현관·금고 자리에 굵은 소금 한 스푼과 팥 주머니를 두고 한 달에 한 번 새것으로 바꾸십시오. 오래된 기운을 씻어 내는 가장 값싼 방법입니다.' },
      { t: '한 달에 한 번 재물 점검일 정하기', w: '매월 같은 날(예: 1일) 잔액·고정지출·들어온 돈을 한 장에 적으십시오. 이 사주는 모르는 돈이 새는 구조라, 보는 것만으로도 지출이 줄어듭니다.' }
    ];

    var mind = [
      { t: '돈을 쫓지 말고 값어치를 쫓으십시오', w: '재물은 내가 만든 값어치의 그림자입니다. 돈 걱정을 반복해서 생각하는 시간이 길어질수록 그 자리에 돈이 오지 않습니다.' },
      { t: '쓴 돈을 아까워하지 마십시오', w: '이미 쓴 돈을 붙잡고 아까워하면 그 자리에 다시 돈이 들어오지 않습니다. 쓴 뒤에는 "잘 썼다" 한 번 말하고 닫으십시오.' },
      { t: '남의 돈을 부러워하지 마십시오', w: '부러움은 기운을 밖으로 빼앗깁니다. 대신 그 사람이 어떤 습관을 가졌는지 보십시오. 부러움을 관찰로 바꾸면 그 습관이 내게 옵니다.' },
      { t: '받은 것을 당연히 여기지 마십시오', w: '이 사주는 인연으로 재물이 들어오는 구조라, 고맙다는 말을 아끼면 다음 인연이 끊깁니다. 받으면 반드시 한 번은 되돌려 주십시오.' },
      { t: '한 번에 크게 걸지 마십시오', w: (c.weak ? '신약한 구조에서 큰 베팅은 돈보다 몸을 먼저 잃습니다. ' : '') + '확신이 서도 절반만 거십시오. 남은 절반이 다음 기회를 잡을 힘입니다.' },
      { t: '돈 버는 일에 부끄러워하지 마십시오', w: '값을 제대로 부르는 것이 예의입니다. 스스로 깎아 주는 습관이 이 사주의 새는 구멍 중 하나입니다.' }
    ];

    var carry = [
      { t: c.fillColor + ' 가죽 지갑', w: '용신 ' + c.fillName + ' 색으로 바꾼 지갑. 매일 손에 닿는 재물 그릇이라 효과가 가장 직접적입니다.' },
      { t: '쓰지 않는 신권 세 장', w: '지갑 가장 안쪽 칸에 두는 종자돈. "빈 지갑" 상태를 없애는 상징입니다.' },
      { t: c.stone.name + ' 팔찌·원석', w: c.stone.why + '. 지갑 안에 작은 원석을 넣어 두어도 좋습니다.' },
      { t: '붉은 실 한 가닥', w: '지갑 고리나 가방 안쪽에 묶어 두십시오. 재물이 새지 않게 잡아매는 전통적인 방법입니다.' },
      { t: c.fillMat + ' 소재 동전지갑', w: '잔돈을 흩어 두지 않고 한곳에 모으는 그릇. 용신 소재가 기운을 보강합니다.' },
      { t: '금색·은색 오엽 동전 한 닢', w: '지갑 안 주머니에 넣어 두는 행운의 동전. 오래된 습관의 동전은 새것으로 바꿔 주십시오.' },
      { t: '작은 수첩(가계 메모)', w: '지출을 그 자리에서 적는 수첩. ' + c.fillColor + ' 커버면 금상첨화입니다.' }
    ];

    return fixGroup({
      key: 'money', icon: '💰', title: '재물·금전운',
      tag: '재성 ' + rc + '개', lead: lead,
      basis: [
        '재성 ' + rc + '개 · ' + c.strength + '(' + c.ratio + ') · ' + c.gyeok,
        '용신 ' + c.fillName + ' · ' + c.fillDir + ' 방향과 ' + c.fillColor + ' 색이 재물의 통로',
        c.syText + ' ' + c.relText + (c.chung ? ' · 충이 걸린 해라 큰 지출·이동 전 확인이 필요' : '')
      ],
      act: act, mind: mind, carry: carry
    }, c);
  }

  /* ---------------- ② 직장·사업·성공운 ---------------- */
  function rxCareer(a, c) {
    var gwan = c.counts['관성'] || 0, sik = c.counts['식상'] || 0;
    var lead = gwan >= 2
      ? '관성이 ' + gwan + '개로 조직·책임의 기운이 강합니다. 시키는 일을 잘하는 대신 내 이름으로 남는 일이 적어지기 쉬우니, 성과를 문서와 기록으로 남기는 처방이 필요합니다.'
      : (sik >= 2
        ? '식상이 ' + sik + '개로 만들고 표현하는 힘이 좋습니다. 조직 안에만 있으면 답답해지니, 결과물을 밖으로 보여 주는 자리를 하나 만드십시오.'
        : '관성과 식상이 고르게 자리한 구조입니다. 한 우물을 오래 파는 쪽이 성공 확률이 높고, 잦은 이동은 오히려 손해입니다.');

    var act = [
      { t: '책상 서랍 비우고 서류 한곳에 모으기', w: '서랍 첫 칸은 비워 두십시오. "받을 자리를 비워 둔다"는 뜻이고, 결재·계약 문서가 흩어져 있으면 일의 기운도 흩어집니다.' },
      { t: '아침 첫 5분에 오늘의 한 가지 정하기', w: '하루에 반드시 끝낼 일 하나를 적고 그것부터 하십시오. ' + (c.weak ? '신약한 구조는 여러 개를 동시에 잡으면 다 놓칩니다.' : '신강한 구조는 힘은 넘치는데 방향이 흩어지기 쉽습니다.') },
      { t: '보고는 결론부터, 세 줄로', w: '설명이 길어지면 좋은 일도 의심을 삽니다. 결론 → 근거 → 다음 행동 순서로 말하는 습관이 평판을 바꿉니다.' },
      { t: '명함·연락처 정리하기', w: '귀인은 정리된 사람에게 옵니다. 받은 명함을 그날 안에 정리하고, 한 달에 한 번 안부를 보낼 사람 세 명을 고르십시오.' },
      { t: '새 펜·새 수첩으로 업무 시작', w: '업무 도구를 새로 바꾸는 것은 "일의 그릇을 새로 여는" 액땜입니다. ' + c.fillColor + ' 계열이면 기운이 보강됩니다.' },
      { t: '책상이 ' + c.fillDir + '을 향하게 앉기', w: '앉았을 때 ' + c.fillDir + '을 바라보거나 그쪽에 내 물건을 두십시오. 정면 벽이 가까우면 30cm 이상 떨어져 앉는 것이 좋습니다.' },
      { t: '선배·멘토에게 먼저 식사 청하기', w: '귀인은 찾아가야 옵니다. 이 사주의 귀인은 ' + c.fillHuman + '입니다. 한 분만 골라 이번 달 안에 자리를 만드십시오.' },
      { t: '이력서·포트폴리오 3개월마다 갱신', w: '지금 다니는 곳이 아니어도 좋습니다. 내 값을 문서로 정리해 두면 기회가 왔을 때 망설이지 않게 됩니다.' },
      { t: '퇴근 후 30분, 팔리지 않는 공부', w: '당장 돈이 되지 않는 공부가 3년 뒤 값을 만듭니다. 자격증·언어·툴 중 하나만 골라 30분씩.' },
      { t: '사업이면 간판·상호·명함 색 점검', w: '가게나 사업을 한다면 간판·명함·포장의 기본 색을 ' + c.fillColor + ' 계열로 맞추십시오. 눈에 들어오는 색이 손님의 첫 판단을 만듭니다.' },
      { t: '한 달에 한 번 "일한 값" 점검', w: '들인 시간과 받은 돈을 비교해 보십시오. 이 사주는 열심히 일한 만큼 값이 붙지 않는 구간이 생기므로, 값을 다시 부르는 연습이 필요합니다.' }
    ];

    var mind = [
      { t: '일의 크기보다 마무리를 보십시오', w: '큰일을 벌여 놓고 끝을 못 내면 평판이 깎입니다. 작아도 끝낸 일이 쌓여야 다음 자리가 열립니다.' },
      { t: '자리 욕심을 드러내지 마십시오', w: '욕심이 보이면 관재·구설이 따라옵니다. 원하는 자리는 말이 아니라 결과로 보이십시오.' },
      { t: '동료를 이기려 하지 마십시오', w: '같은 편을 밟고 올라간 자리는 오래 못 갑니다. 대신 내 몫의 실력을 남보다 한 수 높이십시오.' },
      { t: '싫은 일을 아침에 먼저 하십시오', w: '미루는 습관이 하루의 기운을 무겁게 만듭니다. 가장 하기 싫은 일을 첫 한 시간에 넣으십시오.' },
      { t: '칭찬은 구체적으로 하십시오', w: '"잘했어요"보다 "그 부분을 그렇게 정리한 게 좋았어요". 구체적인 말이 사람을 붙잡습니다.' },
      { t: '실패는 기록으로 남기십시오', w: '같은 실수를 반복하지 않는 사람이 결국 이깁니다. 실패한 이유를 한 줄씩 적어 두십시오.' }
    ];

    var carry = [
      { t: '대추나무 도장', w: '이름을 새긴 도장은 계약·서명의 기운을 잡아 줍니다. 전통적으로 대추나무(棗木)가 액을 막는 재료로 쓰였습니다.' },
      { t: c.stone.name + ' 펜·만년필', w: '서명과 계약에 쓰는 펜에 용신 기운을 담으십시오. 중요한 날은 이 펜으로만 서명하십시오.' },
      { t: c.fillColor + ' 명함지갑', w: '명함을 구겨 넣지 않고 정리해 다니는 것만으로 인맥의 결이 달라집니다.' },
      { t: '금속 손목시계', w: '시간을 지키는 도구는 관성(조직·약속)의 기운을 보강합니다. 스마트폰 대신 손목에 차 보십시오.' },
      { t: '가방 안 정리 파우치', w: '충전기·케이블·영수증이 엉킨 가방은 일의 흐름도 엉키게 합니다. 파우치 하나로 나누십시오.' },
      { t: '기록 노트 한 권', w: '부적보다 강한 것이 기록입니다. 한 일·약속·받은 돈을 날짜와 함께 적어 두십시오.' }
    ];

    return fixGroup({
      key: 'career', icon: '🏆', title: '직장·사업·성공운',
      tag: '관성 ' + gwan + ' · 식상 ' + sik, lead: lead,
      basis: [
        '관성 ' + gwan + '개 · 식상 ' + sik + '개 · 비겁 ' + (c.counts['비겁'] || 0) + '개',
        '격국 ' + c.gyeok + ' · ' + (c.strong ? '내 힘으로 밀어붙이는 방식' : '사람과 조직을 통해 커지는 방식') + '이 맞습니다',
        c.syText + ' ' + c.relText + (c.hyeong ? ' · 형이 걸린 해라 직장 내 서류·평판 관리가 중요' : '')
      ],
      act: act, mind: mind, carry: carry
    }, c);
  }

  /* ---------------- ③ 연애·결혼·대인운 ---------------- */
  function rxLove(a, c) {
    var dohwa = c.dohwa;
    var lead = dohwa
      ? '도화살이 있어 사람을 끄는 힘이 원래 좋습니다. 다만 끌림이 많다는 것은 선택이 어렵다는 뜻이기도 하니, 인연의 문을 여는 처방과 함께 "정리하는 처방"이 필요합니다.'
      : (c.counts['관성'] >= 2
        ? '관성이 강해 관계를 오래 유지하는 힘은 좋지만, 상대에게 맞추다 지치는 구조입니다. 내가 원하는 것을 말로 꺼내는 연습이 인연의 열쇠입니다.'
        : '인연은 스스로 찾아 나설 때 열리는 구조입니다. 기다리는 쪽보다 먼저 연락하고 먼저 만나자는 쪽에 사람이 붙습니다.');

    var act = [
      { t: '침구·베개 커버 새것으로 교체', w: '잠자리는 인연이 머무는 자리입니다. 오래된 침구는 지난 인연의 기운을 붙잡고 있다고 봅니다. 이불·베개커버를 ' + c.heeColor + ' 계열로 바꾸십시오.' },
      { t: '거울·화장대 닦기', w: '거울은 도화(桃花)의 문입니다. 얼룩과 먼지를 닦고 조명을 밝게 하십시오. 흐린 거울은 사람이 비치는 힘을 떨어뜨립니다.' },
      { t: '생화 한 다발 꽂아 두기', w: '물을 갈아 주는 생화는 인연의 기운을 살립니다. ' + c.fillColor + ' 계열 꽃으로 주 1회 바꿔 주십시오. 시들면 바로 버리는 것이 중요합니다.' },
      { t: '향수를 ' + c.perfume + '으로 바꾸기', w: '냄새는 기억에 남는 인상입니다. 오래 쓴 향을 바꾸면 사람이 나를 기억하는 방식도 바뀝니다. 손목·목 뒤 한 번이면 충분합니다.' },
      { t: '머리·손톱 정돈하기', w: '머리카락은 기운의 끝, 손톱은 말의 끝입니다. 미용실에 다녀오고 손톱을 정리하는 것만으로 대인운이 달라집니다. 인연 액땜도 겸합니다.' },
      { t: '물가·공원 산책 주 2회', w: '수(水) 기운은 대화를 부드럽게 합니다. 물가나 나무가 많은 길을 걸으면 말이 트이고 오해가 풀립니다. 가능하면 사람과 함께.' },
      { t: '전 연인의 흔적 정리', w: '사진·문자·선물을 한 상자에 넣어 치우십시오. 미련은 기운을 묶어 새 인연이 들어올 자리를 막습니다. 버리기 어려우면 봉인해서 안 보이는 곳에.' },
      { t: '먼저 연락할 사람 한 명 정하기', w: '인연은 움직이는 쪽에 붙습니다. 이번 주에 안부를 보낼 사람 한 명을 정해 두고, 용건이 없어도 연락하십시오.' },
      { t: '소개를 부탁하기', w: c.fillHuman + '에게 "사람 하나 소개해 달라"고 직접 말하십시오. 이 사주의 인연은 소개·중재로 들어오는 경우가 많습니다.' },
      { t: '결혼을 앞뒀다면 택일부터', w: '혼인은 두 사람의 기운이 겹치는 일입니다. 양가 일정보다 먼저, 두 사람의 일주와 충이 없는 날로 택일하십시오. 앱의 궁합·택일에서 확인할 수 있습니다.' },
      { t: '만남 뒤 3일 안에 한 번 더', w: '좋았다고 느낀 만남은 3일 안에 한 번 더 이어야 인연이 됩니다. 미루면 상대도 미룹니다.' }
    ];

    var mind = [
      { t: '상대를 고치려 하지 마십시오', w: '고치려는 마음은 상대에게 "부족하다"로 전해집니다. 대신 내가 원하는 것을 요청하십시오.' },
      { t: '외로움을 채우려 만나지 마십시오', w: '빈자리를 채우는 만남은 빈자리가 커지면 끝납니다. 혼자 있는 시간이 편해질 때 좋은 인연이 옵니다.' },
      { t: '먼저 베풀되 기대를 걸지 마십시오', w: '베풂에 값을 매기면 관계가 거래가 됩니다. 준 것은 준 것으로 닫아 두십시오.' },
      { t: '말의 온도를 한 단계 낮추십시오', w: (c.goegang || c.yangin ? '괴강·양인이 있으면 옳은 말도 칼이 됩니다. ' : '') + '맞는 말을 세게 하면 이기고도 사람을 잃습니다.' },
      { t: '의심은 사실 확인 전에 말하지 마십시오', w: '의심을 말로 꺼내면 상대는 사실보다 그 말을 기억합니다. 확인하고 나서 한 번만 말하십시오.' },
      { t: '나를 먼저 가꾸는 것이 인연의 준비', w: '사람을 만나기 위해 나를 꾸미는 것이 아니라, 나를 가꾸면 사람이 모입니다. 순서를 바꾸지 마십시오.' }
    ];

    var carry = [
      { t: '붉은 실 한 가닥', w: '손목이나 가방 고리에 묶어 두십시오. 인연을 잇는 전통적인 방법입니다.' },
      { t: '로즈쿼츠·자수정 원석', w: '애정의 돌. 지갑이나 베개 밑에 두어도 좋습니다. 손에 쥐고 잠들면 마음이 정리됩니다.' },
      { t: c.heeColor + ' 스카프·립·손수건', w: '얼굴 가까이 희신 색을 두면 표정과 말에 온기가 생깁니다.' },
      { t: '작은 손거울', w: '가방에 넣고 다니는 손거울. 외출 중 한 번 비춰 보는 것만으로 인상이 정돈됩니다.' },
      { t: c.perfume + ' 롤온 향수', w: '가방에 넣고 다니며 손목에 한 번. 향은 기억에 오래 남습니다.' },
      { t: '나만의 물건 하나', w: '커플템으로 시작한 관계보다 각자의 것을 가진 관계가 오래갑니다. 내 취향이 분명한 소품 하나를 지니십시오.' }
    ];

    return fixGroup({
      key: 'love', icon: '💗', title: '연애·결혼·대인운',
      tag: (dohwa ? '도화' : '인연') + ' · 관성 ' + (c.counts['관성'] || 0),
      lead: lead,
      basis: [
        '관성 ' + (c.counts['관성'] || 0) + '개 · 식상 ' + (c.counts['식상'] || 0) + '개 · 재성 ' + (c.counts['재성'] || 0) + '개',
        dohwa ? '도화살 · 끌림은 강하나 선택을 정리해야 오래갑니다' : '도화는 없으나 ' + c.fillName + ' 기운으로 인연을 여는 구조',
        c.syText + ' ' + c.relText + (c.hap && c.chung ? ' · 합과 충이 함께 오는 해라 인연이 들어와도 선을 분명히 하십시오' : c.hap ? ' · 합이 드는 해라 인연·약속이 이어지기 좋습니다' : '')
      ],
      act: act, mind: mind, carry: carry
    }, c);
  }

  /* ---------------- ④ 건강·사고·액땜운 ---------------- */
  function rxHealth(a, c) {
    var risk = c.baekho || c.yangin || c.hyeonchim || c.chung || c.hyeong;
    var lead = risk
      ? '혈광(血光)의 기운이 원국과 세운에 함께 걸려 있습니다. 이럴 때일수록 "다치기 전에 작은 상처를 먼저 내어 큰 액을 대신 치르는" 액땜이 실제로 효과를 봅니다. 아래 처방 중 세 가지를 이번 달 안에 하십시오.'
      : '큰 살은 없지만 ' + c.excessName + ' 기운이 ' + c.excessPct + '%로 넘쳐 몸의 한쪽이 막히기 쉽습니다. 거창한 액땜보다 몸의 순환을 매일 비워 주는 쪽이 맞습니다.';

    var act = [
      { t: '헌혈 한 번 하기', w: '액땜의 으뜸입니다. 피를 먼저 내어 남을 살리면 혈광의 몫을 그 자리에서 치른 셈이 됩니다. 몸 상태가 허락한다면 연 1~2회, 헌혈 후에는 푹 쉬십시오.' },
      { t: '치과 스케일링·충치 치료 받기', w: '입 안의 작은 시술로 액을 떼는 방법입니다. 피가 나는 작은 치료를 미루면 그만큼 액이 커집니다. 이번 달 예약을 잡으십시오.' },
      { t: '점·사마귀·티눈 제거', w: '피부의 작은 흔적을 없애는 것도 액땜으로 봅니다. 미용적인 이유가 아니어도 몸을 정리하는 일은 기운을 정리합니다.' },
      { t: '눈썹문신·귀 뚫기·작은 문신', w: '몸에 작은 변화와 상처를 먼저 주어 큰 상처를 대신하는 방식입니다. 위생이 확실한 곳에서, 시술 날짜는 충일(충하는 날)을 피하십시오. 첫 귀걸이는 ' + c.stone.name + ' 소재로.' },
      { t: '미용 시술 한 가지 (레이저·토닝·보톡스·피부관리)', w: '"다친다면 미용 시술로 먼저 다치는 것이 낫다"는 것이 신점에서 흔히 쓰는 액땜입니다. 피부과 상담을 받고 한 가지만 정해 받으십시오. 효과보다 "몸을 먼저 손본다"는 뜻이 큽니다.' },
      { t: '머리 크게 자르기·스타일 변신', w: '머리카락은 기운의 끝입니다. 10cm 이상 자르거나 스타일을 바꾸면 지난 기운을 끊는 액땜이 됩니다. 중요한 일을 앞두고는 하지 말고, 일이 끝난 뒤에 하십시오.' },
      { t: '침·뜸·부항으로 막힌 기운 빼기', w: '몸의 막힌 곳을 뚫는 시술도 액땜입니다. 한 달에 한 번, 어깨·등 위주로 받으십시오. ' + c.fillName + ' 기운이 부족한 부위가 특히 그렇습니다.' },
      { t: '손톱·발톱 정리', w: '특히 먼 길을 나서기 전날, 시험 전날, 중요한 계약 전날에 정리하십시오. 몸의 끝을 정리하면 사고의 끝도 정리된다고 봅니다.' },
      { t: '자동차·오토바이 점검', w: '이동의 액땜입니다. 타이어 마모, 브레이크, 와이퍼, 블랙박스까지. 충이 걸린 해에는 특히 여행 전 점검이 필수입니다.' },
      { t: '운동으로 땀 빼기 주 3회', w: c.fillExercise + '. 양인·백호의 강한 기운은 몸으로 소모해야 폭발하지 않습니다. 25분 이상, 숨이 찰 정도로.' },
      { t: '위험한 날은 운전·칼질을 줄이기', w: '일진이 원국과 충하는 날, 술을 마신 날, 잠이 부족한 날은 칼·기계·운전을 최대한 피하십시오. 이것이 가장 현실적인 부적입니다.' },
      { t: '생명을 살리는 기부', w: '유기동물·아동·환자 단체에 소액을 정기후원하십시오. 액땜의 근본은 "남의 고통을 덜어 주는 일"입니다. 금액보다 꾸준함이 중요합니다.' }
    ];

    var mind = [
      { t: '아픈 곳을 미루지 마십시오', w: '액땜은 미루면 커집니다. 병원에 가기 싫은 마음이 가장 큰 액입니다. 이번 주 안에 한 곳은 예약하십시오.' },
      { t: '조급함이 사고를 부릅니다', w: '이 사주는 서두를 때 한 번씩 크게 다칩니다. 문을 나서기 전, 차에 오르기 전 3초만 멈추는 습관을 들이십시오.' },
      { t: '죽음을 두려워하며 살지 마십시오', w: '두려움은 몸을 굳게 하고 판단을 흐립니다. "조심한다"와 "무서워한다"는 다릅니다.' },
      { t: '몸의 신호를 기록하십시오', w: '잠든 시간, 아픈 곳, 먹은 것을 한 줄씩. 반복되는 신호를 알아채면 큰 병을 미리 막습니다.' },
      { t: '위험한 곳에 일부러 가지 마십시오', w: '액땜을 한다고 위험을 시험하면 반대가 됩니다. 조심하는 것이 액땜의 절반입니다.' },
      { t: '화를 몸에 담아 두지 마십시오', w: '화는 간과 심장에 먼저 쌓입니다. 화가 날 때 ' + c.fillDrink + '을 천천히 마시며 6초 호흡을 열 번 하십시오.' }
    ];

    var carry = [
      { t: '붉은색 속옷·양말', w: '전통적으로 액년에 붉은 것을 몸에 두어 잡귀와 액을 막았습니다. 특히 백호·양인이 있는 해에.' },
      { t: '흑요석·오닉스 팔찌', w: '부정한 기운을 막는 대표적인 돌. 왼손에 차면 받아들이는 기운을 걸러 준다고 봅니다.' },
      { t: '실버·은 팔찌', w: '은은 살(煞)의 기운을 정리하는 금속입니다. 몸이 무거운 날 손목에 차 보십시오.' },
      { t: '비상약·밴드 파우치', w: '가방에 밴드·소독약·상비약을 넣고 다니십시오. 준비해 두면 쓸 일이 줄어드는 것이 액땜의 이치입니다.' },
      { t: '물병', w: '수(水) 기운은 열과 살기를 식힙니다. 하루 1.5L, 가까이 두고 자주 마시십시오.' },
      { t: '안전 장비는 부적보다 강합니다', w: '헬멧·안전벨트·미끄럼 방지 신발. 몸을 지키는 물건이 가장 확실한 개운템입니다.' }
    ];

    return fixGroup({
      key: 'health', icon: '🩹', title: '건강·사고·액땜운',
      tag: risk ? '혈광 액땜 필요' : '순환 관리',
      lead: lead,
      basis: [
        '일간 ' + c.dayHanja + '(' + c.dayElemName + ') · ' + c.strength + ' · 과다 ' + c.excessName + ' ' + c.excessPct + '%',
        (c.baekho ? '백호살 ' : '') + (c.yangin ? '양인 ' : '') + (c.hyeonchim ? '현침살 ' : '') + (c.chung || c.hyeong ? '세운 ' + c.relText : '') || '원국에 강한 살은 없습니다',
        c.syText + ' ' + c.relText + ' · ' + (c.chung ? '충의 해라 이동·수술·교통에 특히 주의' : '큰 충은 없으나 몸의 순환을 비워 두십시오')
      ],
      act: act, mind: mind, carry: carry
    }, c);
  }

  /* ---------------- ⑤ 문서·이사·관재운 ---------------- */
  function rxDocs(a, c) {
    var lead = (c.chung || c.hyeong || c.hae)
      ? '올해 세운에 ' + c.relText + '이 걸려 있습니다. 문서·계약·이사에서 한 번 더 확인하는 것만으로 관재와 구설의 대부분을 피할 수 있는 해입니다.'
      : '문서의 기운은 조용한 해입니다. 다만 ' + (c.counts['관성'] || 0) + '개의 관성 구조상 구두 약속이 문제가 되기 쉬우니, 말을 문서로 남기는 습관이 필요합니다.';

    var act = [
      { t: '계약서는 하루 묵혔다 서명하기', w: '관재를 막는 가장 값싼 방법입니다. 그날 바로 도장을 찍지 말고 하루 자고 다시 읽으십시오. 급하게 재촉하는 계약일수록 그래야 합니다.' },
      { t: '중요한 날 말수 30% 줄이기', w: '구설은 말에서 시작됩니다. 상견례·계약·회의가 있는 날은 평소의 70%만 말하십시오. 맞는 말을 참는 것이 이깁니다.' },
      { t: '도장 새로 만들기 (대추나무)', w: '인장은 문서의 기운을 잡는 물건입니다. 이름을 새긴 대추나무 도장을 만들어 중요한 서류에만 쓰십시오.' },
      { t: '큰 문서는 사본 2부·사진 백업', w: '원본은 한 곳, 사본은 다른 곳, 사진은 클라우드에. 분쟁은 대개 "문서가 없다"에서 시작됩니다.' },
      { t: '구두 약속은 문자로 남기기', w: '"아까 말씀하신 대로 정리했습니다" 한 줄이 나중에 큰 힘이 됩니다. 보내기 싫은 마음이 들수록 보내야 합니다.' },
      { t: '보증·연대는 정중히 거절하기', w: '이 사주는 사람 때문에 문서 사고가 나는 구조입니다. 보증을 서는 순간 그 사람의 액이 내게 옵니다. 관계를 위해 거절하는 연습이 필요합니다.' },
      { t: '남 험담·SNS 저격 끊기', w: '관재의 씨앗은 대부분 남을 향한 말입니다. 욕하고 싶을 때는 지우고, 24시간 뒤에도 하고 싶으면 그때 다시 판단하십시오.' },
      { t: '이사는 방향과 날짜를 보고', w: '이사는 기운이 통째로 옮겨가는 일입니다. ' + c.fillDir + ' 방향으로 옮기면 좋고, 이삿날은 충일을 피하십시오. 새집에 들어갈 때 쌀·소금·물을 먼저 들여놓는 전통은 그대로 쓸 만합니다.' },
      { t: '이사 전 팥 뿌리기·소금 정화', w: '이사 당일 방마다 팥을 조금씩 뿌린 뒤 마지막에 쓸어 담고, 구석에 굵은 소금을 한 스푼 두십시오. 전에 살던 기운을 씻는 방법입니다.' },
      { t: '서류·파일 3개월마다 정리', w: '계약서·보험·세금 문서를 한 바인더에 날짜순으로. 필요할 때 바로 꺼낼 수 있으면 일이 커지지 않습니다.' },
      { t: '법률·세무 상담은 미루지 않기', w: '이 사주는 작은 분쟁이 서류 문제로 커지기 쉽습니다. 판단이 서지 않으면 전문가 한 시간 상담이 가장 싼 보험입니다.' },
      { t: '관공서 일은 오전에', w: '행정·서류 업무는 오전 ' + ELEM_HOUR[c.fill].range.split('·')[0].trim() + ' 안에 끝내십시오. 오후로 밀리면 한 번씩 꼬입니다.' }
    ];

    var mind = [
      { t: '억울함을 증명하려 들지 마십시오', w: '억울함을 이기려 하면 시간과 돈을 다 씁니다. "증명"보다 "정리"를 목표로 두십시오.' },
      { t: '말을 아끼는 쪽이 이깁니다', w: '관재에서 이기는 사람은 말이 많은 사람이 아니라, 말을 아끼고 문서를 가진 사람입니다.' },
      { t: '정당해도 절차를 밟으십시오', w: '맞는 일이라도 절차를 건너뛰면 지게 됩니다. 서류·확인·기한을 지키십시오.' },
      { t: '분노는 24시간 묵히십시오', w: '화가 난 상태에서 보낸 메시지는 반드시 후회합니다. 하루 뒤에 보내도 늦지 않습니다.' },
      { t: '약속은 문서로, 감사는 말로', w: '이 사주는 문서에서 손해를 보고 말에서 이익을 봅니다. 순서를 바꾸십시오.' },
      { t: '이사·이직은 봄보다 가을', w: '큰 이동은 기운이 결실로 모이는 가을이 안정적입니다. 급하면 택일을 해서라도 날을 고르십시오.' }
    ];

    var carry = [
      { t: '대추나무 도장', w: '서류에 찍는 인장. 나무 중에서도 대추나무는 액을 막는 재료로 전해집니다.' },
      { t: '흑요석 팔찌', w: '구설과 관재를 막는 돌. 중요한 자리에 갈 때 왼손에 차십시오.' },
      { t: '옥(玉) 원석', w: '옥은 재난을 부드럽게 넘기는 돌로 봅니다. 목걸이·팔찌보다 작은 원석을 지갑에.' },
      { t: '붉은 실', w: '관재·구설을 막는 전통적인 방법. 손목이나 가방 고리에.' },
      { t: '검은색 서명 펜', w: '계약서 서명은 검정으로. 색이 있는 펜은 복사가 흐려 분쟁의 빌미가 됩니다.' },
      { t: '서류 파우치', w: '중요 서류를 구겨 넣지 않고 다니는 파우치. 문서의 격이 곧 나의 격입니다.' }
    ];

    return fixGroup({
      key: 'docs', icon: '📜', title: '문서·이사·관재운',
      tag: c.chung || c.hyeong ? '충·형 주의' : '문서 정리',
      lead: lead,
      basis: [
        '관성 ' + (c.counts['관성'] || 0) + '개 · 인성 ' + (c.counts['인성'] || 0) + '개',
        c.syText + ' ' + c.relText + ' · ' + (c.chung ? '충: 계약·이사의 변수' : c.hyeong ? '형: 서류·평판 마찰' : c.hae ? '해: 구설·배신 주의' : '문서상 큰 파도는 없음'),
        '이사·이동의 길한 방향 ' + c.fillDir + ' · 피할 색 ' + c.giColor
      ],
      act: act, mind: mind, carry: carry
    }, c);
  }

  /* ---------------- ⑥ 공부·시험·자녀운 ---------------- */
  function rxStudy(a, c) {
    var in_ = c.counts['인성'] || 0;
    var lead = in_ >= 2
      ? '인성이 ' + in_ + '개로 배우고 흡수하는 힘이 좋습니다. 다만 생각이 많아 실행이 늦어지기 쉬우니, "오늘 한 장"을 정해 끝내는 처방이 필요합니다.'
      : (c.munchang
        ? '문창귀인이 있어 문서·시험의 재능이 있습니다. 재능을 방에 두지 말고 시험·자격증·글쓰기로 꺼내 써야 운이 붙습니다.'
        : '공부의 기운은 만들어야 하는 구조입니다. 재능보다 자리와 시간을 정하는 쪽이 성적을 바꿉니다.');

    var act = [
      { t: '책상 정리 · 왼쪽은 높게, 오른쪽은 낮게', w: '풍수에서 왼쪽은 청룡(움직이는 기운), 오른쪽은 백호(지키는 기운)입니다. 책·화분은 왼쪽에, 서류·컵은 오른쪽에 낮게. 책상 위를 매일 5분 정리하십시오.' },
      { t: '문창 방위에 앉기', w: '문창귀인의 방위는 동쪽·동남쪽입니다. 책상을 그쪽을 바라보게 두거나, 그 방향에 교재를 두십시오.' },
      { t: '새 펜·새 노트로 시작', w: '공부를 시작하는 날 새 필기구를 쓰는 것은 "배움의 그릇을 새로 여는" 액땜입니다. ' + c.fillColor + ' 계열이면 집중이 오래갑니다.' },
      { t: '시험 전 머리·손톱 정리', w: '시험 3일 전에 머리를 자르고 손톱을 정리하십시오. 당일 아침에 하면 오히려 기운이 들뜹니다.' },
      { t: '25분 집중 · 5분 휴식', w: '이 사주는 길게 앉아 있는 것보다 짧게 끊어 집중하는 쪽이 효율이 높습니다. 4번 반복 후 20분 휴식.' },
      { t: '오답노트 한 권', w: '틀린 문제를 이유까지 적으십시오. 같은 실수를 두 번 하지 않는 것이 이 사주의 가장 빠른 길입니다.' },
      { t: '아침 식사와 물 한 잔', w: '공복에 공부하면 기운이 먼저 떨어집니다. ' + c.fillFood + '처럼 가볍게, 물은 책상 위에 두고 조금씩.' },
      { t: '도서관·독서실의 고정 자리', w: '같은 자리에서 공부하면 몸이 그 자리에서 집중하는 법을 배웁니다. 창가·동쪽 자리가 좋습니다.' },
      { t: '시험 전날은 새것 금지', w: '새 옷·새 신발·새 펜은 전날 피하십시오. 익숙한 것이 기운을 안정시킵니다. 당일은 평소 쓰던 것을 그대로.' },
      { t: '자녀가 있다면 함께 산책', w: '자녀운은 대화에서 열립니다. 공부를 시키기 전에 20분 걸으십시오. 책상보다 관계가 먼저입니다.' },
      { t: '합격·합격 후 감사 인사', w: '결과가 나오면 도움을 준 사람에게 먼저 알리십시오. 감사가 다음 기회를 부릅니다.' }
    ];

    var mind = [
      { t: '결과보다 과정을 보십시오', w: '결과를 먼저 생각하면 앉는 시간이 짧아집니다. "오늘 한 장"만 보십시오.' },
      { t: '남과 비교하지 마십시오', w: '비교는 집중을 깎습니다. 어제의 나와만 비교하십시오.' },
      { t: '모르는 것을 부끄러워하지 마십시오', w: '물어보는 사람이 결국 빨리 배웁니다. 모르는 것을 적어 두고 한 번에 물으십시오.' },
      { t: '잘 안 되는 날은 자리를 바꾸십시오', w: '같은 자리에서 안 되면 창가·카페·도서관으로 옮기십시오. 기운은 자리를 따라 움직입니다.' },
      { t: '합격을 남에게 말하지 마십시오', w: '아직 오지 않은 결과를 자랑하면 기운이 먼저 나갑니다. 확정된 뒤에 말하십시오.' }
    ];

    var carry = [
      { t: '백수정 원석', w: '집중과 잡생각 정리에 쓰는 돌. 책상 한쪽에 두거나 주머니에.' },
      { t: c.fillColor + ' 필기구', w: '시험·공부에 쓰는 펜을 용신 색으로 통일하십시오.' },
      { t: '붓 모양 책갈피', w: '문창(文昌)을 상징하는 소품. 책갈피·스탠드 어느 것이든 좋습니다.' },
      { t: '로즈마리·페퍼민트 향', w: '집중을 돕는 향. 시험 당일에는 평소 쓰던 향만.' },
      { t: '익숙한 시계', w: '시간을 스스로 재는 습관이 시험장에서 흔들리지 않게 합니다.' }
    ];

    return fixGroup({
      key: 'study', icon: '📖', title: '공부·시험·자녀운',
      tag: '인성 ' + in_ + (c.munchang ? ' · 문창' : ''), lead: lead,
      basis: [
        '인성 ' + in_ + '개 · 식상 ' + (c.counts['식상'] || 0) + '개' + (c.munchang ? ' · 문창귀인' : ''),
        '집중이 오래가는 시간 ' + ELEM_HOUR[c.fill].range,
        c.syText + ' ' + c.relText + (c.hap ? ' · 합이 드는 해라 시험·자격에 유리' : c.chung ? ' · 충이 걸린 해라 시험 일정 변동에 대비하십시오' : '')
      ],
      act: act, mind: mind, carry: carry
    }, c);
  }

  /* ---------------- ⑦ 신살 맞춤 액땜 ---------------- */
  var SAL_RX = {
    '백호살': {
      name: '백호살(白虎煞)', kind: '액땜',
      read: '피를 보는 살. 수술·사고·칼에 다치는 기운이 큰 대신, 작은 상처를 미리 내어 큰 액을 대신 치르면 강한 추진력으로 바뀝니다.',
      act: [
        { t: '헌혈로 피를 먼저 내기', w: '백호의 액땜 중 으뜸. 남을 살리는 피를 내면 혈광의 몫을 그 자리에서 치른 셈이 됩니다.' },
        { t: '치과·피부과의 작은 시술', w: '스케일링, 사마귀 제거처럼 피가 나는 작은 치료를 미루지 마십시오. 미루면 액이 커집니다.' },
        { t: '칼·기계 앞에서 3초 멈추기', w: '주방 칼, 커터, 톱. 손이 가는 순간 3초 멈추는 습관이 이 살의 가장 현실적인 방어입니다.' }
      ],
      mind: [{ t: '아픈 곳을 미루지 마십시오', w: '이 살은 미루는 만큼 커집니다. 병원 예약이 곧 액땜입니다.' }],
      carry: [{ t: '붉은 속옷·양말', w: '액년에 붉은 것을 몸에 두어 액을 막는 전통.' }]
    },
    '양인': {
      name: '양인(羊刃)', kind: '액땜',
      read: '칼날 같은 추진력. 잘 쓰면 큰일을 내지만, 방향이 틀리면 사람과 몸을 다칩니다.',
      act: [
        { t: '운동으로 기운 소모하기', w: '복싱·러닝·등산처럼 힘을 쓰는 운동으로 칼날을 무디게 하십시오. 주 3회.' },
        { t: '다툼의 자리를 피하기', w: '양인은 말싸움에서 이기고 관계를 잃습니다. 언성이 높아질 것 같으면 자리를 먼저 떠나십시오.' }
      ],
      mind: [{ t: '이기려는 마음을 내려놓으십시오', w: '옳아도 이기면 액이 됩니다. 한 번 져 주는 것이 개운입니다.' }],
      carry: [{ t: '가위·칼 대신 작은 도구', w: '몸에 칼을 지니지 않는 것만으로 살의 방향이 바뀝니다.' }]
    },
    '괴강살': {
      name: '괴강살(魁罡煞)', kind: '액땜',
      read: '기개와 카리스마가 강해 극단으로 치우치기 쉬운 살. 크게 쓰면 리더, 작게 쓰면 고집이 됩니다.',
      act: [
        { t: '맡은 자리에서 끝까지 책임지기', w: '괴강은 책임질 때 빛납니다. 작은 일이라도 대표로 나서 보십시오.' },
        { t: '술과 밤을 조심하기', w: '괴강은 취한 자리에서 한 번씩 크게 잃습니다. 술자리는 일찍 닫으십시오.' }
      ],
      mind: [{ t: '내 판단이 틀릴 수 있음을 인정하십시오', w: '한 번 더 물어보는 것이 괴강을 살리는 방법입니다.' }],
      carry: [{ t: '귀한 소재의 작은 물건', w: '금·옥·은처럼 값이 있는 소품 하나. 괴강은 격을 갖출 때 기운이 안정됩니다.' }]
    },
    '역마살': {
      name: '역마살(驛馬煞)', kind: '살리기',
      read: '이동·여행·해외의 살. 가만히 있으면 답답해지고, 움직이면 운이 트입니다.',
      act: [
        { t: '한 달에 한 번 낯선 곳 다녀오기', w: '역마는 움직여야 풀립니다. 가까운 도시라도 좋으니 계획 없이 떠나 보십시오.' },
        { t: '신발·차량을 정비하기', w: '이동의 살은 발과 차에서 사고가 납니다. 신발을 새로 하고 차량을 점검하십시오.' }
      ],
      mind: [{ t: '떠남을 두려워하지 마십시오', w: '역마는 안정을 강요하면 병이 됩니다. 움직이는 것을 생활의 일부로 두십시오.' }],
      carry: [{ t: '여권·교통카드 케이스', w: '이동을 준비해 두는 물건이 역마의 기운을 순하게 만듭니다.' }]
    },
    '도화살': {
      name: '도화살(桃花煞)', kind: '살리기',
      read: '사람을 끄는 매력의 살. 예술·영업·콘텐츠로 쓰면 큰 재능, 사사로운 곳에 쓰면 구설이 됩니다.',
      act: [
        { t: '매력을 일에 쓰기', w: '사람을 끄는 힘을 영업·발표·콘텐츠에 쓰십시오. 그때 도화가 재물이 됩니다.' },
        { t: '이성 관계를 정리하기', w: '애매한 관계를 오래 두면 반드시 구설이 됩니다. 선을 긋는 것이 도화를 지키는 방법입니다.' }
      ],
      mind: [{ t: '칭찬에 흔들리지 마십시오', w: '도화는 칭찬에 약합니다. 칭찬보다 그 사람이 원하는 것을 보십시오.' }],
      carry: [{ t: '은은한 향과 작은 거울', w: '도화의 기운은 냄새와 얼굴에서 나옵니다. 과하지 않게.' }]
    },
    '귀문관살': {
      name: '귀문관살(鬼門關煞)', kind: '액땜',
      read: '귀신이 드나드는 문. 영감이 좋고 예민한 대신, 밤과 정신이 흐려질 때 크게 흔들립니다.',
      act: [
        { t: '해가 지기 전에 집으로', w: '귀문은 밤에 힘을 씁니다. 가능하면 해 지기 전 귀가하고, 늦으면 밝은 길로 다니십시오.' },
        { t: '사찰·성당·교회에서 조용히 기도', w: '귀문의 액땜은 "더 높은 곳에 마음을 두는 일"입니다. 종교가 아니어도 좋으니 조용한 성소에 다녀오십시오.' }
      ],
      mind: [{ t: '밤의 생각을 믿지 마십시오', w: '새벽의 불안은 사실이 아닙니다. 결정은 해가 뜬 뒤에 하십시오.' }],
      carry: [{ t: '옥·은 소품', w: '귀한 돌과 금속은 예민한 기운을 누르는 데 쓰입니다.' }]
    },
    '공망': {
      name: '공망(空亡)', kind: '비우기',
      read: '비어 있는 자리. 그 자리의 일은 채우려 할수록 힘이 빠지고, 비워 두면 오히려 편해집니다.',
      act: [
        { t: '버리기로 액땜하기', w: '옷장·창고·서랍의 안 쓰는 것을 버리십시오. 공망은 비울수록 길해집니다.' },
        { t: '공망 자리의 약속은 재확인', w: '해당 자리(연·월·일·시)의 일은 약속이 흐지부지되기 쉽습니다. 하루 전 확인 전화를 하십시오.' }
      ],
      mind: [{ t: '집착을 내려놓으십시오', w: '공망은 쥘수록 빠져나갑니다. 손을 펴는 연습이 개운입니다.' }],
      carry: [{ t: '가벼운 소지품', w: '많이 지닐수록 무거워집니다. 가방을 가볍게 하십시오.' }]
    },
    '현침살': {
      name: '현침살(懸針煞)', kind: '살리기',
      read: '바늘과 침의 살. 예민하고 정밀한 재능이 있으나 몸에 바늘이 들어갈 일이 생기기 쉽습니다.',
      act: [
        { t: '정밀한 기술을 배우기', w: '의료·기술·디자인·바느질처럼 정밀한 일에 재능이 있습니다. 취미라도 시작하십시오.' },
        { t: '바늘·주사·칼을 조심하기', w: '재봉·주사·문신 등 바늘 앞에서는 특히 조심하십시오.' }
      ],
      mind: [{ t: '예민함을 재능으로 쓰십시오', w: '남이 못 보는 것을 보는 힘입니다. 비판이 아니라 관찰로 쓰십시오.' }],
      carry: [{ t: '작은 공구 파우치', w: '정밀한 도구를 정리해 지니면 살이 재능으로 바뀝니다.' }]
    },
    '홍염살': {
      name: '홍염살(紅艶煞)', kind: '살리기',
      read: '붉게 물든 매력. 이성에게 강하게 비치지만, 정도를 넘으면 구설이 됩니다.',
      act: [
        { t: '말과 옷차림의 선을 정하기', w: '매력은 무기지만 선을 넘으면 화가 됩니다. 공적인 자리에서는 한 단계 단정하게.' },
        { t: '향과 색을 활용하기', w: '홍염은 색과 향에 반응합니다. ' + '붉은 포인트 하나, 은은한 향 하나로 충분합니다.' }
      ],
      mind: [{ t: '인정욕구를 스스로 채우십시오', w: '남의 시선으로 채우면 관계가 꼬입니다.' }],
      carry: [{ t: '붉은 포인트 소품', w: '립·손수건·가방 장식 중 하나만.' }]
    },
    '화개살': {
      name: '화개살(華蓋煞)', kind: '살리기',
      read: '홀로 깊이 파고드는 살. 예술·종교·연구의 재능이지만, 사람과 멀어지기 쉽습니다.',
      act: [
        { t: '혼자만의 작업실 만들기', w: '화개는 몰입의 살입니다. 방 한쪽에 책상과 조명만 있는 자리를 만드십시오.' },
        { t: '작품을 밖으로 내놓기', w: '혼자 쌓아 두면 사라집니다. 글·그림·음악 무엇이든 한 달에 한 번 공개하십시오.' }
      ],
      mind: [{ t: '고독을 두려워하지 마십시오', w: '혼자 있는 시간이 곧 재능입니다. 다만 일주일에 한 번은 사람을 만나십시오.' }],
      carry: [{ t: '노트와 펜', w: '떠오른 생각을 바로 적는 습관이 화개를 재능으로 만듭니다.' }]
    },
    '천을귀인': {
      name: '천을귀인(天乙貴人)', kind: '귀인',
      read: '가장 큰 귀인성. 어려울 때 사람이 나타나고, 사람을 통해 일이 풀립니다.',
      act: [
        { t: '도움을 청하는 연습', w: '귀인은 부르면 옵니다. 혼자 해결하려 하지 말고 한 사람에게 도움을 청하십시오.' },
        { t: '받은 도움을 반드시 갚기', w: '귀인의 기운은 고마움을 기억하는 사람에게 오래 머뭅니다.' }
      ],
      mind: [{ t: '사람을 의심하지 마십시오', w: '귀인운이 있는 사람이 의심이 많으면 귀인이 떠납니다.' }],
      carry: [{ t: '감사 노트', w: '도움받은 사람과 날짜를 적어 두십시오. 그것이 귀인을 부르는 부적입니다.' }]
    },
    '문창귀인': {
      name: '문창귀인(文昌貴人)', kind: '귀인',
      read: '문서·학문·표현의 귀인성. 글과 말로 이름을 얻는 구조입니다.',
      act: [
        { t: '매일 한 편 쓰기', w: '문창은 쓰는 사람에게만 열립니다. 짧은 기록이라도 매일.' },
        { t: '책상을 동쪽·동남쪽으로', w: '문창의 방위입니다. 그 방향에 교재와 책을 두십시오.' }
      ],
      mind: [{ t: '아는 것을 나누십시오', w: '가르치는 순간 재능이 커집니다.' }],
      carry: [{ t: '만년필·노트', w: '좋은 필기구가 문창의 기운을 깨웁니다.' }]
    },
    '금여': {
      name: '금여(金輿)', kind: '귀인',
      read: '수레에 금을 싣는다는 뜻. 재물과 배우자 복이 따르는 길한 살입니다.',
      act: [
        { t: '큰 지출은 계획해서', w: '금여는 들어오는 복이 있으나 새는 것을 막아야 남습니다.' },
        { t: '배우자·가족과의 시간을 먼저', w: '금여의 복은 가정에서 완성됩니다.' }
      ],
      mind: [{ t: '가진 것을 감사하십시오', w: '감사가 금여의 문을 엽니다.' }],
      carry: [{ t: '금색 소품', w: '작은 금색 액세서리 하나.' }]
    }
  };

  function rxSals(a, c) {
    var order = ['천을귀인', '문창귀인', '금여', '백호살', '양인', '괴강살', '역마살', '도화살', '귀문관살', '공망', '현침살', '홍염살', '화개살'];
    var present = [];
    order.forEach(function (k) {
      if (k === '백호살') { if (c.baekho) present.push(k); return; }
      if (k === '귀문관살') { if (c.gwimun) present.push(k); return; }
      if (k === '공망') { if (c.gongmang.hit.length) present.push(k); return; }
      if (c.sal[k]) present.push(k);
    });
    if (!present.length) return null;

    var act = [], mind = [], carry = [], basis = [];
    present.forEach(function (k) {
      var d = SAL_RX[k]; if (!d) return;
      var where = k === '백호살' ? '원국' : (k === '귀문관살' ? '원국' : (k === '공망' ? c.gongmang.hit.join('·') : (c.salWhere[k] || '원국')));
      basis.push(d.name + ' · ' + where + ' · ' + d.kind);
      (d.act || []).forEach(function (it) { act.push({ t: d.name.replace(/\(.*\)/, '') + ' · ' + it.t, w: it.w }); });
      (d.mind || []).forEach(function (it) { mind.push({ t: it.t, w: it.w + ' (' + d.name.replace(/\(.*\)/, '') + ')' }); });
      (d.carry || []).forEach(function (it) { carry.push({ t: it.t, w: it.w }); });
    });

    /* 공망은 어느 자리가 비었는지에 따라 처방을 덧붙인다 */
    if (c.gongmang.hit.length) {
      var posName = { '연주': '초년·조상·평판', '월주': '부모·직장·사회', '일주': '배우자·내 몸', '시주': '자녀·말년·아랫사람' };
      var areas = c.gongmang.hit.map(function (p) { return posName[p]; }).join(', ');
      addOnce(act, { t: '공망 자리 비우기', w: '비어 있는 자리는 ' + areas + '입니다. 이 영역의 기대를 내려놓고, 대신 다른 곳에 힘을 실으십시오. 물건을 버리고 약속을 줄이는 것이 곧 개운입니다.' });
    }

    return fixGroup({
      key: 'sal', icon: '🛡', title: '신살 맞춤 액땜',
      tag: present.map(function (k) { return SAL_RX[k].name.replace(/\(.*\)/, ''); }).join(' · '),
      lead: '원국에 있는 살은 없애는 것이 아니라 방향을 바꾸는 것입니다. 아래는 이 사주에 실제로 걸린 살에만 해당하는 처방입니다.',
      basis: basis, act: act, mind: mind, carry: carry
    }, c);
  }

  function addOnce(arr, item) {
    for (var i = 0; i < arr.length; i++) if (arr[i].t === item.t) return;
    arr.push(item);
  }

  /* ---------------- ⑧ 오행·용신 맞춤 ---------------- */
  function rxElement(a, c) {
    var d = ELEM_DATA[c.fill], g = ELEM_DATA[c.gi], h = ELEM_DATA[c.hee];
    var act = [
      { t: c.fillDir + ' 방향을 생활의 축으로', w: '앉는 자리, 침대 머리, 산책 방향을 ' + c.fillDir + '으로 잡으십시오. ' + c.fillDirAlt + '도 보조로 쓸 수 있습니다.' },
      { t: c.fillExercise, w: '용신 ' + c.fillName + '의 기운을 몸으로 채우는 운동입니다. 주 3회 25분 이상.' },
      { t: c.fillFood + ' 자주 먹기', w: c.fillTaste + '의 음식으로 ' + c.fillName + ' 기운을 채웁니다. ' + c.fillDrink + '을 가까이 두십시오.' },
      { t: c.fillSpace + ' 두기', w: '집이나 책상의 ' + c.fillDir + ' 쪽에 두십시오. 하나면 충분하고, 여러 개를 늘어놓으면 오히려 무거워집니다.' },
      { t: c.fillHobby, w: '결과물이 남는 취미를 주 1회. 성취감이 기운을 밀어 올립니다.' },
      { t: c.giName + ' 기운 덜어내기', w: '기신인 ' + c.giName + '의 기운이 넘치면 판단이 한쪽으로 쏠립니다. ' + c.giColor + ' 계열을 전신에 두르는 날을 줄이고, ' + c.giFood + '의 과다 섭취를 피하십시오. ' + (c.gi === 4 ? '물·술·야식을 줄이십시오.' : c.gi === 1 ? '과한 열기·자극·늦은 밤을 줄이십시오.' : c.gi === 2 ? '단 음식과 눅눅한 환경을 줄이십시오.' : c.gi === 3 ? '차갑고 딱딱한 것, 지나친 완벽주의를 덜어내십시오.' : '과한 경쟁과 예민함을 덜어내십시오.') },
      { t: c.excessName + ' 과다(' + c.excessPct + '%) 풀어내기', w: '가장 강한 오행이 ' + c.excessPct + '%입니다. 이 기운은 안으로 쌓이면 병이 되니 밖으로 내보내십시오. ' + (c.excess === 0 ? '산책과 스트레칭으로 몸을 늘여 주십시오.' : c.excess === 1 ? '땀을 내고 말로 풀어내십시오.' : c.excess === 2 ? '집 안 물건을 비우고 몸을 가볍게 하십시오.' : c.excess === 3 ? '완벽을 내려놓고 결정을 미루지 마십시오.' : '물을 자주 마시고 생각을 흘려보내십시오.') },
      { t: c.missing.length ? c.missing.join('·') + ' 기운 보충' : c.lackingName + ' 보충', w: (c.missing.length ? '원국에 거의 없는 기운입니다. ' : '가장 적은 기운(' + c.lackingPct + '%)입니다. ') + '그 오행의 색·방향·음식을 일부러 챙기면 인생의 막힌 구간이 풀립니다.' },
      { t: '기신의 계절·시간을 조심하기', w: c.giName + '의 시간대(' + ELEM_HOUR[c.gi].range + ')에는 중요한 결정을 미루고, ' + ELEM_HOUR[c.fill].range + '에 승부를 거십시오.' }
    ];
    var mind = [
      { t: '채우는 것보다 비우는 것이 먼저', w: '기신 ' + josa(c.giName, '을', '를') + ' 덜어내지 않으면 용신을 채워도 효과가 반입니다. 버리기·정리·거절이 먼저입니다.' },
      { t: c.fillName + '의 성질처럼 살기', w: (c.fill === 0 ? '곧게 자라고 유연하게 휘는 나무처럼.' : c.fill === 1 ? '밝게 타오르되 오래 데우는 불처럼.' : c.fill === 2 ? '중심을 잡고 흔들리지 않는 땅처럼.' : c.fill === 3 ? '결단하고 정리하는 쇠처럼.' : '막히면 돌아가는 물처럼.') },
      { t: '기신의 사람을 오래 만나지 마십시오', w: c.giName + '이 강한 사람과 오래 있으면 기운이 빠집니다. 대화가 소모적이면 거리를 두십시오.' },
      { t: '용신의 사람을 곁에 두십시오', w: '귀인은 ' + c.fillName + ' 기운의 사람입니다. 띠로는 ' + c.fillAnimals.join('·') + '띠가 많습니다.' }
    ];
    var carry = [
      { t: c.stone.name, w: c.stone.why },
      { t: c.fillColor + ' 계열 소품', w: '가방·지갑·스카프처럼 매일 드는 물건으로 ' + c.fillName + ' 기운을 반복 접촉하십시오.' },
      { t: c.fillMat + ' 소재', w: '합성 소재보다 자연 소재가 기운을 오래 머물게 합니다.' },
      { t: c.heeColor + ' 포인트', w: '희신 ' + c.heeName + '의 색을 작게 반복하면 용신을 거들어 줍니다.' },
      { t: '피할 색 ' + c.giColor, w: '기신의 색입니다. 전신을 이 색으로 맞추는 날은 중요한 약속을 피하십시오.' }
    ];
    return fixGroup({
      key: 'elem', icon: '✧', title: '오행·용신 맞춤 처방',
      tag: '용신 ' + c.fillName + ' · 기신 ' + c.giName,
      lead: '이 사주의 개운은 결국 하나로 모입니다. ' + josa(c.fillName, '을', '를') + ' 채우고 ' + josa(c.giName, '을', '를') + ' 덜어내는 것. 아래는 그 원리를 생활로 옮긴 처방입니다.',
      basis: [
        '용신 ' + c.fillName + ' · 희신 ' + c.heeName + ' · 기신 ' + c.giName,
        '오행 ' + S().ELEM.map(function (e, i) { return e + ' ' + a.element.pct[i] + '%'; }).join(' · '),
        c.strong ? '신강 · 설기·제어가 개운' : (c.weak ? '신약 · 생조가 개운' : '중화 · 순환이 개운')
      ],
      act: act, mind: mind, carry: carry
    }, c);
  }

  /* ---------------- 전체 묶음 ---------------- */
  function prescriptions(a) {
    var c = rxContext(a);
    var out = [rxMoney(a, c), rxCareer(a, c), rxLove(a, c), rxHealth(a, c), rxDocs(a, c), rxStudy(a, c)];
    var sal = rxSals(a, c);
    if (sal) out.push(sal);
    out.push(rxElement(a, c));
    return out;
  }

  global.GaewunEngine = {
    ELEM_DATA: ELEM_DATA, ELEM_HOUR: ELEM_HOUR,
    summary: summary, domains: domains, missions: missions, luckyTimes: luckyTimes,
    items: items, monthGaewun: monthGaewun, compatGaewun: compatGaewun,
    prescriptions: prescriptions, rxContext: rxContext, ELEM_STONE: ELEM_STONE
  };
})(typeof window !== 'undefined' ? window : this);
