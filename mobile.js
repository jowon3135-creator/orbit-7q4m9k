'use strict';
window.streetPhone=(()=>{
 const view=document.querySelector('#phoneRoot').attachShadow({mode:'open'});
 const bar=document.querySelector('#jpHost').shadowRoot;
 view.innerHTML="<style>*{box-sizing:border-box;user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none}\n[hidden]{display:none!important}\n:host{--W:min(100vw,177.683dvh);--H:min(56.28vw,100dvh);--ink:#273c4f;--wood:#503024;--mint:#106c66;--fs:clamp(14px,calc(var(--W)*.019),23px)}\n:host{margin:0;background:#101f30;color:var(--ink);font:bold var(--fs)/1.45 \"Noto Sans CJK KR\",\"Malgun Gothic\",sans-serif;overflow:hidden;word-break:keep-all}\nbutton{cursor:pointer;font:inherit;line-height:1.15;white-space:nowrap}\nsvg{width:1.25em;height:1.25em;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;fill:none}\np,h2{margin:0}p{line-height:1.45;margin-top:.36em;letter-spacing:-.025em}\nheader{display:flex;align-items:center;justify-content:space-between;gap:12px}canvas{pointer-events:none;display:block}\n#callLab,#tokyoLabel,#lab,#handset,#callToast{font-family:Travel,ShelfLetter,'Malgun Gothic',sans-serif;font-weight:400}\n#callLab,#tokyoLabel,#callToast{position:absolute;display:flex;align-items:center;gap:.5em;color:#fffbe1;background:linear-gradient(#268886,#0e545c);border:2px solid #342025;box-shadow:inset 0 0 0 1px #ffd68c,0 2px #311a20;text-shadow:0 1px #102940;padding:.5em 1em;font-size:clamp(14px,calc(var(--W)*.019),23px);min-height:34px}\n#callLab{right:1.5%;bottom:3%;border-radius:2em}\n#callLab svg{width:1.2em;height:1.1em;stroke:#ffdf81;stroke-width:2}\n#tokyoLabel{left:1.5%;top:3%;border-radius:.7em}\n#callToast{position:fixed;top:5%;left:50%;transform:translateX(-50%);z-index:2;border-radius:1em;pointer-events:none;white-space:nowrap;animation:popIn .25s ease-out}\n#lab,#handset{padding:0;max-width:none;max-height:none;overflow:visible;outline:none;margin:auto}\n#lab::backdrop,#handset::backdrop{background:radial-gradient(ellipse,#0b153752,#091431b8);backdrop-filter:blur(3px)}\n#lab{width:min(94vw,540px);border:3px solid #44272a;border-radius:1.2em;padding:.87em 1em 1em;box-shadow:inset 0 0 0 .16em #fffdf4,0 .23em #422521,0 .45em 1em #180a20a8;background:linear-gradient(#fffcf0,#ffedcc);color:#473027;text-align:center;font-size:clamp(14px,min(4.3vw,5.45dvh),23px);max-height:96dvh;overflow:auto;touch-action:pan-y}\n#lab *{touch-action:pan-y}\n#lab button{min-height:0;padding:.48em .5em;border-radius:.6em}\n#labClose{font:900 1.2em/.9 sans-serif!important;padding:.15em!important;width:1.3em;color:white;background:linear-gradient(#ff9560,#d24421)}\n#lab h2{font:inherit;font-size:1.32em}\n#visitStatus{background:#edd6b1a1;border-radius:.55em;padding:.35em;color:#83441f;line-height:1.2}\n.labRow{display:flex;align-items:center;gap:.42em;margin:.75em 0}\n.labRow strong{font-weight:400;width:2.3em;text-align:left}\n.labRow button{flex:1}\n#labHelp{font-size:.92em;line-height:1.25}\n#visitNow{width:80%;margin-top:.65em;background:linear-gradient(#fff0a6,#ffc342);box-shadow:inset 0 .1em white,0 .14em #64300b}\n#handset{--u:min(.187vw,.093dvh,.85px);font-size:var(--u);width:510em;height:1000em;background:none;color:white;border:0;isolation:isolate}\n#handset button{min-height:0;outline-offset:.13em;transition:filter .14s}\n#handset button:active{filter:brightness(1.15)}\n#handset button:focus-visible{outline:.12em solid #ffbf37}\n#device{position:absolute;inset:0;border:5em solid #24101e;border-radius:78em;padding:10em;background:linear-gradient(125deg,#ffc8b1 0%,#ff4134 3%,#922027 14%,#f34136 15%,#ff7253 53%,#b51f1f 71%,#811320 93%,#ff4829 97%,#ffa77a);box-shadow:inset 0 4em 0 #ffcda6,inset 2em -6em 0 #78152b,0 7em 0 #401521,0 18em 40em #0a0b25b3}\n#device:before,#device:after{content:'';position:absolute;left:-10em;top:20%;width:9em;height:14%;z-index:-1;border:3em solid #38171d;background:linear-gradient(90deg,#ffaf8d,#ed3125,#8a1f31);border-radius:6em}\n#device:after{right:-10em;left:auto;top:26%;height:9%}\n.glass{position:relative;width:100%;height:100%;border:14em solid #151620;box-shadow:0 0 0 3em #460f18,0 -2em 0 4em #ffa280,inset 0 0 0 3em black;border-radius:64em;overflow:hidden;background:#0b122e;isolation:isolate}\n.lens{position:absolute;left:50%;top:12em;transform:translateX(-50%);width:126em;height:34em;border-radius:45em;background:#0e0d17;box-shadow:0 2em 2em #fff3;pointer-events:none}\n.lens:before,.lens:after{content:'';position:absolute;top:50%;transform:translateY(-50%);left:11%;width:17em;height:17em;border-radius:50%;background:radial-gradient(circle at 34% 38%,#91d9ff 4%,#17213e 22%,#090c1d 49%,#2d374d 62%,black 70%)}\n.lens:after{left:auto;right:16%;width:53%;height:7em;border-radius:6em;background:repeating-linear-gradient(90deg,#2a2d3c 0 2em,#151625 2em 4em)}\n#ring{position:absolute;inset:0;text-shadow:0 3em 4em #11173b}\n.sky{position:absolute;inset:0;background:linear-gradient(180deg,#0d153689,#3815525e 36%,#10143487 55%,#131633f5 89%),url(travel-media-v3/japan/sakura-stairs.webp) left center/auto 100%;filter:saturate(.98);z-index:-1}\n.sys{position:absolute;top:14em;left:39em;right:33em;display:flex;align-items:center;justify-content:space-between}\n.sys time{font:700 29em/1.1 sans-serif;letter-spacing:-.025em}\n.sys svg{width:89em;height:26em}\n.videoLabel{position:absolute;top:13.1%;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.36em;color:#fff8d8;font-size:37em;line-height:1;white-space:nowrap;text-shadow:0 .08em .14em #25173e}\n.videoLabel svg{stroke:none;fill:#ffed9a;width:1.2em;height:1em;filter:drop-shadow(0 .07em .05em #30174790)}\n#ring h2{font:400 85em/1 Travel;color:white;letter-spacing:.02em;text-align:center;position:absolute;top:19%;width:100%;text-shadow:0 .05em .08em #291032}\n.caller{position:absolute;left:21%;width:58%;top:34%;aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 6em #fffbcb,0 0 0 12em #d7803f,0 0 0 15em #633029,0 12em 34em #170e40}\n.friend{position:absolute;inset:0;background:url(seojun.webp) left .3% top .3%/201% 201% no-repeat}\n.caller .friend{border-radius:50%}\n.caller i,.caller b{position:absolute;inset:-5%;border:5em solid #ffefb9;border-radius:50%;animation:pulse 2s infinite;pointer-events:none}\n.caller b{animation-delay:-1s}\n.pick{position:absolute;left:0;right:0;bottom:8.8%;display:flex;justify-content:space-evenly;align-items:center}\n#handset .pick button{display:grid;justify-items:center;border:0;box-shadow:none;background:none;color:white;text-shadow:0 .06em .09em #161330;gap:.48em;font-size:43em;line-height:1;padding:.12em .21em}\n.pick i,#handset #hang{display:grid;place-items:center;border-radius:50%;color:#fff;width:3.04em;height:3.04em;padding:0;border:.09em solid var(--line);box-shadow:inset 0 .11em .03em #fffd,inset 0 -.13em .06em #0002,0 .1em var(--bottom),0 .19em .38em #070b2899}\n.red{background:linear-gradient(#ff9567,#fa4739 50%,#d41f34);--line:#57132d;--bottom:#8f1426}\n.jade{background:linear-gradient(#96ffb4,#19cc88 50%,#049867);--line:#103341;--bottom:#046657}\n.pick svg,#hang svg{width:59%;height:59%;filter:drop-shadow(0 .06em .04em #180e2c55)}\n.red svg{transform:rotate(135deg)}\n.homebar{position:absolute;bottom:16em;left:32%;width:36%;height:9em;background:#fff;border-radius:8em}\n.echo{position:absolute;top:27%;left:101%;width:125em;height:225em;pointer-events:none;filter:drop-shadow(0 5em #6c342b) drop-shadow(0 0 12em #efba51)}\n.echoL{transform:scaleX(-1);left:auto;right:101%}\n.echo b,.echo i{position:absolute;border:16em solid transparent;border-right-color:#ffe36b;inset:0;border-radius:50%;animation:ping 1.7s infinite;animation-delay:-1.45s}\n.echo i{inset:21% 35% 21% 0;animation-delay:0}\n#handset[data-state=ring] #device{animation:wobble 2.85s infinite}\n#answer svg{animation:bell 2.85s infinite}\n@keyframes ringIn{from{opacity:0;translate:0 35%;scale:.8}to{opacity:1;translate:0;scale:1}}\n#handset[open][data-state=ring]{animation:ringIn .34s cubic-bezier(.2,.75,.44,1.17)}\n@keyframes pulse{0%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(1.48)}}\n@keyframes ping{0%,55%,100%{opacity:.22}15%,30%{opacity:1}}\n@keyframes wobble{0%,12%,24%,100%{transform:rotate(0)}3%,9%,15%,21%{transform:rotate(-1.2deg)}6%,18%{transform:rotate(1.2deg)}}\n@keyframes bell{0%,22%,100%{rotate:0deg}5%,15%{rotate:18deg}10%,20%{rotate:-18deg}}\n#handset:not([data-state=ring]){--u:min(.052vw,.1dvh,.74px);width:1800em;height:918em}\n#handset:not([data-state=ring]) .echo{display:none}\n#handset:not([data-state=ring]) .lens{left:14em;top:50%;transform:translateY(-50%) rotate(-90deg) translateY(-50%);transform-origin:0 50%;margin-top:63em;height:33em;width:154em}\n#handset:not([data-state=ring]) #device:before,#handset:not([data-state=ring]) #device:after{height:10em;left:23%;width:11%;top:-10em}\n#handset:not([data-state=ring]) #device:after{left:36%;width:6%}\n#connected{display:grid;grid-template-columns:850em 1fr;background:#fff7df;height:100%}\n#feed{position:relative;overflow:hidden;background:#132133}\n#friendFace[data-face=\"1\"]{background-position:99.7% .3%}\n#friendFace[data-face=\"2\"]{background-position:.3% 99.7%}\n#friendFace[data-face=\"3\"]{background-position:99.7% 99.7%}\n#feed:after{content:'';position:absolute;inset:0;background:linear-gradient(#0d15372e,transparent 19%,transparent 70%,#080d2c52);pointer-events:none;box-shadow:inset -5em 0 0 #33172b;z-index:1}\n#meCam{position:absolute;left:42em;bottom:44em;width:185em;height:204em;box-shadow:0 6em 12em #140b2caa;z-index:2;border:6em solid #ffffed;border-radius:32em}\n#clockBadge{position:absolute;top:32em;left:40em;display:flex;align-items:center;background:#101028c9;color:white;border-radius:48em;gap:17em;padding:13em 27em;z-index:3}\n#clockBadge time{font:700 37em/1.1 Arial,sans-serif;letter-spacing:.02em;font-variant-numeric:tabular-nums}\n#clockBadge i{width:20em;height:20em;background:#57ffab;border-radius:50%;box-shadow:0 0 12em #52ffab99}\n#handset #hang{position:absolute;right:.66em;bottom:.74em;font-size:52em;width:2.9em;height:2.9em;z-index:2;cursor:pointer}\n#connected #conversation{position:relative;color:#38231e;background:radial-gradient(ellipse at 0 0,#fff9e4,transparent 60%),linear-gradient(120deg,#fffbee,#ffefd2);padding:37em 48em 45em 43em;display:flex;flex-direction:column;border-left:4em solid #c9854c}\n.nameRow{display:flex;justify-content:space-between;align-items:center;height:84em;flex:none}\n.nameRow>span{display:flex;gap:.55em;align-items:center;font:400 52em/1 Travel;color:#fff9db;text-shadow:0 .06em #14333c;background:linear-gradient(#239c90,#106064);border:.077em solid #3b2423;border-radius:.54em .54em .54em .11em;box-shadow:inset 0 0 0 .05em #ffe29c,0 .06em #7c4826;padding:.19em .55em .17em}\n.wave{display:flex;gap:.055em;align-items:center;justify-content:center;height:.75em}\n.wave b{display:block;width:.082em;background:#fff19b;border-radius:1em;height:50%;animation:talk .6s linear infinite alternate}\n.wave b:nth-child(even){height:88%;animation-delay:-.2s}\n.wave b:nth-child(3){height:65%;animation-delay:-.4s}\n.wave b:nth-child(4){height:100%;animation-delay:-.5s}\n@keyframes talk{from{scale:1 .5}to{scale:1 1.1}}\n#beats{display:flex;gap:21em;margin-right:12em}\n#beats i{border:3em solid #ba895e;background:#f4dab6;box-shadow:inset 3em 3em 1em #96521544;width:27em;height:27em;transform:rotate(45deg);border-radius:6em}\n#beats i.lit{background:linear-gradient(135deg,#fff9a9,#ffcb33 50%,#fa9616);border-color:#8a4d22;box-shadow:inset 3em 3em 0 #fff5a1,3em 2em #b77027}\n#speech{margin:0;flex:1;display:flex;align-items:center;font-size:51em;letter-spacing:-.024em;line-height:1.23;word-break:keep-all;text-wrap:pretty;overflow-wrap:anywhere;white-space:pre-line}\n#replies{display:grid;gap:22em}\n#replies button,#hangConfirm button{display:flex;align-items:center;white-space:normal;gap:.35em;text-align:left;padding:.15em .47em .16em .27em;height:2.32em;letter-spacing:-.015em;font-size:46em;line-height:1.04;background:linear-gradient(#fffef4,#ffeab9);color:#4b2b24;border:.083em solid #583327;box-shadow:inset 0 .075em white,inset 0 -.1em #f3c477,0 .09em #995129,0 .15em #542422;border-radius:.54em}\n#replies button:after{content:'';border-style:solid;border-width:.078em .078em 0 0;color:#9c582f;transform:rotate(45deg);width:.28em;height:.28em;flex:none;margin-left:auto}\n#replies button span{font-size:.89em;display:grid;place-items:center;min-width:1.5em;height:1.5em;background:#fff8dc;color:#96512c;border:.06em solid #d6a257;box-shadow:0 .04em white,inset 0 .05em #ae6e322f;border-radius:50%;margin-right:.15em}\n@media(hover:hover){#replies button:hover,#hangConfirm button:hover{background:linear-gradient(#fff6ba,#ffc655)}#handset button:hover{filter:brightness(1.08)}}\n#handset #replies button:active{translate:0 .07em;background:#ffda79;box-shadow:inset 0 -.06em #ac671f,0 .05em #53231c}\n#handset[data-state=bye] #speech{font-size:61em}\n#handset #bye,#hangConfirm #stay{justify-content:center;background:linear-gradient(#209882,#116066);color:white;text-shadow:0 .06em #123243;box-shadow:inset 0 .055em #86f1cc,0 .1em #273638}\n#handset #bye:after{display:none}\n#hangConfirm{position:absolute;inset:0;z-index:6;background:#0b102b9c;display:grid;place-items:center}\n#hangConfirm section{padding:60em;background:#fff7df;border:6em solid #4a2a25;box-shadow:0 9em #452521;border-radius:40em;color:#422224;text-align:center}\n#hangConfirm p{font-size:54em;margin:0 0 .6em}\n#hangConfirm button{display:inline-flex;padding:0 .6em;margin:0 .15em}\n#handset[open][data-state=live] #device{animation:connect .34s ease-out}\n@keyframes connect{from{transform:scale(.82) rotate(-7deg);opacity:.4}to{transform:none;opacity:1}}\n@keyframes popIn{from{opacity:0;top:2%}to{opacity:1;top:5%}}\n@media(max-aspect-ratio:1/1){\n #handset:not([data-state=ring]){--u:min(.102vw,.053dvh,.64px);width:936em;height:1776em}\n #connected{grid-template-columns:1fr;grid-template-rows:846em 1fr}\n #connected #conversation{border-left:0;padding:35em 41em 52em}\n #feed:after{box-shadow:inset 0 -5em 0 #33172b}\n #handset:not([data-state=ring]) .lens{transform:translateX(-50%);left:50%;top:12em;margin:0}\n #handset:not([data-state=ring]) #device:after,#handset:not([data-state=ring]) #device:before{display:none}\n}\n@media(prefers-reduced-motion:reduce){#handset,#handset *,#callToast{animation:none!important}}\n#handset:not(.keys) button:focus-visible{outline:none}\n#handset.keys button:focus-visible{outline:3px solid #0b95be}\n#handset.keys .pick button:focus-visible{outline-color:#fff089}\n\n#handset[data-state=live] #speech.longLine{font-size:46em;line-height:1.16}\n#mobileKey,#mobileMenu,.silence{font-family:Travel,ShelfLetter,sans-serif;font-weight:400}\n#mobileKey{position:absolute;right:2%;top:37%;font-size:clamp(.78px,calc(var(--H)*.00242),2px);height:100em;width:57em;min-height:0;padding:3em;border:2.6em solid #301322;border-radius:12em;background:linear-gradient(120deg,#ff9060 0%,#f83e31 30%,#a51928 49%,#ff6343 78%,#ffbf80);box-shadow:inset 0 1.6em #ffcc8d,inset 0 -2em #a81225,0 3em #481324,0 7em 6em #1b152e65;rotate:6deg;z-index:2}\n#mobileKey:before{content:'';position:absolute;right:97%;top:20%;width:4em;height:18em;border-radius:2em;background:#ef431c;border:1.3em solid #3e172b}\n#mobileKey:hover{filter:brightness(1.1);rotate:0deg}\n#mobileKey:active{scale:.96}\n.miniDisplay{position:relative;display:block;width:100%;height:100%;background:linear-gradient(#28225066,transparent 50%,#121431ba),url(travel-media-v3/japan/sakura-stairs.webp) left center/auto 100%;border:2.3em solid #1a1727;border-radius:8em;box-shadow:0 0 0 1em #681523}\n.miniEar,.notch{position:absolute;width:40%;height:6%;left:30%;top:1%;background:#11101c;border-radius:100em}\n.miniDisplay i{display:grid;place-items:center;background:linear-gradient(#69ffbb,#00a96c);border:1.8em solid #fff8d3;box-shadow:0 2em #1b3c43,0 2em 6em #101128aa;position:absolute;width:73%;aspect-ratio:1;left:13.5%;bottom:16%;border-radius:50%}\n.miniDisplay svg{width:63%;height:63%;color:white;filter:drop-shadow(0 1em #048b63)}\n.miniDisplay:after{content:'';position:absolute;bottom:5%;left:27%;width:46%;background:#fff;height:2em;border-radius:3em}\n#missCount,#keySilent{position:absolute;display:grid;place-items:center;background:linear-gradient(#ff6032,#d51d27);border:.12em solid #fffbe9;color:white;font-size:17em;min-width:1.55em;height:1.55em;right:-.55em;top:-.52em;border-radius:1em;padding:0 .19em;box-shadow:0 .1em #451120,0 .2em .28em #37151d66;rotate:-6deg;line-height:1}\n#keySilent{top:auto;bottom:-.4em;right:-.5em;background:#17354f;border-width:.1em}\n#mobileKey:has(#missCount:not([hidden])){filter:drop-shadow(0 0 5em #fff9b5)}\n#handset[data-who=\"harin\"] .friend,.friend[data-who=\"harin\"]{background-image:url(harin.webp)}\n#handset[data-state=ring] #device{animation:wobble 2.85s infinite,phoneLight 2.85s ease-in-out infinite}\n@keyframes phoneLight{0%,31%,100%{filter:drop-shadow(0 0 14em #ffd066aa)}8%,20%{filter:drop-shadow(0 0 12em #fffab3) drop-shadow(0 0 36em #ffaf20)}}\n#handset .silence,#mobileMenu .silence{display:flex;gap:.36em;align-items:center;justify-content:center;border:1px solid #ffffffcc;border-radius:2em;padding:.38em .8em;background:#101431ad;box-shadow:0 .13em #121534aa;color:white;min-height:0;text-shadow:0 .08em #160f34}\n.silence svg{height:1.08em;width:1.08em;stroke-width:2.2}\n#handset .silence{position:absolute;bottom:3.3%;left:50%;transform:translateX(-50%);font-size:32em;padding:.22em .74em}\n#handset .silence[aria-pressed=true],#mobileMenu .silence[aria-pressed=true]{background:#ffdc84;color:#603319;border-color:#fff5ca;text-shadow:none}\n#ring .pick{bottom:11%}\n#ring .videoLabel{top:10.4%}\n#ring h2{top:16.4%}\n#ring .caller{top:31%}\n#mobileMenu{--m:min(1.11vw,2.03dvh,14px);font-size:var(--m);padding:1em;width:80em;height:42em;max-width:none;max-height:none;background:linear-gradient(128deg,#ffc2a4,#ee3b30 10%,#9d172f 23%,#ff593c 53%,#ae1c27 85%,#ff9a63);border:.26em solid #341523;box-shadow:inset 0 .18em #ffdbb0,inset 0 -.2em #8c1932,0 .33em #481528,0 1em 3em #15112f88;border-radius:4em;overflow:visible;color:#482523}\n#mobileMenu::backdrop{background:#10153599;backdrop-filter:blur(3px)}\n.mobileGlass{display:flex;width:100%;height:100%;border-radius:3em;overflow:hidden;box-shadow:0 0 0 .68em #10111d,0 0 0 .78em #701623;background:#fff6dc}\n.sunset{width:37%;flex:none;display:flex;flex-direction:column;align-items:center;position:relative;color:#fff;text-shadow:0 .2em .4em #311744;background:linear-gradient(#20183c9a,#3a204e30 60%,#181a39db),url(travel-media-v3/japan/sakura-stairs.webp) left center/auto 100%}\n.notch{left:.53em;top:41%;width:1.35em;height:18%}\n.notch:before{content:'';position:absolute;top:12%;width:.75em;height:.75em;left:.3em;border-radius:50%;background:radial-gradient(at 30% 30%,#679ad5,#192841 45%,#112)}\n#dateStamp{font-size:2.18em;margin:2.65em 0 .14em}\n#phoneTime{font:600 6.15em/1 Arial,sans-serif;letter-spacing:-.045em}\n#mobileMenu .silence{position:absolute;bottom:1.43em;font-size:2.12em}\n.callsPane{flex:1;min-width:0;display:flex;flex-direction:column;background:linear-gradient(135deg,#fffdf0,#ffedca)}\n.callsPane header{margin:0 2.2em;padding:1.5em 0 1.24em;border-bottom:.22em solid #cf975b}\n.callsPane h2{font-size:2.95em;font-weight:400;letter-spacing:0;color:#175a5a}\n#phoneBack{padding:0;width:1.38em;height:1.38em;min-height:0;border-radius:.43em;font:700 2.9em/1 Arial;color:white;background:linear-gradient(#ff965b,#dd3920);box-shadow:inset 0 .06em #ffd99c,0 .08em #531c1e;border:.075em solid #531c1e}\n#callScroll{flex:1;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b7763f #ffe2bb;padding:0 2.2em .9em}\n#callScroll,#callScroll *{touch-action:pan-y}\n#callScroll:focus{outline:none}\n#callScroll article{display:flex;gap:1.2em;align-items:center;padding:1.36em 0;border-bottom:.16em dashed #d9b384}\n#callScroll article:last-child{border:none}\n.callPic{position:relative;flex:none;border-radius:50%;width:6.55em;height:6.55em;border:.24em solid #824424;overflow:hidden;box-shadow:0 .16em #e1ad6a}\n.callInfo{display:flex;flex:1;min-width:0;flex-direction:column;line-height:1.17}\n.callInfo strong{font-weight:400;font-size:2.41em}\n.callInfo small{font-size:1.9em;color:#744635}\n.callInfo time{font:600 .68em Arial,sans-serif;white-space:nowrap;color:#916149;margin-left:.54em}\n.missed .callInfo small{color:#bf291c}\n#callScroll button{height:2.32em;min-height:0;font-size:2.08em;border-radius:.6em;color:#fffcec;background:linear-gradient(#1c9886,#0b605f);border:.1em solid #311822;box-shadow:inset 0 .07em #aff6cd,0 .13em #3b231b;display:flex;align-items:center;padding:.25em .6em;gap:.32em}\n#callScroll button svg{width:1em;height:1em;color:#ffe99e}\n.noRecent{font-size:2.45em;color:#8c5834;display:grid;place-content:center;justify-items:center;gap:1em;height:100%}\n.noRecent svg{height:2.68em;width:2.68em;padding:.63em;color:#b27d4e;background:#f2deba;border-radius:50%}\n@media(max-aspect-ratio:1/1){\n #mobileMenu{--m:min(1.8vw,1.09dvh,11px);width:51em;height:81em}\n .mobileGlass{flex-direction:column}\n .sunset{width:100%;height:34%;background-position:left 42%;background-size:cover}\n .notch{top:.6em;left:41%;width:18%;height:1.44em}\n .notch:before{top:.33em;left:1em}\n #dateStamp{margin-top:2em}\n #mobileMenu .silence{bottom:1.1em}\n #mobileKey{font-size:clamp(.59px,calc(var(--H)*.0028),1.18px);top:32%;right:2.4%}\n}\n#lab{font-size:clamp(13px,min(4vw,4.51dvh),22px)}\n#lab .labRow{margin:.61em 0}\n@media(prefers-reduced-motion:reduce){#handset[data-state=ring] #device{filter:drop-shadow(0 0 26em #ffcb52)}}\n\n/* Noninteractive notifications follow the handset drawn on the desk. */\n#deskStatus{position:absolute;width:0;height:0;pointer-events:none;font:400 clamp(10px,calc(var(--H)*.029),20px)/1 Travel,sans-serif}\n#deskStatus #missCount,#deskStatus #keySilent{font-size:1em;rotate:none;top:auto;bottom:-.3em;right:auto;left:.22em;box-shadow:0 .13em .2em #39201d88}\n#deskStatus #keySilent{left:auto;right:.24em}\n\n#callToast{z-index:1000;top:14%;animation:none}</style><dialog id=\"handset\" aria-label=\"주니와 영상 통화\">\n <div id=\"device\">\n  <div class=\"glass\">\n   <section id=\"ring\">\n    <div class=\"sky\"></div>\n    <div class=\"sys\"><time id=\"walltime\"></time><svg viewBox=\"0 0 55 16\"><path d=\"M2 13v-2m5 2V8m5 5V5m5 8V2\"/><rect x=\"28\" y=\"2\" width=\"22\" height=\"12\" rx=\"3\" stroke-width=\"1.6\"/><path d=\"M53 7v2\"/><rect x=\"30\" y=\"4\" width=\"16\" height=\"8\" rx=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg></div>\n    <div class=\"videoLabel\"><svg viewBox=\"0 0 26 20\"><rect x=\"1\" y=\"3\" width=\"16\" height=\"14\" rx=\"3\"/><path d=\"M18 7l7-4v14l-7-4z\"/></svg>영상 통화</div>\n    <h2 id=\"incomingName\"></h2>\n    <div class=\"caller\"><div class=\"friend\"></div><i></i><b></b></div>\n    <div class=\"pick\">\n     <button id=\"decline\"><i class=\"red\"><svg><use href=\"#handIcon\"/></svg></i>거절</button>\n     <button id=\"answer\" autofocus><i class=\"jade\"><svg><use href=\"#handIcon\"/></svg></i>받기</button>\n    </div>\n    <button class=\"silence\"><svg><use href=\"#bellIcon\"/></svg><span>소리 켜짐</span></button><div class=\"homebar\"></div>\n   </section>\n   <section id=\"connected\" hidden>\n    <div id=\"feed\">\n     <div id=\"friendFace\" class=\"friend\"></div>\n     <div id=\"clockBadge\"><i></i><time>00:00</time></div>\n     <canvas id=\"meCam\" width=\"200\" height=\"220\" aria-label=\"내 캐릭터\"></canvas>\n     <button id=\"hang\" class=\"red\" aria-label=\"통화 종료\"><svg><use href=\"#handIcon\"/></svg></button>\n    </div>\n    <div id=\"conversation\">\n     <div class=\"nameRow\"><span><span id=\"screenName\"></span> <i class=\"wave\"><b></b><b></b><b></b><b></b><b></b></i></span><div id=\"beats\"></div></div>\n     <p id=\"speech\" aria-live=\"polite\"></p>\n     <div id=\"replies\"></div>\n    </div>\n   </section>\n   <div id=\"hangConfirm\" hidden>\n    <section><p>통화를 마칠까?</p><button id=\"stay\">계속 통화</button><button id=\"endCall\">통화 종료</button></section>\n   </div>\n   <div class=\"lens\"></div>\n  </div>\n  <div class=\"echo echoL\"><i></i><b></b></div><div class=\"echo echoR\"><i></i><b></b></div>\n </div>\n</dialog>\n<svg width=\"0\" height=\"0\" style=\"position:absolute;width:0;height:0\" aria-hidden=\"true\"><defs>\n <symbol id=\"handIcon\" viewBox=\"0 0 32 32\"><path fill=\"currentColor\" stroke=\"none\" d=\"M4 3q4-3 6 0l3 6q1 2-1 4l-2 1q3 6 9 8l2-3q1-2 4 0l5 3q2 2-1 6c-2 3-6 3-11 1C10 26 4 19 2 11 1 8 1 5 4 3Z\"/></symbol>\n</defs></svg>\n<div id=\"callToast\" role=\"status\" hidden></div>\n<svg aria-hidden=\"true\" style=\"position:fixed;width:0;height:0\"><defs>\n <symbol id=\"bellIcon\" viewBox=\"0 0 24 24\"><path stroke-linejoin=\"round\" d=\"M12 2v2M5 11a7 7 0 0 1 14 0c0 4 2.4 4.5 2.4 6.5H2.6C2.6 15.5 5 15 5 11M10 21q2 2 4 0\"/></symbol>\n <symbol id=\"offIcon\" viewBox=\"0 0 24 24\"><path d=\"M12 2v2M10 4.3a7 7 0 0 1 9 6.7M5.6 8Q5 9 5 11c0 4-2.4 4.5-2.4 6.5H15M10 21q2 2 4 0M2 2l20 20\"/></symbol>\n</defs></svg>\n<dialog id=\"mobileMenu\" aria-label=\"스마트폰\">\n <div class=\"mobileGlass\">\n  <div class=\"sunset\">\n   <div class=\"notch\"></div>\n   <div id=\"dateStamp\"></div><time id=\"phoneTime\"></time>\n   <button class=\"silence\"><svg><use href=\"#bellIcon\"/></svg><span>소리 켜짐</span></button>\n  </div>\n  <div class=\"callsPane\">\n   <header><h2>최근 통화</h2><button id=\"phoneBack\" aria-label=\"스마트폰 닫기\">×</button></header>\n   <div id=\"callScroll\" tabindex=\"0\"></div>\n  </div>\n </div>\n</dialog>\n";
 const $=id=>view.getElementById(id)||bar.getElementById(id);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),inTokyo=true;
 let kid=0,profile='';
 const topicStyle=document.createElement('style');
 topicStyle.textContent='.callInfo small.topic{font-size:1.7em;color:#23596b;margin-top:.18em}';
 view.append(topicStyle);
 let mode='play';
 function change(m){mode=m;window.phoneActive=true;clearMove();tokyo.packPause()}
 function play(){keys.clear();mode='play';window.phoneActive=false;sync();tokyo.packResume()}

 const panel=$('handset'),lab=$('lab'),feed=$('friendFace'),answers=$('replies'),words=$('speech');
 let visit,trial,scene,odds,stage='idle',story,round,question,started,confirming=false;
 let ac,ringTimer,elapsedTimer,closeTimer,hintTimer,unblockTimer,lastTime=0,locked=false;
 document.addEventListener('keydown',e=>{if(e.key==='Tab')panel.classList.add('keys')},true);
 document.addEventListener('pointerdown',()=>panel.classList.remove('keys'),true);
 let memoryKey;
 function beginStory(){
  memoryKey='home.phone.story.v2.'+kid+'.'+caller;

  story=episode?travelStories.start(episode,returning,callContext,rows().filter(r=>r.friend===caller&&r.type==='incoming').length):conversations.start({friend:caller,jp:false,book:false,memory:read(memoryKey),returning});
  question=story.root
 }
 function respond(node){
  if(node.options){question=node}
  else{
   question=null;
   if(!episode)store(memoryKey,node.memory);

  }
  speak(node.line,node.face)
 }
 const pad2=n=>String(n).padStart(2,'0');
 function time(){const t=new Date();return pad2(t.getHours())+':'+pad2(t.getMinutes())}
 function duration(){const s=Math.floor((Date.now()-started)/1000);return pad2(Math.floor(s/60))+':'+pad2(s%60)}
 function audio(){
  if(!window.AudioContext)return;
  try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
 }
 function notes(hz,vol=.032,step=.13){
  if(silent||ac?.state!=='running'||document.hidden)return;
  hz.forEach((f,i)=>{
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*step;
   voices.add(o);o.onended=()=>voices.delete(o);o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+step*1.7);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+step*1.8)
  })
 }
 for(const event of ['pointerdown','keydown'])window.addEventListener(event,audio,{once:true,capture:true});
 const ringSound=()=>notes([523,659,784,659],.008,.17);
 function toast(s){
  $('callToast').textContent=s;$('callToast').hidden=false;clearTimeout(hintTimer);
  hintTimer=setTimeout(()=>$('callToast').hidden=true,2400)
 }
 const contacts={seojun:{name:'주니'},harin:{name:'로미'}};
 const menu=$('mobileMenu'),list=$('callScroll');
 const phoneKeys=[document.getElementById('mobileKey'),bar.getElementById('mobileKey')];
 const voices=new Set(),ram=new Map(),soundKey='home.phone.silent.v1';
 const key=()=>'home.phone.recent.v1.'+kid;
 let silent=false,who='any',pendingWho='any',caller,returning=false,menuTime;
 function read(k){
  const name=profile+k;
  if(ram.has(name))return ram.get(name);
  try{return JSON.parse(roomStorage().getItem(name))}catch{return null}
 }
 function store(k,v){
  const name=profile+k;
  try{roomStorage().setItem(name,JSON.stringify(v));ram.delete(name)}catch{ram.set(name,v)}
 }
 function rows(){const data=read(key());return Array.isArray(data)?data.filter(r=>r&&Object.hasOwn(contacts,r.friend)):[]}
 // Checking recent calls clears the badge but preserves the return-call option.
 function canCallBack(row){return !row.calledBack&&(row.type==='missed'||row.type==='rejected')}
 function unread(row){return canCallBack(row)&&!row.seen}
 function logCall(type,length=''){
  const data=rows();data.unshift({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),friend:caller,when:Date.now(),type,length,episode,context:callContext,topic:story?.topic||null});
  // Keep every unanswered call available. Bound the completed history.
  let n=0;store(key(),data.filter(r=>canCallBack(r)||++n<=30))
 }
 function sync(){
  const n=rows().filter(unread).length;
  for(const anchor of phoneKeys){
   const count=anchor.querySelector('#missCount');
   count.hidden=!n;count.textContent=n>99?'99+':n;
   anchor.setAttribute('aria-label','휴대폰'+(n?', 확인하지 않은 부재중 또는 거절 전화 '+n+'건':'')+(silent?', 무음':''));
   anchor.querySelector('#keySilent').toggleAttribute('hidden',!silent)
  }
  for(const button of view.querySelectorAll('.silence')){
   button.setAttribute('aria-pressed',silent);
   button.setAttribute('aria-label',silent?'무음 해제':'무음으로 바꾸기');
   button.querySelector('use').setAttribute('href',silent?'#offIcon':'#bellIcon');
   button.querySelector('span').textContent=silent?'무음':'소리 켜짐'
  }
 }
 function hush(){for(const o of voices){try{o.stop()}catch{}}voices.clear()}
 for(const button of view.querySelectorAll('.silence'))button.onclick=()=>{
  silent=!silent;hush();store(soundKey,silent);sync();if(!silent&&stage==='ring')ringSound()
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 window.addEventListener('storage',e=>{
  if(e.key===profile+soundKey){silent=read(soundKey)===true;if(silent)hush();sync()}
  if(e.key===profile+key()){if(menu.open)renderLog();else sync()}
 });
 function tag(t,cls,value=''){const a=document.createElement(t);a.className=cls;a.textContent=value;return a}
 function symbol(){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#handIcon');svg.append(use);svg.setAttribute('aria-hidden','true');return svg
 }
 function renderLog(){
  const data=rows();list.replaceChildren();
  if(!data.length){const empty=tag('div','noRecent','아직 통화 기록이 없어요.');empty.prepend(symbol());list.append(empty)}
  for(const row of data){
   const name=contacts[row.friend].name,d=new Date(row.when),date=(d.getMonth()+1)+'월 '+d.getDate()+'일 ';
   const item=tag('article',row.calledBack?'returned':row.type),pic=tag('div','callPic'),portrait=tag('div','friend'),info=tag('div','callInfo');
   portrait.dataset.who=row.friend;pic.append(portrait);
   const title=tag('strong','',name);
   title.append(tag('time','',date+pad2(d.getHours())+':'+pad2(d.getMinutes())));
   const labels={missed:'부재중 전화',rejected:'수신 거절',incoming:'받은 전화',outgoing:'다시 건 전화',returned:'부재중 · 다시 걸기 완료'};
   const status=row.calledBack?(row.type==='rejected'?'거절 · 다시 걸기 완료':'부재중 · 다시 걸기 완료'):labels[row.type];
   info.append(title,tag('small','',status+'  '+row.length));
   if(row.topic){
    const title=row.topic.replace(/^.+의 (양말 인형|비밀 기지)$/,(_,item)=>name+'의 '+item)
    info.append(tag('small','topic',title))
   }item.append(pic,info);
   if(canCallBack(row)){
    const button=tag('button','','다시 걸기');button.prepend(symbol());
    button.setAttribute('aria-label',name+'에게 다시 걸기');
    button.onclick=()=>callback(row.id);item.append(button)
   }
   list.append(item)
  }
  if(menu.open && !document.hidden && data.some(unread)){
   for(const row of data)if(unread(row))row.seen=true;
   store(key(),data)
  }
  sync()
 }
 document.addEventListener('visibilitychange',()=>{if(menu.open&&!document.hidden)renderLog()});
 function open(){
  if(mode!=='play'||stage!=='idle'||lesson||fly||!host.hidden||!talk.hidden||book.open||bagScreen.open||travelHelp.open||waitingForArt||portrait.matches)return;
  change('phone');$('callToast').hidden=true;
  const update=()=>{const d=new Date();$('phoneTime').textContent=time();$('dateStamp').textContent=(d.getMonth()+1)+'월 '+d.getDate()+'일 '+'일월화수목금토'[d.getDay()]+'요일'};
  update();menuTime=setInterval(update,1000);menu.showModal();renderLog();list.scrollTop=0
 }
 function leaveMenu(){clearInterval(menuTime);menu.close()}
 function closeMenu(){leaveMenu();play()}
 $('phoneBack').onclick=closeMenu;
 menu.oncancel=e=>{e.preventDefault();closeMenu()};outsideTap(menu,closeMenu);
 function identify(id){
  caller=id;const name=contacts[id].name;
  panel.dataset.who=id;panel.setAttribute('aria-label',name+' 영상 통화');
  $('incomingName').textContent=$('screenName').textContent=name
 }
 function callback(id){
  if(!menu.open||stage!=='idle')return;
  const data=rows(),item=data.find(r=>r.id===id&&canCallBack(r));
  if(!item){renderLog();return}
  item.calledBack=true;store(key(),data);leaveMenu();
  episode=travelStories.get(item.episode)?.friend===item.friend?item.episode:null;
  callContext=item.context||{};returning=true;identify(item.friend);stage='ring';
  $('connected').inert=false;$('hangConfirm').hidden=true;
  answer();panel.showModal()
 }
 let episode=null,callContext={},frameId=0,last=0;
 const recentKey=()=>'phone.japan7.recentEpisodes.'+kid;
 function refresh(){
  silent=read(soundKey)===true;
  sync()
 }
 function resetVisit(){
  cancelAnimationFrame(frameId);frameId=0;
  visit=null;story=null;episode=null;callContext={};
  $('callToast').hidden=true;clearTimeout(hintTimer)
 }
 function init(){
  resetVisit();kid=girl?1:0;
  ram.clear();profile='worldtravel.phone.v1.'+playProfile()+'.';
  refresh();resumeReturn()
 }
 function startVisit(homecoming=false){
  const history=read(recentKey());
  visit={enabled:homecoming||Math.random()<.5,homecoming,recent:Array.isArray(history)?history:[],tried:new Map(),rolled:new Set(),
   pending:null,wait:0,fired:false,result:'',left:30000}
 }
 function schedule(){
  if(frameId)return;
  last=performance.now();frameId=requestAnimationFrame(tick)
 }
 // A single draw per new activity, at most one incoming call per Japan visit.
 function progress(id,detail){
  if(!visit)startVisit();
  if(!visit.enabled||visit.fired||!travelStories.get(id))return;
  const repeat=visit.tried.has(id);
  if(id==='fish')visit.tried.delete('pause');
  if(id==='pause')visit.tried.delete('fish');
  visit.tried.delete(id);visit.tried.set(id,detail);
  if(visit.pending){visit.pending=id;return}
  if(repeat||visit.rolled.has(id))return;
  visit.rolled.add(id);
  const seen=visit.recent.includes(id);
  const chance=id==='sakura'?.16:Math.min(1,.32+.14*(visit.rolled.size-2));
  if(Math.random()>=chance*(seen?.3:1))return;
  visit.pending=id;visit.wait=2200+Math.random()*2300;schedule()
 }
 // One decision per international trip. A stopover in ICN is not a return home.
 function currentReturn(){
  const event=trip?.homecoming;
  return trip?.at===6&&event?.leg===trip.log.length?event:null
 }
 function landed(){
  if(trip.at!==6||trip.goal!=null||trip.log.length<2||trip.log.at(-2)===6){
   if(trip.homecoming)delete trip.homecoming;
   return
  }
  const departure=trip.log.at(-2);
  const lastHome=trip.log.lastIndexOf(6,trip.log.length-2);
  const explored=trip.lastOuting;
  const from=Number.isInteger(explored)&&explored>lastHome&&explored<trip.log.length-1?trip.log[explored]:departure;
  const other=trip.lastHomeCaller==='harin'?'seojun':'harin';
  const friend=trip.lastHomeCaller?other:(Math.random()<.5?'harin':'seojun');
  const pending=Math.random()<.5;
  if(pending)trip.lastHomeCaller=friend;
  trip.homecoming={leg:trip.log.length,pending,settled:false,episode:'return-'+friend,
   context:{detail:{country:lands[from],city:cities[from],from,flightCity:cities[departure]}}};
  resumeReturn()
 }
 function resumeReturn(){
  const event=currentReturn();
  if(!event?.pending||event.settled||visit?.homecoming)return;
  startVisit(true);
  visit.pending=event.episode;visit.wait=4000+Math.random()*4000;
  schedule()
 }
 // Share the pre-drawn outcome with the room. An unfinished tour or a reload
 // should not spend the call until the phone actually rings.
 function atHome(){
  const event=currentReturn();
  if(!event||event.settled)return null;
  if(!event.pending){event.settled=true;return {pending:false}}
  return {episode:event.episode,context:event.context,pending:true,claim(){
   if(!event.pending||event.settled||currentReturn()?.leg!==event.leg)return false;
   event.pending=false;event.settled=true;
   return true
  }}
 }
 function tick(now){
  frameId=0;
  if(!visit)return;
  const elapsed=Math.min(150,now-last);last=now;
  if(stage==='ring'&&!document.hidden){
   visit.left-=elapsed;
   if(visit.left<=0)finish('부재중 영상 통화')
  }else if(visit.pending&&mode==='play'&&stage==='idle'){
   const free=visit.homecoming?airportOpen()&&trip.at===6&&!lesson&&!document.querySelector("dialog[open]")&&!route.length&&!keys.size&&!motion&&!tokyo.direction()&&intent<0&&!waitingForArt&&!travelHelp.open:tokyo.canRing();
   if(!free)visit.wait=Math.max(visit.wait,1000);
   else if((visit.wait-=elapsed)<=0){
    visit.fired=true;
    episode=visit.pending;visit.pending=null;
    const earlier=[...visit.tried.keys()].reverse().find(id=>id!==episode);
    callContext={detail:visit.tried.get(episode)};
    if(earlier)callContext.earlier={id:earlier,detail:visit.tried.get(earlier)};
    who=travelStories.get(episode).friend;
    if(visit.homecoming){
     const event=currentReturn()
     if(!event||!event.pending||event.settled){resetVisit();return}
     callContext=event.context;event.pending=false
    }else store(recentKey(),[episode,...visit.recent.filter(v=>v!==episode)].slice(0,4));
    story=null;incoming()
   }
  }
  if(visit&&(visit.pending||stage==='ring'))frameId=requestAnimationFrame(tick)
 }
 function incoming(){
  if(mode!=='play'||visit.result||stage!=='idle')return;
  returning=false;identify(who==='any'?(Math.random()<.5?'seojun':'harin'):who);
  visit.wait=0;stage='ring';change('phone');$('callToast').hidden=true;
  $('walltime').textContent=time();panel.dataset.state=stage;
  $('ring').hidden=false;$('connected').hidden=true;$('connected').inert=false;$('hangConfirm').hidden=true;
  panel.showModal();$('answer').focus({preventScroll:true});ringSound();
  ringTimer=setInterval(ringSound,2850)
 }
 function self(){
  const g=$('meCam').getContext('2d');
  const location=field.hidden?bar.querySelector('#jp canvas'):airportBackground();
  g.fillStyle='#68b5cd';g.fillRect(0,0,200,220);
  if(location.width&&location.height)g.drawImage(location,0,0,300,330,0,0,200,220);
  if(atlas.naturalWidth)g.drawImage(atlas,20,(girl?800:0),100,110,0,10,200,220)
 }
 function answer(){
  if(stage!=='ring')return;
  clearInterval(ringTimer);hush();notes([660,880],.016);stage='live';started=Date.now();round=0;
  beginStory();
  panel.dataset.state=stage;$('ring').hidden=true;$('connected').hidden=false;
  self();$('hang').hidden=false;
  const timer=()=>{$('clockBadge').lastElementChild.textContent=duration()};
  timer();elapsedTimer=setInterval(timer,500);respond(story.root)
 }
 function speak(reaction,expression){
  locked=true;clearTimeout(unblockTimer);unblockTimer=setTimeout(()=>locked=false,300);
  feed.dataset.face=expression;feed.setAttribute('aria-label',['손을 흔드는 ','미소 짓는 ','활짝 웃는 ','궁금한 표정의 '][expression]+contacts[caller].name);feed.setAttribute('role','img');
  words.textContent=reaction;
  words.classList.toggle('longLine',reaction.length>44);
  $('beats').replaceChildren();
  $('beats').setAttribute('aria-label',question?'대화 '+(round+1)+' / '+story.turns:'대화 마무리');
  for(let j=0;j<story.turns;j++){
   const b=document.createElement('i');if(j<=round)b.className='lit';$('beats').append(b)
  }
  answers.replaceChildren();
  const displayed=question;
  if(question)question.options.forEach((opt,i)=>{
   const b=document.createElement('button'),n=document.createElement('span');
   n.textContent=i+1;b.append(n,opt.answer);answers.append(b);
   b.onclick=()=>{
    if(locked||stage!=='live'||confirming||question!==displayed)return;
    notes([660,880],.022,.067);round++;
    respond(opt.next())
   }
  });
  else{
   stage='bye';panel.dataset.state=stage;$('hang').hidden=true;
   const end=document.createElement('button');end.id='bye';end.textContent='통화 마치기';end.onclick=()=>{if(!locked)finish()};answers.append(end);
   closeTimer=setTimeout(()=>finish(),6000)
  }
  if(!reduced.matches)words.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220);
  answers.firstElementChild.focus({preventScroll:true})
 }
 function askEnd(on){
  confirming=on;$('hangConfirm').hidden=!on;$('connected').inert=on;
  (on?$('stay'):$('hang')).focus({preventScroll:true})
 }
 function finish(result){
  if(stage==='idle')return;
  clearInterval(ringTimer);clearInterval(elapsedTimer);clearTimeout(closeTimer);clearTimeout(unblockTimer);
  hush();
  logCall(returning?'outgoing':result==='수신 거절'?'rejected':result?'missed':'incoming',result?'':duration());
  const label=contacts[caller].name+'  ·  '+(result||'영상 통화 '+duration());
  if(!returning)visit.result=label;
  stage='idle';confirming=false;panel.close();if(!result)notes([620,440],.013);play();
  toast(result?label:'통화가 끝났어요.  '+duration())
 }
 $('answer').onclick=answer;$('decline').onclick=()=>finish('수신 거절');
 $('hang').onclick=()=>askEnd(true);$('stay').onclick=()=>askEnd(false);$('endCall').onclick=()=>finish();
 function back(){
  if(stage==='ring')finish('부재중 영상 통화');
  else if(stage==='bye')finish();
  else if(stage==='live')askEnd(!confirming)
 }
 panel.oncancel=e=>{e.preventDefault();back()};
 function outsideTap(box,action){
  let start=null;
  const isOut=e=>{
   const r=box.getBoundingClientRect();
   return e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
  };
  box.addEventListener('pointerdown',e=>{start=e.isPrimary&&e.button===0&&isOut(e)?e:null});
  box.addEventListener('pointercancel',()=>start=null);
  box.addEventListener('pointerup',e=>{
   const down=start;start=null;
   if(down?.pointerId===e.pointerId&&isOut(e)&&Math.hypot(down.clientX-e.clientX,down.clientY-e.clientY)<9){e.preventDefault();action()}
  })
 }
 outsideTap(panel,back);
 $('hangConfirm').onclick=e=>{if(e.target===$('hangConfirm'))askEnd(false)};
 return {init,open,sync,refresh,progress,resetVisit,landed,resumeReturn,atHome,storage:{read,store}}
})();

if(trip&&!field.hidden)streetPhone.init();
