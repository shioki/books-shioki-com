(function () {
  'use strict';

  var config = window.SHIOKI_ASSOCIATE || {};
  var hostOk = window.location.hostname === (config.siteHost || 'books.shioki.com');
  if (!config.enabled || !config.tag || !hostOk) return;

  var links = document.querySelectorAll('a[href*="amazon.co.jp"], a[href*="www.amazon.co.jp"]');
  for (var i = 0; i < links.length; i += 1) {
    var link = links[i];
    try {
      var url = new URL(link.href);
      if (url.hostname !== 'www.amazon.co.jp' && url.hostname !== 'amazon.co.jp') continue;
      if (!url.searchParams.get('tag')) {
        url.searchParams.set('tag', config.tag);
        link.href = url.toString();
      }
      link.rel = 'nofollow sponsored noopener';
      if (!link.previousElementSibling || link.previousElementSibling.className !== 'ad-label') {
        var ad = document.createElement('span');
        ad.className = 'ad-label';
        ad.textContent = '広告';
        link.parentNode.insertBefore(ad, link);
      }
    } catch (error) {
      /* 不正な URL は書き換えない */
    }
  }

  var disclosures = document.querySelectorAll('[data-associate-disclosure]');
  for (var j = 0; j < disclosures.length; j += 1) {
    disclosures[j].hidden = false;
  }
})();
