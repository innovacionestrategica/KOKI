// Puente con la app CFIA. Detecta, en orden: React Native, iOS (WKWebView) y Android (JavascriptInterface).
// Sin puente, solo registra en consola. Nunca envía datos personales.
import { BRIDGE_NAME } from './config.js';

export function send(event, data = {}) {
  const msg = JSON.stringify({ source: 'koki-juguemos-limpio', event, data, ts: Date.now() });
  try {
    if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
      window.ReactNativeWebView.postMessage(msg);
      return;
    }
    const wk = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers[BRIDGE_NAME];
    if (wk && typeof wk.postMessage === 'function') {
      wk.postMessage(msg);
      return;
    }
    const android = window[BRIDGE_NAME];
    if (android && typeof android.postMessage === 'function') {
      android.postMessage(msg);
      return;
    }
  } catch (e) {
    /* el puente falló: seguimos jugando */
  }
  if (typeof console !== 'undefined') console.info('[CFIABridge]', event, data);
}
