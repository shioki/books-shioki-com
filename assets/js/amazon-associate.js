(function () {
  'use strict';

  var config = window.SHIOKI_ASSOCIATE || {};
  var hostOk = window.location.hostname === (config.siteHost || 'books.shioki.com');
  if (!config.enabled || !config.tag || !hostOk) return;

  var applying = false;
  var AMAZON_TEXT = /https?:\/\/(?:www\.)?amazon\.co\.jp\/[^\s<]+/g;

  function ensureStyles() {
    if (document.getElementById('associate-style')) return;
    var style = document.createElement('style');
    style.id = 'associate-style';
    style.textContent = [
      '.ad-label{display:inline-block;margin-right:0.35rem;font-size:0.75rem;color:#666;}',
      '.associate-link{display:inline-flex;align-items:baseline;flex-wrap:wrap;gap:0.2rem 0.35rem;}',
      '.associate-disclosure{margin:0.75rem 0;font-size:0.875rem;line-height:1.6;color:#666;}'
    ].join('');
    document.head.appendChild(style);
  }

  function isAmazonProductLink(url) {
    return url.hostname === 'www.amazon.co.jp' || url.hostname === 'amazon.co.jp';
  }

  function trimUrl(raw) {
    return raw.replace(/[),.;]+$/g, '');
  }

  function autolinkAmazonText() {
    if (!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || node.nodeValue.indexOf('amazon.co.jp') === -1) {
          return NodeFilter.FILTER_REJECT;
        }
        var parent = node.parentNode;
        if (!parent) return NodeFilter.FILTER_REJECT;
        var name = parent.nodeName;
        if (name === 'A' || name === 'SCRIPT' || name === 'STYLE' || name === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest && parent.closest('a')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    for (var i = 0; i < textNodes.length; i += 1) {
      var node = textNodes[i];
      var text = node.nodeValue;
      AMAZON_TEXT.lastIndex = 0;
      if (!AMAZON_TEXT.test(text)) continue;
      AMAZON_TEXT.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0;
      var match;
      while ((match = AMAZON_TEXT.exec(text))) {
        var raw = trimUrl(match[0]);
        if (match.index > last) {
          frag.appendChild(document.createTextNode(text.slice(last, match.index)));
        }
        var anchor = document.createElement('a');
        anchor.href = raw;
        anchor.textContent = raw;
        anchor.rel = 'noopener noreferrer';
        frag.appendChild(anchor);
        last = match.index + raw.length;
        if (raw.length < match[0].length) {
          frag.appendChild(document.createTextNode(match[0].slice(raw.length)));
        }
      }
      if (last < text.length) {
        frag.appendChild(document.createTextNode(text.slice(last)));
      }
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    }
  }

  function decorateLink(link) {
    var url;
    try {
      url = new URL(link.href);
    } catch (error) {
      return;
    }
    if (!isAmazonProductLink(url)) return;

    if (!url.searchParams.get('tag')) {
      url.searchParams.set('tag', config.tag);
      link.href = url.toString();
    }
    link.rel = 'nofollow sponsored noopener';

    var parent = link.parentNode;
    if (!parent) return;
    if (parent.classList && parent.classList.contains('associate-link')) {
      if (!parent.querySelector('.ad-label')) {
        var existingAd = document.createElement('span');
        existingAd.className = 'ad-label';
        existingAd.textContent = '広告';
        parent.insertBefore(existingAd, link);
      }
      return;
    }

    var wrap = document.createElement('span');
    wrap.className = 'associate-link';
    var ad = document.createElement('span');
    ad.className = 'ad-label';
    ad.textContent = '広告';
    parent.insertBefore(wrap, link);
    wrap.appendChild(ad);
    wrap.appendChild(link);
  }

  function applyAssociate() {
    if (applying) return;
    applying = true;
    try {
      ensureStyles();
      autolinkAmazonText();
      var links = document.querySelectorAll('a[href*="amazon.co.jp"]');
      for (var i = 0; i < links.length; i += 1) {
        decorateLink(links[i]);
      }
      var disclosures = document.querySelectorAll('[data-associate-disclosure]');
      for (var j = 0; j < disclosures.length; j += 1) {
        disclosures[j].hidden = false;
      }
    } finally {
      applying = false;
    }
  }

  applyAssociate();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyAssociate);
  }
  if (window.MutationObserver) {
    var observer = new MutationObserver(function () {
      applyAssociate();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
