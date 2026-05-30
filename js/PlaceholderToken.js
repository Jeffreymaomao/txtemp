class PlaceholderToken {
  constructor(type, index) {
    this.type = type;
    this.index = index;
    this.value = '';
    this.state = 'empty';
    this._container = null;
    this._span = null;
    this._input = null;
    this._fp = null;
  }

  render() {
    const typeDef = TOKEN_TYPES[this.type];

    this._container = document.createElement('span');
    this._container.className = 'token token--empty';

    this._span = document.createElement('span');
    this._span.className = 'token__label';
    this._span.textContent = typeDef.label;

    this._input = document.createElement('input');
    this._input.type = typeDef.inputType;
    if (typeDef.inputMode) this._input.inputMode = typeDef.inputMode;
    this._input.className = 'token__input';
    this._input.style.display = 'none';

    this._container.appendChild(this._span);
    this._container.appendChild(this._input);

    this._container.addEventListener('click', () => this._toEditing());

    if (!typeDef.useDatepicker) {
      this._input.size = 4;
      this._input.addEventListener('input', () => {
        this._input.size = Math.max(4, this._input.value.length + 1);
      });
      this._input.addEventListener('blur', () => this._toDisplay());
      this._input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this._input.blur();
        e.stopPropagation();
      });
      this._input.addEventListener('click', (e) => e.stopPropagation());
    }

    return this._container;
  }

  _toEditing() {
    this.state = 'editing';
    const typeDef = TOKEN_TYPES[this.type];

    if (typeDef.useDatepicker) {
      if (!this._fp) {
        this._fp = flatpickr(this._input, {
          enableTime: true,
          dateFormat: 'Y/m/d H:i',
          time_24hr: true,
          positionElement: this._container,
          onClose: () => this._toDisplay(),
        });
      }
      this._fp.open();
      return;
    }

    this._input.size = Math.max(2, (this._input.value.length || 0) + 1);
    this._span.style.display = 'none';
    this._input.style.display = 'inline';
    this._input.focus();
    if (this._input.select) this._input.select();
  }

  _toDisplay() {
    this.value = this._input.value;
    this._input.style.display = 'none';
    this._span.style.display = 'inline';

    if (this.value) {
      this.state = 'filled';
      this._container.classList.remove('token--empty');
      this._container.classList.add('token--filled');
      this._span.textContent = this._formatValue();
    } else {
      this.state = 'empty';
      this._container.classList.remove('token--filled');
      this._container.classList.add('token--empty');
      this._span.textContent = TOKEN_TYPES[this.type].label;
    }
  }

  _formatValue() {
    return TOKEN_TYPES[this.type].formatValue?.(this.value) ?? this.value;
  }

  getValue() {
    return this.value;
  }
}
