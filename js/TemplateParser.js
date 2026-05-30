class TemplateParser {
  static PLACEHOLDER_RE = /\{\{(text|time|num)\}\}/g;

  static parse(templateStr) {
    const tokens = [];
    const counters = { text: 0, time: 0, num: 0 };
    let lastIndex = 0;
    const re = new RegExp(TemplateParser.PLACEHOLDER_RE.source, 'g');
    let match;

    while ((match = re.exec(templateStr)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ type: 'literal', value: templateStr.slice(lastIndex, match.index) });
      }
      const type = match[1];
      tokens.push({ type, index: counters[type]++ });
      lastIndex = re.lastIndex;
    }

    if (lastIndex < templateStr.length) {
      tokens.push({ type: 'literal', value: templateStr.slice(lastIndex) });
    }

    return tokens;
  }

  static toPlainText(templateStr, valueMap) {
    const counters = { text: 0, time: 0, num: 0 };
    return templateStr.replace(/\{\{(text|time|num)\}\}/g, (_, type) => {
      const idx = counters[type]++;
      const raw = valueMap[`${type}:${idx}`] || '';
      if (type === 'time' && raw) {
        return raw.replace('T', ' ').replace(/-/g, '/');
      }
      return raw;
    });
  }
}
