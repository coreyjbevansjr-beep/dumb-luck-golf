/* Native-only glue for the Capacitor iOS wrapper.
 * Copied into www/ during ios:sync. The GitHub Pages site never loads this file. */
(() => {
  const cap = window.Capacitor;
  const native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  if (!native) return;

  document.documentElement.classList.add('dlg-native');
  document.documentElement.style.setProperty('-webkit-tap-highlight-color', 'transparent');

  const style = document.createElement('style');
  style.textContent = `
    html.dlg-native, html.dlg-native body {
      overscroll-behavior: none;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
      touch-action: manipulation;
    }
    html.dlg-native input, html.dlg-native textarea {
      -webkit-user-select: text;
      user-select: text;
      touch-action: auto;
    }
    html.dlg-native #install,
    html.dlg-native #homeScreen { display: none !important; }
  `;
  document.documentElement.appendChild(style);

  const plugins = cap.Plugins || {};
  const Haptics = plugins.Haptics;
  const SplashScreen = plugins.SplashScreen;
  const StatusBar = plugins.StatusBar;
  const Browser = plugins.Browser;
  const App = plugins.App;

  const hapticOn = () => {
    try {
      const classic = JSON.parse(localStorage.getItem('dlg_golf_settings') || 'null');
      if (classic && classic.haptics === false) return false;
    } catch (_) {}
    return true;
  };

  const impact = (styleName) => {
    if (!hapticOn() || !Haptics || !Haptics.impact) return;
    Haptics.impact({ style: styleName || 'LIGHT' }).catch(() => {});
  };
  const notify = (type) => {
    if (!hapticOn() || !Haptics || !Haptics.notification) return;
    Haptics.notification({ type: type || 'SUCCESS' }).catch(() => {});
  };

  if (!navigator.vibrate) {
    navigator.vibrate = (pattern) => {
      const ms = Array.isArray(pattern) ? Number(pattern[0]) || 0 : Number(pattern) || 0;
      if (ms <= 0) return true;
      impact(ms >= 28 ? 'MEDIUM' : 'LIGHT');
      return true;
    };
  }

  let lastHit = 0;
  const hit = (kind) => {
    const now = Date.now();
    if (now - lastHit < 90) return;
    lastHit = now;
    if (kind === 'cup') notify('SUCCESS');
    else if (kind === 'land') impact('MEDIUM');
    else impact('LIGHT');
  };

  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('button, a, .srow, .mbtn, .crow') : null;
    if (!t) return;
    if (t.id === 'swing') hit('swing');
    else if (t.id === 'mPlay' || t.id === 'playFromHere' || t.id === 'todayPlay') hit('swing');
  }, true);

  const watch = (id, onShow) => {
    const el = document.getElementById(id);
    if (!el) return;
    const obs = new MutationObserver(() => onShow(el));
    obs.observe(el, { attributes: true, attributeFilter: ['class', 'hidden', 'style'], childList: true, subtree: true });
  };

  watch('impactData', (el) => {
    if (!el.hidden) hit('land');
  });
  watch('dl', (el) => {
    if (el.classList.contains('on')) hit('cup');
  });
  watch('card', (el) => {
    if (getComputedStyle(el).display !== 'none') hit('cup');
  });
  watch('fb', (el) => {
    if (el.classList.contains('pop')) hit('land');
  });

  const isExternal = (href) => {
    try {
      const url = new URL(href, location.href);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
      return false;
    }
  };

  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:')) return;
    if (!isExternal(href)) return;
    e.preventDefault();
    const url = new URL(href, location.href).href;
    if (Browser && Browser.open) Browser.open({ url }).catch(() => { location.href = url; });
    else window.open(url, '_blank');
  }, true);

  if (App && App.addListener) {
    App.addListener('backButton', () => {
      const pause = document.getElementById('menuBtn');
      if (pause && document.getElementById('mMain') && document.getElementById('mMain').classList.contains('hidden')) {
        pause.click();
      }
    });
  }

  const hideSplash = () => {
    if (SplashScreen && SplashScreen.hide) SplashScreen.hide({ fadeOutDuration: 180 }).catch(() => {});
  };
  const visibleBox = (el) => {
    if (!el) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 8 && rect.height > 8;
  };
  const titleReady = () => {
    if (document.body && document.body.classList.contains('openingCourse')) return false;
    const play = document.getElementById('mPlay');
    if (visibleBox(play)) return true;
    const main = document.getElementById('mMain');
    const canvas = document.getElementById('c');
    return !!(visibleBox(main) && canvas && canvas.width > 0);
  };
  const hideWhenReady = () => {
    const started = Date.now();
    const tick = () => {
      if (titleReady()) {
        requestAnimationFrame(() => requestAnimationFrame(hideSplash));
      } else if (Date.now() - started > 20000) {
        hideSplash();
      } else {
        setTimeout(tick, 120);
      }
    };
    tick();
  };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', hideWhenReady, { once: true });
  else hideWhenReady();
  setTimeout(hideSplash, 21000);

  if (StatusBar && StatusBar.setOverlaysWebView) {
    StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
    if (StatusBar.setStyle) StatusBar.setStyle({ style: 'LIGHT' }).catch(() => {});
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    }).catch(() => {});
  }
})();
