/* 印刷カゴ（2026-12-23 本番）localStorage + pdf-lib ブラウザ内結合 */
(function(){
"use strict";
if(window.__tkCartLoaded)return;window.__tkCartLoaded=true;
var script=document.currentScript;
var root=(script&&script.getAttribute("data-root"))||"/";
var KEY="tokunavi_cart_v1";
function load(){try{var v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[]}catch(e){return[]}}
var cart=load();
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function activeCount(){return cart.filter(function(x){return !x.later}).length}
function renderBadge(){var n=activeCount();document.querySelectorAll("[data-tk-cart-count]").forEach(function(e){e.textContent=n;e.style.display=n>0?"inline-block":"none";e.classList.toggle("tk-badge-hidden",n===0)})}
function refreshButtons(){document.querySelectorAll("[data-tk-add-id]").forEach(function(b){var inside=cart.some(function(x){return x.id===b.getAttribute("data-tk-add-id")});b.textContent=inside?"カゴに入っています":"印刷カゴに入れる";b.classList.toggle("is-in",inside);b.setAttribute("aria-pressed",inside?"true":"false")})}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}renderBadge();refreshButtons();if(window.__tkRenderCart)window.__tkRenderCart()}
function cartUrl(){return root+"cart/"}
function drawer(item,already){
 var d=document.getElementById("tk-drawer");
 if(!d){d=document.createElement("div");d.id="tk-drawer";d.setAttribute("role","dialog");d.setAttribute("aria-live","polite");document.body.appendChild(d)}
 d.innerHTML='<button type="button" class="tk-drawer-close" aria-label="閉じる">×</button><h2>✅ '+(already?"印刷カゴに入っています":"印刷カゴに追加しました")+'</h2><p>'+esc(item.title)+'</p><p>現在のカゴ合計：<b>'+activeCount()+'</b>枚</p><div class="tk-row"><a class="tk-btn-cart" href="'+cartUrl()+'" style="text-decoration:none;display:inline-flex;align-items:center">このまままとめてPDF作成</a><a class="tk-btn-sub" href="'+cartUrl()+'">印刷カゴを見る</a><button type="button" class="tk-btn-sub" id="tk-drawer-close">続けて選ぶ</button></div>';
 d.classList.add("open");
 d.querySelector(".tk-drawer-close").onclick=function(){d.classList.remove("open")};
 d.querySelector("#tk-drawer-close").onclick=function(){d.classList.remove("open")};
}
window.TokunaviCart={
 add:function(item){var old=cart.find(function(x){return x.id===item.id});if(old){old.later=false;save();drawer(old,true);return}var it={id:item.id,title:item.title,cat:item.cat,kind:item.kind||"print",q:item.q,a:item.a||"",sel:true,later:false};cart.push(it);save();drawer(it,false)},
 get:function(){return cart},save:save,esc:esc,
 remove:function(i){cart.splice(i,1);save()},
 toggle:function(i,v){if(cart[i])cart[i].sel=!!v;save()},
 later:function(i,v){if(cart[i]){cart[i].later=!!v;if(v)cart[i].sel=false;else cart[i].sel=true}save()},
 move:function(i,d){var j=i+d;if(j<0||j>=cart.length)return;var t=cart[i];cart[i]=cart[j];cart[j]=t;save()},
 clearSel:function(){cart.forEach(function(x){x.sel=false});save()},
 download:async function(mode,onProgress){
  var sel=cart.filter(function(x){return x.sel&&!x.later});
  if(!sel.length)throw new Error("empty");
  /* 解説プリント(kind=kaisetsu)は解答PDFがないため、どのモードでもカゴの順番どおり1回だけそのまま入る */
  var urls=[];
  if(mode==="q")urls=sel.map(function(x){return x.q});
  else if(mode==="qa")sel.forEach(function(x){urls.push(x.q);if(x.a)urls.push(x.a)});
  else urls=sel.map(function(x){return x.q}).concat(sel.filter(function(x){return x.a}).map(function(x){return x.a}));
  if(!window.PDFLib)throw new Error("pdf-lib");
  var out=await PDFLib.PDFDocument.create();
  for(var i=0;i<urls.length;i++){
   if(onProgress)onProgress(i+1,urls.length);
   var res=await fetch(urls[i]);if(!res.ok)throw new Error("fetch "+res.status+" "+urls[i]);
   var src=await PDFLib.PDFDocument.load(await res.arrayBuffer());
   var pages=await out.copyPages(src,src.getPageIndices());
   pages.forEach(function(p){out.addPage(p)});
   await new Promise(function(r){setTimeout(r,0)});
  }
  var bytes=await out.save();
  var a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));
  a.download="tokunavi-print-cart.pdf";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
  /* ダウンロード成功後：ダウンロードした選択済みだけカゴから削除。
     「あとで印刷する」と未選択は残す。失敗時（例外）はここに来ないので消えない。 */
  var done={};sel.forEach(function(x){done[x.id]=true});
  cart=cart.filter(function(x){return x.later||!x.sel||!done[x.id]});
  save();
  return urls.length;
 }
};
function headerLink(){
 if(document.querySelector(".tk-header-cart"))return;
 var bar=document.querySelector(".topbar-actions")||document.querySelector(".topbar-in")||document.querySelector(".topbar");
 if(!bar)return;
 var a=document.createElement("a");
 a.className="tk-header-cart";a.href=cartUrl();a.setAttribute("aria-label","印刷カゴを見る");
 a.innerHTML='<svg class="tk-cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h15l-1.5 9h-12z"/><path d="M6 7L5 3H2"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg><span class="tk-cart-label">印刷カゴ</span><span class="tk-cart-badge tk-badge-hidden" data-tk-cart-count style="display:none!important">0</span>';
 var ref=bar.querySelector(".tn-search-placeholder,.menu-btn,.tn-menu-btn");
 if(ref&&ref.parentNode===bar)bar.insertBefore(a,ref);else bar.appendChild(a);
 renderBadge();
}
function cleanText(el){if(!el)return"";var c=el.cloneNode(true);c.querySelectorAll("rt,rp").forEach(function(x){x.remove()});return c.textContent.replace(/\s+/g," ").trim()}
function answerUrl(u){try{var x=new URL(u,location.href);if(x.hostname==="tokunavi.work"&&/-kaitou\.pdf$/i.test(x.pathname))return "https://pdf.tokunavi.work"+x.pathname;return x.href}catch(e){return u}}
function sectionName(){
 var p=location.pathname;
 if(p.indexOf("/elementary/")>=0)return"小学部";
 if(p.indexOf("/shikaku/")>=0)return"資格・就職対策";
 if(p.indexOf("/youji/")>=0)return"未就学児";
 if(p.indexOf("/poster/")>=0)return"ポスター・一覧表";
 return"中学部";
}
function pageLabel(qHref){
 var p=location.pathname;
 if(/\/assets\/exam\.html$/.test(p))return"高校入試ミニ模試 ";
 if(/\/assets\/kanken\.html$/.test(p)){var m=/kanken-(\d)-/.exec(qHref||"");return"漢字対策プリント"+(m?m[1]+"級 ":"")}
 if(/\/assets\/suuken\.html$/.test(p))return"数学対策プリント3級 ";
 if(/\/assets\/suuken-4\.html$/.test(p))return"数学対策プリント4級 ";
 if(/\/assets\/suuken-5\.html$/.test(p))return"数学対策プリント5級 ";
 if(p.indexOf("/youji/")>=0)return"未就学児 ";
 if(p.indexOf("/poster/")>=0)return"ポスター ";
 if(/\/holiday\.html$/.test(p))return"長期休み特集 ";
 return"";
}
function makeAddButton(box,item,afterEl){
 if(box.querySelector('[data-tk-add-id="'+item.id+'"]'))return;
 var b=document.createElement("button");
 b.type="button";b.className="tk-btn-cart tk-add-btn";b.setAttribute("data-tk-add-id",item.id);
 b.setAttribute("aria-label",item.title+"を印刷カゴに入れる");
 b.addEventListener("click",function(){TokunaviCart.add(item)});
 if(afterEl&&afterEl.nextSibling)box.insertBefore(b,afterEl.nextSibling);
 else if(afterEl)box.appendChild(b);else box.appendChild(b);
}
function addButtons(){
 var p=location.pathname;
 var target=/\/(elementary\/units|assets\/units|assets\/eiken|shikaku\/bunya)\//.test(p)||/\/assets\/(exam|kanken|suuken(-\d)?)\.html$/.test(p)||/\/(youji|poster)\//.test(p)||/^\/(elementary|junior)\/$/.test(p)||/^\/holiday\.html$/.test(p);
 document.querySelectorAll(".card-btns,.btns,.pdf-dl-row,.dl,.card").forEach(function(box){
  if(box.classList.contains("card")&&box.querySelector(".card-btns,.btns,.pdf-dl-row"))return;
  var anchors=Array.prototype.slice.call(box.querySelectorAll('a[href$=".pdf"]'));
  if(!anchors.length)return;
  var card=box.closest("article,.card")||box.parentElement;
  var nameEl=box.querySelector(".pdf-dl-name");
  var prev=box.previousElementSibling;
  var title=cleanText(nameEl)||cleanText(card&&card.querySelector("h3"))||cleanText(prev&&/^H[23]$/.test(prev.tagName)?prev:null)||cleanText(document.querySelector("h1"))||document.title;
  var label=pageLabel(anchors[0]&&anchors[0].href);
  if(label&&title.indexOf(label.trim())!==0)title=label+title;
  /* 解説プリント：ファイル名に kaisetsu を含むPDF。全部門でカゴ対象にする */
  anchors.filter(function(a){return /kaisetsu/i.test(a.getAttribute("href").split("/").pop())}).forEach(function(k){
   makeAddButton(box,{id:new URL(k.href).pathname,title:title,cat:sectionName(),kind:"kaisetsu",q:k.href,a:""},k);
  });
  if(!target)return;
  var q=anchors.find(function(a){var f=a.getAttribute("href").split("/").pop();return !/-kaitou\.pdf$/i.test(f)&&!/kaisetsu/i.test(f)});
  if(!q)return;
  var ans=anchors.find(function(a){return /-kaitou\.pdf$/i.test(a.getAttribute("href"))});
  var item={id:new URL(q.href).pathname,title:title,cat:sectionName(),kind:"print",q:q.href,a:ans?answerUrl(ans.href):""};
  makeAddButton(box,item,ans||q);
 });
 refreshButtons();
}
function init(){headerLink();addButtons();renderBadge()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
window.addEventListener("storage",function(e){if(e.key===KEY){cart=load();renderBadge();refreshButtons();if(window.__tkRenderCart)window.__tkRenderCart()}});
})();
