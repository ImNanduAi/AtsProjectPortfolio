import { Fragment } from 'react';
import { parseMarkdown } from '@/lib/markdown';

function nodes(list, key) {
  return list.map((n, i) => {
    const k = `${key}-${i}`;
    if (typeof n === 'string') return <Fragment key={k}>{n}</Fragment>;
    if (n.br) return <br key={k} />;
    if (n.code) return <code key={k}>{n.code}</code>;
    if (n.bold) return <strong key={k}>{nodes(n.bold, k)}</strong>;
    if (n.em) return <em key={k}>{nodes(n.em, k)}</em>;
    if (n.href) return <a key={k} href={n.href} target="_blank" rel="noopener noreferrer">{nodes(n.a, k)}</a>;
    return null;
  });
}

/** Renders a project details.md file: headings, lists, the bar chart, and the comparison table. */
export default function MarkdownBody({ text, start = 0 }) {
  const blocks = parseMarkdown(text);
  if (!blocks.length) return <p className="rev dim" style={{ '--i': start }}>No details added yet.</p>;
  return blocks.map((b, i) => {
    const style = { '--i': start + i };
    const cls = 'rev';
    if (b.type === 'h') {
      const Tag = b.level <= 1 ? 'h3' : b.level === 2 ? 'h4' : 'h5';
      return <Tag className={`${cls} md-h`} style={style} key={i}>{nodes(b.children, i)}</Tag>;
    }
    if (b.type === 'hr') return <hr className={cls} style={style} key={i} />;
    if (b.type === 'code') return <pre className={`${cls} md-chart`} style={style} key={i}><code>{b.text}</code></pre>;
    if (b.type === 'ul') {
      return (
        <ul className={cls} style={style} key={i}>
          {b.items.map((item, j) => <li key={j}>{nodes(item, `${i}-${j}`)}</li>)}
        </ul>
      );
    }
    if (b.type === 'ol') {
      return (
        <ol className={cls} style={style} key={i}>
          {b.items.map((item, j) => <li key={j}>{nodes(item, `${i}-${j}`)}</li>)}
        </ol>
      );
    }
    if (b.type === 'table') {
      return (
        <div className={`${cls} md-table`} style={style} key={i}>
          <table>
            <thead>
              <tr>
                {b.head.map((c, j) => <th key={j} style={{ textAlign: b.align[j] || 'left' }}>{nodes(inlineSafe(c), `h${j}`)}</th>)}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {b.head.map((_, j) => <td key={j} style={{ textAlign: b.align[j] || 'left' }}>{nodes(inlineSafe(row[j] || ''), `r${r}-${j}`)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return <p className={cls} style={style} key={i}>{nodes(b.children, i)}</p>;
  });
}

function inlineSafe(text) {
  return parseMarkdown(text).flatMap((b) => (b.type === 'p' ? b.children : []));
}
