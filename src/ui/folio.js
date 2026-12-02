// EL FOLIO — el menú de pausa como un códice de viaje.
// Siete secciones, cada una con su propia composición: Personaje · Inventario · Constelación · Mapa · Diario · Códice · Ajustes.
import { el, esc } from './dom.js';
import { icon } from './icons.js';
import { livePortrait, drawPortrait } from './portrait.js';
import { mountSettings } from './settings.js';
import { CONCEPTS, CONCEPT_ORDER } from '../learning/concepts.js';
import { level } from '../learning/mastery.js';
import { TECHNIQUES, INSCRIBE_AT } from '../combat/techniques.js';
import { ITEMS, EQUIPMENT } from '../combat/items.js';
import { SLOTS, SLOT_NAME, SLOT_GROUP, RARITY as GR, SETS, STAT_ROWS, gearStats, equip, unequip, setCount, resistText, rarityOf as gearRarity } from '../combat/gear.js';
import { FAMILIES } from '../combat/weapons.js';
import { ELEMENTS } from '../combat/elements.js';
import { ICONS } from './icons.js';
import { composeHero, lookOf } from '../engine/paperdoll.js';
import { ENEMIES } from '../combat/enemies.js';
import { OATHS } from '../combat/oaths.js';
import { XP_CURVE } from '../world/state.js';
import { QUESTS, CHARACTERS, REGIONS as STORY_REGIONS, HEMI_REGIONS } from '../narrative/quests.js';
import { SECRETS } from '../world/areas/secrets.js';
import { tipsFor } from '../narrative/tutorials.js';
import { AREAS } from '../world/areas.js';
import { openGrimoire } from '../editor/grimoire.js';
import { highlight } from '../editor/highlight.js';
import { saveGame } from '../engine/save.js';
import { glow } from '../engine/renderer.js';

const CSS = `
.fol2 { position:absolute; inset:0; z-index: 25; background: radial-gradient(ellipse at 55% 40%, rgba(12,11,14,.86), rgba(4,4,6,.97)); display:grid; grid-template-columns: calc(var(--u)*44) 1fr; animation: npShow .22s; }
.fol2 .spine { position:relative; display:flex; flex-direction:column; align-items:center; gap: calc(var(--u)*2.5); padding-top: calc(var(--u)*30); background: var(--grain), linear-gradient(90deg, #15141a, #0d0c10); box-shadow: inset -1px 0 0 rgba(201,164,92,.35), 4px 0 calc(var(--u)*10) rgba(0,0,0,.6); }
.fol2 .spine::before { content:''; position:absolute; top: calc(var(--u)*6); left: 50%; transform: translateX(-50%); width: calc(var(--u)*16); height: calc(var(--u)*16); border-radius:50%; box-shadow: inset 0 0 0 1px var(--gold-dim); background: radial-gradient(circle, rgba(201,164,92,.18), transparent 70%); }
.fol2 .spine .crest { position:absolute; top: calc(var(--u)*10); left:50%; transform: translateX(-50%); font-size: calc(var(--u)*9); color: var(--gold); }
.fol2 .tab { position:relative; width: calc(var(--u)*22); height: calc(var(--u)*22); display:grid; place-items:center; cursor: var(--cursor-active); }
.fol2 .tab::before { content:''; position:absolute; inset: calc(var(--u)*3); transform: rotate(45deg); background: linear-gradient(135deg, #24222a, #101014); box-shadow: inset 0 0 0 1px rgba(201,164,92,.3); transition: box-shadow .2s, background .2s, transform .25s var(--e-back); }
.fol2 .tab .ico { position:relative; font-size: calc(var(--u)*9); color: #8b826f; transition: color .15s, transform .2s var(--e-back); }
.fol2 .tab:hover .ico { color: var(--ivory); }
.fol2 .tab.sel::before { background: linear-gradient(135deg, #3b3220, #1a160f); box-shadow: inset 0 0 0 1px var(--gold), 0 0 calc(var(--u)*6) rgba(201,164,92,.35); transform: rotate(45deg) scale(1.08); }
.fol2 .tab.sel .ico { color: var(--gold-hi); transform: scale(1.08); }
.fol2 .tab .tl { position:absolute; left: calc(100% + var(--u)*2); top:50%; transform: translate(calc(var(--u)*-2), -50%); white-space:nowrap; font-family: var(--sc); letter-spacing:.16em; font-size: calc(var(--u)*4.2); color: var(--gold-hi); opacity:0; pointer-events:none; transition: opacity .15s, transform .15s; text-shadow: 0 1px 0 #000; z-index:2; }
.fol2 .tab:hover .tl { opacity:1; transform: translate(0, -50%); }
.fol2 .main { position:relative; display:grid; grid-template-rows: auto 1fr auto; padding: calc(var(--u)*9) calc(var(--u)*14) calc(var(--u)*6) calc(var(--u)*12); min-height:0; }
.fol2 .hd { display:flex; align-items:flex-end; gap: calc(var(--u)*6); }
.fol2 .hd .np-h1 { font-size: calc(var(--u)*15); }
.fol2 .hd .np-kick { padding-bottom: calc(var(--u)*2); }
.fol2 .hd .qe { margin-left:auto; display:flex; gap: calc(var(--u)*2); align-items:center; padding-bottom: calc(var(--u)*2); font-family: var(--sc); font-size: calc(var(--u)*4.2); color: var(--bronze); }
.fol2 .body { min-height:0; margin-top: calc(var(--u)*4); animation: secIn .32s var(--e-out); }
@keyframes secIn { from { opacity:0; transform: translateX(calc(var(--u)*5)); } }
.fol2 .ft { display:flex; justify-content:space-between; align-items:center; margin-top: calc(var(--u)*4); }
.fol2 .ft .acts { display:flex; gap: calc(var(--u)*3); }
.ch { display:grid; grid-template-columns: calc(var(--u)*150) 1fr; gap: calc(var(--u)*10); height:100%; min-height:0; }
.ch .hero { position:relative; display:flex; flex-direction:column; align-items:center; padding: calc(var(--u)*6) calc(var(--u)*6); }
.ch .hero canvas { width: calc(var(--u)*110); height: calc(var(--u)*110); image-rendering: pixelated; }
.ch .hero .ped { width: calc(var(--u)*100); height: calc(var(--u)*6); margin-top: calc(var(--u)*-4); background: radial-gradient(ellipse at 50% 0%, rgba(201,164,92,.45), transparent 70%); box-shadow: 0 -1px 0 rgba(201,164,92,.6); }
.ch .hero .nm { margin-top: calc(var(--u)*3); font-family: var(--deco); font-weight:700; font-size: calc(var(--u)*12); color: var(--gold-hi); letter-spacing:.06em; }
.ch .hero .ti { font-style: italic; font-size: calc(var(--u)*5.6); color: var(--ivory-2); }
.ch .hero .oath { display:flex; align-items:center; gap: calc(var(--u)*3); margin-top: calc(var(--u)*4); padding: calc(var(--u)*2) calc(var(--u)*5); }
.ch .hero .oath .ico { font-size: calc(var(--u)*10); color: var(--gold); }
.ch .hero .oath b { display:block; font-family: 'Cinzel', serif; letter-spacing:.14em; font-size: calc(var(--u)*5); color: var(--gold-hi); }
.ch .hero .oath small { font-style: italic; font-size: calc(var(--u)*4.4); color: var(--ivory-2); }
.ch .lvring { z-index:2; position:absolute; right: calc(var(--u)*6); top: calc(var(--u)*6); width: calc(var(--u)*30); height: calc(var(--u)*30); }
.ch .lvring svg { width:100%; height:100%; transform: rotate(-90deg); }
.ch .lvring .n { position:absolute; inset:0; display:grid; place-items:center; text-align:center; font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*9); color: var(--ivory); line-height:1; }
.ch .lvring .n small { display:block; font-family: var(--sc); font-size: calc(var(--u)*3.4); letter-spacing:.2em; color: var(--bronze); }
.ch .right { display:flex; flex-direction:column; gap: calc(var(--u)*5); min-height:0; overflow:auto; padding-right: calc(var(--u)*3); }
.attrs { display:grid; grid-template-columns: repeat(3, 1fr); gap: calc(var(--u)*3); }
.attr { padding: calc(var(--u)*3.5) calc(var(--u)*4); display:flex; align-items:center; gap: calc(var(--u)*3); }
.attr .ico { font-size: calc(var(--u)*10); color: var(--bronze); }
.attr .k { font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*4); color: #918874; }
.attr .v { font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*9); color: var(--ivory); line-height:1; }
.attr .v small { font-size: .5em; color: var(--bronze); }
.attr.hp .ico { color: var(--blood-hi); } .attr.fo .ico { color: var(--cyan); } .attr.ec .ico { color: var(--amber); }
.eqrow { display:grid; grid-template-columns: repeat(3, 1fr); gap: calc(var(--u)*3); }
.eqs { display:flex; align-items:center; gap: calc(var(--u)*3.5); padding: calc(var(--u)*3) calc(var(--u)*4); }
.eqs .gem { position:relative; width: calc(var(--u)*16); height: calc(var(--u)*16); display:grid; place-items:center; flex:none; }
.eqs .gem::before { content:''; position:absolute; inset: calc(var(--u)*2); transform: rotate(45deg); background: linear-gradient(135deg, #2b2922, #111014); box-shadow: inset 0 0 0 1px var(--rc, var(--gold-dim)); }
.eqs .gem .ico { position:relative; font-size: calc(var(--u)*8); color: var(--ivory-2); }
.eqs .k { font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*3.8); color: #8b826f; }
.eqs .v { font-family: 'Cinzel', serif; font-weight:600; font-size: calc(var(--u)*4.8); color: var(--ivory); }
.mbars { padding: calc(var(--u)*4) calc(var(--u)*6); }
.mbar2 { display:grid; grid-template-columns: calc(var(--u)*72) 1fr calc(var(--u)*30); gap: calc(var(--u)*4); align-items:center; margin: calc(var(--u)*1.6) 0; font-size: calc(var(--u)*4.8); color: var(--ivory-2); }
.mbar2 .np-bar { height: calc(var(--u)*2.6); }
.mbar2 .np-bar .fill { background: linear-gradient(90deg, #1d4f5c, var(--cyan)); }
.mbar2 .lv { font-family: var(--sc); letter-spacing:.1em; font-size: calc(var(--u)*4); color: var(--gold); text-align:right; }
.inv { display:grid; grid-template-columns: 1fr calc(var(--u)*170); gap: calc(var(--u)*8); height:100%; min-height:0; }
.inv .flt { display:flex; gap: calc(var(--u)*2); margin-bottom: calc(var(--u)*4); }
.inv .flt span { font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*4.4); color: #7f7766; padding: calc(var(--u)*1.2) calc(var(--u)*4); cursor: var(--cursor-active); box-shadow: inset 0 -1px 0 rgba(201,164,92,.2); }
.inv .flt span.on { color: var(--gold-hi); box-shadow: inset 0 -2px 0 var(--gold); }
.grid { display:grid; grid-template-columns: repeat(7, calc(var(--u)*25)); gap: calc(var(--u)*3); }
.cell { position:relative; width: calc(var(--u)*25); height: calc(var(--u)*25); display:grid; place-items:center; cursor: var(--cursor-active); background: var(--grain), radial-gradient(circle at 50% 40%, #24221d, #0f0e12); box-shadow: inset 0 0 0 1px rgba(201,164,92,.16), inset 0 0 calc(var(--u)*4) #000; transition: transform .15s var(--e-back), box-shadow .15s; }
.cell::after { content:''; position:absolute; inset: calc(var(--u)*1.2); border: 1px solid var(--rc, transparent); opacity:.65; }
.cell .ico { font-size: calc(var(--u)*13); color: var(--ivory-2); filter: drop-shadow(0 1px 0 #000); }
.cell .n { position:absolute; right: calc(var(--u)*1.6); bottom: calc(var(--u)*.8); font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*4.4); color: var(--ivory); text-shadow: 0 1px 0 #000; }
.cell .eq { position:absolute; left: calc(var(--u)*1.6); top: calc(var(--u)*1.2); width: calc(var(--u)*2.6); height: calc(var(--u)*2.6); transform: rotate(45deg); background: var(--gold-hi); box-shadow: 0 0 calc(var(--u)*2) var(--gold); }
.cell.sel { transform: scale(1.08); box-shadow: inset 0 0 0 1px var(--gold-hi), 0 0 calc(var(--u)*6) rgba(201,164,92,.35); z-index:1; }
.cell.empty { cursor: default; opacity:.45; }
.cell.r-comun { --rc: var(--r-common); } .cell.r-forjado { --rc: var(--r-rare); } .cell.r-reliquia { --rc: var(--r-relic); } .cell.r-legendario { --rc: var(--r-legend); } .cell.r-clave { --rc: var(--r-key); }
.cell.r-legendario::after { content:''; position:absolute; inset:0; pointer-events:none; box-shadow: inset 0 0 calc(var(--u)*5) rgba(224,168,58,.35); animation: breathe 2.6s infinite; }
.inv .tools { display:flex; justify-content:space-between; align-items:center; margin-bottom: calc(var(--u)*4); gap: calc(var(--u)*4); }
.inv .tools .flt { margin:0; flex-wrap:wrap; }
.inv .sort { font-family: var(--sc); letter-spacing:.12em; font-size: calc(var(--u)*4); color: #8b826f; cursor: var(--cursor-active); white-space:nowrap; }
.inv .sort b { color: var(--gold-hi); font-weight:400; }
.det .fam { text-align:center; font-size: calc(var(--u)*4.6); color: #a39a85; font-style: italic; }
.det .fx { font-size: calc(var(--u)*5.2); color: var(--ivory); line-height:1.4; }
.det .lore { font-size: calc(var(--u)*4.8); color: #9b927e; border-left: 2px solid rgba(201,164,92,.3); padding-left: calc(var(--u)*3); }
.det .setb { font-size: calc(var(--u)*4.6); color: #8b826f; } .det .setb .on { color: var(--sage); } .det .setb b { color: var(--gold-hi); font-weight:400; font-family: var(--sc); letter-spacing:.1em; }
.det .pv { display:flex; justify-content:center; gap: calc(var(--u)*2); margin-top: calc(var(--u)*1); }
.det .pv canvas { width: calc(var(--u)*80); height: calc(var(--u)*49); image-rendering: pixelated; background: radial-gradient(ellipse at 50% 80%, rgba(201,164,92,.14), transparent 70%); }
.det .pvl { display:flex; justify-content:center; gap: calc(var(--u)*2); font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*3.4); color: #8b826f; } .det .pvl span { width: calc(var(--u)*80); text-align:center; } .det .pvl span.n { color: var(--gold-hi); }
.det .vs { font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*3.8); color: #8b826f; }
.det .st .neg { color: var(--blood-hi); }
.eqrow.ten { grid-template-columns: repeat(5, 1fr); gap: calc(var(--u)*2); }
.eqrow.ten .eqs { padding: calc(var(--u)*2) calc(var(--u)*2.4); gap: calc(var(--u)*2); cursor: var(--cursor-active); }
.eqrow.ten .eqs:hover { box-shadow: inset 0 0 0 1px var(--gold); }
.eqrow.ten .gem { width: calc(var(--u)*13); height: calc(var(--u)*13); } .eqrow.ten .gem .ico { font-size: calc(var(--u)*7); }
.eqrow.ten .v { font-size: calc(var(--u)*3.9); line-height:1.15; } .eqrow.ten .k { font-size: calc(var(--u)*3.3); }
.cell.r-rare .ico { color: #b9cfe8; } .cell.r-relic .ico { color: var(--gold-hi); } .cell.r-key .ico { color: #cdb9ea; }
.det { padding: calc(var(--u)*7) calc(var(--u)*8); display:flex; flex-direction:column; gap: calc(var(--u)*2); min-height:0; overflow:auto; }
.det .big { align-self:center; width: calc(var(--u)*40); height: calc(var(--u)*40); flex:none; display:grid; place-items:center; border-radius:50%; background: radial-gradient(circle, rgba(201,164,92,.2), transparent 65%); box-shadow: inset 0 0 0 1px rgba(201,164,92,.35); }
.det .big .ico { font-size: calc(var(--u)*22); color: var(--ivory); filter: drop-shadow(0 0 calc(var(--u)*3) rgba(255,230,180,.3)); }
.det .nm { text-align:center; font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.08em; font-size: calc(var(--u)*7.6); color: var(--ivory); }
.det .rar { text-align:center; font-family: var(--sc); letter-spacing:.24em; font-size: calc(var(--u)*4.2); }
.det p { font-size: calc(var(--u)*5.4); line-height:1.45; color: var(--ivory-2); font-style: italic; margin: 0; }
.det .st { display:grid; grid-template-columns: 1fr auto; gap: calc(var(--u)*1.4) calc(var(--u)*4); font-size: calc(var(--u)*5); color: var(--ivory-2); }
.det .st b { font-family: 'Cinzel', serif; font-weight:700; color: var(--ivory); text-align:right; }
.det .up { color: var(--sage) !important; } .det .down { color: var(--blood-hi) !important; }
.det .acts { display:flex; gap: calc(var(--u)*3); justify-content:center; margin-top:auto; padding-top: calc(var(--u)*3); }
.cons { display:grid; grid-template-columns: 1fr calc(var(--u)*150); gap: calc(var(--u)*8); height:100%; min-height:0; }
.cons .langs { display:flex; gap: calc(var(--u)*2); margin-bottom: calc(var(--u)*3); }
.cons .langs span { display:inline-flex; gap: calc(var(--u)*2); align-items:center; font-family: 'Cinzel', serif; font-weight:600; letter-spacing:.1em; font-size: calc(var(--u)*4.6); padding: calc(var(--u)*1.6) calc(var(--u)*4.5); color: #615b50; box-shadow: inset 0 0 0 1px rgba(255,255,255,.05); }
.cons .langs span.on { color: var(--coal); background: linear-gradient(180deg, var(--gold-hi), var(--gold)); }
.cons .sky { position:relative; height: calc(100% - var(--u)*14); min-height: calc(var(--u)*150); background: radial-gradient(ellipse at 40% 40%, #191a2a, #0a0a10 75%); box-shadow: inset 0 0 0 1px rgba(201,164,92,.25), inset 0 0 calc(var(--u)*30) #000; overflow:hidden; }
.cons canvas { position:absolute; inset:0; width:100%; height:100%; }
.cons .lbl { position:absolute; transform: translate(-50%, calc(var(--u)*5)); white-space:nowrap; font-family: var(--sc); letter-spacing:.1em; font-size: calc(var(--u)*3.8); color: #8b826f; pointer-events:none; text-shadow: 0 1px 0 #000; }
.cons .lbl.on { color: var(--ivory); } .cons .lbl.sel { color: var(--gold-hi); }
.cons .lbl.fut { color: #8a76a8; font-style: italic; font-family: var(--serif); letter-spacing: 0; font-size: calc(var(--u)*4.4); }
.cons .det p { font-style: normal; color: var(--ivory-2); }
.cons .det code, .cdx code { font-family: var(--mono); font-size: .86em; color: var(--cyan); background: rgba(127,214,232,.07); padding: 0 calc(var(--u)*1); }
.mapw { display:grid; grid-template-columns: 1fr calc(var(--u)*140); gap: calc(var(--u)*8); height:100%; min-height:0; }
.mapw .sheet { position:relative; min-height:0; padding:0; }
.mapw .sheet canvas { position:absolute; inset:0; width:100%; height:100%; }
.mapw .pin { position:absolute; transform: translate(-50%,-50%); display:grid; place-items:center; cursor: var(--cursor-active); }
.mapw .pin .ico { font-size: calc(var(--u)*16); color: var(--ink); filter: drop-shadow(0 1px 0 rgba(255,240,210,.6)); transition: transform .2s var(--e-back), color .15s; }
.mapw .pin.unk .ico { color: rgba(60,40,20,.25); }
.mapw .pin.sel .ico { color: var(--rubric); transform: scale(1.2); }
.mapw .pin .nm { position:absolute; top: calc(100% + var(--u)*1); white-space:nowrap; font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.06em; font-size: calc(var(--u)*4.4); color: var(--ink); }
.mapw .pin.unk .nm { color: rgba(60,40,20,.4); font-style: italic; }
.mapw .you { position:absolute; transform: translate(-50%, -160%); color: var(--rubric); font-size: calc(var(--u)*9); animation: youBob 1.4s ease-in-out infinite; }
@keyframes youBob { 50% { transform: translate(-50%, -190%); } }
.mapw .compass { position:absolute; right: calc(var(--u)*8); bottom: calc(var(--u)*6); font-size: calc(var(--u)*24); color: rgba(60,40,20,.45); }
.mapw .ttl { position:absolute; left: calc(var(--u)*10); top: calc(var(--u)*7); font-family: var(--deco); font-weight:700; font-size: calc(var(--u)*9); color: var(--ink); opacity:.85; }
.mapw .ttl small { display:block; font-family: var(--serif); font-style: italic; font-weight:400; font-size: calc(var(--u)*4.8); color: var(--ink-2); }
.page { padding: calc(var(--u)*7) calc(var(--u)*8); min-height:0; overflow:auto; }
.page h3, .book h3 { margin:0; font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.08em; font-size: calc(var(--u)*7.4); color: var(--ink); }
.page .mood, .book .mood { font-family: var(--sc); letter-spacing:.18em; font-size: calc(var(--u)*4.2); color: var(--rubric); }
.page p, .book p { font-size: calc(var(--u)*5.4); line-height:1.5; color: var(--ink); margin: calc(var(--u)*2) 0; }
p.drop::first-letter { float:left; font-family: var(--deco); font-weight:900; font-size: 3.1em; line-height: .85; color: var(--rubric); margin: calc(var(--u)*1) calc(var(--u)*2) 0 0; }
.page .tally { display:grid; grid-template-columns: auto 1fr auto; gap: calc(var(--u)*1.8) calc(var(--u)*3); align-items:center; font-size: calc(var(--u)*5); color: var(--ink-2); margin-top: calc(var(--u)*3); }
.page .tally .ico { font-size: calc(var(--u)*6); color: var(--ink-2); }
.page .tally b { font-family: 'Cinzel', serif; color: var(--ink); }
.book { display:grid; grid-template-columns: 1fr 1fr; height:100%; min-height:0; position:relative; }
.book::after { content:''; position:absolute; left:50%; top: calc(var(--u)*4); bottom: calc(var(--u)*4); width: calc(var(--u)*6); transform: translateX(-50%); background: linear-gradient(90deg, rgba(60,40,20,0), rgba(60,40,20,.35), rgba(60,40,20,0)); pointer-events:none; }
.book .pg { padding: calc(var(--u)*6) calc(var(--u)*10); min-height:0; overflow:auto; }
.book .sect { font-family: var(--sc); letter-spacing:.24em; font-size: calc(var(--u)*4.4); color: var(--rubric); margin: calc(var(--u)*3) 0 calc(var(--u)*1); }
.book .qs li { font-size: calc(var(--u)*5.4); }
.book .qs li.done { color: rgba(80,58,36,.7); text-decoration: line-through; text-decoration-color: rgba(142,44,31,.5); }
.steps { list-style:none; padding:0; margin: calc(var(--u)*3) 0; }
.steps li { display:flex; gap: calc(var(--u)*3); align-items:flex-start; font-size: calc(var(--u)*5.2); line-height:1.4; color: var(--ink); margin: calc(var(--u)*1.6) 0; }
.steps li .ico { flex:none; font-size: calc(var(--u)*5); color: var(--ink-2); margin-top: calc(var(--u)*.6); }
.steps li.ok { color: rgba(80,58,36,.72); } .steps li.ok .ico { color: var(--rubric); }
.steps li.cur { font-weight:700; }
.giver { font-style: italic; font-size: calc(var(--u)*4.8); color: var(--ink-2); }
.cdx { display:grid; grid-template-columns: calc(var(--u)*120) 1fr; gap: calc(var(--u)*8); height:100%; min-height:0; }
.cdx .side { display:flex; flex-direction:column; min-height:0; }
.cdx .cats2 { display:flex; gap: calc(var(--u)*1); margin-bottom: calc(var(--u)*3); flex-wrap: wrap; }
.cdx .cats2 span { display:inline-flex; gap: calc(var(--u)*1.5); align-items:center; font-family: var(--sc); letter-spacing:.1em; font-size: calc(var(--u)*4.2); padding: calc(var(--u)*1.2) calc(var(--u)*3); color: #7f7766; cursor: var(--cursor-active); box-shadow: inset 0 -1px 0 rgba(201,164,92,.2); }
.cdx .cats2 span.on { color: var(--gold-hi); box-shadow: inset 0 -2px 0 var(--gold); }
.cdx .entries { overflow:auto; min-height:0; }
.cdx .page pre { font-family: var(--mono); font-size: calc(var(--u)*4.6); line-height:1.5; background: #111018; color: #c9c3b3; padding: calc(var(--u)*4) calc(var(--u)*5); white-space: pre-wrap; box-shadow: inset 0 0 0 1px rgba(0,0,0,.6), 0 calc(var(--u)*1) calc(var(--u)*3) rgba(60,40,20,.4); }
.cdx .page ul { padding-left: calc(var(--u)*7); margin: calc(var(--u)*2) 0; }
.cdx .page li { font-size: calc(var(--u)*5.2); line-height:1.4; color: var(--ink); margin: calc(var(--u)*1) 0; }
.cdx .page code { color: #2c5e6b; background: rgba(40,90,110,.1); }
.cdx .head { display:flex; gap: calc(var(--u)*6); align-items:center; }
.cdx .head canvas { width: calc(var(--u)*40); height: calc(var(--u)*40); image-rendering: pixelated; border-radius:50%; background: radial-gradient(circle, rgba(90,60,30,.25), transparent 70%); box-shadow: inset 0 0 0 1px rgba(90,60,30,.4); flex:none; }
.cdx .mast { display:flex; gap: calc(var(--u)*3); align-items:center; margin-top: calc(var(--u)*2); font-family: var(--sc); letter-spacing:.12em; font-size: calc(var(--u)*4.2); color: var(--ink-2); }
.cdx .mast .np-bar { flex:1; height: calc(var(--u)*2.4); box-shadow: inset 0 0 0 1px rgba(0,0,0,.5), 0 0 0 1px rgba(90,60,30,.5); background: rgba(60,40,20,.2); }
.cdx .mast .np-bar .fill { background: linear-gradient(90deg, #6a2a1c, var(--rubric)); }
.cdx .mast .np-bar .fill::before { display:none; }
`;
let cssDone = false;
function css() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

const SECTIONS = [
  { id: 'char', name: 'Personaje', icon: 'person', kick: 'quien camina sin nombre' },
  { id: 'inv', name: 'Inventario', icon: 'backpack', kick: 'lo que llevas contigo' },
  { id: 'cons', name: 'Constelación', icon: 'nightsky', kick: 'las leyes que ya entiendes' },
  { id: 'map', name: 'Mapa', icon: 'compass', kick: 'el reino caído' },
  { id: 'journal', name: 'Diario', icon: 'quill', kick: 'lo vivido y lo pendiente' },
  { id: 'codex', name: 'Códice', icon: 'spellbook', kick: 'saber del mundo y de la Lengua' },
  { id: 'settings', name: 'Ajustes', icon: 'settings', kick: 'el Códice se adapta' },
];

export const ITEM_ICON = { tonico: 'potion', eter: 'vial', pluma_rota: 'quill', llave_nave: 'key', campanilla: 'bell', hoja_ceniza: 'sword', hoja_copista: 'quill', hoja_umbral: 'sword', reliquia_reloj: 'hourglass', reliquia_ojo: 'eye', sello_hierro: 'wax', sello_eco: 'runestone', daga_raiz: 'feather', espadon_campana: 'gauntlet', sello_examinador: 'crown', reliquia_apuntes: 'scroll', contrapeso: 'hourglass', llave_relojero: 'key', pizarra_sal: 'scroll', sello_moldeador: 'wax', memoria_sareth: 'scroll' };
const OATH_ICON = { compilador: 'flame', centinela: 'shield', oraculo: 'eye' };
// rareza unificada (equipo, consumibles y objetos clave)
const RAR = { ...GR, clave: { name: 'Objeto clave', color: 'var(--r-key)', rank: -1 } };
export const iconOf = (id) => ICONS['it_' + id] ? 'it_' + id : (ITEM_ICON[id] || 'gem');
function rarityOf(id) { return gearRarity(id, ITEMS); }
const RARITY = Object.fromEntries(Object.entries(RAR).map(([k, r]) => [k, [r.name, r.color]]));

export function openFolio(G, onClose, startAt = 0) {
  css();
  const S = G.state;
  G.audio.play('ui_open', { vol: 0.6 });
  const ov = el('div', 'fol2');
  ov.innerHTML = `<div class="spine"><div class="crest">${icon(OATH_ICON[S.player.oath] || 'runestone')}</div>${SECTIONS.map((s, i) => `<div class="tab" data-i="${i}">${icon(s.icon)}<span class="tl">${s.name}</span></div>`).join('')}</div>
    <div class="main"><div class="hd"><div class="np-h1"></div><div class="np-kick"></div><div class="qe"><span class="np-key">Q</span><span class="np-key">E</span> sección</div></div><div class="body"></div>
    <div class="ft"><div class="np-hints"></div><div class="acts"><button class="np-btn save">${icon('lantern')}Guardar</button><button class="np-btn ghost quit">${icon('returnarrow')}Título</button></div></div></div>`;
  G.ui.add(ov);
  const body = ov.querySelector('.body'), hints = ov.querySelector('.np-hints');
  let invFilter = null;
  let sec = typeof startAt === 'string' ? Math.max(0, SECTIONS.findIndex(s => s.id === startAt)) : startAt, ctl = null, closed = false;
  const SHORT = { inventory: 'inv', character: 'char', skills: 'cons', map: 'map', journal: 'journal' };
  ov.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => go(+t.dataset.i)));
  ov.querySelector('.save').addEventListener('click', () => { G.game.autosave(); G.ui.toast('Folio', 'Partida guardada', { icon: 'lantern' }); });
  ov.querySelector('.quit').addEventListener('click', async () => { G.game.autosave(); close(); const { TitleScene } = await import('../scenes/title.js'); G.scenes.change(new TitleScene()); });

  function go(i) { sec = (i + SECTIONS.length) % SECTIONS.length; G.audio.play('ui_page', { vol: 0.4 }); render(); }
  function setHints(list) { hints.innerHTML = list.map(([k, t]) => `<span>${k.split(' ').map(x => `<span class="np-key">${x}</span>`).join('')} ${t}</span>`).join(''); }
  function render() {
    const s = SECTIONS[sec];
    ov.querySelectorAll('.tab').forEach((t, i) => t.classList.toggle('sel', i === sec));
    ov.querySelector('.hd .np-h1').textContent = s.name;
    ov.querySelector('.hd .np-kick').textContent = s.kick;
    body.innerHTML = ''; body.style.height = ''; body.style.animation = 'none'; void body.offsetWidth; body.style.animation = '';
    ctl = BUILDERS[s.id](G, body, { setHints, rerender: render, sandbox, invFilter, goInv: (f) => { invFilter = f; go(SECTIONS.findIndex(x => x.id === 'inv')); } });
    invFilter = null;
  }
  async function sandbox(C) {
    ctl = { busy: true };
    await openGrimoire(G, { kicker: 'Grimorio libre', title: C.name, prompt: 'Aquí nada se juzga. Escribe, ejecuta, rompe y vuelve a intentarlo. El Códice solo te devuelve lo que pides.', starter: C.example, check: () => ({ ok: false, msg: '' }), hints: [] });
    render();
  }
  const off = G.input.onKey((e) => {
    if (closed || ctl?.busy) return;
    if (G.input.is('pause', e.code) || e.code === 'Escape') { e.preventDefault?.(); close(); return; }
    for (const [act, id] of Object.entries(SHORT)) if (G.input.is(act, e.code) && !e.mouse) { const i = SECTIONS.findIndex(s => s.id === id); if (i === sec) close(); else go(i); return; }
    if (e.code === 'KeyQ') return go(sec - 1);
    if (e.code === 'KeyE') return go(sec + 1);
    if (ctl && ctl.key) ctl.key(e);
  });
  function close() { if (closed) return; closed = true; off(); ov.style.transition = 'opacity .16s'; ov.style.opacity = '0'; setTimeout(() => ov.remove(), 170); G.audio.play('ui_back', { vol: 0.5 }); G.input.clear(); saveGame(S); onClose && onClose(); }
  render();
  return { update() {} };
}

// Navegación genérica sobre elementos con clase .sel
function nav(G, items, onSel, opts = {}) {
  let i = opts.start || 0;
  const cols = opts.cols || 1;
  const apply = () => { items.forEach((x, j) => x.classList.toggle('sel', j === i)); onSel(i); };
  items.forEach((x, j) => x.addEventListener('click', () => { i = j; G.audio.play('ui_move', { vol: 0.35 }); apply(); }));
  apply();
  return {
    get i() { return i; },
    key(e) {
      const n = items.length; if (!n) return false;
      let d = 0;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') d = -cols;
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') d = cols;
      else if (cols > 1 && (e.code === 'ArrowLeft' || e.code === 'KeyA')) d = -1;
      else if (cols > 1 && (e.code === 'ArrowRight' || e.code === 'KeyD')) d = 1;
      if (!d) return false;
      i = Math.max(0, Math.min(n - 1, i + d)); G.audio.play('ui_move', { vol: 0.35 }); apply(); return true;
    },
  };
}

function loopCanvas(cv, fn) { const t0 = performance.now(); const loop = () => { if (!cv.isConnected && cv.dataset.on) return; cv.dataset.on = 1; fn((performance.now() - t0) / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

// Vista previa animada de Vey con un aspecto concreto (paperdoll), para comparar antes de equipar
function heroPreview(cv, look) {
  const x = cv.getContext('2d'); cv.width = 128; cv.height = 78; x.imageSmoothingEnabled = false;
  const t0 = performance.now();
  const loop = () => {
    if (!cv.isConnected && cv.dataset.on) return; cv.dataset.on = 1;
    const f = Math.floor((performance.now() - t0) / 1000 * 6) % 4;
    const r = composeHero('he.idle', f, look);
    x.clearRect(0, 0, 128, 78);
    // recorte del cuerpo a tamaño real: los píxeles se ven enteros al escalar el lienzo con CSS
    if (r) x.drawImage(r.canvas, 8, 8, 128, 78, 0, 0, 128, 78);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

const BUILDERS = {
  char(G, host, h) {
    const S = G.state, p = S.player, o = OATHS[p.oath];
    const g = gearStats(S);
    const k = Math.min(1, p.xp / XP_CURVE(p.level));
    const mk = Object.values(S.mastery);
    const avg = mk.length ? Math.round(mk.reduce((a, m) => a + m.score, 0) / mk.length) : 0;
    host.innerHTML = `<div class="ch">
      <div class="hero np-stone"><div class="lvring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="rgba(201,164,92,.18)" stroke-width="2.4"/><circle cx="20" cy="20" r="17" fill="none" stroke="#e2c27c" stroke-width="2.4" stroke-dasharray="${(k * 106.8).toFixed(1)} 200"/></svg><div class="n"><div><small>nivel</small>${p.level}</div></div></div>
        <div class="pc"></div><div class="ped"></div><div class="nm">${esc(p.name)}</div><div class="ti">el Indocumentado</div>
        <div class="oath np-thin">${icon(OATH_ICON[p.oath] || 'runestone')}<div><b>${o ? esc(o.name) : 'Sin juramento'}</b><small>${o ? esc(o.motto) : 'Aún no has prestado juramento'}</small></div></div></div>
      <div class="right">
        <div class="attrs">${attr('hp', 'heart', 'Vida', p.hpMax)}${attr('fo', 'foco', 'Foco', p.focoMax)}${attr('', 'sword', 'Ataque', p.atk + g.atk, g.atk ? `${g.atk > 0 ? '+' : ''}${g.atk}` : '')}${attr('', 'shield', 'Defensa', p.def + g.def, g.def ? `${g.def > 0 ? '+' : ''}${g.def}` : '')}${attr('ec', 'ecos', 'Ecos', p.ecos)}${attr('', 'skull', 'Caídas', S.stats.deaths)}</div>
        <div class="eqrow ten">${SLOTS.map(sl => { const id = S.equipment[sl]; const E = EQUIPMENT[id]; return `<div class="eqs np-iron" data-slot="${sl}" title="${E ? esc(E.name) : 'Vacío'}"><div class="gem" style="--rc:${E ? RARITY[rarityOf(id)][1] : 'var(--gold-dim)'}">${icon(E ? iconOf(id) : 'crossmark')}</div><div><div class="k">${SLOT_NAME[sl]}</div><div class="v">${E ? esc(E.name) : '—'}</div></div></div>`; }).join('')}</div>
        <div class="mbars np-iron"><div class="np-kick" style="margin-bottom:calc(var(--u)*2)">la Lengua de los Fundadores · maestría media ${avg}</div>
          ${CONCEPT_ORDER.filter(c => S.mastery[c]).slice(0, 6).map(c => { const m = S.mastery[c]; return `<div class="mbar2"><span>${esc(CONCEPTS[c].name)}</span><div class="np-bar"><div class="fill" style="transform:scaleX(${m.score / 100})"></div></div><span class="lv">${level(m.score)}</span></div>`; }).join('') || '<p style="color:#8b826f;font-style:italic">Todavía no has tocado la Lengua.</p>'}</div>
        <div class="np-hints" style="color:#8b826f;flex-wrap:wrap">${icon('hourglass')} ${Math.floor(S.playtime / 3600)} h ${Math.floor(S.playtime / 60) % 60} min · ${S.stats.wins} combates ganados · ${S.stats.challenges} retos resueltos · ${S.stats.perfects} ejecuciones perfectas</div>
      </div></div>`;
    host.querySelector('.pc').appendChild(livePortrait('hero.idle', 110, { mode: 'full' }));
    // clic en una ranura: abre el inventario en su categoría
    host.querySelectorAll('.eqs[data-slot]').forEach(x => x.addEventListener('click', () => h.goInv && h.goInv(SLOT_GROUP[x.dataset.slot])));
    h.setHints([['Q E', 'Sección'], ['Esc', 'Cerrar']]);
    return {};
  },

  inv(G, host, h) {
    const S = G.state;
    const FILTERS = [['all', 'Todo'], ['armas', 'Armas'], ['armadura', 'Armadura'], ['accesorios', 'Accesorios'], ['use', 'Consumibles'], ['key', 'Clave']];
    const SORTS = [['rar', 'rareza'], ['slot', 'tipo'], ['name', 'nombre']];
    let flt = Math.max(0, FILTERS.findIndex(f => f[0] === h.invFilter)), sort = 0, navc;
    const nameOf = (id) => (EQUIPMENT[id] || ITEMS[id])?.name || id;
    const all = () => {
      const ids = [...new Set([...Object.keys(S.inventory).filter(k => S.inventory[k] > 0), ...Object.values(S.equipment).filter(Boolean)])].filter(id => ITEMS[id] || EQUIPMENT[id]);
      const f = FILTERS[flt][0];
      const list = ids.filter(id => f === 'all' || (EQUIPMENT[id] && SLOT_GROUP[EQUIPMENT[id].slot] === f) || (f === 'use' && ITEMS[id]?.kind === 'use') || (f === 'key' && ITEMS[id]?.kind === 'key'));
      const slotIdx = (id) => EQUIPMENT[id] ? SLOTS.indexOf(EQUIPMENT[id].slot) : ITEMS[id]?.kind === 'use' ? 20 : 30;
      const by = SORTS[sort][0];
      return list.sort((a, b) => by === 'name' ? nameOf(a).localeCompare(nameOf(b), 'es')
        : by === 'slot' ? (slotIdx(a) - slotIdx(b)) || nameOf(a).localeCompare(nameOf(b), 'es')
        : (RAR[rarityOf(b)].rank - RAR[rarityOf(a)].rank) || (slotIdx(a) - slotIdx(b)));
    };
    function render(keep = 0) {
      const list = all();
      const cells = Math.max(28, Math.ceil(list.length / 7) * 7);
      host.innerHTML = `<div class="inv"><div><div class="tools"><div class="flt">${FILTERS.map((f, i) => `<span class="${i === flt ? 'on' : ''}" data-i="${i}">${f[1]}</span>`).join('')}</div><div class="sort">Orden: <b>${SORTS[sort][1]}</b></div></div>
        <div class="grid">${Array.from({ length: cells }, (_, i) => { const id = list[i]; if (!id) return `<div class="cell empty"></div>`; const eq = Object.values(S.equipment).includes(id); const n = ITEMS[id] ? S.inventory[id] : 0; return `<div class="cell r-${rarityOf(id)}" data-id="${id}" title="${esc(nameOf(id))}">${icon(iconOf(id))}${n > 1 ? `<span class="n">${n}</span>` : ''}${eq ? '<span class="eq"></span>' : ''}</div>`; }).join('')}</div></div>
        <div class="det np-stone"></div></div>`;
      host.querySelectorAll('.flt span').forEach(sp => sp.addEventListener('click', () => { flt = +sp.dataset.i; G.audio.play('ui_page', { vol: 0.3 }); render(); }));
      host.querySelector('.sort').addEventListener('click', () => { sort = (sort + 1) % SORTS.length; G.audio.play('ui_page', { vol: 0.3 }); render(); });
      const det = host.querySelector('.det');
      const filled = [...host.querySelectorAll('.cell:not(.empty)')];
      if (!filled.length) { det.innerHTML = '<p style="text-align:center;margin:auto">Nada en esta sección.</p>'; navc = null; return; }
      navc = nav(G, filled, (i) => detail(det, filled[i].dataset.id), { cols: 7, start: Math.min(keep, filled.length - 1) });
      filled.forEach(c => c.addEventListener('dblclick', () => act(c.dataset.id)));
    }
    // comparación: valor de la pieza frente a lo que ya llevas en esa ranura
    function statsHtml(E, cur) {
      let rows = '';
      for (const [k, lbl, fmt, suf = '', lowerBetter] of STAT_ROWS) {
        const a = E[k] || 0, b = cur ? (cur[k] || 0) : 0;
        if (!a && !b) continue;
        const d = a - b, good = lowerBetter ? d < 0 : d > 0;
        const val = a ? `${a > 0 && !lowerBetter ? '+' : ''}${fmt(a)}${suf}` : '—';
        rows += `<span>${lbl}</span><b class="${a < 0 && !lowerBetter ? 'neg' : ''}">${val}${cur && d ? ` <small class="${good ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}${Math.abs(fmt(d))}${suf}</small>` : ''}</b>`;
      }
      const ra = resistText(E.resist), rb = cur ? resistText(cur.resist) : '';
      if (ra || rb) rows += `<span>Resistencia</span><b>${ra || '—'}</b>`;
      return rows ? `<div class="st">${rows}</div>` : '';
    }
    function detail(det, id) {
      const E = EQUIPMENT[id], I = ITEMS[id];
      const r = RAR[rarityOf(id)];
      let body = '', acts = '';
      if (E) {
        const curId = S.equipment[E.slot], on = curId === id;
        const cur = !on && curId ? EQUIPMENT[curId] : null;
        const fam = E.slot === 'weapon' ? FAMILIES[E.family] : null;
        const el = E.element ? ELEMENTS[E.element] : null;
        body += fam ? `<div class="fam">${esc(fam.name)}${el ? ` · <span style="color:${el.color}">${esc(el.name)}</span>` : ''} · ${esc(fam.desc)}</div>` : '';
        body += `<div class="fx">${esc(E.desc)}</div>`;
        body += cur ? `<div class="vs">comparado con ${esc(cur.name)}</div>` : (!on && !curId ? `<div class="vs">ranura vacía</div>` : '');
        body += statsHtml(E, cur);
        if (E.set) {
          const SE = SETS[E.set], n = setCount(S, E.set);
          body += `<div class="setb"><b>Conjunto · ${esc(SE.name)} (${n}/${SE.pieces.length})</b><br>${SE.bonus.map(b => `<span class="${n >= b.n ? 'on' : ''}">${b.n} piezas: ${esc(b.text)}</span>`).join('<br>')}</div>`;
        }
        if (E.lore) body += `<p class="lore">${esc(E.lore)}</p>`;
        acts = on ? (E.slot === 'weapon' ? `<button class="np-btn off act">${icon('wax')}Equipado</button>` : `<button class="np-btn ghost act">${icon('returnarrow')}Quitar</button>`)
          : `<button class="np-btn act">${icon('gauntlet')}Equipar</button>`;
      } else if (I?.kind === 'use') {
        body = `<p>${esc(I.desc)}</p><div class="st">${I.heal ? `<span>Restaura vida</span><b class="up">+${I.heal}</b>` : ''}${I.foco ? `<span>Restaura foco</span><b class="up">+${I.foco}</b>` : ''}<span>En la bolsa</span><b>${S.inventory[id]}</b></div>`;
        acts = `<button class="np-btn act">${icon('potion')}Usar</button>`;
      } else body = `<p>${esc(I.desc)}</p>`;
      const pv = E && !['relic', 'seal'].includes(E.slot) ? `<div class="pv"><canvas class="pa"></canvas><canvas class="pb"></canvas></div><div class="pvl"><span>ahora</span><span class="n">${S.equipment[E.slot] === id ? 'puesto' : 'con esta pieza'}</span></div>` : '';
      det.innerHTML = `<div class="big" style="box-shadow: inset 0 0 0 1px ${r.color}">${icon(iconOf(id))}</div><div class="nm">${esc((E || I).name)}</div><div class="rar" style="color:${r.color}">${r.name}${E ? ' · ' + SLOT_NAME[E.slot] : ''}</div>${pv}<div class="np-div"></div>${body}<div class="acts">${acts}</div>`;
      if (pv) { heroPreview(det.querySelector('.pa'), lookOf(S, EQUIPMENT)); heroPreview(det.querySelector('.pb'), lookOf(S, EQUIPMENT, { [E.slot]: id })); }
      const b = det.querySelector('.act');
      if (b) b.addEventListener('click', () => act(id));
    }
    function act(id) {
      const E = EQUIPMENT[id], I = ITEMS[id], p = S.player;
      const keep = navc ? navc.i : 0;
      if (E) {
        if (S.equipment[E.slot] === id) { if (!unequip(S, E.slot)) { G.audio.play('ui_deny', { vol: 0.4 }); return; } G.audio.play('cloth', { vol: 0.5 }); G.ui.toast('Quitado', E.name, { icon: iconOf(id) }); }
        else { equip(S, id); G.audio.play('unsheathe', { vol: 0.6 }); G.ui.toast('Equipado', E.name, { icon: iconOf(id) }); }
      } else if (I?.kind === 'use') {
        const useless = (!I.heal || p.hp >= p.hpMax) && (!I.foco || p.foco >= p.focoMax);
        if (useless) { G.audio.play('ui_deny'); return; }
        if (I.heal) p.hp = Math.min(p.hpMax, p.hp + I.heal); if (I.foco) p.foco = Math.min(p.focoMax, p.foco + I.foco);
        S.inventory[id]--; G.audio.play('item'); G.audio.play('magic', { vol: 0.4 });
      } else return;
      render(keep);
    }
    render();
    h.setHints([['← → ↑ ↓', 'Elegir'], ['Enter', 'Usar · Equipar · Quitar'], ['F', 'Categoría'], ['O', 'Orden'], ['Esc', 'Cerrar']]);
    return { key(e) {
      if (e.code === 'KeyF') { flt = (flt + 1) % FILTERS.length; G.audio.play('ui_page', { vol: 0.3 }); render(); return; }
      if (e.code === 'KeyO') { sort = (sort + 1) % SORTS.length; G.audio.play('ui_page', { vol: 0.3 }); render(); return; }
      if (e.code === 'Enter' && navc) { const c = host.querySelectorAll('.cell:not(.empty)')[navc.i]; if (c) act(c.dataset.id); return; }
      navc && navc.key(e);
    } };
  },

  cons(G, host, h) {
    const S = G.state;
    const STARS = [
      { id: 'echo', x: .10, y: .58 }, { id: 'variables', x: .22, y: .40 }, { id: 'tipos', x: .27, y: .72 }, { id: 'aritmetica', x: .38, y: .54 },
      { id: 'concat', x: .40, y: .26 }, { id: 'comillas', x: .53, y: .15 }, { id: 'constantes', x: .52, y: .40 }, { id: 'booleanos', x: .48, y: .76 },
      { id: 'depurar', x: .62, y: .58 }, { id: 'condicionales', x: .68, y: .82 },
      { id: '?bucles', x: .76, y: .50, fut: 'Bucles' }, { id: '?funciones', x: .84, y: .30, fut: 'Funciones' }, { id: '?arrays', x: .84, y: .70, fut: 'Arrays' }, { id: '?clases', x: .92, y: .50, fut: 'Clases y objetos' },
    ];
    const LINKS = [['echo', 'variables'], ['variables', 'tipos'], ['variables', 'aritmetica'], ['variables', 'concat'], ['concat', 'comillas'], ['variables', 'constantes'], ['tipos', 'booleanos'], ['aritmetica', 'depurar'], ['booleanos', 'condicionales'], ['depurar', 'condicionales'], ['condicionales', '?bucles'], ['?bucles', '?funciones'], ['?bucles', '?arrays'], ['?funciones', '?clases'], ['?arrays', '?clases']];
    const TECH_AT = { luz: 'echo', eco: 'comillas', chispa: 'aritmetica', egida: 'constantes', revelar: 'booleanos' };
    const LANGS = [['PHP', true], ['Python', false], ['Bash', false], ['JavaScript', false], ['SQL', false]];
    host.innerHTML = `<div class="cons"><div style="display:flex;flex-direction:column;min-height:0"><div class="langs">${LANGS.map(([n, on]) => `<span class="${on ? 'on' : ''}">${icon(on ? 'runestone' : 'padlock')}${n}</span>`).join('')}</div><div class="sky" style="flex:1"><canvas></canvas></div></div><div class="det np-stone"></div></div>`;
    const sky = host.querySelector('.sky'), cv = sky.querySelector('canvas'), det = host.querySelector('.det');
    const learned = (id) => S.codex.includes(id);
    let sel = Math.max(0, STARS.findIndex(st => learned(st.id)));
    const labels = STARS.map(st => { const d = el('div', 'lbl' + (st.fut ? ' fut' : ''), esc(st.fut ? st.fut : (CONCEPTS[st.id]?.name || st.id).split(':')[0])); sky.appendChild(d); return d; });
    function place() { const r = sky.getBoundingClientRect(); cv.width = r.width; cv.height = r.height; STARS.forEach((st, i) => { labels[i].style.left = (st.x * r.width) + 'px'; labels[i].style.top = (st.y * r.height) + 'px'; }); }
    loopCanvas(cv, (t) => {
      const c = cv.getContext('2d'), w = cv.width, hh = cv.height;
      c.clearRect(0, 0, w, hh);
      for (let i = 0; i < 90; i++) { const x = (Math.sin(i * 91.7) * .5 + .5) * w, y = (Math.sin(i * 37.3 + 1) * .5 + .5) * hh; c.fillStyle = `rgba(232,224,204,${0.06 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.3 + i))})`; c.fillRect(x, y, 1.5, 1.5); }
      const P = (id) => { const s = STARS.find(x => x.id === id); return [s.x * w, s.y * hh]; };
      for (const [a, b] of LINKS) {
        const on = learned(a) && learned(b);
        const [x1, y1] = P(a), [x2, y2] = P(b);
        c.strokeStyle = on ? 'rgba(226,194,124,.75)' : 'rgba(201,164,92,.14)'; c.lineWidth = on ? 1.6 : 1; c.setLineDash(on ? [] : [3, 5]);
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }
      c.setLineDash([]);
      STARS.forEach((st, i) => {
        const [x, y] = P(st.id); const on = learned(st.id); const m = S.mastery[st.id]?.score || 0;
        const r = on ? 6 + m / 22 : 3.5;
        if (on) glow(c, x, y, r * 5, 'rgba(240,216,152,ALPHA)', 0.35 + 0.1 * Math.sin(t * 2 + i));
        c.fillStyle = on ? (m >= 85 ? '#fff6d8' : '#e2c27c') : st.fut ? 'rgba(170,140,210,.7)' : 'rgba(201,164,92,.45)';
        if (st.fut) glow(c, x, y, 22, 'rgba(143,107,184,ALPHA)', 0.25);
        c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-r / 2, -r / 2, r, r); c.restore();
        if (i === sel) { c.strokeStyle = '#f0d898'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r + 8 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2); c.stroke(); }
      });
      for (const [tid, at] of Object.entries(TECH_AT)) {
        if (!S.techniques.includes(tid)) continue;
        const [x, y] = P(at); const a = t * 0.8 + tid.length;
        c.fillStyle = S.inscribed.includes(tid) ? '#7fd6e8' : 'rgba(127,214,232,.55)'; c.beginPath(); c.arc(x + Math.cos(a) * 18, y + Math.sin(a) * 18, 2.4, 0, Math.PI * 2); c.fill();
      }
    });
    function show() {
      labels.forEach((l, i) => { l.classList.toggle('on', learned(STARS[i].id)); l.classList.toggle('sel', i === sel); });
      const st = STARS[sel];
      const title = (t, c) => `<div style="font-family:Cinzel,serif;font-weight:700;font-size:calc(var(--u)*7);color:${c};margin-top:calc(var(--u)*1)">${esc(t)}</div>`;
      if (st.fut) { det.innerHTML = `<div class="np-kick">estrella apagada</div>${title(st.fut, 'var(--ivory)')}<div class="np-div"></div><p>Una ley que aún no comprendes. El Códice la guarda para capítulos venideros.</p>`; return; }
      const C = CONCEPTS[st.id], m = S.mastery[st.id];
      if (!learned(st.id)) { det.innerHTML = `<div class="np-kick">sin descubrir</div>${title(C.name, '#8b826f')}<div class="np-div"></div><p>Todavía no la has encontrado en el mundo.</p>`; return; }
      const tech = Object.entries(TECH_AT).filter(([, at]) => at === st.id).map(([tid]) => tid).filter(tid => S.techniques.includes(tid));
      det.innerHTML = `<div class="np-kick">${m ? level(m.score) : 'Nuevo'} · ${m ? m.correct + ' aciertos · ' + m.fails + ' fallos' : 'sin práctica'}</div>${title(C.name, 'var(--gold-hi)')}
        <div class="mbar2" style="grid-template-columns:1fr auto"><div class="np-bar"><div class="fill" style="transform:scaleX(${(m?.score || 0) / 100})"></div></div><span class="lv">${m?.score || 0}</span></div><div class="np-div"></div>
        <p>${C.codex.split('\n')[0]}</p>
        ${tech.map(tid => { const T = TECHNIQUES[tid]; const ins = S.inscribed.includes(tid); return `<div class="eqs np-iron" style="margin-top:calc(var(--u)*2)"><div class="gem">${icon('sparkles')}</div><div><div class="k">${ins ? 'técnica inscrita' : `técnica · ${(S.techProgress || {})[tid] || 0}/${INSCRIBE_AT} perfectas`}</div><div class="v">${esc(T.name)} <code>${esc(T.sig)}</code></div></div></div>`; }).join('')}`;
    }
    requestAnimationFrame(() => { place(); show(); });
    h.setHints([['← → ↑ ↓', 'Recorrer'], ['Esc', 'Cerrar']]);
    return { key(e) {
      const d = (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowDown' || e.code === 'KeyS') ? 1 : (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowUp' || e.code === 'KeyW') ? -1 : 0;
      if (d) { sel = (sel + d + STARS.length) % STARS.length; G.audio.play('ui_move', { vol: 0.35 }); show(); }
    } };
  },

  map(G, host, h) {
    const S = G.state;
    const TRIAL = S.mode === 'trial1';
    // las zonas secretas no aparecen hasta encontrarlas (no hay que destripar los secretos en el mapa)
    const REGIONS = TRIAL ? HEMI_REGIONS : STORY_REGIONS.filter(r => !r.secret || r.seen(S));
    const POS = TRIAL ? Object.fromEntries(HEMI_REGIONS.map(r => [r.id, r.pos])) : { archive: [.16, .58], town: [.40, .40], forest: [.62, .64], keep: [.84, .38], torre: [.42, .16], bucle: [.24, .24], salinas: [.64, .18], capilla: [.82, .12], moldes: [.92, .30], fundicion: [.94, .52], camino: [.84, .70], silencio: [.70, .84], cripta: [.10, .72], tejados: [.33, .33], claro: [.56, .80], armeria: [.92, .44] };
    const FUT = TRIAL ? [] : [{ name: 'La Espiral', at: [.10, .86] }];
    host.innerHTML = `<div class="mapw"><div class="sheet np-parch"><canvas></canvas><div class="ttl">${TRIAL ? 'El Hemiciclo de las Formas<small>plano de Miguel</small>' : 'El Reino Caído<small>tal como Ordo lo recuerda</small>'}</div><div class="compass">${icon('compass')}</div></div><div class="page np-parch"></div></div>`;
    const sheet = host.querySelector('.sheet'), cv = sheet.querySelector('canvas'), page = host.querySelector('.page');
    // Descubrimientos de la región: los encontrados con nombre; los demás, solo la pista de Ordo
    const secretsHtml = (rid) => {
      const list = SECRETS.filter(x => x.region === rid); if (!list.length) return '';
      const got = list.filter(x => S.flags['secret_' + x.id]);
      return `<div class="np-div"></div><p style="font-size:calc(var(--u)*4.8)"><b>Secretos ${got.length}/${list.length}</b><br>${list.map(x => S.flags['secret_' + x.id] ? `◆ ${esc(x.name)}` : `<i style="color:#8b826f">◇ ${esc(x.hint)}</i>`).join('<br>')}</p>`;
    };
    const pins = REGIONS.map(r => { const seen = r.seen(S); const d = el('div', 'pin' + (seen ? '' : ' unk'), `${icon(seen ? r.icon : 'cobweb')}<span class="nm">${esc(seen ? r.name : 'Sin explorar')}</span>`); d.style.left = POS[r.id][0] * 100 + '%'; d.style.top = POS[r.id][1] * 100 + '%'; sheet.appendChild(d); return d; });
    FUT.forEach(f => { const d = el('div', 'pin unk', `${icon('cobweb')}<span class="nm">${esc(f.name)}</span>`); d.style.left = f.at[0] * 100 + '%'; d.style.top = f.at[1] * 100 + '%'; d.style.opacity = '.55'; sheet.appendChild(d); });
    const you = el('div', 'you', icon('wax')); const yp = POS[S.area] || Object.values(POS)[0]; you.style.left = yp[0] * 100 + '%'; you.style.top = yp[1] * 100 + '%'; sheet.appendChild(you);
    requestAnimationFrame(() => {
      const r = sheet.getBoundingClientRect(); cv.width = r.width; cv.height = r.height;
      const c = cv.getContext('2d'), w = r.width, hh = r.height;
      c.strokeStyle = 'rgba(70,45,25,.55)'; c.lineWidth = Math.max(1.5, w / 400); c.setLineDash([w / 120, w / 90]);
      c.beginPath();
      if (TRIAL) {
        // radios desde el Atrio
        const [ax, ay] = POS.hemi_atrio;
        for (const r of HEMI_REGIONS.slice(1)) { const [x, y] = r.pos; c.moveTo(ax * w, ay * hh); c.lineTo(x * w, y * hh); }
      } else {
        const order = ['archive', 'town', 'forest', 'keep'];
        // la Torre sale de Vigilia y el bucle sale de la Torre
        if (S.flags.torre_in) { const [tx, ty] = POS.town, [rx, ry] = POS.torre; c.moveTo(tx * w, ty * hh); c.lineTo(rx * w, ry * hh); if (S.flags.bucle_in) { const [bx, by] = POS.bucle; c.lineTo(bx * w, by * hh); } }
        if (S.flags.sal_in) { const [tx, ty] = POS.town, [sx, sy] = POS.salinas; c.moveTo(tx * w, ty * hh); c.quadraticCurveTo((tx + sx) / 2 * w, Math.min(ty, sy) * hh - hh * 0.08, sx * w, sy * hh); if (S.flags.cap_in) { const [cx2, cy2] = POS.capilla; c.lineTo(cx2 * w, cy2 * hh); if (S.flags.mol_in) { const [mx, my] = POS.moldes; c.lineTo(mx * w, my * hh); if (S.flags.fun_in) { const [fx, fy] = POS.fundicion; c.lineTo(fx * w, fy * hh); if (S.flags.cam_in) { const [px, py] = POS.camino; c.lineTo(px * w, py * hh); if (S.flags.sil_in) { const [qx, qy] = POS.silencio; c.lineTo(qx * w, qy * hh); } } } } } }
        order.forEach((id, i) => { const [x, y] = POS[id]; const X = x * w, Y = y * hh; if (!i) c.moveTo(X, Y); else { const [px, py] = POS[order[i - 1]]; c.quadraticCurveTo((px * w + X) / 2, Math.min(py * hh, Y) - hh * 0.12, X, Y); } });
      }
      c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(70,45,25,.28)'; c.lineWidth = 1;
      for (let i = 0; i < 9; i++) { const x = (0.08 + i * 0.1) * w, y = hh * (0.86 + Math.sin(i * 2.1) * 0.03); c.beginPath(); c.moveTo(x - w * 0.03, y); c.lineTo(x, y - hh * 0.05); c.lineTo(x + w * 0.03, y); c.stroke(); }
      c.font = `italic ${Math.round(w / 55)}px Alegreya`; c.fillStyle = 'rgba(70,45,25,.45)'; c.fillText('aquí el mundo se olvida de sí mismo', w * 0.5, hh * 0.95);
    });
    const counts = (id) => { const ents = AREAS[id].entities || []; const chests = ents.filter(e => e.type === 'chest'); const notes = ents.filter(e => e.type === 'note'); return { ch: [chests.filter(c => S.flags['chest_' + c.id]).length, chests.length], lo: [notes.filter(n => S.lore.includes(n.id)).length, notes.length], la: ents.filter(e => e.type === 'lantern').length }; };
    const navc = nav(G, pins, (i) => {
      const r = REGIONS[i];
      if (!r.seen(S)) { page.innerHTML = `<h3>Sin explorar</h3><div class="mood">la tinta aún no ha llegado</div><div class="np-div"></div><p>Ordo no recuerda este lugar. O no quiere recordarlo.</p>`; return; }
      const k = counts(r.id);
      page.innerHTML = `<h3>${esc(r.name)}</h3><div class="mood">${esc(r.mood)}</div><div class="np-div"></div><p class="drop">${esc(r.text)}</p>
        <div class="tally">${icon('lantern')}<span>Faroles del Índice</span><b>${k.la}</b>${icon('backpack')}<span>Cofres abiertos</span><b>${k.ch[0]}/${k.ch[1]}</b>${icon('tiedscroll')}<span>Fragmentos leídos</span><b>${k.lo[0]}/${k.lo[1]}</b></div>
        ${r.done ? `<p style="margin-top:calc(var(--u)*3)">${r.done(S) ? '<em>Sello obtenido.</em>' : 'Sello pendiente.'}</p>` : ''}
        ${S.area === r.id ? '<p style="margin-top:calc(var(--u)*4)"><em>Estás aquí.</em></p>' : ''}${TRIAL ? '' : secretsHtml(r.id)}`;
    }, { start: Math.max(0, REGIONS.findIndex(r => r.id === S.area)) });
    h.setHints([['← →', 'Región'], ['Esc', 'Cerrar']]);
    return { key: (e) => { const m = { ArrowLeft: 'ArrowUp', KeyA: 'ArrowUp', ArrowRight: 'ArrowDown', KeyD: 'ArrowDown' }; navc.key(m[e.code] ? { code: m[e.code] } : e); } };
  },

  journal(G, host, h) {
    const S = G.state;
    const qs = QUESTS.filter(q => q.started(S));
    host.innerHTML = `<div class="book np-parch"><div class="pg left"></div><div class="pg right"></div></div>`;
    const left = host.querySelector('.left'), right = host.querySelector('.right');
    const sectionList = (kind, title) => { const l = qs.filter(q => q.kind === kind); if (!l.length) return ''; return `<div class="sect">${title}</div><ul class="np-list qs">${l.map(q => `<li data-q="${q.id}" class="${q.done(S) ? 'done' : ''}">${icon(q.done(S) ? 'wax' : kind === 'principal' ? 'crown' : 'tiedscroll')}${esc(q.title)}<small>${esc(q.region)}</small></li>`).join('')}</ul>`; };
    left.innerHTML = `<h3>Diario de viaje</h3><div class="giver">de alguien que no figura en ningún registro</div>${sectionList('principal', 'Senda principal')}${sectionList('secundaria', 'Encargos')}
      ${S.lore.length ? `<div class="sect">Fragmentos</div><ul class="np-list qs">${S.lore.map(id => `<li data-l="${id}">${icon('scroll')}${esc(LORE_TITLES[id] || id)}</li>`).join('')}</ul>` : ''}`;
    const items = [...left.querySelectorAll('li')];
    if (!items.length) { right.innerHTML = '<p>Aún no hay nada escrito.</p>'; return {}; }
    const navc = nav(G, items, (i) => {
      const li = items[i];
      if (li.dataset.q) {
        const q = QUESTS.find(x => x.id === li.dataset.q);
        const firstOpen = q.steps.findIndex(s => !s.done(S));
        right.innerHTML = `<h3>${esc(q.title)}</h3><div class="mood">${q.kind === 'principal' ? 'Senda principal' : 'Encargo'} · ${esc(q.giver)}</div><div class="np-div"></div><p class="drop">${esc(q.summary)}</p>
          <ul class="steps">${q.steps.map((s, j) => { const ok = s.done(S); if (!ok && firstOpen >= 0 && j > firstOpen) return ''; return `<li class="${ok ? 'ok' : 'cur'}">${icon(ok ? 'wax' : 'quill')}<span>${esc(s.text)}</span></li>`; }).join('')}</ul>
          ${q.done(S) ? '<p><em>Concluido.</em></p>' : ''}`;
      } else {
        const id = li.dataset.l;
        right.innerHTML = `<h3>${esc(LORE_TITLES[id] || id)}</h3><div class="mood">fragmento encontrado</div><div class="np-div"></div><p class="drop">${esc(LORE_TEXT[id] || 'Lo recuerdas a medias.')}</p>`;
      }
    });
    h.setHints([['↑ ↓', 'Entrada'], ['Esc', 'Cerrar']]);
    return { key: (e) => navc.key(e) };
  },

  codex(G, host, h) {
    const S = G.state;
    const CATS = [['lengua', 'Lengua', 'runestone'], ['personajes', 'Personajes', 'person'], ['bestiario', 'Bestiario', 'skull'], ['regiones', 'Regiones', 'castle'], ['consejos', 'Consejos', 'lantern']];
    let cat = 0, navc;
    function render() {
      host.innerHTML = `<div class="cdx"><div class="side"><div class="cats2">${CATS.map((c, i) => `<span class="${i === cat ? 'on' : ''}" data-i="${i}">${icon(c[2])}${c[1]}</span>`).join('')}</div><div class="entries"><ul class="np-list"></ul></div></div><div class="page np-parch"></div></div>`;
      host.querySelectorAll('.cats2 span').forEach(sp => sp.addEventListener('click', () => { cat = +sp.dataset.i; G.audio.play('ui_page', { vol: 0.3 }); render(); }));
      const ul = host.querySelector('.entries ul'), page = host.querySelector('.page');
      const id = CATS[cat][0];
      let list = [];
      const portraitInto = (cv, key, mode) => { const ctx = cv.getContext('2d'); loopCanvas(cv, (t) => drawPortrait(ctx, key, t, cv.width, cv.height, { mode })); };
      if (id === 'lengua') list = CONCEPT_ORDER.filter(c => S.codex.includes(c)).map(c => ({ label: CONCEPTS[c].name, ic: 'runestone', show: () => {
        const C = CONCEPTS[c], m = S.mastery[c];
        page.innerHTML = `<h3>${esc(C.name)}</h3><div class="mood">la Lengua de los Fundadores</div><div class="mast">${m ? level(m.score) : 'Nuevo'}<div class="np-bar"><div class="fill" style="transform:scaleX(${(m?.score || 0) / 100})"></div></div>${m?.score || 0}</div><div class="np-div"></div>
          <p>${C.codex.replace(/\n/g, '<br>')}</p><pre>${highlight(C.example)}</pre><div class="mood" style="margin-top:calc(var(--u)*3)">errores habituales</div><ul>${C.pitfalls.map(p => `<li>${p}</li>`).join('')}</ul>
          <button class="np-btn sbx" style="margin-top:calc(var(--u)*2)">${icon('quill')}Experimentar en el Grimorio</button>`;
        page.querySelector('.sbx').addEventListener('click', () => h.sandbox(C));
      } }));
      if (id === 'personajes') list = CHARACTERS.filter(c => c.met(S)).map(c => ({ label: c.name, ic: 'hood', show: () => {
        page.innerHTML = `<div class="head"><canvas width="80" height="80"></canvas><div><h3>${esc(c.name)}</h3><div class="mood">${esc(c.role)}</div></div></div><div class="np-div"></div><p class="drop">${esc(typeof c.text === 'function' ? c.text(G.state) : c.text)}</p>`;
        const cv = page.querySelector('canvas'); if (c.portrait) portraitInto(cv, c.portrait, 'bust'); else cv.style.background = 'radial-gradient(circle, rgba(143,107,184,.5), transparent 70%)';
      } }));
      if (id === 'bestiario') list = Object.keys(S.bestiary).filter(k => ENEMIES[k]).map(k => ({ label: ENEMIES[k].name, ic: ENEMIES[k].boss ? 'crown' : 'skull', show: () => {
        const E = ENEMIES[k], b = S.bestiary[k];
        page.innerHTML = `<div class="head"><canvas width="80" height="80"></canvas><div><h3>${esc(E.name)}</h3><div class="mood">${E.boss ? 'Señor del Umbral' : E.miniboss ? 'Guardián' : 'Criatura'} · vistos ${b.seen} · vencidos ${b.defeated}</div></div></div><div class="np-div"></div>
          <p class="drop">${esc(E.lore)}</p><div class="tally">${icon('target')}<span>Debilidad</span><b>${b.weaknessKnown ? (E.weak.join(', ') || 'ninguna') : '¿?'}</b>${icon('shield')}<span>Resiste</span><b>${b.weaknessKnown ? (E.resist.join(', ') || 'nada') : '¿?'}</b>${icon('scroll')}<span>Patrones</span><b>${E.moves.filter(m => m.w).length}</b></div>
          <p style="margin-top:calc(var(--u)*3)">${E.moves.filter(m => m.w).map(m => `<code>${esc(m.id)}()</code>`).join(' ')}</p>`;
        portraitInto(page.querySelector('canvas'), E.anim, 'full');
      } }));
      if (id === 'consejos') list = tipsFor(S).map(t => ({ label: t.title, ic: t.icon, show: () => { page.innerHTML = `<h3>${esc(t.title)}</h3><div class="mood">consejo</div><div class="np-div"></div><p>${t.body(G)}</p>`; } }));
      if (id === 'regiones') list = (G.state.mode === 'trial1' ? HEMI_REGIONS : STORY_REGIONS).filter(r => r.seen(S)).map(r => ({ label: r.name, ic: r.icon, show: () => { page.innerHTML = `<h3>${esc(r.name)}</h3><div class="mood">${esc(r.mood)}</div><div class="np-div"></div><p class="drop">${esc(r.text)}</p>`; } }));
      ul.innerHTML = list.map(x => `<li>${icon(x.ic)}${esc(x.label)}</li>`).join('');
      if (!list.length) { page.innerHTML = '<p>Aún no hay nada en esta sección.</p>'; navc = null; return; }
      navc = nav(G, [...ul.children], (i) => list[i].show());
    }
    render();
    h.setHints([['↑ ↓', 'Entrada'], ['← →', 'Categoría'], ['Esc', 'Cerrar']]);
    return { key(e) { if (e.code === 'KeyF' || e.code === 'ArrowRight' || e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyD') { cat = (cat + ((e.code === 'ArrowLeft' || e.code === 'KeyA') ? -1 : 1) + CATS.length) % CATS.length; G.audio.play('ui_page', { vol: 0.3 }); render(); return; } navc && navc.key(e); } };
  },

  settings(G, host, h) {
    host.style.height = '100%';
    host.innerHTML = '<div class="np-stone" style="height:100%;padding:calc(var(--u)*6) calc(var(--u)*8);box-sizing:border-box"><div class="in" style="height:100%"></div></div>';
    const ctl = mountSettings(G, host.querySelector('.in'));
    h.setHints([['↑ ↓', 'Elegir'], ['← →', 'Ajustar'], ['[ ]', 'Categoría'], ['Esc', 'Cerrar']]);
    return { key: (e) => ctl.key(e) };
  },
};

function attr(cls, ic, k, v, extra = '') { return `<div class="attr np-iron ${cls}">${icon(ic)}<div><div class="k">${k}</div><div class="v">${v}${extra ? ` <small>${extra}</small>` : ''}</div></div></div>`; }

export const LORE_TITLES = { lore_escriba: 'Página suelta', lore_lector: 'Lector petrificado', lore_reloj: 'El reloj parado', lore_raiz: 'Raíz escrita', lore_copista: 'La mesa del Copista', lore_umbral: 'Inscripción del Umbral' };
export const LORE_TEXT = {
  lore_escriba: '«…y escribimos el río para que corriera, y el río corrió. Escribimos la piedra para que pesara, y la piedra pesó. Lo que nadie escribió fue qué hacer si un día dejábamos de escribir.»',
  lore_reloj: 'Un reloj parado a las siete menos diez. Debajo, con tiza: «$hora = $hora + 1; — lo olvidamos». Una variable que nunca se actualiza basta para detener una ciudad.',
  lore_raiz: 'Una raíz con letras talladas desde dentro: «$animal = "cier"». El bosque quería un ciervo y se le acabó la tinta.',
  lore_copista: 'Cientos de copias del mismo libro, cada una con más errores que la anterior. En la última solo queda una palabra repetida: «otra vez».',
  lore_umbral: '«Solo cruza el Umbral quien figura en el Registro.» Debajo, arañado con algo que no es una herramienta: «¿Y quien no figura?»',
  lore_lector: 'Un hombre sentado ante un atril, con los ojos abiertos. El libro pasa las páginas solo. NULL le quitó el nombre y el cuerpo no se ha enterado.',
};
