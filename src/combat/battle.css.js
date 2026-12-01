export const BATTLE_CSS = `
.plate { position:absolute; transform: translate(-50%, -100%); min-width: calc(var(--u)*52); pointer-events:none; text-align:center; transition: opacity .3s; }
.plate .nm { font-family: var(--sc); letter-spacing:.12em; font-size: calc(var(--u)*4); color: var(--ivory); text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*2) #000; white-space:nowrap; }
.plate .nm small { color: var(--bronze); margin-left: calc(var(--u)*1.5); }
.plate .np-bar { height: calc(var(--u)*2.4); margin-top: calc(var(--u)*1); }
.plate .np-bar.po { height: calc(var(--u)*1.4); margin-top: calc(var(--u)*.8); }
.np-bar.po > .fill { background: linear-gradient(90deg, #7a6236, var(--gold-hi)); }
.np-bar.po.broken > .fill { background: var(--blood-hi); animation: lowpulse .5s infinite; }
.plate .st, .bossbar .st { display:flex; gap: calc(var(--u)*1.2); justify-content:center; margin-top: calc(var(--u)*1.2); min-height: calc(var(--u)*5); }
.st .s { position:relative; display:grid; place-items:center; width: calc(var(--u)*5.4); height: calc(var(--u)*5.4); background: rgba(8,8,11,.85); box-shadow: inset 0 0 0 1px var(--sc-c, var(--gold-dim)); }
.st .s .ico { font-size: calc(var(--u)*4); color: var(--sc-c, var(--ivory)); }
.st .s b { position:absolute; right: calc(var(--u)*-1); bottom: calc(var(--u)*-1.4); font-family: 'Cinzel', serif; font-size: calc(var(--u)*3); color: var(--ivory); text-shadow: 0 1px 0 #000; }
.plate.dead { opacity:0; }
.plate.guard .nm { color: var(--gold-hi); }
.bossbar { position:absolute; right: calc(var(--u)*10); top: calc(var(--u)*6); width: calc(var(--u)*230); text-align:center; pointer-events:none; }
.bossbar .nm { font-family: var(--deco); font-weight:700; font-size: calc(var(--u)*9); color: var(--ivory); letter-spacing:.06em; text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*6) #000; }
.bossbar .role { font-family: var(--sc); letter-spacing:.3em; font-size: calc(var(--u)*3.6); color: var(--blood-hi); }
.bossbar .np-bar { height: calc(var(--u)*4); margin-top: calc(var(--u)*1.5); }
.bossbar .np-bar.po { height: calc(var(--u)*1.6); margin: calc(var(--u)*1) auto 0; width: 70%; }
.bossbar .ph { display:flex; gap: calc(var(--u)*2); justify-content:center; margin-top: calc(var(--u)*1.5); }
.bossbar .ph i { width: calc(var(--u)*3); height: calc(var(--u)*3); transform: rotate(45deg); box-shadow: inset 0 0 0 1px var(--blood-hi); }
.bossbar .ph i.on { background: var(--blood-hi); }
.intent2 { position:absolute; transform: translate(-50%, -100%); display:flex; gap: calc(var(--u)*2); align-items:center; padding: calc(var(--u)*.8) calc(var(--u)*3) calc(var(--u)*.8) calc(var(--u)*1.2); background: rgba(8,8,11,.9); box-shadow: inset 0 0 0 1px rgba(232,224,204,.22); pointer-events:none; white-space:nowrap; animation: npRise .25s var(--e-out); }
.intent2 .gm { width: calc(var(--u)*6.4); height: calc(var(--u)*6.4); display:grid; place-items:center; position:relative; }
.intent2 .gm::before { content:''; position:absolute; inset: calc(var(--u)*.8); transform: rotate(45deg); background: var(--ic, var(--ivory-2)); }
.intent2 .gm .ico { position:relative; font-size: calc(var(--u)*3.6); color: var(--coal); }
.intent2 .tx { font-family: var(--mono); font-size: calc(var(--u)*4.2); color: var(--ivory); }
.intent2 .tx small { display:block; font-family: var(--sc); letter-spacing:.14em; font-size: calc(var(--u)*3.2); color: var(--ic, var(--bronze)); }
.intent2.letal { --ic: #e0675a; box-shadow: inset 0 0 0 1px #e0675a; } .intent2.barrido { --ic: #6fa8d6; box-shadow: inset 0 0 0 1px #6fa8d6; }
.intent2.reaction { --ic: var(--cyan); } .intent2.corrupt { --ic: #b399d8; }
.intent2.charge, .intent2.guard, .intent2.summon { --ic: var(--gold); } .intent2.normal, .intent2.double { --ic: var(--ivory-2); }
.intent2 .nx { font-family: var(--sc); font-size: calc(var(--u)*3.2); color: #8b826f; margin-left: calc(var(--u)*1); }
.cmdrow { position:absolute; left: calc(var(--u)*168); right: calc(var(--u)*8); bottom: calc(var(--u)*8); }
.cmdrow .title { font-family: var(--sc); letter-spacing:.3em; font-size: calc(var(--u)*3.8); color: var(--bronze); margin: 0 0 calc(var(--u)*1.5) calc(var(--u)*1); }
.cmdlist { list-style:none; margin:0; padding:0; display:flex; flex-wrap:wrap; gap: calc(var(--u)*1.6); }
.cmdlist li { position:relative; display:flex; align-items:center; gap: calc(var(--u)*2); padding: calc(var(--u)*2) calc(var(--u)*4.4) calc(var(--u)*2) calc(var(--u)*3.4); font-family: 'Cinzel', serif; font-weight:600; letter-spacing:.08em; text-transform:uppercase; font-size: calc(var(--u)*4.4); color: var(--ivory-2);
  background: var(--grain), linear-gradient(180deg, #24232a, #121116); clip-path: polygon(calc(var(--u)*2.4) 0, 100% 0, calc(100% - var(--u)*2.4) 100%, 0 100%); box-shadow: inset 0 0 0 1px rgba(201,164,92,.3); cursor: var(--cursor-active); transition: transform .14s var(--e-out), color .12s; }
.cmdlist li .ico { font-size: calc(var(--u)*6); color: var(--bronze); }
.cmdlist li.sel { color: var(--coal); background: linear-gradient(180deg, var(--gold-hi), var(--gold) 60%, var(--bronze)); transform: translateY(calc(var(--u)*-1.5)); }
.cmdlist li.sel .ico { color: var(--coal); }
.cmdlist li.dim { color: #5c574e; } .cmdlist li.dim .ico { color: #4a463f; }
.cmdlist li.hot { box-shadow: inset 0 0 0 1px var(--gold-hi), 0 0 calc(var(--u)*5) rgba(240,216,152,.5); }
.cmdlist li .note { display:none; }
.cmdlist li .cost { font-family: var(--mono); letter-spacing:0; font-size: .8em; color: var(--cyan); }
.cmdlist li.sel .cost { color: #0d3540; }
.bdesc { position:absolute; left: calc(var(--u)*170); right: calc(var(--u)*12); bottom: calc(var(--u)*30); font-size: calc(var(--u)*5.2); color: var(--ivory-2); line-height:1.35; pointer-events:none; text-shadow: 0 0 calc(var(--u)*2) #000, 0 1px 0 #000; }
.bdesc b { color: var(--gold-hi); font-weight: 700; }
.bdesc code { font-family: var(--mono); color: var(--cyan); font-size:.9em; }
.chain { position:absolute; left:50%; bottom: calc(var(--u)*46); transform: translateX(-50%); display:flex; gap: calc(var(--u)*3); align-items:center; pointer-events:none; }
.chain .k { width: calc(var(--u)*10); height: calc(var(--u)*10); display:grid; place-items:center; background: rgba(8,8,11,.85); box-shadow: inset 0 0 0 1px rgba(201,164,92,.3); transform: rotate(45deg); }
.chain .k span { transform: rotate(-45deg); font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*5); color: #6f6758; }
.chain .k.L span { color: var(--ivory); } .chain .k.P span { color: var(--gold-hi); }
.chain .k.L { box-shadow: inset 0 0 0 1px var(--ivory-2); } .chain .k.P { box-shadow: inset 0 0 0 1px var(--gold); }
.chain .k.perfect { background: rgba(240,216,152,.28); }
.chain .fin { margin-left: calc(var(--u)*4); font-family: var(--sc); letter-spacing:.1em; font-size: calc(var(--u)*4.2); color: var(--bronze); text-shadow: 0 1px 0 #000; }
.chain .fin b { color: var(--gold-hi); }
.cue2 { position:absolute; transform: translate(-50%,-50%) rotate(45deg); width: calc(var(--u)*24); height: calc(var(--u)*24); box-shadow: inset 0 0 0 2px var(--cc, var(--ivory)); pointer-events:none; animation: cue2 linear forwards; }
@keyframes cue2 { from { transform: translate(-50%,-50%) rotate(45deg) scale(2.3); opacity:.25; } to { transform: translate(-50%,-50%) rotate(45deg) scale(.55); opacity:1; } }
.cue2.letal { --cc: #e0675a; } .cue2.barrido { --cc: #6fa8d6; } .cue2.atk { --cc: var(--gold-hi); }
.cuekeys { position:absolute; transform: translate(-50%, 0); display:flex; gap: calc(var(--u)*3); pointer-events:none; font-family: var(--sc); letter-spacing:.08em; font-size: calc(var(--u)*4.2); color: var(--ivory); text-shadow: 0 1px 0 #000, 0 0 calc(var(--u)*2) #000; white-space:nowrap; }
.cuekeys span { display:inline-flex; gap: calc(var(--u)*1.4); align-items:center; }
.cuekeys .no { opacity:.3; text-decoration: line-through; }
.cuekeys .warn { color: #ff9a8a; } .cuekeys .warn.b { color: #a8cdea; }
.dmg { position:absolute; transform: translate(-50%, -50%); font-family: 'Cinzel', serif; font-weight:700; font-size: calc(var(--u)*9); color: var(--ivory); text-shadow: 0 0 calc(var(--u)*2) #000, 0 calc(var(--u)*.6) 0 #000; pointer-events:none; animation: dmgUp 1.1s var(--e-out) forwards; white-space:nowrap; z-index: 6; }
.dmg.crit { font-family: var(--deco); color: var(--gold-hi); font-size: calc(var(--u)*13); }
.dmg.weak { color: #ffd27a; } .dmg.resist { color: #8b826f; font-size: calc(var(--u)*7); }
.dmg.heal { color: var(--sage); } .dmg.player { color: #ff8a7a; }
.dmg.miss { font-family: var(--sc); color: var(--cyan); font-size: calc(var(--u)*6.4); letter-spacing: .14em; }
.dmg.status { font-family: var(--sc); font-size: calc(var(--u)*4.6); letter-spacing:.1em; }
.dmg small { display:block; font-family: var(--sc); font-size: .38em; letter-spacing:.3em; text-align:center; }
@keyframes dmgUp { 0% { opacity:0; transform: translate(-50%, -20%) scale(1.6); } 12% { opacity:1; transform: translate(-50%, -50%) scale(1); } 70% { opacity:1; } 100% { opacity:0; transform: translate(-50%, -140%); } }
.banner { position:absolute; left:0; right:0; top: 38%; height: calc(var(--u)*30); display:grid; place-items:center; pointer-events:none; background: linear-gradient(90deg, transparent, rgba(8,8,11,.94) 20%, rgba(8,8,11,.94) 80%, transparent); box-shadow: inset 0 1px 0 rgba(201,164,92,.35), inset 0 -1px 0 rgba(201,164,92,.35); animation: bannerIn 1.25s var(--e-out) forwards; z-index: 8; }
.banner .tx { font-family: var(--deco); font-weight:700; font-size: calc(var(--u)*15); letter-spacing:.12em; color: var(--gold-hi); animation: bannerTx 1.25s var(--e-out) forwards; text-align:center; }
.banner .sub { font-family: var(--sc); letter-spacing:.2em; font-size: calc(var(--u)*4.6); color: var(--ivory-2); text-align:center; margin-top: calc(var(--u)*1); }
.banner.cyan .tx { color: var(--cyan); } .banner.red .tx { color: var(--blood-hi); } .banner.null .tx { color: #c9b3ea; }
@keyframes bannerIn { 0% { clip-path: inset(50% 0 50% 0); } 15% { clip-path: inset(0 0 0 0); } 80% { clip-path: inset(0 0 0 0); opacity:1; } 100% { clip-path: inset(50% 0 50% 0); opacity:0; } }
@keyframes bannerTx { 0% { letter-spacing: .5em; opacity:0; } 20% { letter-spacing:.12em; opacity:1; } 100% { letter-spacing:.1em; } }
.cutin { position:absolute; left:0; right:0; top: 26%; height: 44%; pointer-events:none; z-index: 9; background: linear-gradient(100deg, transparent 4%, rgba(120,32,28,.94) 5%, rgba(40,10,10,.97) 60%, transparent 61%); animation: cutin 1.3s var(--e-out) forwards; display:flex; align-items:center; padding-left: 38%; box-shadow: inset 0 1px 0 var(--gold), inset 0 -1px 0 var(--gold); }
.cutin.fire { background: linear-gradient(100deg, transparent 4%, rgba(150,60,20,.94) 5%, rgba(50,18,8,.97) 60%, transparent 61%); }
.cutin.ice { background: linear-gradient(100deg, transparent 4%, rgba(40,90,130,.94) 5%, rgba(10,25,45,.97) 60%, transparent 61%); }
.cutin.bolt { background: linear-gradient(100deg, transparent 4%, rgba(130,120,30,.94) 5%, rgba(35,32,8,.97) 60%, transparent 61%); }
.cutin.shadow { background: linear-gradient(100deg, transparent 4%, rgba(70,40,110,.94) 5%, rgba(20,10,35,.97) 60%, transparent 61%); }
.cutin .tx { font-family: var(--deco); font-weight:900; font-size: calc(var(--u)*14); letter-spacing:.06em; color: var(--ivory); text-shadow: 0 calc(var(--u)*1) 0 #000; }
.cutin .tx small { display:block; font-family: var(--mono); letter-spacing: 0; font-size: .3em; color: var(--gold-hi); font-weight:400; }
@keyframes cutin { 0% { transform: translateX(-100%) skewX(-10deg); } 18% { transform: translateX(0) skewX(-10deg); } 78% { transform: translateX(2%) skewX(-10deg); opacity:1; } 100% { transform: translateX(110%) skewX(-10deg); opacity:0; } }
.react-tag { position:absolute; transform: translate(-50%, -50%); pointer-events:none; font-family: var(--deco); font-weight:700; font-size: calc(var(--u)*7.6); color: var(--rc, var(--gold-hi)); text-shadow: 0 0 calc(var(--u)*4) rgba(0,0,0,.9), 0 1px 0 #000; animation: reactIn 1.2s var(--e-out) forwards; white-space:nowrap; z-index: 7; }
.react-tag small { display:block; font-family: var(--sc); font-size: .42em; letter-spacing:.2em; color: var(--ivory-2); text-align:center; }
@keyframes reactIn { 0% { opacity:0; transform: translate(-50%, -50%) scale(.6); } 15% { opacity:1; transform: translate(-50%, -60%) scale(1.15); } 30% { transform: translate(-50%, -60%) scale(1); } 80% { opacity:1; } 100% { opacity:0; transform: translate(-50%, -90%); } }
.result { position:absolute; inset:0; z-index:15; display:grid; place-items:center; background: radial-gradient(ellipse, rgba(5,5,8,.6), rgba(5,5,8,.94)); animation: npShow .4s; }
.result .panel { width: calc(var(--u)*240); padding: calc(var(--u)*9) calc(var(--u)*12); text-align:center; animation: npUnfold .4s var(--e-out); }
.result h1 { margin:0; font-family: var(--deco); font-weight:700; letter-spacing:.08em; font-size: calc(var(--u)*17); color: var(--gold-hi); }
.result h1.lose { color: var(--blood-hi); }
.result .sub { font-style: italic; font-size: calc(var(--u)*6); color: var(--ivory-2); }
.result .rank { display:inline-grid; place-items:center; width: calc(var(--u)*22); height: calc(var(--u)*22); margin-top: calc(var(--u)*3); font-family: var(--deco); font-weight:900; font-size: calc(var(--u)*11); color: var(--coal); background: radial-gradient(circle at 40% 35%, #fff3cf, var(--gold) 60%, var(--bronze)); clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); animation: rankIn .6s var(--e-back) .3s both; }
@keyframes rankIn { from { transform: scale(0) rotate(-90deg); } }
.result .rows { margin-top: calc(var(--u)*5); display:grid; grid-template-columns: auto 1fr auto; gap: calc(var(--u)*2) calc(var(--u)*4); text-align:left; align-items:center; font-size: calc(var(--u)*5.4); color: var(--ivory-2); }
.result .rows .ico { color: var(--bronze); font-size: calc(var(--u)*6); }
.result .rows b { font-family: 'Cinzel', serif; font-weight: 700; color: var(--gold-hi); text-align:right; }
.result .lvl { margin-top: calc(var(--u)*5); font-family: 'Cinzel', serif; font-weight:700; letter-spacing:.2em; color: var(--cyan); font-size: calc(var(--u)*6); animation: breathe 1.6s infinite; }
.result .hint { margin-top: calc(var(--u)*6); justify-content:center; }
.result .tips { margin-top: calc(var(--u)*4); font-size: calc(var(--u)*5.4); color: var(--ivory); line-height:1.45; text-align:left; }
.target-mark { position:absolute; transform: translate(-50%, -100%); pointer-events:none; color: var(--gold-hi); font-family: var(--sc); font-size: calc(var(--u)*4.2); letter-spacing:.2em; text-align:center; animation: bob 1s infinite; text-shadow: 0 1px 0 #000; }
.target-mark::after { content:''; display:block; margin: calc(var(--u)*1) auto 0; width: calc(var(--u)*4); height: calc(var(--u)*4); border-right: 2px solid var(--gold); border-bottom: 2px solid var(--gold); transform: rotate(45deg); }
.analysis { position:absolute; right: calc(var(--u)*10); top: calc(var(--u)*28); width: calc(var(--u)*175); padding: calc(var(--u)*6) calc(var(--u)*7); font-family: var(--mono); font-size: calc(var(--u)*4.3); line-height:1.5; animation: npUnfold .25s var(--e-out); z-index: 10; }
.analysis .c { color: #6a7088; } .analysis .k { color: var(--gold); } .analysis .s { color: #9ccf8a; } .analysis .n { color: #f39a6b; }
.analysis .lore { font-family: var(--serif); font-style: italic; font-size: calc(var(--u)*5); color: var(--ivory-2); margin-top: calc(var(--u)*3); line-height: 1.35; }
`;
