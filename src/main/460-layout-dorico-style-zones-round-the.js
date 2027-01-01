/* ---------- Layout (interface thread, 22 Dec 2026): Dorico-style zones round the music ----------
   Panels dock beside the music (wide screens) or below it (portrait tablets, phones) instead of covering it.
   Mode tabs Learn / Practise / Create choose which mode menus the menu bar shows (Dorico shows one mode menu at a time).
   Window menu, music size (zoom, fit), a divider between the instrument and the music, and a tray for running chips.
   window.SCLayout. localStorage sc-layout (settings only). Source /mnt/project-files/strings-coach-design/src/ly.js */
(()=>{try{
const L$=id=>document.getElementById(id),app=document.querySelector('.app'),B=document.body;
if(!app||window.SCLayout||!L$('sctool'))return;
const KEY='sc-layout',MACK=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent),KM=MACK?'⌘⇧':'Ctrl Shift ';
const DEF={v:1,mode:'learn',dock:'auto',w:440,h:.46,big:false,min:false,zoom:'fit',sh:0,all:false,lines:'auto'};
const S=Object.assign({},DEF,(()=>{try{const o=JSON.parse(localStorage.getItem(KEY));return o&&o.v===1?o:{}}catch(_){return{}}})());
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MODES=[['learn','Learn',['Learn']],['practise','Practise',['Practice']],['create','Create',['Workshop','Jam']]];
const MODE_OF=m=>{const x=MODES.find(r=>r[2].includes(m));return x?x[0]:null};
/* ---------- styles ---------- */
const css=`
:root{--ly-w:440px;--ly-h:46dvh;--ly-bar:40px;--ly-sh:184px}
body.ly-r .app{width:calc(100vw - var(--ly-w))}
body.ly-b .app{height:calc(100dvh - var(--ly-h))}
body.ly-r.ly-min .app{width:calc(100vw - 36px)}
body.ly-b.ly-min .app{height:calc(100dvh - var(--ly-bar))}
body.ly-b .stage{min-height:0!important}
body.ly-b.ly-ph .sctabbar,body.ly-b.ly-ph .scstat{display:none!important}
/* upright tablets with a panel below: like phones, the music and the panel share the screen and the instrument view steps aside */
@media(orientation:portrait) and (min-width:601px) and (max-width:1100px){body.ly-b:not(.ly-min) .scmain{display:none!important}body.ly-b:not(.ly-min) .ribbon .score{flex:1 1 auto;height:auto!important;min-height:160px}body.ly-b:not(.ly-min) #lysplit{display:none}}
@media(max-width:600px){body.ly-b.ly-ph:not(.ly-min) .scmain{display:none!important}body.ly-b.ly-ph:not(.ly-min) .ribbon .score{flex:1 1 auto;height:auto!important;min-height:120px}body.ly-b.ly-ph:not(.ly-min) #lysplit{display:none}}
body.ly-r.ly-tight .sclesson{display:none!important}
/* round 12: when a side panel leaves the top bar too narrow for every menu (iPad across with the Looper open), the menus fold into the Menu button as on a phone */
/* round 13b: on touch screens a tapped menu name doesn't keep a "selected" look once its menu is closed (iPad and iPhone keep :hover after a tap) */
@media (hover:none){.scmb:hover:not([aria-expanded=true]){background:none!important}}
/* round 13: the toolbar's More list drops down from its button and stays on screen */
#scdd2{max-width:min(460px,94vw)!important}
#rmorep{z-index:72!important;overflow:auto!important;overscroll-behavior:contain}
/* round 13: menu categories in the phone list fold open one at a time */
/* round 13: the phone list stops above the phone tab bar, so its last rows can be reached */
.scdrawer{bottom:var(--ly-tabh,0px)!important}
.scdrawer details.lycat{border-bottom:0!important;margin:0 0 0 12px}.scdrawer details.lycat>summary{min-height:44px;font-weight:500}.scdrawer details.lycat[open]>summary{color:var(--ink)}
body.ly-hn .scmenus,body.ly-hn .scword{display:none!important}body.ly-hn .scburger{display:inline-flex!important}body.ly-hn .scfind kbd,body.ly-hn .scfind .t{display:none!important}
/* round 12: one line of music at Fit has no reason to scroll up and down */
#score:not(.lywrap):not(.lyzv){overflow-y:hidden!important}
.ly-dk{position:fixed!important;z-index:50!important;margin:0!important;border-radius:0!important;box-shadow:none!important;max-height:none!important;min-height:0!important;transform:none!important;overflow:auto!important;overscroll-behavior:contain;background:var(--card)!important;box-sizing:border-box!important}
body.ly-r .ly-dk{left:auto!important;right:0!important;top:var(--ly-bar)!important;bottom:0!important;width:var(--ly-w)!important;height:auto!important;border:0!important;border-left:1px solid var(--line)!important;padding:0 14px 18px!important}
body.ly-b .ly-dk{left:0!important;right:0!important;top:auto!important;bottom:0!important;width:auto!important;height:calc(var(--ly-h) - var(--ly-bar))!important;border:0!important;padding:0 12px 16px!important}
.ly-dk.ly-bg,body.ly-min .ly-dk{display:none!important}
#scdlg.ly-dk .dh{padding-top:12px}#scdlg.ly-dk label input[type=range]{flex:0 0 auto;width:100%}#scdlg.ly-dk table{font-size:13.5px}
body.ly-r .ly-dk .comm,body.ly-r #tgpanel.ly-dk .tgfix li,body.ly-r .ly-dk .wsgrid2,body.ly-r .ly-dk .plrow{grid-template-columns:1fr!important}
#lybar{position:fixed;z-index:51;display:none;align-items:center;gap:4px;background:var(--stage);box-sizing:border-box;padding:0 6px;font-size:14px}
body.ly-on #lybar{display:flex}
body.ly-r #lybar{top:0;right:0;width:var(--ly-w);height:var(--ly-bar);border-left:1px solid var(--line);border-bottom:1px solid var(--line)}
body.ly-b #lybar{left:0;right:0;bottom:calc(var(--ly-h) - var(--ly-bar));height:var(--ly-bar);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
body.ly-r.ly-min #lybar{width:36px;height:auto;bottom:0;flex-direction:column;padding:6px 2px;border-bottom:0}
body.ly-b.ly-min #lybar{bottom:0}
#lybar .lytabs{display:flex;gap:2px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}
#lybar .lytabs::-webkit-scrollbar{display:none}
#lybar button{min-height:30px;height:30px;padding:0 10px;border:1px solid transparent;border-radius:7px;background:none;font-size:13.5px;font-weight:500;white-space:nowrap;color:var(--mute)}
#lybar button:hover{background:var(--card);border-color:var(--line)}
#lybar .lytab[aria-selected=true]{background:var(--card);color:var(--ink);border-color:var(--line);font-weight:600}
#lybar .lyico{padding:0 8px;font-size:15px;color:var(--ink)}
body.ly-r.ly-min #lybar .lytabs{flex-direction:column;overflow:hidden;flex:1}
body.ly-r.ly-min #lybar .lytab{writing-mode:vertical-rl;height:auto;min-height:0;padding:10px 4px;max-height:40dvh;overflow:hidden;text-overflow:ellipsis}
body.ly-r.ly-min #lybar .lybig{display:none}
#lygrip{position:fixed;z-index:52;display:none;touch-action:none}
body.ly-on:not(.ly-min) #lygrip{display:block}
body.ly-r #lygrip{top:0;bottom:0;right:calc(var(--ly-w) - 5px);width:10px;cursor:col-resize}
body.ly-b #lygrip{left:0;right:0;bottom:calc(var(--ly-h) - 6px);height:12px;cursor:row-resize}
#lygrip:hover,#lygrip.on{background:linear-gradient(var(--acc),var(--acc)) center/2px 100% no-repeat}
body.ly-b #lygrip:hover,body.ly-b #lygrip.on{background:linear-gradient(var(--acc),var(--acc)) center/100% 2px no-repeat}
#lymodes{display:flex;flex:none;gap:2px;margin:0 6px 0 4px;padding:2px;border:1px solid var(--line);border-radius:9px;background:var(--bg)}
#lymodes button{min-height:30px;height:30px;padding:0 12px;border:0;border-radius:7px;background:none;font-size:14px;font-weight:500;color:var(--mute)}
#lymodes button[aria-pressed=true]{background:var(--card);color:var(--ink);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.lyzb{flex:none;min-height:34px;height:34px;min-width:34px;padding:0 8px;border:0;background:none;color:var(--mute);font-size:16px;border-radius:7px}
.lyzb[aria-pressed=true]{color:var(--ink);background:var(--stage)}
.lyzb:disabled{opacity:.35}
.lyzb .n{font-size:11px;font-weight:700;margin-left:2px}
#lyquick{display:flex;flex:none;gap:4px;align-items:center;padding:0 6px;border-left:1px solid var(--line)}
#lyquick button{min-height:32px;height:32px;padding:0 10px;font-size:13.5px;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-weight:500;white-space:nowrap}
#sctool{container-type:inline-size;container-name:lytool}
@container lytool (max-width:1060px){#lyquick{display:none}}
@container lytool (max-width:700px){#lymodes button{padding:0 8px}}
@media(max-width:820px){#lymodes,#lyquick,.lyzb.zl{display:none}}
#lysplit{flex:none;height:9px;margin:-4px 0 -5px;position:relative;z-index:3;cursor:row-resize;touch-action:none}
#lysplit::after{content:'';position:absolute;left:50%;top:3px;width:44px;height:3px;margin-left:-22px;border-radius:2px;background:var(--line)}
#lysplit:hover::after,#lysplit.on::after,#lysplit:focus-visible::after{background:var(--acc);width:72px;margin-left:-36px}
body.ly-sh .ribbon .score{height:calc(var(--ly-sh) + var(--ly-wave,0px))!important}
@media(orientation:portrait) and (min-width:600px) and (min-height:900px){body:not(.ly-sh):not(.ly-b) .ribbon .score{height:calc(clamp(150px,24dvh,290px) + var(--ly-wave,0px))!important}}
@media(orientation:landscape) and (min-width:1000px) and (min-height:640px){body:not(.ly-sh):not(.ly-b) .ribbon .score{height:calc(clamp(220px,42dvh - 50px,440px) + var(--ly-wave,0px))!important}}
#score.lyzv{overflow-y:auto!important}
#score.lywrap{overflow-y:auto!important;overflow-x:hidden!important}
/* ---------- touch screens (iPad, phones): fingers need 44 px, boxes 16 px text so iOS doesn't zoom, handles you can see ---------- */
@media (pointer:coarse){
 button,a,input,select,label,summary,[role=button],[role=tab]{touch-action:manipulation!important;-webkit-tap-highlight-color:transparent!important}
 button,select,summary,[role=button],[role=tab],input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]){min-height:44px!important}
 button,[role=button],[role=tab]{min-width:44px!important}
 input,select,textarea{font-size:16px!important}
 input[type=checkbox],input[type=radio]{width:22px!important;height:22px!important;flex:none!important}
 input[type=range]{min-height:40px!important}
 .stage .lyvt button,.stage [role=tablist] button{min-height:44px!important}
 #scstat{min-height:52px!important}
 #lyzoom button,#lyview button{height:40px!important;min-height:40px!important;min-width:44px!important;font-size:14px!important;padding:0 10px!important}
 #lyzoom .zl{min-width:84px!important}
 #lysplit{height:24px!important;margin:-10px 0 -10px!important}
 #lysplit::after{top:9px!important;height:6px!important;width:64px!important;margin-left:-32px!important;border-radius:3px!important;background:var(--mute)!important;opacity:.55!important}
 body.ly-r #lygrip{width:28px!important;right:calc(var(--ly-w) - 14px)!important}
 body.ly-b #lygrip{height:28px!important;bottom:calc(var(--ly-h) - 14px)!important}
 body.ly-r #lygrip::after,body.ly-b #lygrip::after{content:''!important;position:absolute!important;left:50%!important;top:50%!important;border-radius:3px!important;background:var(--mute)!important;opacity:.55!important}
 body.ly-r #lygrip::after{width:6px!important;height:64px!important;margin:-32px 0 0 -3px!important}
 body.ly-b #lygrip::after{width:64px!important;height:6px!important;margin:-3px 0 0 -32px!important}
 #lybar .lytab,#lybar button{min-height:40px!important}
 .scdd .scit{min-height:44px!important}
 .fpop .eopt button,.fpop .ehead button{min-height:44px!important;min-width:44px!important}
 .scword{min-height:0!important;min-width:0!important}
}
#lyview{display:inline-flex;margin-right:8px;border:1px solid var(--line);border-radius:6px;overflow:hidden;flex:none}
#lyview button{min-height:22px;height:22px;padding:0 8px;border:0;border-radius:0;background:var(--bg);font-size:12.5px;line-height:1;color:var(--mute)}
#lyview button+button{border-left:1px solid var(--line)}
#lyview button[aria-pressed=true]{background:var(--ink);color:var(--card)}
@media(max-width:600px){#lyview{display:none}}
.scdd .scit.sub,.scdrawer .scit.sub{font:400 14.5px/1.3 Inter,system-ui,sans-serif;color:var(--ink);margin:0}
#scbar{container-type:inline-size;container-name:lybar}
@container lybar (max-width:1120px){.scfind kbd{display:none}}
@container lybar (max-width:1020px){.scfind .t{display:none}}
body.ly-short .stage .pres,body.ly-short .stage .hint{display:none!important}
#lyzoom{display:inline-flex;align-items:center;gap:2px;flex:none}
#lyzoom button{min-height:22px;height:22px;padding:0 7px;border:1px solid var(--line);border-radius:6px;background:var(--bg);font-size:12.5px;line-height:1;color:var(--ink)}
#lyzoom .zl{min-width:72px}
#lytray{position:absolute;z-index:6;right:12px;top:60px;bottom:12px;justify-content:flex-start;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none;max-width:calc(100% - 24px)}
#lytray>*{pointer-events:auto;position:static!important;inset:auto!important;transform:none!important}
#lytray>*:not(#lyfing){flex:none}
#lyfing{display:flex;flex-direction:column;min-height:0;flex:0 1 auto;max-width:100%}
#lyfing:empty{display:none}
#lyfing .fpop{position:static!important;inset:auto!important;width:min(340px,calc(100vw - 40px));max-height:none;min-height:0;flex:0 1 auto;overflow:auto;box-shadow:0 6px 20px rgba(0,0,0,.12)}
.ly-dk .jmf{max-width:100%;min-width:0}.ly-dk .jmf select,.ly-dk .jmf input:not([type=range]):not([type=checkbox]){max-width:100%}
@media(max-width:700px){.stage .now{top:12px!important;bottom:auto!important;max-width:calc(100% - 240px)!important}}
@media(max-width:480px){#scrailtf>button:first-child,#scrailtf>.bpm+button{display:none}#scrailtf>[data-rk=metro]{font-size:0;min-width:48px;justify-content:center;gap:0}#scrailtf>[data-rk=metro] .mtsig{display:none}#scrailtf>[data-rk=metro] .mtbox{flex:none;width:15px;margin-right:6px}#scrailtf>[data-rk=metro]::after{content:'♩';font-size:19px;line-height:1}}
.plbar.now{position:static;left:auto;top:auto;max-width:none;background:none;border:0;border-radius:0;padding:0;pointer-events:auto}
#stage>#ixline{position:absolute!important;left:auto!important;right:10px!important;bottom:34px!important;top:auto!important;width:min(420px,calc(100% - 20px))!important;z-index:6!important}
@media(max-height:560px){#stage>#ixline canvas{height:70px!important}}
/* ---------- one look across panels (round 8): every panel gets the same header bar, close button, tabs, buttons and headings ---------- */
:is(aside.cpanel,#drawer,#scdlg) :is(.cphead,.dh,.dhead){position:sticky!important;top:0!important;z-index:3!important;background:var(--card)!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:flex-start!important;gap:8px 10px!important;padding:10px 0!important;margin:0 0 14px!important;border:0!important;border-bottom:1px solid var(--line)!important;min-height:58px;box-sizing:border-box}
:is(aside.cpanel,#drawer,#scdlg) :is(.cphead,.dh,.dhead)>:is(h2,.lyhd){flex:1 1 auto!important;min-width:0;margin:0!important;padding:0!important;font:650 16px/1.25 Inter,system-ui,sans-serif!important;letter-spacing:0!important;color:var(--ink)!important;text-transform:none!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;order:0}
:is(aside.cpanel,#drawer,#scdlg) :is(.cphead,.dh,.dhead)>:is(.seg,.tgnav,.ltnav,nav,[role=tablist]){order:3!important;flex:1 1 100%!important;margin:0!important;padding:0!important}
:is(aside.cpanel,#drawer,#scdlg) :is(.cphead button[id$="X"],.cphead button[id$="x"],.cphead [data-ixclose],#drawerX,.cphead button[aria-label^="Close"],#scdlgX){order:2!important;flex:none!important;margin:0 0 0 auto!important;width:40px!important;height:40px!important;min-width:40px;min-height:40px;padding:0!important;border:1px solid transparent!important;border-radius:8px!important;background:transparent!important;color:var(--mute)!important;font:400 19px/1 Inter,system-ui,sans-serif!important;box-shadow:none!important;display:inline-flex!important;align-items:center;justify-content:center}
:is(aside.cpanel,#drawer,#scdlg) :is(.cphead button[id$="X"],.cphead button[id$="x"],.cphead [data-ixclose],#drawerX,.cphead button[aria-label^="Close"],#scdlgX):hover{background:var(--stage)!important;color:var(--ink)!important}
/* tabs and choice rows: separate chips that wrap cleanly, the chosen one filled */
:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs){display:flex!important;flex-wrap:wrap!important;gap:6px!important;border:0!important;border-radius:0!important;overflow:visible!important;background:none!important;width:auto}
:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs)>button,#ltpanel .lthome{width:auto!important;min-height:36px;margin:0!important;padding:0 12px!important;border:1px solid var(--line)!important;border-radius:8px!important;background:var(--card)!important;color:var(--ink)!important;font:500 14px/1.2 Inter,system-ui,sans-serif!important;box-shadow:none!important}
:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs)>button:hover,#ltpanel .lthome:hover{background:var(--stage)!important}
:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs)>button[aria-pressed=true],:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs)>button[aria-selected=true],#ltpanel .lthome[aria-pressed=true],#arpanel .argr button[aria-pressed=true],#mspanel .msrow>button[aria-pressed=true],#ixplayp .ixchips>button[aria-pressed=true],#arpanel button[data-arshow][aria-pressed=true]{background:var(--ink)!important;color:var(--card)!important;border-color:var(--ink)!important}
#arpanel .argr button,#arpanel button[data-arshow]{border-radius:8px!important}
#tgpanel .tgnav{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:6px!important}
#ltpanel .ltnav{display:flex!important;flex-wrap:wrap!important;gap:6px!important;align-items:center!important}
#ltpanel .ltnav .ltgrp{flex:1 1 100%;margin:4px 0 0!important}
/* the main action in a panel is always the red button; other buttons stay plain */
:is(aside.cpanel,#drawer,#scdlg) button.primary,#mspanel .msgo{background:var(--acc)!important;color:var(--acc-ink)!important;border-color:var(--acc)!important}
/* headings inside a panel */
:is(aside.cpanel,#drawer,#scdlg) h2:not(:is(.cphead,.dh,.dhead)>h2){font:600 20px/1.25 Spectral,Georgia,serif!important;margin:6px 0 8px!important;color:var(--ink)}
:is(aside.cpanel,#drawer,#scdlg) h3{font:600 15px/1.3 Inter,system-ui,sans-serif!important;margin:18px 0 6px!important}
:is(aside.cpanel,#drawer,#scdlg) h4:not(.sh){font:600 14px/1.3 Inter,system-ui,sans-serif!important;margin:14px 0 4px!important}
/* phones: tab rows stay on one line and slide sideways, so the panel's content starts higher up */
@media(max-width:600px){:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs){flex-wrap:nowrap!important;overflow-x:auto!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px!important}:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs)::-webkit-scrollbar{display:none}:is(aside.cpanel,#drawer,#scdlg) :is(.seg,.sctabs,.mstabs)>button{flex:none!important;white-space:nowrap!important}:is(aside.cpanel,#drawer,#scdlg) :is(.cphead,.dh,.dhead){min-height:52px;padding:6px 0!important;margin-bottom:10px!important}}
/* round 9: a panel's header can be swiped away on touch screens (down when below the music, right when beside it) */
body.ly-b .ly-dk :is(.cphead,.dh,.dhead){touch-action:pan-x}
body.ly-b .ly-dk :is(.cphead,.dh,.dhead) :is(button,.seg,.sctabs,.mstabs,[role=tab],.lyhd,h2){touch-action:pan-x!important}
body.ly-r .ly-dk :is(.cphead,.dh,.dhead),body.ly-r .ly-dk :is(.cphead,.dh,.dhead) :is(button,.seg,[role=tab],.lyhd,h2){touch-action:pan-y!important}
/* round 10: Practice and progress shows one row of views; the old section row and sub-rows are hidden */
#cpanel.lyflat #cptabs,#cpanel.lyflat #cpbody .psub{display:none!important}
#cpanel #lycpnav{flex-wrap:nowrap!important;overflow:hidden!important;padding-bottom:0!important}
#cpanel #lycpnav>button{flex:none!important;white-space:nowrap!important;padding:0 10px!important}
#cpanel #lycpnav>button[hidden]{display:none!important}
#cpanel #lycpnav>.lycpmore{margin-left:auto!important;color:var(--mute)!important}
#cpanel #lycpnav>.lycpmore[aria-expanded=true]{background:var(--stage)!important;color:var(--ink)!important}
#lycpmenu,#lyrowmenu{position:fixed;z-index:80;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;padding:6px;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 10px 28px rgba(0,0,0,.18)}
#lycpmenu[hidden],#lyrowmenu[hidden]{display:none!important}
#lycpmenu button,#lyrowmenu button{display:block;width:100%;text-align:left;min-height:40px;padding:0 12px;border:0;border-radius:6px;background:none;color:var(--ink);font:500 14px/1.2 Inter,system-ui,sans-serif}
#lycpmenu button:hover,#lycpmenu button:focus-visible,#lyrowmenu button:hover,#lyrowmenu button:focus-visible{background:var(--stage)}
#lyrowmenu .lyrmh{font:500 11px/1 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);padding:10px 12px 4px}
#lyrowmenu button[aria-current=true]{font-weight:650}
/* round 11: Learning tools and Technique guides get one row too (the open tab and instrument always stay in it) */
#ltpanel .ltnav,#tgpanel .tgnav{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;overflow:hidden!important;align-items:center!important;gap:6px!important}
#ltpanel .ltnav .seg,#tgpanel .tgnav .seg{display:contents!important}
#ltpanel .ltnav .ltgrp{display:none!important}
#ltpanel .ltnav button,#tgpanel .tgnav button{flex:none!important;white-space:nowrap!important;padding:0 10px!important}
.lyof{display:none!important}
.lyrmore{margin-left:auto!important;color:var(--mute)!important;width:auto!important;min-height:36px;padding:0 10px!important;border:1px solid var(--line)!important;border-radius:8px!important;background:var(--card)!important;font:500 14px/1.2 Inter,system-ui,sans-serif!important}
.lyrmore[aria-expanded=true]{background:var(--stage)!important;color:var(--ink)!important}
@media not all and (pointer:coarse){#ltpanel .ltnav>.lyrmore,#tgpanel .tgnav>.lyrmore{min-height:36px!important;height:36px!important}}
/* the header no longer needs its own close-button outline in the Looper */
#ixloopp .cphead [data-ixclose]{border-width:1px!important}
`;
document.head.insertAdjacentHTML('beforeend',`<style id="lycss">${css}</style>`);
/* ---------- panels and zones ---------- */
B.insertAdjacentHTML('beforeend',`<div id="lybar" role="toolbar" aria-label="Open panels"><div class="lytabs" role="tablist" aria-label="Open panels"></div><button type="button" class="lyico lybig" data-ly="big" data-help="Panel size|Make the panel bigger or smaller. You can also drag its edge."></button><button type="button" class="lyico lymin" data-ly="min" data-help="Tuck the panels away|Hides the panels at the side so the music has all the room. Nothing closes: press again to bring them back."></button></div><div id="lygrip" role="separator" aria-label="Drag to resize the panel" tabindex="-1"></div>`);
const bar=L$('lybar'),grip=L$('lygrip');
let ORDER=[],ACTIVE=null,SIDE='r',lastSig='';
/* settings, shortcuts and About (the #scdlg window) dock like any panel; Find a function stays a pop-up, like Dorico's jump bar */
const panels=()=>[...document.querySelectorAll('aside.cpanel,#drawer,#scdlg')];
const titleOf=p=>{const h=p.querySelector('.cphead .lyhd,.cphead h2,h2');let t=(p.getAttribute('aria-label')||'').trim();if(!t||t==='Coach')t=h?h.textContent.trim():t;if(p.id==='drawer')t='Open music';return t.replace(/\s+/g,' ').slice(0,40)||'Panel'};
const closeOf=p=>p.querySelector('.cphead button[id$="X"],.cphead button[id$="x"],.cphead [data-ixclose],#drawerX,.cphead button[aria-label^="Close"],#scdlgX');
/* panels whose header holds only tabs get a plain title, so every panel's header reads the same */
const HEADNAME={cpanel:'Practice and progress',wspanel:'Workshop'};
function headTitle(p){const x=closeOf(p);if(x&&!x.hasAttribute('aria-keyshortcuts')){x.setAttribute('aria-keyshortcuts','Escape');if(!x.title)x.title='Close (Esc)'}const h=p.querySelector(':scope>.cphead');if(!h||h.querySelector(':scope>h2,:scope>.lyhd'))return;const n=HEADNAME[p.id]||(p.getAttribute('aria-label')||'').trim();if(!n)return;h.insertAdjacentHTML('afterbegin',`<div class="lyhd" role="heading" aria-level="2">${esc(n)}</div>`)}
/* ---------- round 9: Esc and a swipe close the panel in front ---------- */
const shown=e=>{if(!e||e.closest('[hidden]'))return false;const c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'};
/* things that sit above the panels keep Esc for themselves: menus, Find, the phone menu list, the start screen, help, the fingering editor, the tempo pop-up */
function escLayer(){for(const id of ['scdd','scdd2','scip','scpal','scdrawer','schome','schtour','schmbar','schtip','fingPop','scrailtp','lycpmenu'])if(shown(L$(id)))return true;
 /* the Jam room waiting for a pedal key keeps Esc to cancel that */
 const jm=L$('jmpanel');if(jm&&!jm.hidden&&/Press the pedal or key for/.test(jm.textContent))return true;
 return !!document.querySelector('details.menu[open]')}
function closePanel(p){if(!p||p.hidden)return false;const b=closeOf(p);if(b)b.click();else p.hidden=true;return true}
function focusNext(){setTimeout(()=>{sync();const n=ACTIVE;if(n&&!n.hidden&&!S.min){const f=closeOf(n);if(f&&f.focus)f.focus({preventScroll:true})}},40)}
function closeFront(){sync();const p=ACTIVE;if(!p||p.hidden)return false;closePanel(p);focusNext();return true}
window.__lyEsc=e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 if(shown(L$('lycpmenu'))){e.preventDefault();e.stopImmediatePropagation();cpMenu(false);return}
 if(shown(L$('lyrowmenu'))){e.preventDefault();e.stopImmediatePropagation();rowMenu(null);return}
 if(shown(L$('rmorep'))){e.preventDefault();e.stopImmediatePropagation();rmoreClose(true);return}
 if(escLayer())return;
 if(!panels().some(p=>!p.hidden))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(S.min&&S.dock!=='float')return; /* tucked away: Esc doesn't close what you can't see */
 closeFront()};
if(!window.__lyEscHook)addEventListener('keydown',e=>{if(e.key==='Escape')window.__lyEsc(e)},true);
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||!e.isPrimary)return;
 const h=e.target.closest&&e.target.closest('.ly-dk>.cphead,.ly-dk>.dh,.ly-dk>.dhead,.ly-dk :is(.cphead,.dh,.dhead)');if(!h)return;
 const p=h.closest('.ly-dk');if(!p||p.classList.contains('ly-bg')||!B.classList.contains('ly-on'))return;
 const side=SIDE,sx=e.clientX,sy=e.clientY,t0=e.timeStamp;let mv=false,d=0;
 const clear=()=>{for(const k of ['transform','opacity','transition'])p.style.removeProperty(k)};
 const end=()=>{document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',cancel,true)};
 const move=ev=>{if(ev.pointerId!==e.pointerId)return;const dx=ev.clientX-sx,dy=ev.clientY-sy,a=side==='b'?dy:dx,o=side==='b'?dx:dy;
  if(!mv){if(a>12&&a>Math.abs(o)*1.3){mv=true;try{h.setPointerCapture(e.pointerId)}catch(_){}}else{if(Math.abs(o)>12||a<-12)end();return}}
  d=Math.max(0,a);p.style.setProperty('transition','none','important');p.style.setProperty('transform',side==='b'?`translateY(${d}px)`:`translateX(${d}px)`,'important');p.style.setProperty('opacity',String(Math.max(.45,1-d/420)),'important');
  if(ev.cancelable)ev.preventDefault()};
 const cancel=ev=>{if(ev.pointerId!==e.pointerId)return;end();if(mv)clear()};
 const up=ev=>{if(ev.pointerId!==e.pointerId)return;end();if(!mv)return;
  const lim=Math.min(110,(side==='b'?p.clientHeight:p.clientWidth)*.25),flick=d>45&&ev.timeStamp-t0<280;
  if(d>=lim||flick){clear();closePanel(p);focusNext()}
  else{p.style.setProperty('transition','transform .16s ease-out,opacity .16s','important');p.style.setProperty('transform','none','important');p.style.setProperty('opacity','1','important');setTimeout(clear,220)}
  /* the tap the browser sends after a drag must not press whatever the finger ended on (only real taps after this) */
  const eat=c=>{if(!c.isTrusted)return;c.stopPropagation();c.preventDefault()};document.addEventListener('click',eat,true);setTimeout(()=>document.removeEventListener('click',eat,true),350)};
 document.addEventListener('pointermove',move,{capture:true,passive:false});document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',cancel,true)
},true);
/* ---------- round 10: one row of views in Practice and progress (was a row of sections plus a row inside each).
   The row never wraps: views that don't fit go under "More", and the open view always stays in the row. ---------- */
let CPV=[],cpSig='';
const CPSHORT={today:'Today',plan:'Plan',log:'Log',goals:'Goals',notes:'Notes',tech:'Technique',summary:'Summary',analysis:'Last take',takes:'Compare',teacher:'Teacher'};
function cpViews(){if(typeof CP==='undefined'||typeof PSUB==='undefined')return null;
 const V=[],T=typeof isT==='function'&&isT(),ps=Object.entries(PSUB),add=(t,s,full)=>V.push({t,s,full,l:CPSHORT[s||t]||full});
 /* most-used first, so they stay in the row on narrow panels: today's routine, the last take, comparing takes, then the rest of Practice */
 ps.filter(([k])=>k==='today').forEach(([k,v])=>add('practice',k,v));
 add('analysis',null,'Analysis of the last take');add('takes',null,'Takes and compare');
 ps.filter(([k])=>k!=='today'&&k!=='summary').forEach(([k,v])=>add('practice',k,v));
 ps.filter(([k])=>k==='summary').forEach(([k,v])=>add('practice',k,v));
 if(T&&typeof TSUB!=='undefined')Object.entries(TSUB).forEach(([k,v])=>add('teacher',k,v));else add('teacher',null,'Teacher');
 return V}
const cpOn=v=>v.t===CP.tab&&(v.s==null||v.s===(CP.sub||(v.t==='practice'?'today':'students')));
function cpMenu(open){const m=L$('lycpmenu'),b=L$('lycpmore');if(!m||!b)return;m.hidden=!open;b.setAttribute('aria-expanded',String(!!open));if(!open)return;placeMenu(m,b)}
/* a More list is fixed to the window, so a panel's own scrolling can't cut it off; it opens down, or up when there's more room above */
function placeMenu(m,b){
 const r=b.getBoundingClientRect(),dn=innerHeight-r.bottom-8,up=r.top-8,W=Math.min(260,innerWidth-16);
 m.style.width=W+'px';m.style.left=Math.max(8,Math.min(r.right-W,innerWidth-W-8))+'px';
 if(dn>=Math.min(m.scrollHeight,240)||dn>=up){m.style.top=(r.bottom+4)+'px';m.style.bottom='auto';m.style.maxHeight=Math.max(120,dn)+'px'}
 else{m.style.top='auto';m.style.bottom=(innerHeight-r.top+4)+'px';m.style.maxHeight=Math.max(120,up)+'px'}
 const f=m.querySelector('button');if(f)f.focus({preventScroll:true})}
function cpFit(){const n=L$('lycpnav');if(!n||!n.isConnected)return;const bs=[...n.querySelectorAll(':scope>[data-cpv]')],more=L$('lycpmore'),m=L$('lycpmenu');if(!more||!m)return;
 bs.forEach(b=>b.hidden=false);more.hidden=true;const W=n.clientWidth;if(!W)return;n._fw=W;const gap=6,w=bs.map(b=>b.offsetWidth);
 if(w.reduce((a,x)=>a+x+gap,-gap)<=W+1){if(m._h!==''){m.innerHTML='';m._h=''}cpMenu(false);return}
 more.hidden=false;const mw=more.offsetWidth+gap,sel=bs.findIndex(b=>b.getAttribute('aria-selected')==='true');
 const keep=new Set();let used=mw;if(sel>=0){keep.add(sel);used+=w[sel]+gap}
 bs.forEach((b,i)=>{if(i===sel)return;if(used+w[i]+gap<=W+1){keep.add(i);used+=w[i]+gap}else used=1e9});
 const hid=[];bs.forEach((b,i)=>{b.hidden=!keep.has(i);if(b.hidden)hid.push(b)});
 const mh=hid.map(b=>`<button type="button" role="menuitem" data-cpv="${b.dataset.cpv}">${esc(CPV[+b.dataset.cpv].full)}</button>`).join('');if(m._h!==mh){m.innerHTML=mh;m._h=mh}}
function cpNav(){const p=L$('cpanel');if(!p||p.hidden||p.classList.contains('ly-bg')){cpMenu(false);return}const h=p.querySelector(':scope>.cphead'),V=cpViews();if(!h||!V)return;
 p.classList.add('lyflat');const sig=V.map(v=>v.l+(cpOn(v)?'*':'')).join('|');let n=L$('lycpnav');if(n&&sig===cpSig){if(n.clientWidth!==n._fw)cpFit();return}
 const fi=n&&n.contains(document.activeElement)&&document.activeElement.dataset.cpv!=null?+document.activeElement.dataset.cpv:-1;CPV=V;cpSig=sig;
 const x=V.map((v,i)=>{const on=cpOn(v);return `<button type="button" role="tab" data-cpv="${i}" aria-selected="${on}" aria-pressed="${on}" tabindex="${on?0:-1}"${v.l!==v.full?` title="${esc(v.full)}" aria-label="${esc(v.full)}"`:''}>${esc(v.l)}</button>`}).join('')
  +'<button type="button" id="lycpmore" class="lycpmore" aria-haspopup="menu" aria-expanded="false" aria-controls="lycpmenu" hidden>More ▾</button>';
 if(!n){h.insertAdjacentHTML('beforeend','<div class="seg" id="lycpnav" role="tablist" aria-label="Practice and progress views"></div>');n=L$('lycpnav');
  /* the More list lives on the page itself, so it shows above the panel tabs and the music */
  if(!L$('lycpmenu'))B.insertAdjacentHTML('beforeend','<div id="lycpmenu" role="menu" aria-label="More views" hidden></div>');
  if(window.ResizeObserver)new ResizeObserver(()=>cpFit()).observe(n);else addEventListener('resize',cpFit);p.addEventListener('scroll',()=>cpMenu(false),{passive:true});addEventListener('resize',()=>cpMenu(false))}
 n.innerHTML=x;cpFit();
 if(fi>=0){const b=n.querySelector(`:scope>[data-cpv="${fi}"]`);if(b&&!b.hidden)b.focus({preventScroll:true})}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#lycpnav,#lycpmenu');
 if(!t){if(L$('lycpmenu')&&!L$('lycpmenu').hidden)cpMenu(false);return}
 if(e.target.closest('#lycpmore')){cpMenu(L$('lycpmenu').hidden);return}
 const b=e.target.closest('[data-cpv]');if(!b)return;const v=CPV[+b.dataset.cpv];if(!v||typeof CP==='undefined')return;const k=b.dataset.cpv;
 cpMenu(false);CP.tab=v.t;CP.sub=v.s;try{drawPanel()}catch(err){console.error(err)}cpNav();const nb=L$('lycpnav')&&L$('lycpnav').querySelector(`:scope>[data-cpv="${k}"]`);if(nb&&!nb.hidden)nb.focus({preventScroll:true})});
addEventListener('keydown',e=>{const inMenu=e.target.closest&&e.target.closest('#lycpmenu');
 if(inMenu){const all=[...L$('lycpmenu').querySelectorAll('button')],i=all.indexOf(e.target);
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cpMenu(false);L$('lycpmore').focus();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();all[(i+(e.key==='ArrowDown'?1:-1)+all.length)%all.length].focus()}return}
 const b=e.target.closest&&e.target.closest('#lycpnav>button');if(!b||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 const all=[...L$('lycpnav').querySelectorAll(':scope>button')].filter(x=>!x.hidden),i=all.indexOf(b),j=e.key==='Home'?0:e.key==='End'?all.length-1:(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;
 e.preventDefault();e.stopImmediatePropagation();all[j].focus()},true);
{const cb=L$('cpbody');if(cb)new MutationObserver(()=>cpNav()).observe(cb,{childList:true})}
/* ---------- round 11: one row with More for Learning tools and Technique guides ---------- */
const ROWS={
 ltpanel:{nav:'#ltpanel .ltnav',items:n=>[...n.querySelectorAll('button[data-lt]')],head:b=>{const g=b.closest('.seg'),h=g&&g.previousElementSibling;return h&&h.classList.contains('ltgrp')?h.textContent.trim():''}},
 tgpanel:{nav:'#tgpanel .tgnav',items:n=>[...n.querySelectorAll('#tgtabs>button:not([hidden]),#tginst>button')],head:b=>b.closest('#tginst')?'Instrument':'Guide'}};
let RMI=[],RMOPEN=null;
function rowFit(id){const c=ROWS[id],p=L$(id);if(!c||!p||p.hidden||p.classList.contains('ly-bg'))return;const n=document.querySelector(c.nav);if(!n)return;
 if(!n._ly){n._ly=1;n.insertAdjacentHTML('beforeend',`<button type="button" class="lyrmore lyof" data-rmore="${id}" aria-haspopup="menu" aria-expanded="false" aria-controls="lyrowmenu">More ▾</button>`);
  if(window.ResizeObserver)new ResizeObserver(()=>rowFit(id)).observe(n);
  new MutationObserver(()=>requestAnimationFrame(()=>rowFit(id))).observe(n,{subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']});
  p.addEventListener('scroll',()=>{if(RMOPEN===id)rowMenu(null)},{passive:true});
  if(!L$('lyrowmenu'))B.insertAdjacentHTML('beforeend','<div id="lyrowmenu" role="menu" aria-label="More" hidden></div>')}
 const more=n.querySelector('.lyrmore'),its=c.items(n);if(more.parentElement!==n||more!==n.lastElementChild)n.appendChild(more);
 its.forEach(b=>b.classList.remove('lyof'));more.classList.add('lyof');n._hid=[];const W=n.clientWidth;if(!W)return;
 const gap=6,w=its.map(b=>b.offsetWidth);if(w.reduce((a,x)=>a+x+gap,-gap)<=W+1){if(RMOPEN===id)rowMenu(null);return}
 more.classList.remove('lyof');let used=more.offsetWidth+gap;const keep=new Set();
 its.forEach((b,i)=>{if(b.getAttribute('aria-pressed')==='true'){keep.add(i);used+=w[i]+gap}});
 its.forEach((b,i)=>{if(keep.has(i))return;if(used+w[i]+gap<=W+1){keep.add(i);used+=w[i]+gap}else used=1e9});
 its.forEach((b,i)=>{if(!keep.has(i)){b.classList.add('lyof');n._hid.push(b)}})}
function rowMenu(id){const m=L$('lyrowmenu');if(!m)return;document.querySelectorAll('.lyrmore').forEach(x=>x.setAttribute('aria-expanded','false'));
 if(!id){m.hidden=true;RMOPEN=null;return}
 const c=ROWS[id],n=document.querySelector(c.nav),more=n&&n.querySelector('.lyrmore');if(!more||!n._hid||!n._hid.length){m.hidden=true;RMOPEN=null;return}
 RMI=n._hid.slice();let h='',g=null;RMI.forEach((b,i)=>{const hd=c.head(b);if(hd&&hd!==g){h+=`<div class="lyrmh" aria-hidden="true">${esc(hd)}</div>`;g=hd}h+=`<button type="button" role="menuitem" data-rmi="${i}">${esc(b.textContent.trim())}</button>`});
 m.innerHTML=h;m.hidden=false;RMOPEN=id;more.setAttribute('aria-expanded','true');placeMenu(m,more)}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 const mo=t.closest('.lyrmore');if(mo){rowMenu(RMOPEN===mo.dataset.rmore?null:mo.dataset.rmore);return}
 const it=t.closest('#lyrowmenu [data-rmi]');if(it){const b=RMI[+it.dataset.rmi],id=RMOPEN;rowMenu(null);if(b){b.click();requestAnimationFrame(()=>{rowFit(id);if(!b.classList.contains('lyof'))b.focus({preventScroll:true})})}return}
 if(RMOPEN&&!t.closest('#lyrowmenu'))rowMenu(null)});
addEventListener('keydown',e=>{if(!e.target.closest||!e.target.closest('#lyrowmenu'))return;const all=[...L$('lyrowmenu').querySelectorAll('button')],i=all.indexOf(e.target);
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();const id=RMOPEN;rowMenu(null);const mo=id&&document.querySelector(ROWS[id].nav+' .lyrmore');if(mo)mo.focus();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();all[(i+(e.key==='ArrowDown'?1:-1)+all.length)%all.length].focus()}},true);
addEventListener('resize',()=>rowMenu(null));
/* ---------- round 11: reopen the panel you just closed (Ctrl/Cmd Shift 8, Window menu) ---------- */
let PREV=new Set(),CLOSED=[];
const prs=(sel,k)=>{const b=document.querySelector(sel+' [aria-pressed="true"]');return b?b.dataset[k]:undefined};
const REOPEN={
 cpanel:()=>openPanel(CP.tab,CP.sub),drawer:()=>setDrawer(true),
 tgpanel:()=>SCGuides.open(prs('#tgtabs','tg'),prs('#tginst','tgi')),ltpanel:()=>SCTools.open(prs('#ltpanel .ltnav','lt')),
 jmpanel:()=>SCJam.open(prs('#jmpanel .cphead','jt')),rlpanel:()=>SCRemote.open(prs('#rltabs','rl')),wspanel:()=>SCWorkshop.open(prs('#wstabs','wt')),
 flpanel:()=>SCFiles.open(),arpanel:()=>SCArrange.open(),gnpanel:()=>SCGran.open(),mspanel:()=>SCMStudio.open(),cxpanel:()=>SCCreate.open(),bmpanel:()=>SCBowMirror.open(),devpanel:()=>SCHelp.dev(),
 ixloopp:()=>SCIX.loop.open(),ixplayp:()=>SCIX.play.open(),ixtloopp:()=>SCIX.loop.teacher(),
 scdlg:t=>{if(/^Preferences/.test(t))return SCUI.prefs();const it=menuFind(t);if(it)return it.run();throw 0}};
function menuFind(t){const want=String(t||'').replace(/…$/,'').trim().toLowerCase();if(!want||!window.SCUI)return null;
 for(const m of ['File','Edit','View','Learn','Practice','Workshop','Jam','Tools','Teacher','Help']){const walk=a=>{for(const x of a||[]){if(!x)continue;if(x.run&&String(x.label||'').replace(/…$/,'').trim().toLowerCase()===want)return x;const s=walk(x.sub||x.items);if(s)return s}};try{const r=walk(SCUI.items(m));if(r)return r}catch(_){}}return null}
function trackClosed(){const now=new Set(panels().filter(p=>!p.hidden));
 for(const p of PREV)if(!now.has(p)&&p.hidden){CLOSED=CLOSED.filter(x=>x.id!==p.id);CLOSED.push({id:p.id,t:titleOf(p)});if(CLOSED.length>6)CLOSED.shift()}
 for(const p of now)CLOSED=CLOSED.filter(x=>x.id!==p.id);PREV=now}
function lastClosed(){for(let i=CLOSED.length-1;i>=0;i--){const p=L$(CLOSED[i].id);if(p&&p.hidden)return CLOSED[i]}return null}
function reopenLast(){const c=lastClosed();if(!c)return false;CLOSED=CLOSED.filter(x=>x!==c);const p=L$(c.id);
 try{const f=REOPEN[c.id];if(f)f(c.t);else{const it=menuFind(c.t);if(it)it.run();else throw 0}}catch(_){}
 setTimeout(()=>{if(p&&p.hidden){p.hidden=false}sync();if(S.min)setMin(false);const f=closeOf(p);if(f&&f.focus)f.focus({preventScroll:true})},60);return true}
function side(){if(S.dock==='right')return 'r';if(S.dock==='bottom')return 'b';const w=innerWidth,h=innerHeight;return (w>=1000&&w>=h*1.15)||(w>=640&&w>=h*1.6)?'r':'b'}
function sizes(){const w=innerWidth,h=innerHeight;
 if(SIDE==='r'){const want=S.big?Math.max(S.w,640):S.w;return {w:Math.round(Math.max(300,Math.min(want,w-420,w*.62)))}}
 const ph=w<600||h<560,f=S.big?.86:(S.h||(ph?.5:.46));return {h:Math.round(Math.max(150,Math.min(f*h,h-140)))}}
let kickT=0;
function kick(){clearTimeout(kickT);kickT=setTimeout(()=>{try{window.dispatchEvent(new Event('resize'))}catch(_){}zoomApply();shortChk()},60)}
function shortChk(){const st=L$('stage');if(!st)return;const h=st.getBoundingClientRect().height;B.classList.toggle('ly-short',h>0&&h<300)}
addEventListener('resize',()=>setTimeout(shortChk,80));
function sync(){
 const all=panels(),open=all.filter(p=>!p.hidden);let fresh=false;
 for(const p of open)if(!ORDER.includes(p)){ORDER.unshift(p);ACTIVE=p;fresh=true}
 ORDER=ORDER.filter(p=>open.includes(p));if(!ORDER.includes(ACTIVE))ACTIVE=ORDER[0]||null;
 if(fresh&&S.min){S.min=false;save()}
 const on=!!open.length&&S.dock!=='float';SIDE=side();
 B.classList.toggle('ly-on',on);B.classList.toggle('ly-r',on&&SIDE==='r');B.classList.toggle('ly-b',on&&SIDE==='b');B.classList.toggle('ly-min',on&&!!S.min);
 B.classList.toggle('ly-ph',innerWidth<=820);
 const z=sizes();if(z.w)document.documentElement.style.setProperty('--ly-w',z.w+'px');if(z.h)document.documentElement.style.setProperty('--ly-h',z.h+'px');
 B.classList.toggle('ly-tight',on&&SIDE==='r'&&!S.min&&innerWidth-(z.w||0)<760);
 for(const p of all){const d=on&&open.includes(p);p.classList.toggle('ly-dk',d);p.classList.toggle('ly-bg',d&&p!==ACTIVE);if(p.id==='cpanel')cpNav();if(!p.hidden){headTitle(p);if(ROWS[p.id])rowFit(p.id)}}
 trackClosed();if(RMOPEN&&(L$(RMOPEN).hidden||L$(RMOPEN).classList.contains('ly-bg')))rowMenu(null);
 drawBar(on);trayFill();try{fitSvgs()}catch(_){}
 const sig=[on,SIDE,S.min,z.w,z.h,S.big].join();if(sig!==lastSig){lastSig=sig;kick()}
 zbtns();pgQueue()}
/* round 13f: the bar, and the views row in Practice and progress, are only rewritten when something in them changed. Rewriting them on
   every pass made the page watcher below run again every frame while a panel was open, which kept phones busy enough to drop taps. */
let barHTML=null;const setTxt=(el,t)=>{if(el.textContent!==t)el.textContent=t};const setAt=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
function drawBar(on){const tb=bar.querySelector('.lytabs');
 const h=on?ORDER.map((p,i)=>`<button type="button" class="lytab" role="tab" data-i="${i}" aria-selected="${p===ACTIVE}" title="${esc(titleOf(p))}">${esc(titleOf(p))}</button>`).join(''):'';
 if(h!==barHTML||tb.childElementCount!==(on?ORDER.length:0)){barHTML=h;tb.innerHTML=h}
 if(!on)return;
 const mn=bar.querySelector('.lymin'),bg=bar.querySelector('.lybig');
 setTxt(mn,S.min?(SIDE==='r'?'◂':'▴'):(SIDE==='r'?'▸':'▾'));setAt(mn,'aria-label',S.min?'Show the panels again':'Tuck the panels away');setAt(mn,'title',mn.getAttribute('aria-label'));
 setTxt(bg,S.big?'⤡':'⤢');setAt(bg,'aria-label',S.big?'Make the panel smaller':'Make the panel bigger');setAt(bg,'title',bg.getAttribute('aria-label'))}
bar.addEventListener('click',e=>{const t=e.target.closest('.lytab');if(t){const p=ORDER[+t.dataset.i];if(p){ACTIVE=p;if(S.min){S.min=false;save()}sync();const f=closeOf(p);if(f&&f.focus)f.focus({preventScroll:true})}return}
 const b=e.target.closest('[data-ly]');if(!b)return;if(b.dataset.ly==='min')setMin(!S.min);else if(b.dataset.ly==='big'){S.big=!S.big;save();sync()}});
function setMin(v){S.min=!!v;save();sync()}
/* drag the zone's edge */
grip.addEventListener('pointerdown',e=>{e.preventDefault();grip.setPointerCapture(e.pointerId);grip.classList.add('on');
 const mv=ev=>{if(SIDE==='r'){S.w=Math.round(Math.max(300,Math.min(innerWidth-ev.clientX,innerWidth-420)));S.big=false}else{S.h=Math.max(.22,Math.min(.86,(innerHeight-ev.clientY)/innerHeight));S.big=false}sync()};
 const up=()=>{grip.classList.remove('on');grip.removeEventListener('pointermove',mv);grip.removeEventListener('pointerup',up);grip.removeEventListener('pointercancel',up);save();kick()};
 grip.addEventListener('pointermove',mv);grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',up)});
grip.addEventListener('dblclick',()=>{S.w=DEF.w;S.h=0;S.big=false;save();sync()});
let qd=0;const queue=()=>{if(qd)return;qd=requestAnimationFrame(()=>{qd=0;sync()})};
new MutationObserver(ms=>{for(const m of ms){if(bar.contains(m.target))continue;if(m.type==='attributes'){const t=m.target;if(t.matches&&t.matches('aside.cpanel,#drawer,#scdlg')){queue();return}}else if(m.addedNodes.length){queue();return}}}).observe(B,{subtree:true,attributes:true,attributeFilter:['hidden'],childList:true});
addEventListener('resize',()=>{const s=side();if(s!==SIDE||B.classList.contains('ly-on'))queue()});
/* ---------- tray for running chips (metronome, jam, remote lesson, workshop) ---------- */
const stage=L$('stage');if(stage)stage.insertAdjacentHTML('beforeend','<div id="lytray" aria-label="Running tools"></div>');
function trayFill(){const T=L$('lytray');if(!T)return;for(const el of [L$('mschip'),L$('jmmini'),L$('rlmini'),L$('wsmini')])if(el&&el.parentNode!==T)T.appendChild(el);
 const ix=L$('ixline');if(ix&&stage&&ix.parentNode!==stage)stage.appendChild(ix);
 /* the fingering editor sits in the instrument view's tray, clear of the music and the toolbar */
 const fp=L$('fingPop');if(fp){let w=L$('lyfing');if(!w){T.insertAdjacentHTML('afterbegin','<div id="lyfing"></div>');w=L$('lyfing');w.addEventListener('click',e=>e.stopPropagation())}if(fp.parentNode!==w)w.appendChild(fp)}}
/* drawings in a docked panel shrink to its width instead of running off the side */
function fitSvgs(){for(const p of document.querySelectorAll('.ly-dk:not(.ly-bg)'))p.querySelectorAll('svg').forEach(s=>{if(s.closest('#score'))return;const pr=s.parentElement;if(!pr)return;const pw=pr.clientWidth,bw=s.getBoundingClientRect().width;if(!pw||bw<=pw+2)return;
 if(!s.getAttribute('viewBox')){const W=parseFloat(s.getAttribute('width'))||bw,H=parseFloat(s.getAttribute('height'))||s.getBoundingClientRect().height;if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`)}
 s.style.width='100%';s.style.height='auto';s.style.maxWidth='100%'})}
/* ---------- toolbar: zone buttons, mode tabs, quick tools ---------- */
const tool=L$('sctool'),rbar=tool.querySelector('.rbar'),cust=L$('sccustB');
tool.insertAdjacentHTML('afterbegin',`<button type="button" class="lyzb zl" id="lyzl" aria-pressed="false" data-help="Lesson panel|Shows or hides the lesson steps on the left (${KM}7)." aria-label="Lesson panel">◧</button><div id="lymodes" role="group" aria-label="Mode">${MODES.map(([k,n])=>`<button type="button" data-mode="${k}" aria-pressed="false" data-help="${n} mode|The menu bar shows the ${n} menus and the toolbar shows ${n.toLowerCase()} tools. Every menu is still in Find a function.">${n}</button>`).join('')}</div>`);
if(cust){cust.insertAdjacentHTML('beforebegin','<div id="lyquick" role="group" aria-label="Tools for this mode"></div>');cust.insertAdjacentHTML('afterend',`<button type="button" class="lyzb zr" id="lyzr" aria-pressed="false" disabled data-help="Panels|Shows or tucks away the open panels beside the music (${KM}9)." aria-label="Panels">◨<span class="n"></span></button>`)}
const findItem=(menu,re)=>{try{const L=window.SCUI&&SCUI.items?SCUI.items(menu):[];for(const x of L){if(x&&x.label&&re.test(x.label)&&x.run)return x;if(x&&x.sub)for(const s of x.sub.filter(Boolean))if(s.label&&re.test(s.label)&&s.run)return s}}catch(_){}return null};
const runMenu=(menu,re)=>{const x=findItem(menu,re);if(x){try{x.run()}catch(e){console.error(e)}return true}return false};
const QUICK={
 learn:[['Learning path','Learning path|Opens every grade, step by step.',()=>runMenu('File',/^Open music/)],['Technique','Technique guides|Bow hold, posture, intonation, shifting and tone, with pictures.',()=>window.SCGuides?SCGuides.open():runMenu('Learn',/technique/i)],['Theory','Theory and quizzes|Theory for the grade you are in, with questions.',()=>runMenu('Learn',/theory/i)]],
 practise:[['Looper','Looper|Loops the bars that need work and speeds them up.',()=>window.SCMenu&&SCMenu.get&&SCMenu.get('ix-loop')?SCMenu.run('ix-loop'):runMenu('Practice',/looper/i)],['Metronome studio','Metronome studio|Rhythms, a practice coach and a reference tone.',()=>window.SCMenu&&SCMenu.get&&SCMenu.get('ms-open')?SCMenu.run('ms-open'):runMenu('Tools',/metronome studio/i)],['Practice log','Practice log|Minutes, streak and notes.',()=>runMenu('Practice',/log|notes/i)]],
 create:[['Jam room','Jam room|Play with a band and effects.',()=>window.SCJam?SCJam.open('jam'):runMenu('Jam',/jam/i)],['Improvise','Improvise over chords|Blues, jazz and modal tunes with a band.',()=>window.SCWorkshop?SCWorkshop.open('impro'):runMenu('Workshop',/impro/i)],['Motif lab','Motif lab|Make a short tune and grow it.',()=>window.SCJam?SCJam.open('motif'):runMenu('Jam',/motif/i)]]};
function drawTool(){document.querySelectorAll('#lymodes [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===S.mode)));
 const q=L$('lyquick');if(q)q.innerHTML=(QUICK[S.mode]||[]).map(([n,h],i)=>`<button type="button" data-q="${i}" data-help="${esc(h)}">${esc(n)}</button>`).join('');zbtns()}
function zbtns(){const zl=L$('lyzl'),zr=L$('lyzr'),les=L$('sclesson');if(zl&&les)zl.setAttribute('aria-pressed',String(!les.hidden));
 if(zr){const n=ORDER.length;zr.disabled=!n;zr.setAttribute('aria-pressed',String(!!n&&!S.min));zr.querySelector('.n').textContent=n>1?String(n):''}}
tool.addEventListener('click',e=>{const m=e.target.closest('#lymodes [data-mode]');if(m){setMode(m.dataset.mode);return}
 const q=e.target.closest('#lyquick [data-q]');if(q){const f=(QUICK[S.mode]||[])[+q.dataset.q];if(f)try{f[2]()}catch(err){console.error(err)}return}
 if(e.target.closest('#lyzl'))lesson();else if(e.target.closest('#lyzr'))setMin(!S.min)});
function lesson(v){const les=L$('sclesson');if(!les||!window.SCUI||!SCUI.lesson)return;SCUI.lesson(v===undefined?les.hidden:!!v);zbtns();kick()}
function setMode(m,quiet){if(!MODES.some(r=>r[0]===m)||(S.mode===m&&!quiet))return;S.mode=m;save();drawTool();try{window.SCUI&&SCUI.refresh&&SCUI.refresh()}catch(_){}}
/* ---------- focus on the music: hide or restore everything round it (Dorico's Hide/Restore Zones) ---------- */
let FOC=null;
function focusToggle(){const les=L$('sclesson');if(!FOC){FOC={les:les&&!les.hidden,min:S.min};if(FOC.les)lesson(false);if(ORDER.length&&!S.min)setMin(true)}
 else{const f=FOC;FOC=null;if(f.les)lesson(true);if(ORDER.length)setMin(f.min)}}
/* ---------- music size (zoom) and the divider ---------- */
const ZMIN=.6,ZMAX=2.4,FITMAX=1.4;let ZF=1;
function zoomApply(){const box=L$('score');if(!box)return;const svg=box.querySelector(':scope>svg');if(!svg)return;
 const w=+svg.getAttribute('width'),h=+svg.getAttribute('height');if(!(w>0&&h>0))return;
 if(!svg.getAttribute('viewBox'))svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 let ch=h,y0=0;if(S.zoom==='fit'){try{const bb=svg.getBBox();if(bb&&bb.height>20){ch=Math.min(h,bb.y+bb.height+10);y0=Math.max(0,bb.y-6)}}catch(_){}}
 const wr=wrapped();let z=S.zoom==='fit'?(wr?WRAPFIT():Math.min(innerWidth<600?1:FITMAX,(box.getBoundingClientRect().height-24)/ch)):+S.zoom||1;z=Math.max(ZMIN,Math.min(ZMAX,z));if(S.zoom==='fit'&&Math.abs(z-1)<.04)z=1;
 box.classList.toggle('lyzv',S.zoom!=='fit');box.classList.toggle('lywrap',wr);ZF=z;svg.style.setProperty('width',(w*z).toFixed(1)+'px','important');svg.style.setProperty('height',(h*z).toFixed(1)+'px','important');
 /* in Fit, centre the line of music in its strip so a taller strip doesn't leave all the space underneath */
 let mt=0;if(S.zoom==='fit'&&!wr){const wv=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ly-wave'))||0;mt=Math.max(0,Math.floor((box.getBoundingClientRect().height-wv-16-(ch-y0)*z)/2-y0*z))}svg.style.marginTop=mt?mt+'px':'';zl();vw();if(Math.abs(lineWidth(true)-LWlast)>6)reflowSoon()}
/* ---------- music on one long line or on wrapped lines (Dorico's galley view and page view) ---------- */
/* page view's Fit: as big as lets two whole lines show, never under 100% or over 125% */
const WRAPFIT=()=>{const h=scoreBox?scoreBox.getBoundingClientRect().height:0;return Math.round(Math.max(1,Math.min(1.25,(h-16)/360))*100)/100};let LWlast=0,rfT=0;
/* round 12: in Auto, page view only when the music strip can show two whole lines (rows are taller once a take's waveform is drawn). A shorter strip keeps one line that scrolls sideways, so the view never flicks between half-hidden lines (Josh's iPad note, 23 Dec). */
let AWR=null;function needH(){let wv=0;try{if(typeof waveH==='function')wv=waveH()||0}catch(_){}return 2*(172+wv)+8}
function wrapped(){const L=S.lines||'auto';if(L==='one')return false;if(L==='wrap')return innerWidth>=480;if(innerWidth<1000)return AWR=false;const sb=L$('score'),h=sb?sb.clientHeight:0;if(!h)return AWR=true;const n=needH();AWR=AWR===true?h>=n-16:h>=n+16;return AWR}
/* round 12: after the student scrolls the music by hand, the coach stops moving it for a while, so they can look at the last bars in peace */
let HOLD=0;const HOLDMS=6000;function held(){return performance.now()-HOLD<HOLDMS}
/* the width in drawing units that one line of music may take; 0 = one long line. The score calls this as it draws. */
function lineWidth(peek){let v=0;if(scoreBox&&wrapped()){const z=S.zoom==='fit'?WRAPFIT():(+S.zoom||1),w=scoreBox.clientWidth;if(w>=200)v=Math.max(300,Math.floor((w-14)/z)-26)}if(!peek)LWlast=v;return v}
function reflow(){clearTimeout(rfT);try{if(typeof song==='undefined'||!song)return}catch(_){return}try{if(typeof renderScore==='function'){renderScore();try{if(typeof cur==='number'&&cur>=0&&typeof markScore==='function')markScore(cur)}catch(_){}}}catch(e){console.error('Layout reflow',e)}}
function reflowSoon(){clearTimeout(rfT);rfT=setTimeout(reflow,120)}
function setLines(v){S.lines=v;save();reflow();zoomApply();vw()}
function vw(){const g=L$('lyview');if(!g)return;const w=wrapped();g.querySelector('[data-v=one]').setAttribute('aria-pressed',String(!w));g.querySelector('[data-v=wrap]').setAttribute('aria-pressed',String(w))}
function zl(){const t=document.querySelector('#lyzoom .zl');if(t){t.textContent=(S.zoom==='fit'?'Fit ':'')+Math.round(ZF*100)+'%';t.setAttribute('aria-pressed',String(S.zoom==='fit'))}}
function zoom(v){if(v==='fit')S.zoom='fit';else if(v==='in'||v==='out'){const c=ZF,st=[.6,.7,.8,.9,1,1.1,1.25,1.5,1.75,2,2.4];S.zoom=v==='in'?(st.find(x=>x>c+.01)||2.4):([...st].reverse().find(x=>x<c-.01)||.6)}else S.zoom=Math.max(ZMIN,Math.min(ZMAX,+v||1));save();zoomApply()}
const scoreBox=L$('score');
function waveVar(){if(!scoreBox)return;const m=/height:\s*(\d+)px/.exec(scoreBox.getAttribute('style')||'');const x=m?Math.max(0,+m[1]-184):0;document.documentElement.style.setProperty('--ly-wave',x+'px')}
if(scoreBox){new MutationObserver(waveVar).observe(scoreBox,{attributes:true,attributeFilter:['style']});waveVar()}
if(scoreBox){new MutationObserver(()=>zoomApply()).observe(scoreBox,{childList:true});{const hb=L$('scbar');if(hb&&window.ResizeObserver){const hn=()=>B.classList.toggle('ly-hn',innerWidth>820&&hb.clientWidth>0&&hb.clientWidth<860);new ResizeObserver(hn).observe(hb);addEventListener('resize',hn);hn()}}
{const hand=()=>{HOLD=performance.now()};scoreBox.addEventListener('wheel',hand,{passive:true});scoreBox.addEventListener('touchmove',hand,{passive:true});scoreBox.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&(e.offsetX>scoreBox.clientWidth||e.offsetY>scoreBox.clientHeight))hand()});scoreBox.addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End)/.test(e.key)&&e.target===scoreBox)hand()})}
if(window.ResizeObserver){let lastH=0,lastW=0;new ResizeObserver(()=>{const r=scoreBox.getBoundingClientRect(),hh=r.height;if(Math.abs(hh-lastH)>1){lastH=hh;zoomApply()}if(Math.abs(r.width-lastW)>4){lastW=r.width;if(wrapped()||LWlast)reflowSoon()}}).observe(scoreBox)}}
const stat=L$('scstat');if(stat){const lv=L$('sclv');const html=`<span id="lyview" role="group" aria-label="How the music is laid out"><button type="button" data-v="one" data-help="One long line|The music runs along one line and scrolls sideways as it plays.">One line</button><button type="button" data-v="wrap" data-help="Page view|The music wraps onto lines like a printed part, and scrolls down as it plays.">Page</button></span><span id="lyzoom" role="group" aria-label="Music size"><button type="button" data-z="out" aria-label="Smaller music" data-help="Smaller music|Makes the notes smaller so you see more bars.">−</button><button type="button" class="zl" data-z="fit" data-help="Fit the music|Fits the music to the height of its space. Drag the line above the music to give it more room."></button><button type="button" data-z="in" aria-label="Bigger music" data-help="Bigger music|Makes the notes bigger and easier to read.">+</button></span>`;if(lv)lv.insertAdjacentHTML('beforebegin',html);else stat.insertAdjacentHTML('beforeend',html);
 L$('lyzoom').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)zoom(b.dataset.z)});zl();const vg=L$('lyview');if(vg)vg.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)setLines(b.dataset.v)});vw()}
const ribbon=document.querySelector('.ribbon');
if(ribbon&&scoreBox){ribbon.insertAdjacentHTML('afterbegin',`<div id="lysplit" role="separator" aria-orientation="horizontal" tabindex="0" aria-label="Divider between the instrument and the music. Drag, or use the up and down arrow keys, to give the music more or less room." data-help="Music and instrument divider|Drag it up to give the music more room, or down for a bigger instrument. Double-click to put it back."></div>`);
 const sp=L$('lysplit');
 const maxSh=()=>{const r=app.getBoundingClientRect(),st=stage?stage.getBoundingClientRect().height:0,cur=scoreBox.getBoundingClientRect().height;return Math.max(90,cur+st-70)};
 const setSh=v=>{S.sh=Math.round(Math.max(70,Math.min(v,maxSh())));document.documentElement.style.setProperty('--ly-sh',S.sh+'px');B.classList.add('ly-sh');sp.setAttribute('aria-valuenow',String(S.sh));kick()};
 sp.addEventListener('pointerdown',e=>{e.preventDefault();sp.setPointerCapture(e.pointerId);sp.classList.add('on');const y0=e.clientY,h0=scoreBox.getBoundingClientRect().height;
  const mv=ev=>setSh(h0-(ev.clientY-y0));const up=()=>{sp.classList.remove('on');sp.removeEventListener('pointermove',mv);sp.removeEventListener('pointerup',up);sp.removeEventListener('pointercancel',up);save()};
  sp.addEventListener('pointermove',mv);sp.addEventListener('pointerup',up);sp.addEventListener('pointercancel',up)});
 sp.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();setSh(scoreBox.getBoundingClientRect().height+(e.key==='ArrowUp'?20:-20));save()}else if(e.key==='Home'||e.key==='Enter'){e.preventDefault();shReset()}});
 sp.addEventListener('dblclick',()=>shReset());
 if(S.sh>0){document.documentElement.style.setProperty('--ly-sh',S.sh+'px');B.classList.add('ly-sh')}}
function shReset(){S.sh=0;B.classList.remove('ly-sh');save();kick()}
/* ---------- round 14: pages in the bottom panel (Josh, 1 Jan 2027: "instead of scrolling for the information have the information
   on pages that swipe/turn"). When panels sit below the music, the front panel no longer scrolls: its content is cut into pages at
   whole blocks (a paragraph, a row, a card), never through one unless the block is taller than a page. Swipe left or up for the next
   page, right or down for the one before, or use the arrows and the page count at its foot; the mouse wheel and Page Up / Page Down
   turn pages too. Tabbing to something on another page turns to it. Window › Pages in the bottom panel switches back to scrolling. */
var PG={i:0,pageH:200,starts:[0],p:null,first:null,last:0,qd:0,mo:null,mt:0};
B.insertAdjacentHTML('beforeend','<div id="lypg" role="group" aria-label="Pages" hidden><button type="button" class="lypgb" data-pg="-1" aria-label="Previous page">‹</button><span class="lypgn" aria-live="polite"></span><button type="button" class="lypgb" data-pg="1" aria-label="Next page">›</button></div>');
{const st=document.createElement('style');st.textContent=`body.ly-b .ly-pg{overflow-y:hidden!important;overscroll-behavior:contain}
.ly-pg::after{content:'';display:block;height:var(--ly-pgpad,0px)}
#lypg{position:fixed;display:flex;align-items:flex-end;justify-content:center;gap:14px;height:40px;box-sizing:border-box;padding-bottom:2px!important;background:var(--card,#fff);border-top:1px solid var(--line,#ddd);padding:0 8px}
#lypg[hidden]{display:none!important}
.lypgb{min-width:48px;min-height:36px;font-size:22px;line-height:1;border-radius:8px}
.lypgb:disabled{opacity:.3}
.lypgn{font-variant-numeric:tabular-nums;min-width:64px;text-align:center;font-size:14px;line-height:36px}`;document.head.appendChild(st)}
var pgBar=L$('lypg'),PGH=40;
function pgPanel(){if(S.pages===false||!B.classList.contains('ly-b')||!B.classList.contains('ly-on')||S.min)return null;
 const p=ACTIVE;return p&&!p.hidden&&p.classList.contains('ly-dk')&&!p.classList.contains('ly-bg')?p:null}
function pgHead(p){const h=p.firstElementChild;return h&&getComputedStyle(h).position==='sticky'?h:null}
function pgQueue(){if(!PG||!pgBar||PG.qd)return;PG.qd=requestAnimationFrame(()=>{PG.qd=0;pgLayout()})}
function pgOff(p){if(!p)return;p.classList.remove('ly-pg');p.style.removeProperty('--ly-pgpad')}
function pgLayout(){const p=pgPanel();
 if(PG.p&&PG.p!==p){pgOff(PG.p);if(PG.mo){PG.mo.disconnect();PG.mo=null}if(PG.ro){PG.ro.disconnect();PG.ro=null}}
 if(!p){PG.p=null;if(!pgBar.hidden)pgBar.hidden=true;return}
 if(PG.p!==p){PG.p=p;PG.i=0;PG.first=null;PG.mo=new MutationObserver(ms=>{for(const m of ms)if(m.type==='childList'||m.type==='characterData'){clearTimeout(PG.mt);PG.mt=setTimeout(pgLayout,120);return}});
  PG.mo.observe(p,{childList:true,subtree:true,characterData:true});
  /* something else scrolled the panel (a list bringing the current piece into view): turn to the page that now shows */
  if(!p._lyPgScroll){p._lyPgScroll=1;p.addEventListener('scroll',()=>{if(PG.p!==p||PG.starts.length<2)return;const t=p.scrollTop;if(Math.abs(t-PG.starts[PG.i])<=2)return;
   clearTimeout(PG.st);PG.st=setTimeout(()=>{if(PG.p!==p)return;const y=p.scrollTop,was=PG.starts[PG.i];if(Math.abs(y-was)<=2)return;const head=pgHead(p),vis=p.clientHeight-(head?head.getBoundingClientRect().height:0);
    /* scrolled down: what it wanted to show sits at the bottom edge; scrolled up: at the top */
    const at=y>was?y+vis-36:y+2;let k=0;for(let j=0;j<PG.starts.length;j++)if(PG.starts[j]<=at)k=j;pgGo(k,0)},60)},{passive:true})}
  /* text that reflows later (a font arriving, a picture loading) changes where blocks fall, so sizes are watched too */
  if(PG.ro)PG.ro.disconnect();if(window.ResizeObserver){PG.ro=new ResizeObserver(()=>{clearTimeout(PG.mt);PG.mt=setTimeout(pgLayout,120)});for(const c of p.children)PG.ro.observe(c)}}
 if(!p.classList.contains('ly-pg'))p.classList.add('ly-pg');
 const head=pgHead(p),hh=head?head.getBoundingClientRect().height:0,ch=p.clientHeight,pageH=Math.max(80,Math.floor(ch-hh-PGH-6));
 const pr=p.getBoundingClientRect(),top0=pr.top-p.scrollTop+hh+(parseFloat(getComputedStyle(p).borderTopWidth)||0),out=[];
 const walk=el=>{for(const c of el.children){if(c===head||c.hidden)continue;const r=c.getBoundingClientRect();if(r.height<1&&r.width<1)continue;
  const t=r.top-top0,b=r.bottom-top0;if(c.tagName==='DETAILS'&&!c.open){out.push([t,b]);continue}const spill=[...c.children].some(k=>{const q=k.getBoundingClientRect();return q.height>0&&(q.bottom>r.bottom+2||q.top<r.top-2)});
  if((r.height>pageH||spill)&&c.children.length&&!c.matches('svg,canvas,img,video,table,select,textarea,pre'))walk(c);else out.push([t,b])}};
 walk(p);out.sort((a,b)=>a[0]-b[0]);
 const starts=[0];let s=0;
 for(let g=0;g<80;g++){const over=out.filter(x=>x[1]>s+pageH+1);if(!over.length)break;
  const nxt=over.filter(x=>x[0]>s+1).map(x=>x[0]);let ns=nxt.length?Math.min(...nxt):s+pageH;if(ns>s+pageH)ns=s+pageH;
  /* never break inside a block that fits on a page, even where blocks overlap */
  for(let k=0;k<20;k++){const inside=out.filter(x=>x[0]<ns-1&&x[1]>ns+1&&x[1]-x[0]<=pageH&&x[0]>s+1);if(!inside.length)break;ns=Math.min(...inside.map(x=>x[0]))}
  if(ns<s+24)ns=s+pageH;starts.push(Math.round(ns));s=ns}
 const firstEl=out.length?Math.round(out[0][0])+':'+out.length:'';
 if(PG.first!==null&&firstEl!==PG.first&&Math.abs(out.length-(+PG.first.split(':')[1]||0))>2)PG.i=0;PG.first=firstEl;
 const last=starts[starts.length-1];p.style.setProperty('--ly-pgpad','0px');const nat=p.scrollHeight;const pad=Math.max(0,Math.ceil(last+ch-nat)+2);
 if(pad)p.style.setProperty('--ly-pgpad',pad+'px');
 PG.starts=starts;PG.pageH=pageH;if(PG.i>=starts.length)PG.i=starts.length-1;
 pgGo(PG.i,0)}
/* the foot covers everything below the end of the page, so the next page's first line never shows cut in half */
function pgPlace(){const p=PG.p;if(!p)return;const n=PG.starts.length;if(n<2){if(!pgBar.hidden)pgBar.hidden=true;return}
 const head=pgHead(p),hh=head?head.getBoundingClientRect().height:0,s=PG.starts[PG.i],end=PG.i+1<n?PG.starts[PG.i+1]:s+PG.pageH,len=Math.min(end-s,PG.pageH);
 const r=p.getBoundingClientRect(),top=Math.round(Math.min(r.bottom-PGH,r.top+hh+len)),z=(+getComputedStyle(p).zIndex||60)+1,css=`left:${Math.round(r.left)}px;width:${Math.round(r.width)}px;top:${top}px;height:${Math.round(r.bottom-top)}px;z-index:${z}`;
 if(pgBar.getAttribute('style')!==css)pgBar.setAttribute('style',css);if(pgBar.hidden)pgBar.hidden=false}
function pgGo(i,dir){const p=PG.p;if(!p)return;const n=PG.starts.length;i=Math.max(0,Math.min(n-1,i));const was=PG.i;PG.i=i;
 p.scrollTop=PG.starts[i];pgPlace();setTxt(pgBar.querySelector('.lypgn'),`${i+1} / ${n}`);
 const [a,b]=pgBar.querySelectorAll('.lypgb');if(a.disabled!==(i===0))a.disabled=i===0;if(b.disabled!==(i===n-1))b.disabled=i===n-1;
 if(dir&&i!==was&&p.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const head=pgHead(p);
  for(const c of p.children)if(c!==head&&!c.hidden)try{c.animate([{transform:`translateX(${dir>0?36:-36}px)`,opacity:.35},{transform:'none',opacity:1}],{duration:170,easing:'ease-out'})}catch(_){}}}
function pgTurn(d){if(!PG.p||PG.starts.length<2)return false;const n=PG.i+d;if(n<0||n>=PG.starts.length)return false;PG.last=performance.now();pgGo(n,d);return true}
pgBar.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(b&&!b.disabled)pgTurn(+b.dataset.pg)});
addEventListener('resize',()=>pgQueue());try{document.fonts&&document.fonts.addEventListener('loadingdone',()=>pgQueue())}catch(_){}
/* swipes: touch events, so a swipe still counts where the browser would otherwise pan */
{let t0=null;const NOSW='input,select,textarea,[contenteditable],canvas,[draggable=true],#lypg';
 const hScroll=el=>{for(let e=el;e&&e!==PG.p;e=e.parentElement){if(e.scrollWidth>e.clientWidth+4&&/(auto|scroll)/.test(getComputedStyle(e).overflowX))return true}return false};
 addEventListener('touchstart',e=>{const p=PG.p,t=e.touches[0];t0=null;if(!p||e.touches.length!==1||!p.contains(e.target))return;const head=pgHead(p);
  if((head&&head.contains(e.target))||(e.target.closest&&e.target.closest(NOSW)))return;
  t0={x:t.clientX,y:t.clientY,t:performance.now(),h:hScroll(e.target)}},{capture:true,passive:true});
 addEventListener('touchend',e=>{const s=t0;t0=null;if(!s||!PG.p)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y,ms=performance.now()-s.t;if(ms>900)return;
  let d=0;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&!s.h)d=dx<0?1:-1;else if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx)*1.4)d=dy<0?1:-1;
  if(d&&pgTurn(d)){const eat=c=>{c.stopPropagation();c.preventDefault()};document.addEventListener('click',eat,true);setTimeout(()=>document.removeEventListener('click',eat,true),400)}},{capture:true,passive:true})}
/* wheel and keys */
{let acc=0,accT=0;addEventListener('wheel',e=>{const p=PG.p;if(!p||!p.contains(e.target)||e.ctrlKey)return;
  for(let el=e.target;el&&el!==p;el=el.parentElement)if(el.scrollHeight>el.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(el).overflowY))return;
  e.preventDefault();const now=performance.now();if(now-accT>400)acc=0;accT=now;acc+=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
  if(Math.abs(acc)>60&&now-PG.last>380){pgTurn(acc>0?1:-1);acc=0}},{passive:false})}
addEventListener('keydown',e=>{const p=PG.p;if(!p||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key!=='PageDown'&&e.key!=='PageUp')return;
 const a=document.activeElement;if(a&&a!==document.body&&!p.contains(a)&&!pgBar.contains(a))return;if(pgTurn(e.key==='PageDown'?1:-1))e.preventDefault()},true);
/* turn to the page that holds an element (used for focus and for the grade buttons) */
function pgShow(el){const p=PG.p;if(!p||!p.contains(el)||PG.starts.length<2)return false;const head=pgHead(p);if(head&&head.contains(el))return true;
 const r=el.getBoundingClientRect(),hh=head?head.getBoundingClientRect().height:0,c=r.top-p.getBoundingClientRect().top-hh+p.scrollTop;
 let k=0;for(let j=0;j<PG.starts.length;j++)if(PG.starts[j]<=c+1)k=j;pgGo(k,0);return true}
document.addEventListener('focusin',e=>{const p=PG.p;if(!p||!p.contains(e.target))return;const t=e.target;requestAnimationFrame(()=>pgShow(t))});
/* ---------- Window menu (built fresh each time it opens) ---------- */
function windowItems(){const les=L$('sclesson'),R=[];
 R.push({head:'Mode'});for(const [k,n] of MODES)R.push({label:n,check:S.mode===k,radio:1,run:()=>setMode(k)});
 R.push({sep:1},{label:'Lesson panel',check:!!les&&!les.hidden,key:KM+'7',run:()=>lesson()},
  {label:ORDER.length?(S.min?'Show the open panels':'Tuck the open panels away'):'Open panels (none open)',key:KM+'9',off:!ORDER.length,run:()=>setMin(!S.min)},
  {label:FOC?'Bring back the panels':'Just the music: hide the panels',key:KM+'0',run:focusToggle,kw:'focus hide zones panels distraction'},
  (()=>{const c=lastClosed();return{label:c?'Reopen '+c.t:'Reopen the last closed panel',key:KM+'8',off:!c,run:reopenLast,kw:'reopen undo close bring back panel again'}})());
 if(ORDER.length){R.push({sep:1},{head:'Open panels'},{label:'Close '+titleOf(ACTIVE||ORDER[0]),key:'Esc',run:closeFront,kw:'close panel escape dismiss'});ORDER.forEach(p=>R.push({label:titleOf(p),check:p===ACTIVE&&!S.min,radio:1,run:()=>{ACTIVE=p;S.min=false;save();sync()}}))}
 R.push({sep:1},{label:'Where panels open',sub:[['auto','Automatic: beside on wide screens, below on narrow ones'],['right','Beside the music'],['bottom','Below the music'],['float','Over the music (the old way)']].map(([k,n])=>({label:n,check:S.dock===k,radio:1,run:()=>{S.dock=k;save();sync()}}))},
  {label:'Pages in the bottom panel',check:S.pages!==false,run:()=>{S.pages=S.pages===false;save();pgOff(PG.p);PG.p=null;pgLayout()},kw:'pages swipe turn page scroll bottom panel'},
  {label:'Music layout',sub:[['auto','Automatic: page view when two whole lines fit, otherwise one line'],['wrap','Page view: wrapped lines'],['one','One long line']].map(([k,n])=>({label:n,check:(S.lines||'auto')===k,radio:1,run:()=>setLines(k)})),kw:'galley page view wrap lines one line system'},
  {label:'Music size',sub:[{label:'Fit the music to its space',check:S.zoom==='fit',radio:1,run:()=>zoom('fit')},{label:'Bigger',run:()=>zoom('in')},{label:'Smaller',run:()=>zoom('out')},{label:'Actual size (100%)',check:S.zoom==1,radio:1,run:()=>zoom(1)}],kw:'zoom bigger smaller notes'},
  {label:'Give the music more room',run:()=>{const sp=L$('lysplit');if(sp){sp.focus();const h=scoreBox.getBoundingClientRect().height;document.documentElement.style.setProperty('--ly-sh',Math.round(h*1.5)+'px');B.classList.add('ly-sh');S.sh=Math.round(h*1.5);save();kick()}},kw:'bigger score taller divider'},
  {label:'Show every menu in the menu bar',check:!!S.all,run:()=>{S.all=!S.all;save();try{SCUI.refresh()}catch(_){}},kw:'all menus modes'},
  {label:'Put the layout back as it was',run:reset});
 return R}
function reset(){const keep=S.mode;Object.assign(S,DEF,{mode:keep});save();B.classList.remove('ly-sh');FOC=null;sync();zoomApply();try{SCUI.refresh()}catch(_){}}
function barFilter(N){const out=N.filter(m=>m!=='Window');if(!S.all){const hide=MODES.filter(r=>r[0]!==S.mode).flatMap(r=>r[2]);for(const h of hide){const i=out.indexOf(h);if(i>=0)out.splice(i,1)}}
 const hi=out.indexOf('Help');out.splice(hi<0?out.length:hi,0,'Window');return out}
function fromMenu(m){const k=MODE_OF(m);if(k&&k!==S.mode&&!S.all)setMode(k)}
/* ---------- keys: Ctrl/Cmd Shift 7, 8 (reopen), 9, 0 (Dorico uses Ctrl/Cmd 7, 9, 0; browsers keep those for tabs and zoom) ---------- */
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||!e.shiftKey||e.altKey)return;const c=e.code;
 if(c==='Digit7'){e.preventDefault();lesson()}else if(c==='Digit9'){if(ORDER.length){e.preventDefault();setMin(!S.min)}}else if(c==='Digit0'){e.preventDefault();focusToggle()}else if(c==='Digit8'){if(lastClosed()){e.preventDefault();reopenLast()}}});
/* ---------- start ---------- */
drawTool();sync();setTimeout(()=>{try{window.SCUI&&SCUI.refresh&&SCUI.refresh()}catch(_){}if(lineWidth(true))reflow();zoomApply()},0);

/* ---------- round 13 (Josh's iPad note, 30 Dec): every long menu opens to a few categories, with the features nested under them.
   Items are matched by their words, so other parts can keep adding items; anything new lands in that menu's "More" category.
   A category with one feature shows the feature itself. Features that already had their own list come in under a heading. ---------- */
const CATS={
 File:{top:[/^Open music/],g:[['Open a file',/^Open a MusicXML|^Recent files|^Load a scale/],['Save',/^Save as|^Save or restore|^Music files/],['Recordings and sharing',/^Recordings and takes|^Summary for my teacher|^Shared lesson/]]},
 View:{g:[['Instrument',/^Instrument view|^Reset the 3D view|^Hand$|^Finger guides|^Smooth moves|^Flip|left.?hand/i],['Notation',/^Note names|^Notes to show|^Octave|notes changed by the key/i],['Waveform and pitch',/waveform|^Live pitch line|^Intonation display/i],['Screen',/^Lesson panel|^Customise the toolbar|^Display preferences|full screen|^Start screen/i]]},
 Learn:{top:[/^Learning hub/],g:[['Learning path',/^Learning path/],['Pieces and scales',/^Rock school|^Scales and arpeggios|^Repertoire/],['Technique guides',/^Technique guides/],['Theory and the fingerboard',/^Theory|^Fingerboard|^Harmony/]]},
 Practice:{top:[/^(Start|Stop) listening/],g:[['Practice mode and marking',/^Practice mode|^Marking level|^Green tuning band/],['Practice helpers',/^Wait for me|^Looper|^Grow the piece|^Interleaved|^Rhythm circle|^Backing/],['Plan and track',/^Today|^Weekly|^Goals|^Session notes|^Technique tracking|^Practice log/],['Review your playing',/^Analysis|^Takes and compare|^Record marked|^Summary for my teacher/]]},
 Tools:{top:[/^Tuner$/,/^Metronome$/],g:[['Practice tools',/^Practice tools|^Metronome studio|^Play it games|^Guided lessons/],['Bow and camera',/bow mirror|^Bow |^Contact-point|^Picking mirror|^String crossing/i],['Left hand and tuning',/^Shifting|^Vibrato|^Positions|^Tuning in the key/],['Sound, rhythm and expression',/^Articulation|^Long-tone|^Phrase|^Dynamics|^Soft and loud|^Rhythm feel/],['After a take',/^About this note|^Practice plan|^Progress over takes/],['Lessons and class',/^Remote lessons|^Class tasks/]],tail:[/^Auto arranger/,/^Audio setup/]},
 Window:{g:[['Mode',/^(Learn|Practise|Create)$/],['Panels',/^Lesson panel|^Open panels|^Just the music|^Show the panels|^Reopen|^Close |^Where panels open|^Pages in|^Tuck/],['Music on screen',/^Music layout|^Music size|^Give the music more room/],['Layout',/^Show every menu|^Put the layout back/]]},
 Help:{top:[/^Find a function/,/^Keyboard shortcuts/],g:[['Learn the coach',/^Getting started|^Take the tour|^Finger colours/],['Pop-up help',/^Help mode|^Pop-up help|^Show how to play/],['About',/^About Strings Coach|^Developer page/]]}};
const CATMIN=8;
function cats(m,list){const C=CATS[m];if(!C||!Array.isArray(list))return list;
 const its=list.filter(x=>x&&!x.sep&&!x.head);if(its.length<=CATMIN||its.some(x=>x.cat))return list;
 const top=[],tail=[],G=C.g.map(g=>({label:g[0],re:g[1],e:[]})),more={label:'More',e:[]};
 for(const x of its){const L=String(x.label||'');
  if((C.top||[]).some(r=>r.test(L)))top.push(x);else if((C.tail||[]).some(r=>r.test(L)))tail.push(x);
  else{const g=G.find(g=>g.re.test(L));(g||more).e.push(x)}}
 const sortBy=(arr,res)=>arr.sort((a,b)=>res.findIndex(r=>r.test(a.label))-res.findIndex(r=>r.test(b.label)));sortBy(top,C.top||[]);sortBy(tail,C.tail||[]);
 const out=top.slice();if(out.length)out.push({sep:1});
 for(const g of G.concat(more.e.length?[more]:[])){if(!g.e.length)continue;
  if(g.e.length===1){out.push(g.e[0]);continue}
  const sub=[];let inBlock=false;for(const x of g.e){if(x.sub){if(sub.length&&!inBlock)sub.push({sep:1});if(x.label!==g.label)sub.push({head:x.label});for(const s of x.sub)if(s&&!s.sep&&!s.head)sub.push(s);inBlock=true}else{if(inBlock)sub.push({sep:1});inBlock=false;sub.push(x)}}
  out.push({label:g.label,sub,cat:1})}
 if(tail.length){out.push({sep:1});out.push(...tail)}
 return out}
/* ---------- round 13b (Josh, 30 Dec): on iPad and iPhone a tap also sends a pretend mouse "hover". The menu bar opens a menu on hover,
   so tapping a second menu opened it on the hover and closed it again on the tap, and nothing seemed to happen. Hover from a finger or pen
   is now ignored on the menu bar and in the menus; a tap opens or closes, a mouse still opens menus by hovering. ---------- */
{let lastTouch=-1e9;const isTouch=e=>e.pointerType&&e.pointerType!=='mouse';
 addEventListener('pointerdown',e=>{lastTouch=isTouch(e)?performance.now():-1e9},true);
 addEventListener('touchstart',()=>{lastTouch=performance.now()},{capture:true,passive:true});
 addEventListener('mouseover',e=>{const t=e.target,b=t&&t.closest&&t.closest('#scmenus .scmb');
  if(performance.now()-lastTouch<=1200){if(t&&t.closest&&t.closest('#scmenus,#scdd,#scdd2'))e.stopImmediatePropagation();return}
  /* a mouse moving onto another menu name opens that menu; remember it so the click that follows doesn't shut it straight away */
  if(b&&b.getAttribute('aria-expanded')!=='true'&&document.querySelector('#scmenus .scmb[aria-expanded=true]'))hov={m:b.dataset.m,t:performance.now()}},true);
 let hov=null;
 /* round 13c: on a touch screen a short tap on a menu name or a category is handled at the end of the touch itself, so the browser's own
    tap rules (pretend hover first, click later or not at all) can't swallow it. Real clicks still reach the menu items, so the shared lesson
    can copy them. */
 let tch=null;const TAPSEL='#scmenus .scmb,#scdd .scit.sub';
 addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0],el=e.target&&e.target.closest&&e.target.closest(TAPSEL);tch=el&&t&&e.touches.length===1?{el,x:t.clientX,y:t.clientY,t:performance.now()}:null},{capture:true,passive:true});
 addEventListener('touchmove',e=>{const t=e.touches&&e.touches[0];if(tch&&t&&Math.hypot(t.clientX-tch.x,t.clientY-tch.y)>10)tch=null},{capture:true,passive:true});
 addEventListener('touchend',e=>{const c=tch;tch=null;if(!c||!e.cancelable)return;const t=e.changedTouches&&e.changedTouches[0];if(!t||Math.hypot(t.clientX-c.x,t.clientY-c.y)>10||performance.now()-c.t>800)return;
  const el=document.elementFromPoint(t.clientX,t.clientY),hit=el&&el.closest&&el.closest(TAPSEL);if(hit!==c.el||c.el.disabled)return;
  e.preventDefault();lastTouch=performance.now();c.el.click()},{capture:true,passive:false});
 /* round 13d: on iPhone and iPad, Safari can treat a tap as a pretend hover and send no click at all. For every other button, summary, tab
    or link, a short still tap that gets no click from the browser within 450 ms gets one from the page, so a press never goes nowhere.
    A real click that arrives later than that, on the same control, is dropped so nothing runs twice. */
 const FBSEL='button,summary,a[href],[role=button],[role=tab],[role=menuitem],[role=option],label';let fb=null,fbDone=null;
 addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0],el=e.target&&e.target.closest&&e.target.closest(FBSEL);
  fb=el&&t&&e.touches.length===1&&!el.closest(TAPSEL)?{el,x:t.clientX,y:t.clientY,t:performance.now(),tm:0}:null},{capture:true,passive:true});
 addEventListener('touchmove',e=>{const t=e.touches&&e.touches[0];if(fb&&t&&Math.hypot(t.clientX-fb.x,t.clientY-fb.y)>10){clearTimeout(fb.tm);fb=null}},{capture:true,passive:true});
 addEventListener('touchcancel',()=>{if(fb){clearTimeout(fb.tm);fb=null}},{capture:true,passive:true});
 addEventListener('touchend',e=>{const c=fb;if(!c)return;const t=e.changedTouches&&e.changedTouches[0];
  if(e.defaultPrevented||!t||Math.hypot(t.clientX-c.x,t.clientY-c.y)>10||performance.now()-c.t>800){fb=null;return}
  c.tm=setTimeout(()=>{if(fb!==c)return;fb=null;const el=c.el;if(!el.isConnected||el.disabled||!el.getClientRects().length)return;
   fbDone={el,t:performance.now()};el.click()},450)},{capture:true,passive:true});
 addEventListener('click',e=>{if(!e.isTrusted)return;
  if(fb){clearTimeout(fb.tm);fb=null;return}
  if(fbDone&&performance.now()-fbDone.t<900&&e.target&&e.target.closest&&e.target.closest(FBSEL)===fbDone.el){fbDone=null;e.stopImmediatePropagation();e.preventDefault()}},true);
 window.__scTapFallback=()=>!!fb;
 /* round 13e: the start screen never hides what a tap opens. With the start screen showing, the phone's Menu list and the music list opened
    underneath it, so a tap seemed to do nothing. Now, when a tap or key opens a list, drawer, panel or dialog, the start screen closes. */
 {let lastAct=-1e9;const act=()=>{lastAct=performance.now()};addEventListener('pointerdown',act,true);addEventListener('keydown',act,true);addEventListener('click',act,true);
  const OV='#scdrawer,#drawer,#side,#scdlg,aside,.ly-dk,[role=dialog]';
  new MutationObserver(ms=>{const H=document.getElementById('schome');if(!H||H.hidden||performance.now()-lastAct>1500)return;
   for(const m of ms){const t=m.target;if(!(t instanceof Element)||t.hidden||H.contains(t)||t.contains(H)||!t.matches(OV)||!t.getClientRects().length)continue;
    try{if(window.SCHome)SCHome.close()}catch(_){}return}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']})}
 /* round 13g: the phone's Menu list sits above the start screen; picking a menu item (in a menu, the phone list or Find) closes the start
    screen first, so whatever the item does is in view. Choosing a grade scrolls the music list so the grade buttons sit at its top. */
 {const st=document.createElement('style');st.textContent='.scdrawer{z-index:68}';document.head.appendChild(st);
  addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('#scdd .scit:not(.sub),#scdd2 .scit,#scdrawer button,#scpal .scit');if(!t||t.disabled)return;
   const H=document.getElementById('schome');if(H&&!H.hidden){try{if(window.SCHome)SCHome.close()}catch(_){}}},true);
  const toGrades=()=>{const g=document.getElementById('pgrades'),el=g&&(g.closest('.bar')||g);if(!el||!el.getClientRects().length)return;
   if(typeof PG!=='undefined'&&PG&&PG.p&&PG.p.contains(el)){pgLayout();pgShow(el);return}
   let sc=el.parentElement;while(sc&&sc!==document.body&&!(sc.scrollHeight>sc.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(sc).overflowY)))sc=sc.parentElement;
   if(!sc||sc===document.body)return;const d=el.getBoundingClientRect().top-sc.getBoundingClientRect().top-8;if(Math.abs(d)>2)sc.scrollTop+=d};
  addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('#pgrades [data-grade]')){setTimeout(toGrades,120);setTimeout(toGrades,420)}},true)}
 addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#scmenus .scmb');if(!b||!hov)return;
  if(hov.m===b.dataset.m&&performance.now()-hov.t<700&&b.getAttribute('aria-expanded')==='true'){e.stopImmediatePropagation();e.preventDefault()}hov=null},true)}
/* ---------- round 13: the toolbar's More list opens below its button (it used to open upwards, off the top of the screen) ---------- */
function rmorePlace(){const P=L$('rmorep'),b=L$('rmore');if(!P||!b||P.hidden)return;const r=b.getBoundingClientRect();
 P.style.bottom='auto';P.style.maxHeight='';const h=P.scrollHeight,below=innerHeight-r.bottom-12,above=r.top-12;
 if(below>=Math.min(h,220)||below>=above){P.style.top=Math.round(r.bottom+6)+'px';P.style.maxHeight=Math.max(120,below)+'px'}
 else{P.style.maxHeight=Math.max(120,above)+'px';P.style.top=Math.round(Math.max(6,r.top-6-Math.min(h,above)))+'px'}
 const w=P.offsetWidth;P.style.left=Math.round(Math.max(8,Math.min(r.left,innerWidth-w-8)))+'px'}
function rmoreClose(focus){const P=L$('rmorep'),b=L$('rmore');if(!P||P.hidden)return;P.hidden=true;if(b){b.setAttribute('aria-expanded','false');if(focus)b.focus({preventScroll:true})}}
{const tb=L$('sctabbar');if(tb&&window.ResizeObserver){const th=()=>{const h=getComputedStyle(tb).display==='none'?0:Math.round(tb.getBoundingClientRect().height);document.documentElement.style.setProperty('--ly-tabh',h+'px')};new ResizeObserver(th).observe(tb);addEventListener('resize',th);th()}}
{const b=L$('rmore');if(b){b.addEventListener('click',()=>requestAnimationFrame(rmorePlace));b.setAttribute('aria-haspopup','true')}
 addEventListener('resize',()=>rmoreClose(false));addEventListener('scroll',e=>{const P=L$('rmorep');if(P&&!P.hidden&&!P.contains(e.target))rmorePlace()},true)}
window.SCLayout={lineWidth:()=>lineWidth(),wrapped,held,needH,cats,CATS,rmorePlace,setLines,state:()=>JSON.parse(JSON.stringify(S)),sync,mode:()=>S.mode,setMode,fromMenu,barFilter,windowItems,zoom,zoomApply,get zf(){return ZF},lesson,setMin,focus:focusToggle,reset,side:()=>SIDE,open:()=>ORDER.map(p=>p.id),active:()=>ACTIVE&&ACTIVE.id,_t:{S,DEF,MODES,QUICK,sizes,panels,titleOf}};
}catch(err){console.error('Layout block',err)}})();

