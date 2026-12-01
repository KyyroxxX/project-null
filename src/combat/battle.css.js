export const BATTLE_CSS = `
.b-top { position:absolute; left:0; right:0; top: calc(var(--u)*6); display:flex; justify-content:flex-end; gap: calc(var(--u)*8); padding-right: calc(var(--u)*12); pointer-events:none; }
.b-enemy { min-width: calc(var(--u)*90); text-align:right; }
.b-enemy .nm { font-family: var(--title); letter-spacing:.16em; font-size: calc(var(--u)*4.6); color: var(--bone); text-shadow: 0 0 calc(var(--u)*2) #000; }
.b-enemy .nm.boss { color: var(--crimson); font-size: calc(var(--u)*6); }
.b-enemy .gauge { margin-left:auto; height: calc(var(--u)*2.6); }
.b-enemy.dead { opacity:.25; }
.b-enemy .st { font-family: var(--mono); font-size: calc(var(--u)*3.6); color: var(--null); }
.intent { position:absolute; transform: translate(-50%, -100%); font-family: var(--mono); font-size: calc(var(--u)*4.6); color: var(--bone); background: rgba(8,9,16,.85); border: 1px solid rgba(232,224,204,.25); padding: calc(var(--u)*.8) calc(var(--u)*2.6); white-space:nowrap; pointer-events:none; display:flex; gap: calc(var(--u)*2); align-items:center; }
.intent .k { width: calc(var(--u)*2.6); height: calc(var(--u)*2.6); transform: rotate(45deg); background: var(--bone-dim); }
.intent.timing .k { background: var(--bone); } .intent.reaction .k { background: var(--cyan); } .intent.corrupt .k { background: var(--null); } .intent.charge .k { background: var(--gold); border-radius: 50%; transform:none; }
.intent.reaction { border-color: var(--cyan-dim); color: var(--cyan); }
.intent.corrupt { border-color: var(--null); color: #c9b3ea; }
.intent.charge { border-color: var(--gold-dim); color: var(--gold-hi); }
.intent small { color: var(--ash); }
.b-player { position:absolute; left: calc(var(--u)*10); bottom: calc(var(--u)*8); width: calc(var(--u)*150); padding: calc(var(--u)*5) calc(var(--u)*7); pointer-events:none; }
.b-player .nm { font-family: var(--title); letter-spacing:.25em; font-size: calc(var(--u)*5.4); color: var(--gold-hi); display:flex; justify-content:space-between; }
.b-player .nm small { font-family: var(--serif); letter-spacing: 0; font-style: italic; color: var(--bone-dim); font-size: calc(var(--u)*4.4); }
.b-player .row { display:grid; grid-template-columns: calc(var(--u)*14) 1fr calc(var(--u)*24); align-items:center; gap: calc(var(--u)*2); margin-top: calc(var(--u)*1.8); font-family: var(--mono); font-size: calc(var(--u)*3.8); color: var(--bone-dim); }
.b-player .row b { font-weight:400; color: var(--bone); text-align:right; }
.compas { display:flex; gap: calc(var(--u)*1.4); }
.compas i { width: calc(var(--u)*4); height: calc(var(--u)*4); transform: rotate(45deg); border: 1px solid var(--gold-dim); }
.compas i.on { background: var(--gold); border-color: var(--gold-hi); box-shadow: 0 0 calc(var(--u)*3) var(--gold); }
.compas.full i { animation: cpulse .8s infinite; }
@keyframes cpulse { 50% { box-shadow: 0 0 calc(var(--u)*6) var(--gold-hi); } }
.b-status { font-family: var(--mono); font-size: calc(var(--u)*3.6); color: var(--cyan); margin-top: calc(var(--u)*1.5); min-height: calc(var(--u)*4); }
.b-cmd { position:absolute; left: calc(var(--u)*168); right: calc(var(--u)*10); bottom: calc(var(--u)*9); }
.b-cmd .menu-list { display:flex; flex-wrap:wrap; gap: calc(var(--u)*1.5); }
.b-cmd .menu-list li { font-size: calc(var(--u)*5); padding: calc(var(--u)*1.6) calc(var(--u)*4) calc(var(--u)*1.6) calc(var(--u)*8); background: rgba(8,9,16,.82); border-bottom: 1px solid rgba(216,166,87,.25); clip-path: polygon(calc(var(--u)*3) 0, 100% 0, calc(100% - var(--u)*3) 100%, 0 100%); }
.b-cmd .menu-list li.sel { transform: translateY(calc(var(--u)*-1.5)); border-bottom-color: var(--gold); }
.b-cmd .menu-list li .note { display:none; }
.b-cmd .menu-list li.sel { background: linear-gradient(90deg, rgba(216,166,87,.2), rgba(216,166,87,0)); }
.b-cmd .menu-list li .cost { float:right; font-family: var(--mono); font-size: calc(var(--u)*4); color: var(--cyan); letter-spacing:0; }
.b-cmd .menu-list li .ins { color: var(--gold); font-family: var(--mono); font-size: calc(var(--u)*3.6); letter-spacing:0; margin-left: calc(var(--u)*2); }
.b-cmd .title { font-family: var(--title); letter-spacing:.3em; font-size: calc(var(--u)*3.8); color: var(--ash); margin: 0 0 calc(var(--u)*1.5) calc(var(--u)*1); }
.b-help { position:absolute; right: calc(var(--u)*12); bottom: calc(var(--u)*2); font-size: calc(var(--u)*3.8); color: var(--ash); pointer-events:none; }
.b-desc { position:absolute; left: calc(var(--u)*170); right: calc(var(--u)*12); bottom: calc(var(--u)*30); font-size: calc(var(--u)*5); color: var(--bone-dim); font-style: italic; line-height:1.35; pointer-events:none; text-shadow: 0 0 calc(var(--u)*2) #000; }
.dmg { position:absolute; transform: translate(-50%, -50%); font-family: var(--title); font-weight:700; font-size: calc(var(--u)*10); color: var(--bone); text-shadow: 0 0 calc(var(--u)*2) #000, 0 calc(var(--u)*.6) 0 #000; pointer-events:none; animation: dmgUp 1.1s var(--ease-out) forwards; white-space:nowrap; }
.dmg.crit { color: var(--gold-hi); font-size: calc(var(--u)*14); }
.dmg.weak { color: #ffcf6e; }
.dmg.resist { color: var(--ash); font-size: calc(var(--u)*8); }
.dmg.heal { color: var(--good); }
.dmg.player { color: #ff8a7a; }
.dmg.miss { color: var(--cyan); font-size: calc(var(--u)*8); letter-spacing: .2em; }
.dmg small { display:block; font-family: var(--title); font-size: .38em; letter-spacing:.3em; text-align:center; }
@keyframes dmgUp { 0% { opacity:0; transform: translate(-50%, -20%) scale(1.6); } 12% { opacity:1; transform: translate(-50%, -50%) scale(1); } 70% { opacity:1; } 100% { opacity:0; transform: translate(-50%, -140%); } }
.banner { position:absolute; left:0; right:0; top: 40%; height: calc(var(--u)*30); display:grid; place-items:center; pointer-events:none; background: linear-gradient(90deg, transparent, rgba(5,6,11,.92) 20%, rgba(5,6,11,.92) 80%, transparent); animation: bannerIn 1.25s var(--ease-out) forwards; }
.banner .tx { font-family: var(--title); font-size: calc(var(--u)*15); letter-spacing:.5em; color: var(--gold-hi); animation: bannerTx 1.25s var(--ease-out) forwards; }
.banner .sub { font-style: italic; font-size: calc(var(--u)*5.6); color: var(--bone-dim); margin-top: calc(var(--u)*-3); }
.banner.cyan .tx { color: var(--cyan); } .banner.red .tx { color: var(--crimson); } .banner.null .tx { color: var(--null); }
@keyframes bannerIn { 0% { clip-path: inset(50% 0 50% 0); } 15% { clip-path: inset(0 0 0 0); } 80% { clip-path: inset(0 0 0 0); opacity:1; } 100% { clip-path: inset(50% 0 50% 0); opacity:0; } }
@keyframes bannerTx { 0% { letter-spacing: 1em; opacity:0; } 20% { letter-spacing:.5em; opacity:1; } 100% { letter-spacing:.42em; } }
.cue { position:absolute; transform: translate(-50%, -50%); width: calc(var(--u)*26); height: calc(var(--u)*26); border: 2px solid var(--bone); transform: translate(-50%,-50%) rotate(45deg); pointer-events:none; animation: cue .32s linear forwards; }
@keyframes cue { from { transform: translate(-50%,-50%) rotate(45deg) scale(2.2); opacity:.2; } to { transform: translate(-50%,-50%) rotate(45deg) scale(.6); opacity:1; } }
.cue-key { position:absolute; transform: translate(-50%, -50%); font-family: var(--title); font-size: calc(var(--u)*5); letter-spacing:.2em; color: var(--bone); text-shadow: 0 0 calc(var(--u)*2) #000; pointer-events:none; }
.result { position:absolute; inset:0; z-index:15; display:grid; place-items:center; background: radial-gradient(ellipse, rgba(5,6,11,.65), rgba(5,6,11,.92)); animation: ovlIn .4s; }
.result .panel { width: calc(var(--u)*250); padding: calc(var(--u)*10) calc(var(--u)*12); text-align:center; }
.result h1 { margin:0; font-family: var(--title); font-weight:400; letter-spacing:.45em; font-size: calc(var(--u)*13); color: var(--gold-hi); }
.result h1.lose { color: var(--crimson); }
.result .sub { font-style: italic; font-size: calc(var(--u)*6); color: var(--bone-dim); }
.result .rows { margin-top: calc(var(--u)*6); display:grid; grid-template-columns: 1fr auto; gap: calc(var(--u)*2) calc(var(--u)*8); text-align:left; font-size: calc(var(--u)*5.6); }
.result .rows b { font-family: var(--mono); font-weight: 400; color: var(--gold); text-align:right; }
.result .rows .up { color: var(--good); }
.result .lvl { margin-top: calc(var(--u)*5); font-family: var(--title); letter-spacing:.3em; color: var(--cyan); font-size: calc(var(--u)*6); animation: breathe 1.6s infinite; }
.result .hint { margin-top: calc(var(--u)*7); font-size: calc(var(--u)*4.4); color: var(--ash); letter-spacing:.1em; }
.cutin { position:absolute; left:0; right:0; top: 26%; height: 48%; pointer-events:none; background: linear-gradient(100deg, transparent 4%, rgba(178,58,58,.92) 5%, rgba(90,20,20,.95) 60%, transparent 61%); animation: cutin 1.3s var(--ease-out) forwards; display:flex; align-items:center; padding-left: 40%; }
.cutin .tx { font-family: var(--title); font-size: calc(var(--u)*16); letter-spacing:.3em; color: var(--bone); text-shadow: 0 calc(var(--u)*1) 0 #000; }
.cutin .tx small { display:block; font-family: var(--mono); letter-spacing: 0; font-size: .32em; color: var(--gold-hi); }
@keyframes cutin { 0% { transform: translateX(-100%) skewX(-10deg); } 18% { transform: translateX(0) skewX(-10deg); } 78% { transform: translateX(2%) skewX(-10deg); opacity:1; } 100% { transform: translateX(110%) skewX(-10deg); opacity:0; } }
.target-mark { position:absolute; transform: translate(-50%, -100%); pointer-events:none; color: var(--gold-hi); font-family: var(--title); font-size: calc(var(--u)*4.4); letter-spacing:.2em; text-align:center; animation: bob 1s infinite; }
.target-mark::after { content:''; display:block; margin: calc(var(--u)*1) auto 0; width: calc(var(--u)*4); height: calc(var(--u)*4); border-right: 2px solid var(--gold); border-bottom: 2px solid var(--gold); transform: rotate(45deg); }
.analysis { position:absolute; right: calc(var(--u)*12); top: calc(var(--u)*30); width: calc(var(--u)*170); padding: calc(var(--u)*6) calc(var(--u)*8); font-family: var(--mono); font-size: calc(var(--u)*4.4); line-height:1.5; animation: ovlIn .25s; }
.analysis .c { color: var(--ash); } .analysis .k { color: var(--gold); } .analysis .s { color: #9ccf8a; } .analysis .n { color: #f39a6b; }
.analysis .lore { font-family: var(--serif); font-style: italic; font-size: calc(var(--u)*5); color: var(--bone-dim); margin-top: calc(var(--u)*3); line-height: 1.35; }
`;
