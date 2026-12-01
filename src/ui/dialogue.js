// Diálogo cinematográfico: máquina de escribir, nombres con estilo, decisiones, marcado ligero.
//   *énfasis*  `código`  _susurro_
import { el, esc } from './dom.js';
import { MenuList } from './menu.js';
import { livePortrait, SPEAKER_ANIM } from './portrait.js';

const DCSS = `
.dlg2 { position:absolute; left: calc(var(--u)*20); right: calc(var(--u)*20); bottom: calc(var(--u)*10); min-height: calc(var(--u)*50); display:grid; grid-template-columns: auto 1fr; gap: calc(var(--u)*7); align-items:start; padding: calc(var(--u)*7) calc(var(--u)*12) calc(var(--u)*7) calc(var(--u)*8); z-index: 18; animation: dlgIn2 .26s var(--e-out); }
.dlg2.top { top: calc(var(--u)*8); bottom: auto; }
@keyframes dlgIn2 { from { opacity:0; transform: translateY(calc(var(--u)*-4)); } }
.dlg2 .pt { position:relative; width: calc(var(--u)*34); height: calc(var(--u)*34); border-radius:50%; overflow:hidden; background: radial-gradient(circle at 50% 35%, #3b3426, #121014 72%); box-shadow: 0 0 0 calc(var(--u)*1.2) var(--gold-dim), 0 0 0 calc(var(--u)*1.8) #000, inset 0 0 calc(var(--u)*5) #000; }
.dlg2 .pt canvas { width:100%; height:100%; image-rendering: pixelated; }
.dlg2.noportrait { grid-template-columns: 1fr; }
.dlg2.noportrait .pt { display:none; }
.dlg2 .nameplate { display:inline-flex; align-items:baseline; gap: calc(var(--u)*3); margin-bottom: calc(var(--u)*2); }
.dlg2 .nameplate b { font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.18em; font-size: calc(var(--u)*6); color: var(--gold-hi); text-transform: uppercase; }
.dlg2 .nameplate small { font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*3.8); color: var(--bronze); }
.dlg2.cyan .nameplate b { color: var(--cyan); } .dlg2.null .nameplate b { color: #c9b3ea; }
.dlg2.narr .line { font-style: italic; color: var(--ivory-2); }
.dlg2 .line { font-size: calc(var(--u)*7.4); line-height:1.42; color: var(--ivory); min-height: calc(var(--u)*20); }
.dlg2 .line em { color: var(--gold-hi); }
.dlg2 .line code { font-family: var(--mono); font-size: .8em; color: var(--cyan); background: rgba(127,214,232,.08); padding: 0 calc(var(--u)*1); }
.dlg2 .line .whisper { color: #9d957f; font-style: italic; }
.dlg2 .next { position:absolute; right: calc(var(--u)*8); bottom: calc(var(--u)*6); width: calc(var(--u)*3.6); height: calc(var(--u)*3.6); transform: rotate(45deg); background: var(--gold); opacity:0; animation: bob 1s ease-in-out infinite; box-shadow: 0 0 calc(var(--u)*3) var(--gold); }
.dlg2 .next.on { opacity:1; }
.dlg2 .choices { margin-top: calc(var(--u)*3); }
.dlg2 .choices li { font-size: calc(var(--u)*5.6); }
.dlg2 .choices li .note { display:block; font-size: .78em; color: #8b826f; font-style: italic; white-space: normal; margin-top: calc(var(--u)*.4); }
.dlg2 .choices li.sel .note { color: var(--ivory-2); }
`;
let dcss = false;
const ROLE = { Ordo: 'el índice', Maren: 'posadera', Hollis: 'mercader', Aldric: 'el Compilador Silencioso', Tobin: 'antiguo Registrador', Copista: 'el copista ciego', Miguel: 'el Examinador', Ida: 'alumna', Imelda: 'relojera', Oriol: 'pregonero', 'Darío': 'el último Moldeador', Brisa: 'panadera', Vecina: 'sin clase', Santa: 'heraldo del Compilador', Tomás: 'relojero', Centinela: 'guardián', Sareth: 'el Recolector', '???': '' };

const STYLE = { Ordo: 'cyan', '???': 'null', Sareth: 'null', 'Voz': 'null' };

function markup(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/_([^_]+)_/g, '<span class="whisper">$1</span>');
}

export class Dialogue {
  constructor(G, opts = {}) { this.G = G; this.active = false; this.top = !!opts.top; }

  // lines: [{ who, text, choices?: [{label, value}], sfx?, onShow? }] o strings "Quién: texto"
  play(lines) {
    return new Promise(resolve => {
      this.lines = lines.map(l => typeof l === 'string' ? parseLine(l) : l);
      this.idx = -1; this.results = []; this.resolve = resolve; this.active = true;
      if (!dcss) { dcss = true; const st = document.createElement('style'); st.textContent = DCSS; document.head.appendChild(st); }
      this.box = el('div', 'dlg2 np-iron' + (this.top ? ' top' : ''));
      this.G.ui.root.classList.add('talking');
      this.box.innerHTML = '<div class="pt"></div><div class="tx"><div class="nameplate"></div><div class="line"></div><div class="choices"></div></div><div class="next"></div>';
      this.who = null;
      this.box.querySelector('.pt').appendChild(livePortrait(() => this.portraitKey || 'ordo', 68, { mode: 'bust' }));
      this.G.ui.add(this.box);
      this.box.addEventListener('click', () => this.advance());
      this.next();
    });
  }
  next() {
    this.idx++;
    if (this.idx >= this.lines.length) return this.finish();
    const L = this.lines[this.idx];
    if (L.onShow) L.onShow(this.G);
    if (L.sfx) this.G.audio.play(L.sfx);
    const np = this.box.querySelector('.nameplate');
    const who = L.who === 'Voz' ? 'Sareth' : L.who;
    const pk = who === 'Ordo' ? 'ordo' : SPEAKER_ANIM[who];
    this.portraitKey = pk;
    this.box.classList.toggle('noportrait', !pk);
    this.box.classList.toggle('narr', !L.who);
    this.box.classList.remove('cyan', 'null'); if (STYLE[L.who]) this.box.classList.add(STYLE[L.who]);
    np.style.display = L.who ? '' : 'none';
    const shown = L.who === 'Vey' ? (this.G?.state?.player?.name || 'Vey') : L.who;
    if (L.who) np.innerHTML = `<b>${esc(shown)}</b>${ROLE[L.who] ? `<small>${esc(ROLE[L.who])}</small>` : ''}`;
    this.full = markup(L.text);
    this.plainLen = L.text.replace(/[`*_]/g, '').length;
    this.shown = 0; this.typing = true; this.choiceMenu = null;
    this.box.querySelector('.choices').innerHTML = '';
    this.box.querySelector('.next').classList.remove('on');
    this.lineEl = this.box.querySelector('.line');
    this.lineEl.innerHTML = '';
    this.tick = 0;
  }
  finishTyping() {
    this.typing = false;
    this.lineEl.innerHTML = this.full;
    const L = this.lines[this.idx];
    if (L.choices) {
      this.choiceMenu = new MenuList(this.G, L.choices.map(c => ({ label: c.label, note: c.note, value: c.value })), { list: 'np-list',
        onSelect: (it) => { this.results.push(it.value); if (L.onChoose) L.onChoose(it.value); this.next(); },
      });
      this.box.querySelector('.choices').appendChild(this.choiceMenu.el);
    } else this.box.querySelector('.next').classList.add('on');
  }
  advance() {
    if (!this.active) return;
    if (this.typing) { this.finishTyping(); return; }
    if (this.choiceMenu) return;
    this.G.audio.play('ui_page', { vol: 0.25 });
    this.next();
  }
  finish() {
    this.active = false;
    this.box.remove();
    this.G.ui.root.classList.remove('talking');
    this.G.input.clear();
    this.resolve(this.results);
  }
  update(dt) {
    if (!this.active) return;
    if (this.typing) {
      const speed = 52 * (this.G.settings.textSpeed || 1);
      this.tick += dt * speed;
      const n = Math.min(this.plainLen, Math.floor(this.tick));
      if (n !== this.shown) {
        this.shown = n;
        this.lineEl.innerHTML = truncateHtml(this.full, n);
        if (n % 3 === 0) this.G.audio.blip('key');
      }
      if (n >= this.plainLen) this.finishTyping();
    }
    if (this.choiceMenu) this.choiceMenu.update();
    else if (this.G.input.pressed('confirm') || this.G.input.pressed('interact')) this.advance();
  }
}

function parseLine(s) {
  const m = /^([^:]{1,24}):\s(.*)$/s.exec(s);
  return m ? { who: m[1], text: m[2] } : { who: null, text: s };
}
// Corta un HTML ya marcado a n caracteres visibles sin romper etiquetas
function truncateHtml(html, n) {
  let out = '', count = 0, i = 0;
  const open = [];
  while (i < html.length && count < n) {
    if (html[i] === '<') {
      const j = html.indexOf('>', i);
      const tag = html.slice(i, j + 1);
      if (tag[1] === '/') open.pop(); else open.push(tag.match(/^<(\w+)/)[1]);
      out += tag; i = j + 1; continue;
    }
    if (html[i] === '&') { const j = html.indexOf(';', i); out += html.slice(i, j + 1); i = j + 1; count++; continue; }
    out += html[i++]; count++;
  }
  while (open.length) out += `</${open.pop()}>`;
  return out;
}
