/** Small markdown reader for project details.md (headings, lists, tables, fenced charts, bold, italic). */

function inline(text) {
  const nodes = [];
  let i = 0;
  let buf = '';
  const flush = () => {
    if (buf) { nodes.push(buf); buf = ''; }
  };
  while (i < text.length) {
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1);
      if (end > i) { flush(); nodes.push({ code: text.slice(i + 1, end) }); i = end + 1; continue; }
    }
    if (text.startsWith('**', i) || text.startsWith('__', i)) {
      const mark = text.slice(i, i + 2);
      const end = text.indexOf(mark, i + 2);
      if (end > i) { flush(); nodes.push({ bold: inline(text.slice(i + 2, end)) }); i = end + 2; continue; }
    }
    if ((text[i] === '*' || text[i] === '_') && text[i + 1] && text[i + 1] !== ' ' && text[i + 1] !== text[i]) {
      const mark = text[i];
      const end = text.indexOf(mark, i + 1);
      if (end > i + 1) { flush(); nodes.push({ em: inline(text.slice(i + 1, end)) }); i = end + 1; continue; }
    }
    const link = text.slice(i).match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
    if (link) { flush(); nodes.push({ a: inline(link[1]), href: link[2] }); i += link[0].length; continue; }
    buf += text[i];
    i += 1;
  }
  flush();
  return nodes;
}

function paragraph(lines) {
  const nodes = [];
  lines.forEach((line, idx) => {
    const hard = /[ \t]{2}$/.test(line);
    nodes.push(...inline(line.replace(/[ \t]+$/, '')));
    if (idx < lines.length - 1) nodes.push(hard ? { br: true } : ' ');
  });
  return nodes;
}

function cells(row) {
  return row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

function isRule(line) {
  return /^(\*{3,}|-{3,}|_{3,})\s*$/.test(line);
}

function isTableSep(line) {
  const parts = cells(line);
  return parts.length > 0 && parts.every((c) => /^:?-{3,}:?$/.test(c));
}

/** @returns {{type:string}[]} */
export function parseMarkdown(src) {
  const lines = String(src || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }

    if (/^```/.test(line)) {
      const code = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i += 1; }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', text: code.join('\n') });
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      blocks.push({ type: 'h', level: heading[1].length, children: inline(heading[2].trim()) });
      i += 1;
      continue;
    }

    if (isRule(line)) { blocks.push({ type: 'hr' }); i += 1; continue; }

    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = cells(line);
      const align = cells(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left'));
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(cells(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', head, align, rows });
      continue;
    }

    if (/^[*+-]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[*+-]\s+/.test(lines[i])) {
        items.push(inline(lines[i].replace(/^[*+-]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(inline(lines[i].replace(/^\d+\.\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const para = [];
    while (
      i < lines.length && lines[i].trim()
      && !/^```/.test(lines[i])
      && !/^#{1,6}\s+/.test(lines[i])
      && !isRule(lines[i])
      && !/^[*+-]\s+/.test(lines[i])
      && !/^\d+\.\s+/.test(lines[i])
    ) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'p', children: paragraph(para) });
  }
  return blocks;
}
