/* トクナビ サイト横断検索 2026-12-18
全ページ共通：追尾ヘッダー検索（PCバー／スマホ検索アイコン→入力バー）＋総合トップ検索エリア
データ：assets/search-index.json（遅延読み込み） */
(function(){
"use strict";
var script=document.currentScript;
var root=(script&&script.getAttribute("data-root"))||"";
var section=(script&&script.getAttribute("data-section"))||"";
var isPortal=script&&script.getAttribute("data-portal")==="1";
var INDEX_URL=root+"assets/search-index.json";
var cache=null,loading=null;
function loadIndex(){
if(cache)return Promise.resolve(cache);
if(loading)return loading;
loading=fetch(INDEX_URL).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
.then(function(j){cache=j;return j;});
return loading;
}
function norm(s){
s=(s||"").toLowerCase();
s=s.replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60);});
s=s.replace(/[Ａ-Ｚａ-ｚ０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xfee0);});
return s.replace(/[\s　・｜|()（）「」\-ー]/g,"");
}
function score(e,q){
var t=norm(e.t),r=norm(e.r),k=norm(e.k),b=norm(e.b+e.g+e.s);
if(t===q)return 100;
if(t.indexOf(q)===0)return 80;
if(t.indexOf(q)>=0)return 60;
if(r.indexOf(q)>=0)return 50;
if(k.indexOf(q)>=0)return 40;
if(b.indexOf(q)>=0)return 30;
return 0;
}
function search(list,query,filter){
var q=norm(query); if(!q)return [];
var out=[];
for(var i=0;i<list.length;i++){
var e=list[i];
if(filter&&filter!=="all"&&e.d!==filter)continue;
var sc=score(e,q); if(!sc)continue;
if(section&&e.d===section)sc+=1000; /* 現在部門を最優先 */
out.push({e:e,sc:sc,i:i});
}
out.sort(function(a,b){return b.sc-a.sc||a.i-b.i;});
return out.slice(0,12).map(function(x){return x.e;});
}
var css=""
+".mobile-search-bar,.mobile-search-backdrop{display:none!important}" /* 古い下バー検索（候補なし）は出さない。下バーの検索は新しい横断検索を開く */
+".tn-kw-wrap{position:relative}"
+".tn-search{position:relative;flex:1 1 auto;max-width:420px;margin:0 12px;min-width:0}"
+".tn-search-box{display:flex;align-items:center;gap:6px;background:#fff;border:1.5px solid var(--line,#dde6ea);border-radius:999px;padding:0 12px;min-height:38px}"
+".tn-search-box:focus-within{border-color:var(--teal,#0e7c6b);box-shadow:0 0 0 3px rgba(14,124,107,.15)}"
+".tn-search-icon{display:inline-flex;flex:none;color:var(--teal,#0e7c6b);line-height:0}"
+".tn-search-icon svg{width:18px;height:18px;display:block}"
+".tn-search input{flex:1;min-width:0;border:none;outline:none;background:transparent;font:inherit;font-size:14px;color:var(--ink,#17323d);padding:8px 0}"
+".tn-search-results{position:absolute;left:0;right:0;top:calc(100% + 6px);background:#fff;border:1px solid var(--line,#dde6ea);border-radius:14px;box-shadow:0 12px 32px rgba(15,59,77,.18);overflow:hidden;z-index:60;max-height:min(70vh,520px);overflow-y:auto}"
+".tn-search-results[hidden]{display:none}"
+".tn-hit{display:flex;align-items:center;gap:10px;padding:10px 12px;text-decoration:none;color:var(--ink,#17323d);border-bottom:1px solid #eef3f5}"
+".tn-hit:last-child{border-bottom:none}"
+".tn-hit:hover,.tn-hit:focus{background:#f2f8f7}"
+".tn-badge{flex:none;font-size:11px;font-weight:800;color:#fff;background:var(--teal,#0e7c6b);border-radius:999px;padding:3px 8px;white-space:nowrap}"
+".tn-badge.elementary{background:#2b6cb0}.tn-badge.junior{background:var(--navy,#0f3b4d)}"
+".tn-badge.shikaku{background:#b7791f}.tn-badge.kentei{background:#dd6b20}"
+".tn-hit-title{font-size:14px;font-weight:700;line-height:1.35}"
+".tn-empty{padding:12px;font-size:13px;color:#5a7180}"
+".tn-search-btn{display:none;flex:none;border:none;background:transparent;color:var(--navy,#0f3b4d);line-height:0;padding:8px 6px;cursor:pointer;min-width:34px;min-height:38px}"
+".tn-search-btn svg{width:20px;height:20px;display:block}"
+".tn-search-close{flex:none;border:none;background:transparent;font-size:16px;padding:6px;cursor:pointer;color:#5a7180}"
/* 文字だけヘッダー用のブランド（ロゴ＋部門名）。PC・スマホ共通、大きさだけ切り替える */
+".tn-mobile-brand{display:flex;align-items:center;gap:8px;flex:none;white-space:nowrap;font-size:17px;font-weight:900;color:var(--navy,#0f3b4d)}"
+".tn-mobile-brand a{color:inherit;text-decoration:none;display:inline-flex;align-items:center}"
+".tn-mobile-brand img{height:34px;width:auto;display:block}"
+".tn-pc-quick{text-decoration:none;font-weight:800;font-size:14px;padding:9px 16px;border-radius:999px;background:var(--navy,#0f3b4d);color:#fff;min-height:40px;display:inline-flex;align-items:center;white-space:nowrap;flex:none}"
+"@media(max-width:767px){"
+".tn-search{display:none}"
+".tn-search-btn{display:inline-flex;align-items:center;justify-content:center;flex:0 0 38px;width:38px;min-width:38px;padding:8px 7px;margin-left:auto}"
/* YouTubeスマホ版参考：ロゴ｜サイトの名前｜検索｜ハンバーガー（区切り線なし）。白帯のボタン類は全部ハンバーガーメニューへ収め、スマホだけ隠す（PCは現状維持） */
+".topbar-in{gap:4px;flex-wrap:nowrap}"
+".topbar .logo{flex:none;white-space:nowrap;min-width:0;font-size:12.5px!important;gap:4px}"
+".topbar .logo img{height:23px!important;width:auto}"
+".topbar.tn-plain{gap:4px;flex-wrap:nowrap;padding:8px 12px}"
+".topbar-actions{gap:2px;flex:none;margin-left:auto;flex-wrap:nowrap}"
+".topbar .menu-btn{flex:0 0 34px;min-width:34px;order:99}"
/* ページ側の .topbar .top-quick:not(.top-quick-sub){display:inline-flex!important} より詳細度を上げないとスマホでボタンが残り、押し潰されて空ボタンに見える */
+"html body .topbar .top-quick:not(.top-quick-sub),html body .topbar .top-quick.top-quick-sub,html body .topbar .nav,html body .topbar .theme-toggle{display:none!important}"
+".tn-hide-mobile{display:none!important}"
+".tn-mobile-brand{display:flex;align-items:center;gap:4px;flex:none;white-space:nowrap;font-size:12.5px;font-weight:900;color:var(--navy,#0f3b4d)}"
+".tn-mobile-brand a{color:inherit;text-decoration:none;display:inline-flex;align-items:center}"
+".tn-mobile-brand img{height:23px;width:auto;display:block}"
+".tn-menu-btn{display:inline-flex;align-items:center;justify-content:center;order:99;flex:0 0 34px;width:34px;min-width:34px;min-height:38px;padding:8px 6px;border:none;background:transparent;cursor:pointer}"
+".tn-menu-bars{display:inline-flex;flex-direction:column;gap:5px}"
+".tn-menu-bars span{display:block;width:20px;height:2.5px;border-radius:2px;background:var(--navy,#0f3b4d)}"
+".tn-menu-panel{position:absolute;left:0;right:0;top:100%;z-index:65;background:#fff;border-bottom:1px solid var(--line,#dde6ea);box-shadow:0 14px 30px rgba(15,59,77,.16);padding:8px 16px 14px}"
+".tn-menu-panel[hidden]{display:none}"
+".tn-menu-panel a{display:block;padding:10px 4px;text-decoration:none;font-weight:800;color:var(--navy,#0f3b4d);border-bottom:1px solid #eef3f5}"
+".tn-menu-panel a:last-child{border-bottom:none}"
+"body.tn-search-open .tn-menu-panel{display:none}"
+"body.tn-search-open .topbar .tn-search{display:block;position:absolute;left:8px;right:8px;top:50%;transform:translateY(-50%);max-width:none;margin:0;z-index:70}"
+"body.tn-search-open .topbar-in>*:not(.tn-search),body.tn-search-open .topbar.tn-plain>*:not(.tn-search){visibility:hidden}"
+"body.tn-search-open .topbar .top-quick{display:none!important}"
+".tn-search-results{max-height:60vh}"
+"}"
+"@media(min-width:768px){"
+"/* PC版YouTube参考：ロゴ＋部門名｜中央に大きな検索バー｜右にボタン類｜右端ハンバーガー（全幅） */"
+".tn-search-close{display:none}"
+".topbar-in{max-width:none!important;padding:8px 16px!important;gap:14px;justify-content:flex-start}"
+".topbar.tn-plain{padding:8px 16px;gap:14px;position:sticky;top:0;z-index:55;background:var(--bg,#fff)}"
+".topbar .logo{flex:none;white-space:nowrap}"
+".topbar .tn-search{flex:1 1 320px;max-width:640px;margin:0 auto}"
+".topbar .tn-search-box{min-height:44px;padding:0 0 0 18px;gap:0;overflow:hidden}"
+".topbar .tn-search input{order:1;font-size:15px;padding:10px 12px 10px 0}"
+".topbar .tn-search-icon{order:2;align-self:stretch;width:64px;justify-content:center;align-items:center;background:#f0f2f3;border-left:1px solid var(--line,#dde6ea);color:var(--navy,#0f3b4d);cursor:pointer}"
+".topbar .tn-search-icon svg{width:20px;height:20px}"
+".topbar-actions{flex:none;margin-left:0;order:3}"
+".topbar .menu-btn,.tn-menu-btn{order:99}"
+".topbar .logo,.tn-mobile-brand{order:1}"
+".topbar .tn-search{order:2}"
+".topbar-in>.top-quick,.topbar.tn-plain>.top-quick{order:3;flex:none}"
+".topbar .nav{display:none!important}"
+".tn-hide-pc{display:none!important}"
+".topbar .menu-btn,.tn-menu-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:40px;height:40px;min-width:40px;min-height:40px;padding:0;border:none;background:transparent;border-radius:50%;cursor:pointer;color:var(--navy,#0f3b4d)}"
+".topbar .menu-btn:hover,.tn-menu-btn:hover{background:var(--soft,#f2f7f5)}"
+".topbar .menu-btn>span:last-child{display:none}"
+".tn-menu-bars{display:inline-flex;flex-direction:column;gap:5px}"
+".tn-menu-bars span{display:block;width:20px;height:2.5px;border-radius:2px;background:var(--navy,#0f3b4d)}"
+"/* メニューは右端ハンバーガーに合わせて右から開くドロワー（既存パネル・新規パネル共通） */"
+".topbar .menu-panel{position:absolute;left:auto;right:0;top:100%;width:min(380px,92vw);border-left:1px solid var(--line,#dde6ea);border-radius:0 0 0 16px}"
+".topbar .menu-panel .menu-grid{grid-template-columns:1fr;max-width:none;margin:0;padding:14px 12px 18px}"
+".tn-menu-panel{position:absolute;left:auto;right:0;top:100%;z-index:65;width:min(340px,92vw);max-height:calc(100vh - 60px);overflow-y:auto;background:#fff;border-bottom:1px solid var(--line,#dde6ea);border-left:1px solid var(--line,#dde6ea);border-radius:0 0 0 16px;box-shadow:0 14px 30px rgba(15,59,77,.16);padding:8px 16px 14px}"
+".tn-menu-panel[hidden]{display:none}"
+".tn-menu-panel a{display:block;padding:10px 4px;text-decoration:none;font-weight:800;color:var(--navy,#0f3b4d);border-bottom:1px solid #eef3f5}"
+".tn-menu-panel a:last-child{border-bottom:none}"
+"}"
+"@media(min-width:768px) and (max-width:900px){.topbar .top-quick{display:none!important}}"
+"@media(min-width:768px) and (max-width:1023px){"
+".topbar .logo,.tn-mobile-brand{font-size:15px}"
+".topbar .logo img,.tn-mobile-brand img{height:28px}"
+".topbar .top-quick,.tn-pc-quick{font-size:13px;padding:8px 12px}"
+"}"
+".tn-portal-search{margin:18px 0 6px;background:#fff;border:1px solid var(--line,#dde6ea);border-radius:18px;padding:16px;box-shadow:0 4px 16px rgba(15,59,77,.06)}"
+".tn-portal-search .tn-search{max-width:none;margin:0}"
+".tn-portal-search .tn-search-box{min-height:52px;padding:0 16px;border-width:2px}"
+".tn-portal-search .tn-search input{font-size:16px;padding:12px 0}"
+".tn-portal-search .tn-search-icon svg{width:22px;height:22px}"
+".tn-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}"
+".tn-chip{border:1.5px solid var(--line,#dde6ea);background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:var(--ink,#17323d)}"
+".tn-chip.on{background:var(--navy,#0f3b4d);color:#fff;border-color:var(--navy,#0f3b4d)}"
+".tn-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}"
+".tn-tag{border:none;background:#eef6f4;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:var(--teal,#0e7c6b)}"
+"@media(max-width:767px){.tn-chips{display:none}.tn-tags{margin-top:12px}.tn-portal-search .tn-search{display:block;position:relative;left:auto;right:auto;top:auto;transform:none}"
+"body.tn-search-open .tn-portal-search .tn-search{position:relative;left:auto;right:auto;top:auto;transform:none}}"
+".topbar.tn-plain{display:flex;align-items:center;gap:12px}"
+".topbar.tn-plain>a{flex:none}"
+"@media print{.tn-search,.tn-search-btn,.tn-portal-search,.tn-menu-btn,.tn-menu-panel{display:none!important}}";
var style=document.createElement("style");style.textContent=css;document.head.appendChild(style);

var SEARCH_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"></circle><path d="M16.5 16.5 21 21"></path></svg>';
function buildSearch(placeholder){
var wrap=document.createElement("div");wrap.className="tn-search";wrap.setAttribute("role","search");
wrap.innerHTML='<div class="tn-search-box"><span class="tn-search-icon" aria-hidden="true">'+SEARCH_ICON+'</span>'
+'<input type="search" autocomplete="off" aria-label="サイト内検索" placeholder="">'
+'<button type="button" class="tn-search-close" aria-label="検索を閉じる">✕</button></div>'
+'<div class="tn-search-results" hidden></div>';
var input=wrap.querySelector("input");input.placeholder=placeholder;
var box=wrap.querySelector(".tn-search-results");
var filter="all";
function render(){
var q=input.value.trim();
if(!q){box.hidden=true;box.innerHTML="";return;}
loadIndex().then(function(list){
if(input.value.trim()!==q)return;
var hits=search(list,q,filter);
if(!hits.length){box.innerHTML='<div class="tn-empty">見つかりませんでした。別の言葉で試してみてください。</div>';box.hidden=false;return;}
box.innerHTML=hits.map(function(e){
return '<a class="tn-hit" href="'+root+e.u+'"><span class="tn-badge '+e.d+'">'+e.b+'</span><span class="tn-hit-title">'+e.t+'</span></a>';
}).join("");
box.hidden=false;
}).catch(function(){box.innerHTML='<div class="tn-empty">検索データを読み込めませんでした。</div>';box.hidden=false;});
}
input.addEventListener("input",render);
input.addEventListener("focus",function(){loadIndex();if(input.value.trim())render();});
function goFirst(){var first=box.querySelector(".tn-hit");if(first){location.href=first.href;return true;}return false;}
wrap.querySelector(".tn-search-icon").addEventListener("click",function(){if(!goFirst())input.focus();});
input.addEventListener("keydown",function(ev){
if(ev.key==="Enter"){if(goFirst())ev.preventDefault();}
if(ev.key==="Escape"){box.hidden=true;document.body.classList.remove("tn-search-open");}
});
document.addEventListener("click",function(ev){if(!wrap.contains(ev.target))box.hidden=true;});
wrap.querySelector(".tn-search-close").addEventListener("click",function(){
document.body.classList.remove("tn-search-open");box.hidden=true;
});
return {wrap:wrap,input:input,setFilter:function(f){filter=f;render();},
setQuery:function(q){input.value=q;render();input.focus();}};
}

var openSiteSearch=null;
/* ヘッダー検索 */
var header=document.querySelector(".topbar-in")||document.querySelector(".topbar");
if(header){
header.querySelectorAll(".tn-search-placeholder").forEach(function(el){el.remove();});
if(!header.classList.contains("topbar-in"))header.classList.add("tn-plain");
if(getComputedStyle(header).position==="static")header.style.position="relative";
var logoLink=header.querySelector("a.logo");
if(logoLink&&logoLink.querySelector("img")){
Array.prototype.forEach.call(logoLink.childNodes,function(n){
if(n.nodeType===3&&n.textContent.trim()==="トクナビ")n.textContent="";
});
}
var placeholderBySection={
"elementary":"単元名・キーワードで検索（例：たし算、県庁所在地、英単語）",
"junior":"単元名・キーワードで検索（例：一次方程式、過去形、県庁所在地）",
"shikaku":"単元名・キーワードで検索（例：お金の資格2級、会計対策3級、就活筆記計算）",
"kentei":"単元名・キーワードで検索（例：英語対策プリント5級、漢字対策、数学対策）"
};
var hs=buildSearch(placeholderBySection[section]||"単元名・キーワードで検索（例：一次方程式、過去形、お金の資格3級）");
hs.wrap.id="tn-site-search";
var actions=header.querySelector(".topbar-actions");
if(actions)header.insertBefore(hs.wrap,actions);else header.appendChild(hs.wrap);
var btn=document.createElement("button");
btn.type="button";btn.className="tn-search-btn";btn.setAttribute("aria-label","検索を開く");btn.innerHTML=SEARCH_ICON;
if(actions){
var menu=actions.querySelector(".menu-btn");
if(menu)actions.insertBefore(btn,menu);else actions.appendChild(btn);
}else header.appendChild(btn);
function focusHeaderSearch(){
loadIndex();
if(window.innerWidth<=767)document.body.classList.add("tn-search-open");
setTimeout(function(){try{hs.input.focus({preventScroll:true});}catch(e){hs.input.focus();}},30);
}
openSiteSearch=focusHeaderSearch;
btn.addEventListener("click",focusHeaderSearch);
/* スマホ最終形：ロゴ｜サイトの名前｜検索｜ハンバーガー。ボタン類はメニューへ（消さない） */
var outer=header.closest(".topbar")||header;
if(getComputedStyle(outer).position==="static")outer.style.position="relative";
if(!header.querySelector(".logo")){
Array.prototype.forEach.call(header.children,function(el){
if(el!==hs.wrap&&el!==btn)el.classList.add("tn-hide-mobile","tn-hide-pc");
});
var dept={"elementary":["小学生プリント","elementary/"],"junior":["中学生プリント","junior/"],
"shikaku":["資格・就職対策プリント","shikaku/"],"kentei":["中学生プリント","junior/"]}[section]||["トクナビ",""];
var brand=document.createElement("span");brand.className="tn-mobile-brand";
brand.innerHTML='<a href="'+root+'" aria-label="トクナビ総合トップ"><img src="'+root+'assets/tokunavi-logo.svg" alt="トクナビ"></a>'
+'<a href="'+root+dept[1]+'">'+dept[0]+'</a>';
header.insertBefore(brand,header.firstChild);
}
if(!outer.querySelector(".top-quick")){
var quickMap={"elementary":["中学生プリントはこちら","junior/"],
"shikaku":["資格・就職対策一覧","shikaku/"]};
var quickPair=quickMap[section]||["プリント一覧","assets/units.html"];
var quick=document.createElement("a");
quick.className="top-quick tn-pc-quick";quick.href=root+quickPair[1];quick.textContent=quickPair[0];
if(actions)actions.insertBefore(quick,actions.firstChild);else header.appendChild(quick);
}
var harvested=[];
outer.querySelectorAll(".top-quick,.nav a").forEach(function(a){
var key=a.href+"|"+a.textContent.trim();
if(!harvested.some(function(x){return x.key===key;}))harvested.push({key:key,href:a.href,text:a.textContent.trim()});
});
[["トクナビ総合トップ",""],["小学生プリント","elementary/"],["中学生プリント","junior/"],
["資格・就職対策プリント","shikaku/"],["プリント一覧","assets/units.html"]].forEach(function(pair){
var href=new URL(root+pair[1],location.href).href;
if(!harvested.some(function(x){return x.href===href;}))harvested.push({key:href+"|"+pair[0],href:href,text:pair[0]});
});
var existingMenu=outer.querySelector(".menu-btn");
var existingPanel=document.getElementById("siteMenu");
if(existingMenu)header.insertBefore(existingMenu,header.firstChild);
if(existingMenu&&existingPanel){
var inPanel={};
existingPanel.querySelectorAll("a").forEach(function(a){inPanel[a.href]=true;});
var missing=harvested.filter(function(x){return !inPanel[x.href];});
if(missing.length){
var extra=document.createElement("div");extra.className="menu-group tn-mobile-extra";
extra.innerHTML="<h3>メニュー</h3>"+missing.map(function(x){
return '<a href="'+x.href+'">'+x.text+"</a>";}).join("");
var grid=existingPanel.querySelector(".menu-grid")||existingPanel;
grid.appendChild(extra);
}
}else{
var mbtn=document.createElement("button");
mbtn.type="button";mbtn.className="tn-menu-btn";mbtn.setAttribute("aria-label","メニューを開く");
mbtn.setAttribute("aria-expanded","false");
mbtn.innerHTML='<span class="tn-menu-bars" aria-hidden="true"><span></span><span></span><span></span></span>';
var panel=document.createElement("nav");panel.className="tn-menu-panel";panel.hidden=true;
panel.setAttribute("aria-label","サイトメニュー");
panel.innerHTML=harvested.map(function(x){return '<a href="'+x.href+'">'+x.text+"</a>";}).join("");
header.insertBefore(mbtn,header.firstChild);
outer.appendChild(panel);
mbtn.addEventListener("click",function(){
panel.hidden=!panel.hidden;
mbtn.setAttribute("aria-expanded",panel.hidden?"false":"true");
});
document.addEventListener("click",function(ev){
if(!panel.hidden&&!outer.contains(ev.target)){panel.hidden=true;mbtn.setAttribute("aria-expanded","false");}
});
document.addEventListener("keydown",function(ev){
if(ev.key==="Escape"&&!panel.hidden){panel.hidden=true;mbtn.setAttribute("aria-expanded","false");}
});
}
}

/* 総合トップ検索エリア（スクリプトはヘッダー直後で実行されるため、ヒーロー未解析なら解析完了を待つ） */
function initPortal(){
var hero=document.querySelector(".hero");
var sec=document.createElement("section");sec.className="tn-portal-search";
sec.setAttribute("aria-label","サイト横断検索");
var ps=buildSearch("単元名・キーワードで検索（例：一次方程式、過去形、お金の資格3級）");
sec.appendChild(ps.wrap);
var chips=document.createElement("div");chips.className="tn-chips";
[["all","すべて"],["elementary","小学生"],["junior","中学生"],["shikaku","資格・就活"],["kentei","検定"]].forEach(function(pair,i){
var c=document.createElement("button");c.type="button";c.className="tn-chip"+(i===0?" on":"");c.textContent=pair[1];
c.addEventListener("click",function(){
chips.querySelectorAll(".tn-chip").forEach(function(x){x.classList.remove("on");});
c.classList.add("on");ps.setFilter(pair[0]);
});
chips.appendChild(c);
});
sec.appendChild(chips);
var tags=document.createElement("div");tags.className="tn-tags";
["県庁所在地","一次方程式","英単語","お金の資格3級","就活筆記計算"].forEach(function(t){
var b=document.createElement("button");b.type="button";b.className="tn-tag";b.textContent="#"+t;
b.addEventListener("click",function(){ps.setQuery(t);});
tags.appendChild(b);
});
sec.appendChild(tags);
if(hero&&hero.parentNode)hero.parentNode.insertBefore(sec,hero.nextSibling);
else{var main=document.querySelector("main");if(main)main.insertBefore(sec,main.firstChild);}
}
if(isPortal){
if(document.readyState==="loading"&&!document.querySelector(".hero")){
document.addEventListener("DOMContentLoaded",initPortal);
}else initPortal();
}

/* ===== 古い検索の統一（2026-12-18） =====
下バー右の「検索」（スマホ全幅バー／PC浮いたバー共通）と、部門トップのページ内検索（#kwSearch）を、
候補がリアルタイムに出る新しいサイト横断検索に合わせる。古い検索バー（.mobile-search-bar）は出さない。 */
document.addEventListener("click",function(ev){
var nav=ev.target.closest?ev.target.closest(".mobile-bottom-nav"):null;
if(!nav)return;
var item=ev.target.closest("a,button");
if(!item||!nav.contains(item))return;
var label=(item.getAttribute("aria-label")||"")+" "+item.textContent;
if(label.indexOf("検索")<0)return;
ev.preventDefault();ev.stopPropagation();
if(document.body.classList.contains("tn-search-open")){
document.body.classList.remove("tn-search-open");
item.setAttribute("aria-expanded","false");
return;
}
item.setAttribute("aria-expanded","true");
if(openSiteSearch)openSiteSearch();
},true);
function initLegacySearch(){
/* 古い検索バー本体をDOMからも取り除く（ページ側JSは要素なしで何もしない） */
["mobileSearchBar","mobileSearchBackdrop"].forEach(function(id){
var el=document.getElementById(id);if(el)el.remove();
});
var mbn=document.getElementById("mbnSearchBtn");
if(mbn){mbn.setAttribute("aria-controls","tn-site-search");mbn.setAttribute("aria-label","サイト内検索を開く");}
/* 部門トップのページ内検索にも候補（サジェスト）を付ける。一覧の絞り込みは従来どおり残す */
var kw=document.getElementById("kwSearch");
if(!kw||kw.dataset.tnSuggest)return;
kw.dataset.tnSuggest="1";
var ph={"elementary":"単元名・キーワードで検索（例：たし算、県庁所在地、英単語）",
"junior":"単元名・キーワードで検索（例：一次方程式、過去形、県庁所在地）",
"shikaku":"単元名・キーワードで検索（例：お金の資格2級、会計対策3級、就活筆記計算）"}[section];
if(ph){kw.placeholder=ph;kw.setAttribute("aria-label","単元名・キーワードで検索");}
kw.setAttribute("autocomplete","off");
var wrap=document.createElement("div");wrap.className="tn-kw-wrap";
kw.parentNode.insertBefore(wrap,kw);wrap.appendChild(kw);
var box=document.createElement("div");box.className="tn-search-results";box.hidden=true;
wrap.appendChild(box);
function renderKw(){
var q=kw.value.trim();
if(!q){box.hidden=true;box.innerHTML="";return;}
loadIndex().then(function(list){
if(kw.value.trim()!==q)return;
var hits=search(list,q,"all");
if(!hits.length){box.innerHTML='<div class="tn-empty">見つかりませんでした。別の言葉で試してみてください。</div>';box.hidden=false;return;}
box.innerHTML=hits.map(function(e){
return '<a class="tn-hit" href="'+root+e.u+'"><span class="tn-badge '+e.d+'">'+e.b+'</span><span class="tn-hit-title">'+e.t+'</span></a>';
}).join("");
box.hidden=false;
}).catch(function(){box.hidden=true;});
}
kw.addEventListener("input",renderKw);
kw.addEventListener("focus",function(){loadIndex();if(kw.value.trim())renderKw();});
kw.addEventListener("keydown",function(ev){
if(ev.key==="Enter"){var first=box.querySelector(".tn-hit");if(first){ev.preventDefault();location.href=first.href;}}
if(ev.key==="Escape")box.hidden=true;
});
document.addEventListener("click",function(ev){if(!wrap.contains(ev.target))box.hidden=true;});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initLegacySearch);
else initLegacySearch();
})();
