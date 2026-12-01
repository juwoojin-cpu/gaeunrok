/* ==========================================================================
 * adAdapter.js · 수익화 어댑터
 * --------------------------------------------------------------------------
 *  광고/제휴 슬롯을 한 곳에서 관리한다. 설정이 없으면 자체 홍보 카드(하우스 광고)만
 *  노출하고, 애드센스·쿠팡 파트너스 코드를 넣으면 그 자리에 그대로 연결된다.
 *  정책 준수: 클릭을 강요하는 문구, 오인 클릭 유도, 광고를 콘텐츠처럼 위장하는
 *  배치는 쓰지 않는다. (광고임을 항상 표시)
 * ========================================================================== */
(function (global) {
  'use strict';

  var config = {
    adsense: { client: '', slot: '' },
    coupang: { id: '', banner: '' },
    house: { enabled: true }
  };

  function configure(opts) {
    if (!opts) return;
    if (opts.adsense) config.adsense = Object.assign(config.adsense, opts.adsense);
    if (opts.coupang) config.coupang = Object.assign(config.coupang, opts.coupang);
    if (typeof opts.houseEnabled === 'boolean') config.house.enabled = opts.houseEnabled;
  }

  function hasAdsense() { return !!(config.adsense.client && config.adsense.slot); }
  function hasCoupang() { return !!(config.coupang.banner || config.coupang.id); }

  /* 파트너스 검색 링크 (id 가 없으면 null) */
  function coupangSearch(keyword) {
    if (!config.coupang.id) return null;
    return 'https://link.coupang.com/a/' + encodeURIComponent(config.coupang.id) +
      '?keyword=' + encodeURIComponent(keyword);
  }

  /* 슬롯 렌더: type = 'banner' | 'inline' | 'result' */
  function render(el, type, opts) {
    if (!el) return;
    opts = opts || {};
    if (hasAdsense()) {
      el.innerHTML = '<div class="ad-label">광고</div>' +
        '<ins class="adsbygoogle" style="display:block" data-ad-client="' + config.adsense.client +
        '" data-ad-slot="' + config.adsense.slot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
      try {
        (global.adsbygoogle = global.adsbygoogle || []).push({});
      } catch (e) { /* 광고 스크립트 미로드 시 무시 */ }
      el.hidden = false;
      return;
    }
    if (hasCoupang() && config.coupang.banner) {
      el.innerHTML = '<div class="ad-label">제휴 광고</div>' +
        '<a href="' + config.coupang.banner + '" target="_blank" rel="sponsored noopener" style="display:block">' +
        '<div class="ad-title">오늘의 추천 아이템</div><div class="ad-sub">제휴 링크를 통해 구매하면 일부 수익이 발생할 수 있습니다.</div></a>';
      el.hidden = false;
      return;
    }
    if (config.house.enabled) {
      var msg = opts.house || {};
      el.innerHTML = '<div class="ad-label">앱 안내</div>' +
        '<div class="ad-title">' + (msg.title || '개운록 · 사주로 읽고, 개운으로 바꾸다') + '</div>' +
        '<div class="ad-sub">' + (msg.sub || '정통 만세력 계산은 모두 이 기기 안에서 처리됩니다.') + '</div>';
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  /* 애드센스 스크립트를 동적으로 붙인다 (설정된 경우에만) */
  function ensureAdsScript() {
    if (!hasAdsense()) return;
    if (document.querySelector('script[data-adsense]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.setAttribute('data-adsense', '1');
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(config.adsense.client);
    s.crossOrigin = 'anonymous';
    document.head.appendChild(s);
  }

  global.AdAdapter = {
    configure: configure, render: render, coupangSearch: coupangSearch,
    ensureAdsScript: ensureAdsScript, hasAdsense: hasAdsense, hasCoupang: hasCoupang,
    get config() { return config; }
  };
})(window);
