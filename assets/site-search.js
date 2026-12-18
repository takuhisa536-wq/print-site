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
+"@media(max-width:767px){"
+".tn-search{display:none}"
+".tn-search-btn{display:inline-flex;align-items:center;justify-content:center}"
+"body.tn-search-open .topbar .tn-search{display:block;position:absolute;left:8px;right:8px;top:50%;transform:translateY(-50%);max-width:none;margin:0;z-index:70}"
+"body.tn-search-open .topbar-in>*:not(.tn-search),body.tn-search-open .topbar.tn-plain>*:not(.tn-search){visibility:hidden}"
+".tn-search-results{max-height:60vh}"
+"}"
+"@media(min-width:768px){.tn-search-close{display:none}}"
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
+"@media print{.tn-search,.tn-search-btn,.tn-portal-search{display:none!important}}";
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
input.addEventListener("keydown",function(ev){
if(ev.key==="Enter"){var first=box.querySelector(".tn-hit");if(first){ev.preventDefault();location.href=first.href;}}
if(ev.key==="Escape"){box.hidden=true;document.body.classList.remove("tn-search-open");}
});
document.addEventListener("click",function(ev){if(!wrap.contains(ev.target))box.hidden=true;});
wrap.querySelector(".tn-search-close").addEventListener("click",function(){
document.body.classList.remove("tn-search-open");box.hidden=true;
});
return {wrap:wrap,input:input,setFilter:function(f){filter=f;render();},
setQuery:function(q){input.value=q;render();input.focus();}};
}

/* ヘッダー検索 */
var header=document.querySelector(".topbar-in")||document.querySelector(".topbar");
if(header){
if(!header.classList.contains("topbar-in"))header.classList.add("tn-plain");
if(getComputedStyle(header).position==="static")header.style.position="relative";
var hs=buildSearch("単元名・キーワードで検索（例：一次方程式、過去形、FP3級）");
var actions=header.querySelector(".topbar-actions");
if(actions)header.insertBefore(hs.wrap,actions);else header.appendChild(hs.wrap);
var btn=document.createElement("button");
btn.type="button";btn.className="tn-search-btn";btn.setAttribute("aria-label","検索を開く");btn.innerHTML=SEARCH_ICON;
if(actions){
var menu=actions.querySelector(".menu-btn");
if(menu)actions.insertBefore(btn,menu);else actions.appendChild(btn);
}else header.appendChild(btn);
btn.addEventListener("click",function(){
document.body.classList.add("tn-search-open");
loadIndex();
setTimeout(function(){hs.input.focus();},30);
});
}

/* 総合トップ検索エリア */
if(isPortal){
var hero=document.querySelector(".hero");
var sec=document.createElement("section");sec.className="tn-portal-search";
sec.setAttribute("aria-label","サイト横断検索");
var ps=buildSearch("単元名・キーワードで検索（例：一次方程式、過去形、FP3級）");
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
["県庁所在地","一次方程式","英単語","FP3級","SPI計算"].forEach(function(t){
var b=document.createElement("button");b.type="button";b.className="tn-tag";b.textContent="#"+t;
b.addEventListener("click",function(){ps.setQuery(t);});
tags.appendChild(b);
});
sec.appendChild(tags);
if(hero&&hero.parentNode)hero.parentNode.insertBefore(sec,hero.nextSibling);
else{var main=document.querySelector("main");if(main)main.insertBefore(sec,main.firstChild);}
}
})();
