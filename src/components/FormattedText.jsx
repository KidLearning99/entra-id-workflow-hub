import React from 'react';

const CODE_CLASS =
  'px-1.5 py-0.5 rounded bg-slate-900 text-slate-100 border border-slate-700/80 font-mono text-[11px]';

/** Removes **bold** and `code` markers, returning plain text. */
export function stripMarkdownMarkers(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/\*\*/g, '').replace(/`/g, '');
}

function renderInlineCodeSegments(str, keyPrefix) {
  return str.split(/(`[^`]+`)/g).map((part, idx) => {
    if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={`${keyPrefix}-c-${idx}`} className={CODE_CLASS}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return part ? part.replace(/`/g, '') : null;
  });
}

/** Renders a string with inline `code` and **bold** markers as React nodes. */
export function FormattedText({ text }) {
  if (text === null || text === undefined) return null;
  const raw = String(text);
  if (!raw.includes('**') && !raw.includes('`')) return raw;

  const tokens = raw.split(/(`[^`]+`|\*\*(?:(?!\*\*)[\s\S])+?\*\*)/g);
  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (tok.length >= 2 && tok.startsWith('`') && tok.endsWith('`')) {
          return (
            <code key={i} className={CODE_CLASS}>
              {tok.slice(1, -1)}
            </code>
          );
        }
        if (tok.length >= 4 && tok.startsWith('**') && tok.endsWith('**')) {
          const inner = tok.slice(2, -2);
          return (
            <strong key={i} className="text-slate-100 font-semibold">
              {inner.includes('`') ? renderInlineCodeSegments(inner, `b-${i}`) : inner.replace(/\*\*/g, '')}
            </strong>
          );
        }
        return tok.replace(/\*\*/g, '').replace(/`/g, '');
      })}
    </>
  );
}

export default FormattedText;
