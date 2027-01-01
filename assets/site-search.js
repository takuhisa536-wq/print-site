/* トクナビ サイト横断検索 2026-12-18（2026-12-19 感度向上：関連キーワード・別名・複数語）
全ページ共通：追尾ヘッダー検索（PCバー／スマホ検索アイコン→入力バー）＋総合トップ検索エリア
データ：assets/search-index.json（遅延読み込み） */
(function(){
"use strict";
var script=document.currentScript;
var root=(script&&script.getAttribute("data-root"))||"";
var section=(script&&script.getAttribute("data-section"))||"";
var isPortal=script&&script.getAttribute("data-portal")==="1";
var INDEX_URL=root+"assets/search-index.json?v=20270101-gakunen";
var cache=null,loading=null;
function loadIndex(){
if(cache)return Promise.resolve(cache);
if(loading)return loading;
var aliasP=window.TN_CERT_ALIAS?Promise.resolve():new Promise(function(res){var sc=document.createElement("script");sc.src=root+"assets/cert-alias.js?v=20261228";sc.onload=res;sc.onerror=res;document.head.appendChild(sc);});
loading=Promise.all([fetch(INDEX_URL).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}),aliasP])
.then(function(a){cache=a[0];return a[0];});
return loading;
}
function norm(s){
s=(s||"").toLowerCase();
s=s.replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60);});
s=s.replace(/[Ａ-Ｚａ-ｚ０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xfee0);});
s=s.replace(/[ぁぃぅぇぉゃゅょっゎ]/g,function(c){return {"ぁ":"あ","ぃ":"い","ぅ":"う","ぇ":"え","ぉ":"お","ゃ":"や","ゅ":"ゆ","ょ":"よ","っ":"つ","ゎ":"わ"}[c];});
s=s.replace(/づ/g,"ず").replace(/ぢ/g,"じ").replace(/を/g,"お").replace(/ゐ/g,"い").replace(/ゑ/g,"え");
/* 漢数字⇔算用数字（乙四=乙4、二級=2級、第一種=1種）。第は落として両側をそろえる */
s=s.replace(/第/g,"");
s=s.replace(/十([一二三四五六七八九])/g,function(m,c){return "1"+{"一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9}[c];});
s=s.replace(/([二三四五六七八九])十/g,function(m,c){return {"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9}[c]+"0";});
s=s.replace(/十/g,"10");
s=s.replace(/[〇零一二三四五六七八九]/g,function(c){return {"〇":0,"零":0,"一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9}[c];});
return s.replace(/[\s　・｜|()（）「」『』【】\-ー〜~]/g,"");
}
/* 別名・読み・表記ゆれ（候補には表示されない。商標名は検索インデックス側の裏側キーワードのみ） */
var ALIASES={
"かいこく":["開国"],"さこく":["鎖国"],"ばくまつ":["幕末"],"くろふね":["黒船"],"じょうやく":["条約"],
"めいじいしん":["明治維新"],"えどばくふ":["江戸幕府"],"とくがわ":["徳川"],"さんきんこうたい":["参勤交代"],
"けんちょうしょざいち":["県庁所在地"],"とどうふけんちょうしょざいち":["県庁所在地"],"都道府県庁所在地":["県庁所在地"],
"とどうふけん":["都道府県"],"れきし":["歴史"],"ちり":["地理"],"こうみん":["公民"],"けんぽう":["憲法"],
"せんきょ":["選挙"],"ねんきん":["年金"],"ほけん":["保険"],"ぜいきん":["税金","税"],"とうし":["投資"],
"かけざん":["かけ算"],"掛け算":["かけ算"],"掛算":["かけ算"],"乗法":["かけ算"],
"わりざん":["わり算"],"割り算":["わり算"],"割算":["わり算"],"除法":["わり算"],
"たしざん":["たし算"],"足し算":["たし算"],"加法":["たし算"],
"ひきざん":["ひき算"],"引き算":["ひき算"],"減法":["ひき算"],
"ぶんすう":["分数"],"しょうすう":["小数"],"せいすう":["整数"],"わりあい":["割合"],
"ひれい":["比例"],"はんぴれい":["反比例"],"かんすう":["関数"],"いちじかんすう":["一次関数"],
"にじかんすう":["二次関数"],"いちじほうていしき":["一次方程式"],"れんりつほうていしき":["連立方程式"],
"へいほうこん":["平方根"],"ると":["平方根"],"さんへいほう":["三平方"],"ぴたごらす":["三平方"],
"そうじ":["相似"],"ごうどう":["合同"],"しょうめい":["証明"],"かくりつ":["確率"],
"でんりゅう":["電流"],"でんあつ":["電圧"],"ていこう":["抵抗"],"じかい":["磁界"],
"かがくへんか":["化学変化"],"げんし":["原子"],"ぶんし":["分子"],"いおん":["イオン"],
"せいぶつ":["生物"],"しょくぶつ":["植物"],"どうぶつ":["動物"],"いでん":["遺伝"],
"てんたい":["天体"],"たいようけい":["太陽系"],"てんき":["天気"],
"かんじ":["漢字"],"ぶんぽう":["文法"],"どっかい":["読解"],"さくぶん":["作文"],
"かんぶん":["漢文"],"こぶん":["古文"],"けいご":["敬語"],"たんか":["短歌"],"はいく":["俳句"],
"えいごたんご":["英単語"],"英語単語":["英単語"],"えいたんご":["英単語"],
"かこけい":["過去形"],"げんざいかんりょう":["現在完了"],"かんけいだいめいし":["関係代名詞"],
"ふていし":["不定詞"],"じゅどうたい":["受け身"],"うけみ":["受け身"],"ひかく":["比較"],
"せつぞくし":["接続詞"],"じょどうし":["助動詞"],
/* 資格：読み・正式名称⇔一般名（候補には表示されない） */
"きけんぶつ":["危険物"],"おつよん":["乙4"],"ほいくし":["保育対策"],"きしょうよほうし":["天気予報対策"],"でんけんさんしゅ":["電気主任対策"],"けあまね":["ケアマネ対策"],"しゃかいふくしし":["社会福祉対策"],"社会福祉士":["社会福祉対策"],"社会福祉士国家試験":["社会福祉対策"],"社福士":["社会福祉対策"],"ケアマネジャー":["ケアマネ対策"],"介護支援専門員":["ケアマネ対策"],"介護支援専門員実務研修受講試験":["ケアマネ対策"],"電験三種":["電気主任対策"],"電験3種":["電気主任対策"],"電気主任技術者":["電気主任対策"],"第三種電気主任技術者":["電気主任対策"],"気象予報士":["天気予報対策"],"気象予報士試験":["天気予報対策"],"保育士":["保育対策"],"保育士試験":["保育対策"],"かんぎょう":["管理業務"],"かんりぎょうむしゅにんしゃ":["管理業務"],"まんしょんかんり":["管理業務"],"管理業務主任者":["管理業務"],"おつし":["乙4"],"おつろく":["乙6"],
"でんきこうじ":["電気工事"],"でんこー":["電気工事"],"かいごふくし":["介護福祉"],
"えいせいかんり":["衛生管理"],"ちょうりし":["調理"],"しゃろうし":["社労士"],
"たくけん":["宅建"],"ぎょうせいしょし":["行政書士"],"うんこうかんり":["運行管理"],
"しょうぼうせつび":["消防設備"],"ちんたいかんり":["賃貸管理"],"こくないりょこう":["国内旅行"],
"みしゅうがくじ":["未就学児"],"ねんちょう":["年長"],"にゅうがくじゅんび":["入学準備"],"なぞりがき":["なぞり書き"],"かきじゅん":["書き順"],"うんぴつ":["運筆","なぞり書き"],"ようじ":["未就学児","年長"],"たしざん":["足し算","たし算"],"ひきざん":["引き算","ひき算"],"とけい":["時計"],"すうじ":["数字"],"かず":["数","かぞえる"],"かぞえる":["数える"],"がくねんまつ":["学年末"],"さんかっき":["3学期"],"そうふくしゅう":["総復習"],"いちねんのまとめ":["1年のまとめ"],"ぼき":["簿記"],"えふぴー":["お金の資格"],"あいてぃーぱすぽーと":["IT基礎"],
"危険物取扱者":["危険物"],"調理師":["調理"],"介護福祉士":["介護福祉"],
"衛生管理者":["衛生管理"],"電気工事士":["電気工事"],"運行管理者":["運行管理"],
"消防設備士":["消防設備"],"賃貸不動産経営管理士":["賃貸管理"],
"旅行業務取扱管理者":["国内旅行"],"社会保険労務士":["社労士"],
"宅地建物取引士":["宅建"],"ボイラー技士":["ボイラー"]
};
function variants(q){
var out=[q],seen={};seen[q]=1;
var list=ALIASES[q]||[];
for(var i=0;i<list.length;i++){var v=norm(list[i]);if(v&&!seen[v]){seen[v]=1;out.push(v);}}
if(window.TN_CERT_ALIAS&&window.TN_CERT_NAME){for(var id in window.TN_CERT_ALIAS){var words=(window.TN_CERT_ALIAS[id]+" "+window.TN_CERT_NAME[id]).split(/\s+/);for(var j=0;j<words.length;j++){if(norm(words[j])===q){var g=norm(window.TN_CERT_NAME[id]);if(g&&!seen[g]){seen[g]=1;out.push(g);}break;}}}}
return out;
}
function stripGeneric(q){
var suffixes=["ぷりんと","プリント","もんだい","問題","れんしゅう","練習","無料","ワークシート","どりる","ドリル"];
for(var i=0;i<suffixes.length;i++){
var suf=norm(suffixes[i]);
if(q.length>suf.length+1&&q.slice(-suf.length)===suf)return q.slice(0,-suf.length);
}
return q;
}
function fields(e){
if(!e._n)e._n={t:norm(e.t),r:norm(e.r),k:norm(e.k),b:norm(e.b+e.g+e.s),
terms:(e.k||"").split(/\s+/).map(function(x){return norm(x);})};
return e._n;
}
function scoreOne(e,q){
var f=fields(e),t=f.t,r=f.r,k=f.k,b=f.b;
if(t===q)return 100;
if(t.indexOf(q)===0)return 80;
if(t.indexOf(q)>=0)return 60;
if(r.indexOf(q)>=0)return 50;
/* 関連キーワード（k）は空白区切り。語そのものと一致したら部分一致より上 */
for(var i=0;i<f.terms.length;i++){if(f.terms[i]===q)return 45;}
if(k.indexOf(q)>=0)return 38;
if(b.indexOf(q)>=0)return 30;
return 0;
}
function score(e,q){
var vs=variants(q),best=0;
for(var i=0;i<vs.length;i++){var sc=scoreOne(e,vs[i]);if(sc>best)best=sc;}
return best;
}
function fuzzyScore(e,q){
/* 完全一致が少ないときだけ使う2文字重なり（例：少し違う言い方でも拾う） */
if(q.length<4)return 0;
var f=fields(e),hay=f.t+f.r+f.k+f.b,seen={},hit=0,total=0;
for(var i=0;i<q.length-1;i++){
var g=q.slice(i,i+2);
if(seen[g])continue;seen[g]=1;total++;
if(hay.indexOf(g)>=0)hit++;
}
if(!total||hit<3||hit/total<0.8)return 0;
return 8+Math.round(10*hit/total);
}
/* 学年・学期・教科の構造化検索（例：「二年一学期社会」「中2 1学期 社会」「小6 2学期 算数」）
学期は検索インデックスの tm（一般的な進度で付けた1〜3学期、境目の単元は両学期）で判定する */
var NUMKANJI={"一":1,"二":2,"三":3,"四":4,"五":5,"六":6};
function parseStructured(raw){
var q=" "+raw+" ",term=null,grade=null,dept=null,subject=null,m;
m=q.match(/([123一二三])\s*学期/);
if(m){term=[NUMKANJI[m[1]]||parseInt(m[1],10)];q=q.replace(m[0]," ");}
else if(/前期/.test(q)){term=[1];q=q.replace(/前期/g," ");}
else if(/後期/.test(q)){term=[2,3];q=q.replace(/後期/g," ");}
m=q.match(/(小|中)\s*([1-6一二三四五六])(?![0-9一二三四五六])/);
if(m){dept=(m[1]==="小"?"elementary":"junior");grade=NUMKANJI[m[2]]||parseInt(m[2],10);q=q.replace(m[0]," ");}
if(/小学生|小学校|小学/.test(q)){dept="elementary";q=q.replace(/小学生|小学校|小学/g," ");}
if(/中学生|中学校|中学/.test(q)){dept="junior";q=q.replace(/中学生|中学校|中学/g," ");}
if(grade===null){
m=q.match(/([1-6一二三四五六])\s*年生?/);
if(m){grade=NUMKANJI[m[1]]||parseInt(m[1],10);q=q.replace(m[0]," ");}
}else{
q=q.replace(/([1-6一二三四五六])\s*年生?/g," ");
}
var subjects=["算数","数学","国語","理科","社会","英語","歴史","地理","公民"];
for(var i=0;i<subjects.length;i++){
if(q.indexOf(subjects[i])>=0){subject=subjects[i];q=q.replace(subjects[i]," ");break;}
}
q=q.replace(/学期|年生|学年/g," ").trim();
return {term:term,grade:grade,dept:dept,subject:subject,rest:q,
any:!!(term||grade!==null||dept||subject)};
}
function entryGrade(e){
var m=(e.g||"").match(/([1-6])年/);
return m?parseInt(m[1],10):null;
}
function structuredSearch(list,raw,filter){
var st=parseStructured(raw);
if(!st.any||(!st.term&&st.grade===null))return null;
var restTokens=st.rest?st.rest.split(/[\s　、,]+/).map(function(x){return stripGeneric(norm(x));}).filter(Boolean):[];
var out=[];
for(var i=0;i<list.length;i++){
var e=list[i];
if(filter&&filter!=="all"&&e.d!==filter)continue;
if(st.dept&&e.d!==st.dept)continue;
if(st.grade!==null&&entryGrade(e)!==st.grade)continue;
if(st.term){
if(!e.tm)continue;
var hit=false;
for(var j=0;j<st.term.length;j++)if(e.tm.indexOf(st.term[j])>=0)hit=true;
if(!hit)continue;
}
if(st.subject){
var subjOk=(e.s===st.subject)||((st.subject==="歴史"||st.subject==="地理"||st.subject==="公民")&&e.s==="社会");
if(!subjOk)continue;
}
var sc=50,ok=true;
for(var k=0;k<restTokens.length;k++){
var ts=score(e,restTokens[k]);
if(!ts){ok=false;break;}
sc+=ts;
}
if(!ok)continue;
if(st.subject==="歴史"||st.subject==="地理"||st.subject==="公民")sc+=Math.min(score(e,norm(st.subject)),45);
if(section&&e.d===section)sc+=1000;
out.push({e:e,sc:sc,i:i});
}
if(!out.length)return null;
out.sort(function(a,b){return b.sc-a.sc||a.i-b.i;});
return out.slice(0,12).map(function(x){return x.e;});
}
function search(list,query,filter){
var raw=(query||"").trim(); if(!raw)return [];
var structured=structuredSearch(list,raw,filter);
if(structured)return structured;
var tokens=raw.split(/[\s　、,]+/).map(function(x){return stripGeneric(norm(x));}).filter(Boolean);
if(!tokens.length)return [];
var phrase=stripGeneric(norm(raw));
var out=[],i,e,sc;
for(i=0;i<list.length;i++){
e=list[i];
if(filter&&filter!=="all"&&e.d!==filter)continue;
sc=0;
var ok=true;
for(var j=0;j<tokens.length;j++){
var ts=score(e,tokens[j]);
if(!ts){ok=false;break;}
sc+=ts;
}
if(!ok)continue;
if(tokens.length>1&&phrase)sc+=Math.min(score(e,phrase),60);
if(section&&e.d===section)sc+=1000; /* 現在部門を最優先 */
out.push({e:e,sc:sc,i:i});
}
if(out.length<5&&tokens.length===1){
var have={};
out.forEach(function(x){have[x.i]=1;});
for(i=0;i<list.length;i++){
e=list[i];
if(have[i])continue;
if(filter&&filter!=="all"&&e.d!==filter)continue;
sc=fuzzyScore(e,tokens[0]);
if(!sc)continue;
if(section&&e.d===section)sc+=100;
out.push({e:e,sc:sc,i:i});
}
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
+".tn-menu-btn{display:inline-flex;align-items:center;justify-content:center;order:99;flex:0 0 34px;width:34px;min-width:34px;min-height:38px;padding:8px 6px;border:none;background:transparent;cursor:pointer;color:var(--navy,#0f3b4d)}"
+".tn-menu-bars{display:block;width:20px;line-height:0}"
+".tn-menu-bars span+span{margin-top:5px}"
+".tn-menu-bars span{display:block;width:20px;height:2px;flex:none;border-radius:2px;background:var(--navy,#0f3b4d)}"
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
+".tn-menu-bars{display:block;width:20px;line-height:0}"
+".tn-menu-bars span+span{margin-top:5px}"
+".tn-menu-bars span{display:block;width:20px;height:2px;flex:none;border-radius:2px;background:var(--navy,#0f3b4d)}"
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
+/* 右上ボタン文字不可視の修正：ページ側 .topbar a{color:navy} が .tn-pc-quick{color:#fff} に詳細度で勝ち、紺背景に紺文字になっていた */
+"html body .topbar a.top-quick,html body .topbar a.tn-pc-quick{color:#fff!important}"
+/* 三本線は整数pxで全部門統一（2.5pxは描画で太い線と細い線に分かれる） */
+"html body .topbar .menu-bars,html body .topbar .tn-menu-bars{display:block;width:20px;line-height:0}"
+"html body .topbar .menu-bars span+span,html body .topbar .tn-menu-bars span+span{margin-top:5px}"
+"html body .topbar .menu-bars span,html body .topbar .tn-menu-bars span{display:block;width:20px;height:2px;flex:none;border-radius:2px;background:var(--navy,#0f3b4d)}"
+"html body .topbar .menu-btn[aria-expanded=\"true\"] .menu-bars span:nth-child(1){transform:translateY(7px) rotate(45deg)}"
+"html body .topbar .menu-btn[aria-expanded=\"true\"] .menu-bars span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}"
+/* 検索候補の文字色もページ側 .topbar a に負けないようにする */
+"html body .topbar a.tn-hit{color:var(--ink,#17323d)}"
+/* OSダーク時の自動ダーク化を防ぐ（明るい表示のみ） */
+":root{color-scheme:light}"
+/* 検索候補・メニューが下バー（z80）やメモ（z70）に隠れないようにする */
+"html body .topbar{z-index:90}"
+/* iOS Safariの入力時自動ズーム防止（スマホの検索入力は16px） */
+"@media(max-width:767px){.tn-search input{font-size:16px}}"
+"/* ハンバーガーメニュー整理（2026-12-23）：部門ごとに分け、よく使うものを上へ */"
+".tn-menu-group h3,.menu-panel .menu-group h3{font-size:12px;letter-spacing:.06em;color:#5a7180;margin:12px 0 2px;padding:0 4px}"
+".tn-menu-group:first-child h3,.menu-panel .menu-group:first-child h3{margin-top:2px}"
+".tn-menu-panel .tn-menu-group a{padding:9px 4px}"
+".tn-menu-panel{max-height:calc(100vh - 60px);max-height:calc(100dvh - 60px);overflow-y:auto;overscroll-behavior:contain}"
+"@media(max-width:767px){.topbar-in,.topbar.tn-plain{flex-wrap:nowrap!important}.tn-search-btn{order:96;margin-left:auto!important}.topbar .menu-btn,.tn-menu-btn{order:99}}"
+"@media print{.tn-search,.tn-search-btn,.tn-portal-search,.tn-menu-btn,.tn-menu-panel,.topbar .top-quick,.topbar .tn-pc-quick{display:none!important}}";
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
"shikaku":["資格・就職対策プリント","shikaku/"],"youji":["未就学児プリント","youji/"],"kentei":["中学生プリント","junior/"]}[section]||["トクナビ",""];
var brand=document.createElement("span");brand.className="tn-mobile-brand";
brand.innerHTML='<a href="'+root+'" aria-label="トクナビ総合トップ"><img src="'+root+'assets/tokunavi-logo.svg" alt="トクナビ"></a>'
+'<a href="'+root+dept[1]+'">'+dept[0]+'</a>';
header.insertBefore(brand,header.firstChild);
}
if(!outer.querySelector(".top-quick")){
var quick=document.createElement("a");
quick.className="top-quick tn-pc-quick";quick.style.color="#fff";quick.href="https://docs.google.com/forms/d/e/1FAIpQLScrn4o6FoN0UJ45EYNlvEW3Trm8VRCPk4-xYN6a507Xt5HQ9A/viewform";quick.target="_blank";quick.rel="noopener";quick.textContent="お問い合わせ";
if(actions)actions.insertBefore(quick,actions.firstChild);else header.appendChild(quick);
}
var harvested=[];
outer.querySelectorAll(".top-quick").forEach(function(a){a.style.color="#fff";});
outer.querySelectorAll(".top-quick,.nav a").forEach(function(a){
var key=a.href+"|"+a.textContent.trim();
if(!harvested.some(function(x){return x.key===key;}))harvested.push({key:key,href:a.href,text:a.textContent.trim(),target:a.target||"",rel:a.rel||""});
});
[["トクナビ総合トップ",""],["未就学児プリント","youji/"],["小学生プリント","elementary/"],["中学生プリント","junior/"],
["資格・就職対策プリント","shikaku/"],["プリント一覧","assets/units.html"],["印刷カゴ","cart/"],
["まとめ特集","matome/"],["学年末・3学期まとめ","matome/gakunenmatsu.html"],["ポスター","poster/"],["長期休み特集","holiday.html"]].forEach(function(pair){
var href=new URL((root+pair[1])||"./",location.href).href;
if(!harvested.some(function(x){return x.href===href;}))harvested.push({key:href+"|"+pair[0],href:href,text:pair[0]});
});

/* メニュー整理：既存リンクは消さず、部門ごとに分けて並べ替えるだけ */
function menuGroupOf(x){
var u;try{u=new URL(x.href,location.href);}catch(e){return "その他";}
var path=u.pathname,hash=u.hash,search=u.search,text=x.text||"";
if(text.indexOf("総合トップ")>=0||path==="/"||path==="/index.html")return "よく使う";
if(path.indexOf("/cart/")>=0||text==="印刷カゴ")return "よく使う";
if(text==="ランダム問題")return "よく使う";
if(text==="プリント一覧"||text==="単元一覧"||text==="分野一覧"||text==="プリントを探す")return "よく使う";
if(/assets\/(faq|contact|sitemap|privacy|terms)/.test(path)||
hash==="#howto"||hash==="#usage"||hash==="#memo"||hash==="#/history"||
text==="使い方"||text.indexOf("ご利用")>=0||text.indexOf("運営者")>=0||
text.indexOf("よくある質問")>=0||text.indexOf("お問い合わせ")>=0||text.indexOf("サイトマップ")>=0||
text.indexOf("プライバシー")>=0||text.indexOf("利用規約")>=0||text.indexOf("修正履歴")>=0)return "このサイトについて";
if(/assets\/(calculator|cards|pomodoro|drill|print-guide)/.test(path)||
path.indexOf("/matome/")>=0||path.indexOf("/poster/")>=0||path.indexOf("holiday")>=0||
text.indexOf("電卓")>=0||text.indexOf("暗記カード")>=0||text.indexOf("ポモドーロ")>=0||
text.indexOf("集中サポート")>=0||text.indexOf("印刷方法")>=0||text.indexOf("まとめ特集")>=0||
text.indexOf("ポスター")>=0||text.indexOf("長期休み")>=0)return "便利機能";
if(path.indexOf("/youji/")>=0||text.indexOf("未就学児")>=0)return "未就学児";
if(path.indexOf("/elementary/")>=0||text.indexOf("小学生")>=0||search.indexOf("grade=")>=0)return "小学生";
if(path.indexOf("/shikaku/")>=0||search.indexOf("cert=")>=0||text.indexOf("資格")>=0||text.indexOf("就活")>=0)return "資格・就職対策";
if(path.indexOf("/junior/")>=0||/assets\/(units|exam|eiken|kanken|suuken)/.test(path)||
hash==="#grade1"||hash==="#grade2"||hash==="#grade3"||hash==="#kaisetsu"||
text.indexOf("中学生")>=0||text==="受験対策"||text==="英語対策"||text==="漢字対策"||text==="数学対策")return "中学生";
return "その他";
}
function buildGroupedMenu(container,links,groupClass){
var order=["よく使う","未就学児","小学生","中学生","資格・就職対策","便利機能","このサイトについて","その他"];
var freqRank={"トクナビ総合トップ":0,"印刷カゴ":1,"ランダム問題":2,"プリント一覧":3,"単元一覧":4,"分野一覧":5,"プリントを探す":6};
var seen={},uniq=[];
links.forEach(function(x){
if(!x.href||!x.text)return;
var k=x.href+"|"+x.text;if(seen[k])return;seen[k]=1;uniq.push(x);
});
container.innerHTML="";
order.forEach(function(g){
var items=uniq.filter(function(x){return menuGroupOf(x)===g;});
if(!items.length)return;
if(g==="よく使う")items.sort(function(a,b){
return (freqRank[a.text]==null?99:freqRank[a.text])-(freqRank[b.text]==null?99:freqRank[b.text]);});
var div=document.createElement("div");div.className=groupClass;
var h=document.createElement("h3");h.textContent=g;div.appendChild(h);
items.forEach(function(x){
var a=document.createElement("a");a.href=x.href;a.textContent=x.text;
if(x.target)a.target=x.target;if(x.rel)a.rel=x.rel;
div.appendChild(a);
});
container.appendChild(div);
});
return uniq.length;
}
var existingMenu=outer.querySelector(".menu-btn");
var existingPanel=document.getElementById("siteMenu");
if(existingMenu)header.insertBefore(existingMenu,header.firstChild);
if(existingMenu&&existingPanel){
var panelLinks=[];
existingPanel.querySelectorAll("a").forEach(function(a){
panelLinks.push({href:a.href,text:a.textContent.trim(),target:a.target||"",rel:a.rel||""});
});
var grid=existingPanel.querySelector(".menu-grid")||existingPanel;
buildGroupedMenu(grid,panelLinks.concat(harvested),"menu-group tn-menu-group");
}else{
var mbtn=document.createElement("button");
mbtn.type="button";mbtn.className="tn-menu-btn";mbtn.setAttribute("aria-label","メニューを開く");
mbtn.setAttribute("aria-expanded","false");
mbtn.innerHTML='<span class="tn-menu-bars" aria-hidden="true"><span></span><span></span><span></span></span>';
var panel=document.createElement("nav");panel.className="tn-menu-panel";panel.hidden=true;
panel.setAttribute("aria-label","サイトメニュー");
buildGroupedMenu(panel,harvested,"tn-menu-group");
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

/* ===== 印刷カゴ（2026-12-23）全ページ共通ヘッダー導線＋単元/分野ページの追加ボタン ===== */
(function(){
"use strict";
var s=document.currentScript;
var root=(s&&s.getAttribute("data-root"))||"";
if(!document.querySelector('link[href*="print-cart.css"]')){
 var l=document.createElement("link");l.rel="stylesheet";l.href=root+"assets/print-cart.css?v=20261230-weakness";document.head.appendChild(l);
}
if(!window.__tkCartLoaded&&!document.querySelector('script[src*="print-cart.js"]')){
 var j=document.createElement("script");j.src=root+"assets/print-cart.js?v=20261230-weakness";j.setAttribute("data-root",root);document.head.appendChild(j);
}
})();

/* ===== 下バー補完（2026-12-28）単元ページ生成時に下バーが入っておらず、部門トップから入ると消えていた ===== */
(function(){
"use strict";
var s=document.currentScript;
var root=(s&&s.getAttribute("data-root"))||"";
var section=(s&&s.getAttribute("data-section"))||"";
function init(){
if(document.querySelector(".mobile-bottom-nav"))return;
var p=location.pathname;
if(!/\/(assets\/units|assets\/eiken|elementary\/units)\//.test(p))return;
var random={"elementary":"elementary/random.html","shikaku":"shikaku/random.html"}[section]||"assets/random.html";
var top={"elementary":"elementary/","junior":"junior/","kentei":"junior/","shikaku":"shikaku/"}[section]||"";
var css=".mobile-bottom-nav{display:flex;position:fixed;left:50%;right:auto;transform:translateX(-50%);bottom:14px;width:min(620px,calc(100% - 32px));z-index:80;background:var(--paper,#fff);border:1px solid var(--line,#dde6ea);border-radius:999px;box-shadow:0 8px 28px rgba(15,59,77,.18);padding:4px}"
+".mobile-bottom-nav a,.mobile-bottom-nav button{flex:1 1 0;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:6px 18px;background:none;border:none;border-radius:999px;color:var(--muted,#5b6b6e);font-family:inherit;font-size:13.5px;font-weight:700;line-height:1.2;text-decoration:none;cursor:pointer}"
+".mobile-bottom-nav a:hover,.mobile-bottom-nav button:hover{color:var(--navy,#0f3b4d);background:var(--soft,#f2f7f5)}"
+".mobile-bottom-nav svg{width:22px;height:22px;flex:none;display:block}"
+".mobile-bottom-nav .mbn-top{color:var(--navy,#0f3b4d)}"
+"@media(max-width:767px){.mobile-bottom-nav{left:0;right:0;transform:none;bottom:0;width:auto;padding:3px 0 calc(3px + env(safe-area-inset-bottom));border:none;border-top:1px solid var(--line,#dde6ea);border-radius:0;box-shadow:0 -2px 12px rgba(15,59,77,.08)}"
+".mobile-bottom-nav a,.mobile-bottom-nav button{flex-direction:column;gap:2px;min-height:46px;padding:4px 10px;font-size:12.5px;text-align:center}"
+"body{padding-bottom:calc(72px + env(safe-area-inset-bottom))}}"
+"@media print{.mobile-bottom-nav{display:none!important}}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var nav=document.createElement("nav");nav.className="mobile-bottom-nav";nav.setAttribute("aria-label","下部メニュー");
nav.innerHTML='<a href="'+root+random+'" aria-label="ランダム問題"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg><span>ランダム問題</span></a>'
+'<a href="'+root+top+'" class="mbn-top" aria-label="トップへ戻る"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg><span>トップ</span></a>'
+'<button type="button" id="mbnSearchBtn" aria-label="プリントを検索" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg><span>検索</span></button>';
document.body.appendChild(nav);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();

/* 検索着地ページの広告1枠（2027-01-01） */
(function(){
var css=".tn-ad-slot{box-sizing:border-box;max-width:760px;margin:18px auto;padding:8px;text-align:center;overflow:hidden;clear:both;background:var(--soft,#f2f7f5);border:1px dashed #b7ccd1;border-radius:14px;min-height:118px;display:flex;flex-direction:column;align-items:center;justify-content:center}"
+".tn-ad-slot .tn-ad-label{display:block;font-size:11px;font-weight:800;letter-spacing:.1em;color:var(--muted,#5b6b6e);margin-bottom:4px}"
+".tn-ad-slot iframe,.tn-ad-slot img{max-width:100%}"
+"@media(max-width:700px){.tn-ad-slot{min-height:128px;margin:14px 0}}"
+"@media print{.tn-ad-slot{display:none!important}}";
var st=document.createElement("style");st.textContent=css;(document.head||document.documentElement).appendChild(st);
function collapseEmpty(){
document.querySelectorAll(".tn-ad-slot").forEach(function(slot){
var filled=false;
slot.querySelectorAll("iframe,img").forEach(function(el){if(el.getBoundingClientRect().height>10)filled=true;});
if(!filled)slot.style.display="none";
});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(collapseEmpty,8000);});
else setTimeout(collapseEmpty,8000);
})();
})();
