class GeneratorApp {
  constructor() {
    this._editor = null;
    this._slashMenu = null;
    this._menuItems = null;
    this._generateBtn = null;
    this._toast = null;

    this._slashActive = false;
    this._slashRange = null;
    this._activeIndex = 0;
    this._composing = false;
    this._toastTimer = null;
  }

  init() {
    this._editor = document.getElementById('template-editor');
    this._slashMenu = document.getElementById('slash-menu');
    this._generateBtn = document.getElementById('generate-url-btn');
    this._toast = document.getElementById('toast');

    this._buildMenu();

    this._menuItems = this._slashMenu.querySelectorAll('.slash-menu__item');

    this._editor.addEventListener('input', (e) => this._onEditorInput(e));
    this._updatePlaceholder();
    this._editor.addEventListener('keydown', (e) => this._onEditorKeydown(e));
    this._editor.addEventListener('compositionstart', () => { this._composing = true; });
    this._editor.addEventListener('compositionend', () => { this._composing = false; });

    document.addEventListener('mousedown', (e) => {
      if (this._slashActive && !this._slashMenu.contains(e.target)) {
        this._closeMenu();
      }
    }, { capture: true });

    this._generateBtn.addEventListener('click', () => this._generateAndCopy());
  }

  _updatePlaceholder() {
    const empty = this._getRawTemplate().trim() === '';
    this._editor.classList.toggle('template-editor--empty', empty);
  }

  _onEditorInput() {
    if (this._composing) return;
    this._updatePlaceholder();

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    if (range.startContainer.nodeType !== Node.TEXT_NODE) return;

    const textBefore = range.startContainer.textContent.slice(0, range.startOffset);
    const lastChar = textBefore.slice(-1);

    if (lastChar === '/') {
      const sr = range.cloneRange();
      sr.setStart(range.startContainer, range.startOffset - 1);
      sr.setEnd(range.startContainer, range.startOffset);
      this._slashRange = sr;
      this._openMenu(range);
    } else if (this._slashActive) {
      this._maybeCloseMenuOnInput();
    }
  }

  _onEditorKeydown(e) {
    if (e.key === 'Backspace') {
      const sel = window.getSelection();
      if (sel && sel.isCollapsed && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        let chip = null;
        if (range.startContainer.nodeType === Node.TEXT_NODE && range.startOffset === 0) {
          const prev = range.startContainer.previousSibling;
          if (prev && prev.dataset && prev.dataset.type) chip = prev;
        } else if (range.startContainer.nodeType === Node.ELEMENT_NODE && range.startOffset > 0) {
          const prev = range.startContainer.childNodes[range.startOffset - 1];
          if (prev && prev.dataset && prev.dataset.type) chip = prev;
        }
        if (chip) {
          e.preventDefault();
          chip.remove();
          if (this._slashActive) this._closeMenu();
          return;
        }
      }
    }

    if (!this._slashActive) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this._activeIndex = (this._activeIndex + 1) % this._menuItems.length;
        this._updateActiveItem();
        break;
      case 'ArrowUp':
        e.preventDefault();
        this._activeIndex = (this._activeIndex - 1 + this._menuItems.length) % this._menuItems.length;
        this._updateActiveItem();
        break;
      case 'Enter':
        e.preventDefault();
        this._selectItem(this._menuItems[this._activeIndex].dataset.type);
        break;
      case 'Escape':
        e.preventDefault();
        this._closeMenu();
        break;
      case 'Backspace':
        requestAnimationFrame(() => this._maybeCloseMenuOnInput());
        break;
      default:
        if (e.key.length === 1) {
          this._closeMenu();
        }
        break;
    }
  }

  _openMenu(cursorRange) {
    const rect = cursorRange.getBoundingClientRect();
    this._slashMenu.removeAttribute('hidden');
    this._slashMenu.style.top = (rect.bottom + 4) + 'px';
    this._slashMenu.style.left = rect.left + 'px';

    requestAnimationFrame(() => {
      const menuRect = this._slashMenu.getBoundingClientRect();
      if (menuRect.right > window.innerWidth - 8) {
        this._slashMenu.style.left = (window.innerWidth - this._slashMenu.offsetWidth - 8) + 'px';
      }
    });

    this._slashActive = true;
    this._activeIndex = 0;
    this._updateActiveItem();
  }

  _selectItem(type) {
    if (!this._slashRange) return;

    this._slashRange.deleteContents();

    const chip = document.createElement('span');
    chip.contentEditable = 'false';
    chip.className = `template-chip template-chip--${type}`;
    chip.dataset.type = type;
    chip.textContent = TOKEN_TYPES[type].chipLabel;
    this._slashRange.insertNode(chip);

    const sel = window.getSelection();
    const r = document.createRange();
    r.setStartAfter(chip);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);

    this._closeMenu();
    this._editor.focus();
  }

  _buildMenu() {
    const list = document.getElementById('slash-menu-list');
    for (const [type, def] of Object.entries(TOKEN_TYPES)) {
      const li = document.createElement('li');
      li.className = 'slash-menu__item';
      li.dataset.type = type;
      li.setAttribute('role', 'option');
      const inner = document.createElement('div');
      inner.className = 'slash-menu__item-inner';

      const iconSpan = document.createElement('span');
      iconSpan.className = 'slash-menu__icon';
      iconSpan.appendChild(lucide.createElement(lucide[def.menuIcon]));

      const labelSpan = document.createElement('span');
      labelSpan.className = 'slash-menu__label';
      labelSpan.innerHTML = `${def.menuLabel} <em>${def.menuSub}</em>`;

      inner.appendChild(iconSpan);
      inner.appendChild(labelSpan);
      li.appendChild(inner);
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this._selectItem(type);
      });
      list.appendChild(li);
    }
  }

  _closeMenu() {
    this._slashActive = false;
    this._slashRange = null;
    this._activeIndex = 0;
    this._slashMenu.setAttribute('hidden', '');
    this._updateActiveItem();
  }

  _updateActiveItem() {
    this._menuItems.forEach((item, i) => {
      item.classList.toggle('slash-menu__item--active', i === this._activeIndex);
    });
  }

  _maybeCloseMenuOnInput() {
    try {
      if (!this._slashRange || this._slashRange.toString() !== '/') {
        this._closeMenu();
      }
    } catch (_) {
      this._closeMenu();
    }
  }

  _getRawTemplate() {
    let out = '';
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        out += node.textContent;
      } else if (node.nodeName === 'SPAN' && node.dataset && node.dataset.type) {
        out += '{{' + node.dataset.type + '}}';
      } else if (node.nodeName === 'BR') {
        out += '\n';
      } else if (node.nodeName === 'DIV') {
        if (out.length) out += '\n';
        for (const c of node.childNodes) walk(c);
      } else {
        for (const c of node.childNodes) walk(c);
      }
    };
    for (const c of this._editor.childNodes) walk(c);
    if (out.endsWith('\n')) out = out.slice(0, -1);
    return out;
  }

  _generateAndCopy() {
    const val = this._getRawTemplate();
    if (!val.trim()) return;

    const url = window.location.origin +
      window.location.pathname.replace('generate.html', 'index.html') +
      '#t=' + encodeURIComponent(val);

    const doFeedback = () => this._showToast('Copied!');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(doFeedback).catch(() => {
        this._fallbackCopy(url);
        doFeedback();
      });
    } else {
      this._fallbackCopy(url);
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
}
