// Resaltado de PHP tolerante a código incompleto (se escribe mientras se teclea).
import { KEYWORDS } from '../lang/php/lexer.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RE = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)|(\$[A-Za-z_\x80-\uffff][\w\x80-\uffff]*)|(\b\d+(?:\.\d+)?\b)|(<\?php|\?>)|([A-Za-z_\x80-\uffff][\w\x80-\uffff]*)(\s*\()?|(->|=>|::|===|!==|==|!=|<=|>=|&&|\|\||\?\?|\+\+|--|\.=|\+=|-=|\*=|\/=|[-+*/%=<>!.?:])/g;

export function highlight(code) {
  let out = '', last = 0, m;
  RE.lastIndex = 0;
  while ((m = RE.exec(code))) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    const [all, com, str, v, num, tag, word, paren, op] = m;
    if (com) out += `<span class="hl-com">${esc(com)}</span>`;
    else if (str) out += str[0] === '"' ? `<span class="hl-str">${esc(str).replace(/(\$[A-Za-z_]\w*)/g, '<span class="hl-ivar">$1</span>')}</span>` : `<span class="hl-str">${esc(str)}</span>`;
    else if (v) out += `<span class="hl-var">${esc(v)}</span>`;
    else if (num) out += `<span class="hl-num">${num}</span>`;
    else if (tag) out += `<span class="hl-tag">${esc(tag)}</span>`;
    else if (word) {
      const lw = word.toLowerCase();
      if (['true', 'false', 'null'].includes(lw)) out += `<span class="hl-const">${word}</span>`;
      else if (KEYWORDS.has(lw)) out += `<span class="hl-kw">${word}</span>`;
      else if (paren) out += `<span class="hl-fn">${word}</span>`;
      else if (/^[A-Z][A-Z0-9_]+$/.test(word)) out += `<span class="hl-const">${word}</span>`;
      else if (/^[A-Z]/.test(word)) out += `<span class="hl-cls">${word}</span>`;
      else out += esc(word);
      if (paren) out += esc(paren);
    }
    else if (op) out += `<span class="hl-op">${esc(op)}</span>`;
    else out += esc(all);
    last = m.index + all.length;
  }
  out += esc(code.slice(last));
  return out + '\n';
}
