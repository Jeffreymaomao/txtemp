class WidgetApp {
  constructor() {
    this._tokens = [];
    this._template = '';
    this._outputEl = null;
    this._emptyStateEl = null;
    this._copyBtn = null;
    this._toast = null;
    this._toastTimer = null;
  }

  init() {
    this._outputEl = document.getElementById('widget-output');
    this._emptyStateEl = document.getElementById('empty-state');
    this._copyBtn = document.getElementById('copy-result-btn');
    this._toast = document.getElementById('toast');

    const hash = window.location.hash;
    const prefix = '#t=';

    if (!hash || !hash.startsWith(prefix)) {
      window.location.replace('generate.html');
      return;
    }

    try {
      this._template = decodeURIComponent(hash.slice(prefix.length));
    } catch (e) {
      this._showErrorState();
      return;
    }

    if (!this._template) {
      window.location.replace('generate.html');
      return;
    }

    const tokens = TemplateParser.parse(this._template);
    this._render(tokens);
    this._copyBtn.addEventListener('click', () => this._handleCopy());
  }

  _render(tokens) {
    this._outputEl.innerHTML = '';
    this._tokens = [];

    tokens.forEach((token) => {
      if (token.type === 'literal') {
        const parts = token.value.split('\n');
        parts.forEach((part, i) => {
          if (part) {
            this._outputEl.appendChild(document.createTextNode(part));
          }
          if (i < parts.length - 1) {
            this._outputEl.appendChild(document.createElement('br'));
          }
        });
      } else {
        const pt = new PlaceholderToken(token.type, token.index);
        this._tokens.push(pt);
        this._outputEl.appendChild(pt.render());
      }
    });
  }

  _handleCopy() {
    const valueMap = {};
    this._tokens.forEach((token) => {
      valueMap[`${token.type}:${token.index}`] = token.getValue();
    });

    const result = TemplateParser.toPlainText(this._template, valueMap);
    const doFeedback = () => this._showToast('Copied!');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(result).then(doFeedback).catch(() => {
        this._fallbackCopy(result);
        doFeedback();
      });
    } else {
      this._fallbackCopy(result);
      doFeedback();
    }
  }

  _showToast(msg) {
    this._toast.textContent = msg;
    this._toast.removeAttribute('hidden');
    void this._toast.offsetWidth;
    this._toast.classList.add('toast--visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this._toast.classList.remove('toast--visible');
      setTimeout(() => this._toast.setAttribute('hidden', ''), 200);
    }, 1500);
  }

  _fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  _showEmptyState() {
    this._outputEl.style.display = 'none';
    this._copyBtn.style.display = 'none';
    this._emptyStateEl.removeAttribute('hidden');
  }

  _showErrorState() {
    this._outputEl.style.display = 'none';
    this._copyBtn.style.display = 'none';
    this._emptyStateEl.removeAttribute('hidden');
    this._emptyStateEl.querySelector('p').textContent = '無法讀取模板，網址格式不正確。';
  }
}
