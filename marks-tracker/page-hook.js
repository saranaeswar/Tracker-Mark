// Reads the quiz result response only. The page's own request is never changed.
(() => {
  const PATH = '/subject/v1/student/get-student-quiz-response';

  function resultUrl(raw) {
    try {
      const url = new URL(raw, document.baseURI);
      return url.pathname.endsWith(PATH) ? url.href : null;
    } catch { return null; }
  }
  const send = (url, data) => window.postMessage({ source: 'mt-hook', url, data }, '/');
  const warn = err => console.warn('[Marks Tracker] Could not read the result', err);

  const originalFetch = window.fetch;
  window.fetch = function (input, init) {
    const request = originalFetch.apply(this, arguments);
    try {
      const url = resultUrl(input instanceof Request ? input.url : String(input));
      const method = String(init?.method || input?.method || 'GET').toUpperCase();
      if (url && method === 'GET') {
        request.then(res => res.ok ? res.clone().json().then(data => send(url, data)) : null).catch(warn);
      }
    } catch (err) { warn(err); }
    return request;
  };

  const targets = new WeakMap();
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    targets.set(this, String(method).toUpperCase() === 'GET' ? resultUrl(String(url)) : null);
    return originalOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    const url = targets.get(this);
    if (url) {
      this.addEventListener('load', () => {
        if (this.status < 200 || this.status >= 300) return;
        try { send(url, this.responseType === 'json' ? this.response : JSON.parse(this.responseText)); }
        catch (err) { warn(err); }
      }, { once: true });
    }
    return originalSend.apply(this, arguments);
  };
})();
