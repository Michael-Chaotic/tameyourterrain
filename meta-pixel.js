/* Tame Your Terrain - Meta advertising measurement (browser-side, opt-in). */
(function () {
  'use strict';
  var pixelId = '1526953576043133';
  var preferenceKey = 'tyt_meta_preference_v1';
  var pendingKey = 'tyt_meta_request_v1';
  var maxAge = 24 * 60 * 60 * 1000;
  var started = false;
  var choice = read(preferenceKey);
  var globalOptOut = navigator.globalPrivacyControl === true;
  var options = null;

  function read(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {}
  }
  function remove(key) {
    try { localStorage.removeItem(key); } catch (_) {}
  }
  function trackCompletedRequest() {
    if (!document.body.hasAttribute('data-jobber-confirmation')) return;
    var pending = read(pendingKey);
    remove(pendingKey);
    if (!pending) return;
    var timestamp = Number(pending);
    var age = Date.now() - timestamp;
    if (!Number.isFinite(timestamp) || age < 0 || age > maxAge) return;
    window.fbq('track', 'Lead');
  }
  function startPixel() {
    if (started || globalOptOut || choice !== 'allow') return;
    started = true;
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('set', 'autoConfig', false, pixelId);
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
    trackCompletedRequest();
  }
  function choose(value) {
    choice = value;
    write(preferenceKey, value);
    if (options) options.hidden = true;
    if (value === 'allow') {
      if (started) window.fbq('consent', 'grant');
      else startPixel();
    } else {
      remove(pendingKey);
      if (started) window.fbq('consent', 'revoke');
      var domain = location.hostname;
      ['_fbp', '_fbc'].forEach(function (name) {
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + domain;
      });
    }
  }
  function init() {
    if (globalOptOut) {
      remove(pendingKey);
      return;
    }
    startPixel();

    document.querySelectorAll('a[data-jobber-ad-link]').forEach(function (link) {
      function recordPending() {
        if (choice === 'allow') write(pendingKey, String(Date.now()));
      }
      link.addEventListener('click', recordPending);
      link.addEventListener('auxclick', function (event) {
        if (event.button === 1) recordPending();
      });
    });

    var style = document.createElement('style');
    style.textContent = '.tyt-tracking{position:fixed;z-index:9999;bottom:12px;left:12px;right:12px;max-width:470px;padding:15px;background:#fff;color:#1f2937;border:1px solid #d1d5db;border-radius:12px;box-shadow:0 4px 20px #0003;font:14px/1.5 system-ui,sans-serif}.tyt-tracking[hidden]{display:none}.tyt-tracking p{margin:0 0 9px}.tyt-tracking a{color:#14532d;text-decoration:underline}.tyt-tracking-actions{display:flex;gap:8px;flex-wrap:wrap}.tyt-tracking button,.tyt-tracking-settings{font:inherit;cursor:pointer;padding:8px 13px;border-radius:7px;border:1px solid #166534;background:#fff;color:#14532d}.tyt-tracking button:first-child{background:#166534;color:#fff}.tyt-tracking-settings{margin-top:10px;border-color:currentColor;background:transparent;color:inherit;text-decoration:underline}';
    document.head.appendChild(style);

    options = document.createElement('aside');
    options.className = 'tyt-tracking';
    options.setAttribute('aria-label', 'Advertising tracking preferences');
    options.hidden = choice === 'allow' || choice === 'decline';
    options.innerHTML = '<p>We use optional Meta cookies to measure Facebook and Instagram ads. You can accept or decline and still use this website. <a href="/privacy-policy.html">Privacy policy</a>.</p><div class="tyt-tracking-actions"><button type="button" data-allow>Allow tracking</button><button type="button" data-decline>Decline</button></div>';
    options.querySelector('[data-allow]').addEventListener('click', function () { choose('allow'); });
    options.querySelector('[data-decline]').addEventListener('click', function () { choose('decline'); });
    document.body.appendChild(options);

    var settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'tyt-tracking-settings';
    settings.textContent = 'Advertising cookie preferences';
    settings.addEventListener('click', function () {
      options.hidden = false;
      options.querySelector('button').focus();
    });
    (document.querySelector('footer') || document.body).appendChild(settings);
  }
  init();
})();
