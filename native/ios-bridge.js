/* Native-only helpers for the Capacitor iOS bundle.
   Browsers never load this file, so web gameplay stays the same. */
(function () {
  const cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return;

  document.documentElement.classList.add('dlg-native');

  if (navigator.serviceWorker) {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (reg) { reg.unregister(); });
    }).catch(function () {});
  }

  const plugins = cap.Plugins || {};
  const Haptics = plugins.Haptics;
  const StatusBar = plugins.StatusBar;
  const SplashScreen = plugins.SplashScreen;

  function impact(style) {
    if (!Haptics || typeof Haptics.impact !== 'function') return;
    Haptics.impact({ style: style || 'LIGHT' }).catch(function () {});
  }

  function notify(type) {
    if (!Haptics || typeof Haptics.notification !== 'function') return;
    Haptics.notification({ type: type || 'SUCCESS' }).catch(function () {});
  }

  if (typeof navigator !== 'undefined') {
    navigator.vibrate = function (pattern) {
      const ms = Array.isArray(pattern) ? Number(pattern[0]) || 20 : Number(pattern) || 20;
      impact(ms >= 28 ? 'MEDIUM' : 'LIGHT');
      return true;
    };
  }

  if (StatusBar && StatusBar.setOverlaysWebView) {
    StatusBar.setOverlaysWebView({ overlay: true }).catch(function () {});
  }
  if (StatusBar && StatusBar.setStyle) {
    StatusBar.setStyle({ style: 'LIGHT' }).catch(function () {});
  }

  function hideSplash() {
    if (SplashScreen && SplashScreen.hide) SplashScreen.hide().catch(function () {});
  }
  if (document.readyState === 'complete') hideSplash();
  else window.addEventListener('load', hideSplash, { once: true });

  let lastSwing = 0;
  document.addEventListener(
    'pointerdown',
    function (event) {
      const target = event.target && event.target.closest ? event.target.closest('#swing, #mPlay, #todayPlay, #playFromHere') : null;
      if (!target) return;
      const now = Date.now();
      if (now - lastSwing < 40) return;
      lastSwing = now;
      impact(target.id === 'swing' ? 'LIGHT' : 'MEDIUM');
    },
    true
  );

  function watch(el, onChange) {
    if (!el || typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(onChange);
    observer.observe(el, { attributes: true, childList: true, characterData: true, subtree: true, attributeFilter: ['class', 'style'] });
  }

  function startWatchers() {
    const fb = document.getElementById('fb');
    watch(fb, function () {
      if (!fb || fb.style.display === 'none' || !fb.textContent) return;
      const text = fb.textContent.trim();
      if (text === 'PURE!' || text === 'GOOD') impact('MEDIUM');
      else if (text) impact('LIGHT');
    });

    const luck = document.getElementById('dl');
    watch(luck, function () {
      if (luck && luck.classList.contains('on')) notify('SUCCESS');
    });

    const card = document.getElementById('card');
    watch(card, function () {
      if (card && card.style.display && card.style.display !== 'none') notify('SUCCESS');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startWatchers);
  else startWatchers();
})();
