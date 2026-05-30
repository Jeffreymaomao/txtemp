class TemplateParser {
  static PLACEHOLDER_RE = new RegExp(
    `\\{\\{(${Object.keys(TOKEN_TYPES).join('|')})\\}\\}`, 'g'
  );

  static parse(templateStr) {
    const tokens = [];
    const counters = Object.fromEntries(Object.keys(TOKEN_TYPES).map(k => [k, 0]));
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
    const counters = Object.fromEntries(Object.keys(TOKEN_TYPES).map(k => [k, 0]));
    return templateStr.replace(TemplateParser.PLACEHOLDER_RE, (_, type) => {
      const idx = counters[type]++;
      const raw = valueMap[`${type}:${idx}`] || '';
      return TOKEN_TYPES[type].formatValue?.(raw) ?? raw;
    });
  }
}
