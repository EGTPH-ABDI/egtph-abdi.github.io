/* طقس الورشات في لوحة التحكم. البيانات: taqs.json في فرع taqs (تكتبه .github/taqs/taqs.py كل بضع ساعات من ICON-EU وECMWF).
   لا يُرسل شيء عن المشاريع: الملف واحد لكل البلديات، والاختيار في الجهاز. الموقع وسط البلدية لا الورشة نفسها.
   «مؤكد» = المصدران متفقان في ذلك اليوم على المطر والحرارة والريح. */
(function(){"use strict";
var URL_="https://raw.githubusercontent.com/EGTPH-ABDI/egtph-abdi.github.io/taqs/taqs.json",KEY="egtph_taqs_v1",HR=36e5;
var D=null,A=null,open=null,last=0,busy=false,bad=false;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!D||D.v!==1)D=null;
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";"})},tr=function(a,f){return A&&A.fr?f:a};
function num(x,u){return '<bdi dir="ltr">'+(Math.round(x*10)/10).toString().replace("-","−")+(u||"")+'</bdi>'}
var MM=function(x){return '<span class="u">'+num(x>=10?Math.round(x):x)+tr(" مم"," mm")+"</span>"},KM=function(x){return '<span class="u">'+num(Math.round(x))+tr(" كم/سا"," km/h")+"</span>"};
/* رموز WMO كما في ICON */
function kind(w){return w>=95?"st":w>=85&&w<=86||w>=71&&w<=77?"sn":w>=80||w>=60&&w<=69?"ra":w>=50&&w<=59?"dr":w>=45&&w<=48?"fo":w>=3?"cl":w>=1?"pc":"su"}
var NAME={st:["عواصف رعدية","Orages"],sn:["ثلج","Neige"],ra:["مطر","Pluie"],dr:["رذاذ","Bruine"],fo:["ضباب","Brouillard"],cl:["غائم","Couvert"],pc:["غيوم متفرقة","Nuageux"],su:["صحو","Dégagé"]};
var CL='<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 11 3.6 3.6 0 0 0 7 18Z" fill="#c3ccd9"/>',SUN='<circle cx="12" cy="12" r="4.6" fill="#ffc24b"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7" stroke="#ffc24b" stroke-width="1.8" stroke-linecap="round"/>',MOON='<path d="M19 14.6A7.6 7.6 0 1 1 10 4.7a6.2 6.2 0 0 0 9 9.9Z" fill="#f1dfa6"/>',dn=function(d,c){return '<path d="'+d+'" stroke="'+(c||"#5db4ff")+'" stroke-width="1.9" stroke-linecap="round" fill="none"/>'};
function ico(k,night){var up='<g transform="translate(0 -3)">'+CL+'</g>',s=k==="su"?(night?MOON:SUN):k==="pc"?'<g transform="translate(6 -3) scale(.72)">'+(night?MOON:SUN)+'</g><g transform="translate(-1 2)">'+CL+'</g>':k==="cl"?CL:k==="fo"?up+dn("M5 18.5h14M7 21.5h10","#aab4c3"):k==="sn"?up+dn("M8 18.6v.1M12 20.6v.1M16 18.6v.1M10 22v.1M14 22.6v.1","#fff"):k==="st"?up+'<path d="m12.6 14-3.2 4.8h2.8L11 23l4.4-5.8h-2.8L14 14Z" fill="#ffc24b"/>':k==="dr"?up+dn("M9 18.5v1.6M15 18.5v1.6"):up+dn("M8.5 18 7.4 21.4M12.5 18l-1.1 3.4M16.5 18l-1.1 3.4");return '<svg viewBox="0 0 24 24" aria-hidden="true">'+s+'</svg>'}
/* قيم مكان واحد: ساعات ثم أيام بتوقيت الجزائر (UTC+1) */
function calc(p,now){var h0=now/HR,H=D.h.map(function(h){return D.de+h}),i=0;while(i<H.length&&H[i]<h0-.5)i++;if(i>=H.length)return null;
 var o={i:i,H:H,T:p.T[i],W:p.W[i],days:[]},by={};
 H.forEach(function(t,j){var w=j?t-H[j-1]:1;if(t<=h0)return;var d=Math.floor((t-w/2+1)/24),x=by[d]||(by[d]={d:d,r:0,g:0,lo:99,hi:-99,n:0,c:{},b:""});x.r+=p.R[j];x.g=Math.max(x.g,p.G[j]);x.lo=Math.min(x.lo,p.T[j]);x.hi=Math.max(x.hi,p.T[j]);x.n+=w;var hh=(t+1)%24,k=kind(p.W[j]);if(k==="st"||k==="sn")x.b=k==="sn"&&x.b==="st"?"st":k;if(hh>=7&&hh<=19)x.c[k]=(x.c[k]||0)+w});
 var today=Math.floor((h0+1)/24);Object.keys(by).map(Number).sort(function(a,b){return a-b}).forEach(function(d){var x=by[d];if(d!==today&&x.n<18)return;
  var m=Object.keys(x.c).sort(function(a,b){return x.c[b]-x.c[a]})[0];x.k=x.b||(x.r>=1?"ra":m==="ra"||m==="dr"?(x.r>=.2?"dr":"cl"):m||kind(p.W[i]));x.today=d===today;x.ok=(p.ok||{})[d]||null;o.days.push(x)});return o}
function dayName(d){var t=Math.floor((Date.now()/HR+1)/24);return d===t?tr("اليوم","Auj."):d===t+1?tr("غداً","Demain"):(A.fr?["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"]:["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"])[(d+4)%7]}
function sure(x){if(!x.ok)return '<em class="no">'+tr("غير مؤكد","à confirmer")+'</em>';if(!x.ok[0].length)return '<em class="ok">'+tr("مؤكد","confirmé")+'</em>';return '<em class="no">'+tr("غير مؤكد","à confirmer")+'</em>'}
/* عند الاختلاف: ماذا يقول المصدر الثاني */
function other(x){if(!x.ok||!x.ok[0].length)return "";var v=x.ok[1];return '<small class="tq-o">'+tr("المصدر الأوروبي يتوقع: ","ECMWF prévoit : ")+x.ok[0].map(function(b){return b==="r"?tr("مطر ","pluie ")+MM(Math.max(0,v[1])):b==="t"?tr("أعلى حرارة ","max ")+num(Math.round(v[3]),"°"):tr("هبات ","rafales ")+KM(v[5])}).join(tr("، ",", "))+'</small>'}
function find(p){var z=A.place(p);if(z){var k=Object.keys(D.places).filter(function(k){return k.split("|")[0]===z.ar})[0];if(k)return k}
 var s=A.nk(p.commune).trim()?[p.commune]:[p.owner,p.name];for(var j=0;j<s.length;j++){var x=A.nk(s[j]),f=Object.keys(D.places).filter(function(k){return k.split("|")[0]!=="الشلف"&&k.split("|").some(function(n){return x.indexOf(A.nk(n))>=0})})[0];if(f)return f}return null}
function title(k){var a=k.split("|");return A.fr?a[1].replace(/(^| )[a-z]/g,function(c){return c.toUpperCase()}):a[0]}
function detail(p,o){var h='<div class="tq-h" tabindex="0" role="group" aria-label="'+tr("الساعات القادمة","Prochaines heures")+'">',n=0;for(var j=o.i;j<o.H.length&&n<24;j++,n++){var hh=(o.H[j]+1)%24;h+='<span><small dir="ltr">'+(hh<10?"0":"")+hh+':00</small>'+ico(kind(p.W[j]),hh<7||hh>18)+'<b>'+num(p.T[j],"°")+'</b><i class="'+(p.R[j]>=.1?"w":"")+'">'+(p.R[j]>=.1?MM(p.R[j]):"—")+'</i><i>'+KM(p.G[j])+'</i></span>'}
 h+='</div>';o.days.forEach(function(x){h+='<div class="tq-d"><b>'+dayName(x.d)+'</b>'+ico(x.k)+'<span><b>'+num(x.hi,"°")+' / '+num(x.lo,"°")+'</b><small>'+(x.k==="ra"?"":tr(NAME[x.k][0],NAME[x.k][1])+' · ')+tr("مطر ","pluie ")+MM(x.r)+' · '+tr("هبات ","rafales ")+KM(x.g)+'</small>'+other(x)+'</span>'+sure(x)+'</div>'});return h}
/* شارة صغيرة فوق كل ورشة في الخريطة: المطر المنتظر اليوم أولاً، وإلا حالة الآن */
function pins(){if(!A)return;var now=Date.now(),old=D&&now/HR-D.de>30;A.ls.forEach(function(p){var e=[].filter.call(document.querySelectorAll("#projMap [data-twp]"),function(x){return x.dataset.twp===String(p.id)})[0];if(!e)return;var k=D&&!old&&find(p),o=k&&calc(D.places[k],now),x=o&&o.days[0];if(!x){e.hidden=true;e.innerHTML="";return}
 var wet=x.k==="ra"||x.k==="st"||x.k==="sn",kk=wet?x.k:kind(o.W),hh=new Date(now+HR).getUTCHours();e.hidden=false;e.innerHTML=ico(kk,hh<7||hh>18)+num(o.T,"°")+(x.r>=1?'<small>'+MM(x.r)+'</small>':"");e.setAttribute("title",tr(NAME[kk][0],NAME[kk][1]))})}
function draw(){pins();var el=document.getElementById("taqs");if(!el||!A)return;if(!A.ls.length){el.hidden=true;return}el.hidden=false;el.dir=A.fr?"ltr":"rtl";
 var now=Date.now(),head='<div class="tq-t"><b>'+tr("طقس الورشات","Météo des chantiers")+'</b><small>';
 if(!D){el.innerHTML=head+(bad?tr("تعذر تحميل الطقس، يُعاد وحده","Météo indisponible, nouvel essai automatique"):tr("جارٍ التحميل…","Chargement…"))+'</small></div>';return}
 var old=now/HR-D.de,G={},miss=[];A.ls.forEach(function(p){var k=find(p);if(k)(G[k]=G[k]||[]).push(p);else miss.push(p)});
 var pd=new Date((D.de+1)*HR),pt=("0"+pd.getUTCDate()).slice(-2)+"/"+("0"+(pd.getUTCMonth()+1)).slice(-2)+" "+("0"+pd.getUTCHours()).slice(-2)+":00";
 var sc=el.querySelector(".tq-h"),sx=sc?sc.scrollLeft:0,fo=el.contains(document.activeElement)&&document.activeElement.dataset?document.activeElement.dataset.tq:null;
 el.innerHTML=head+(old>18?'<u>'+tr("التوقع قديم: ","Prévision ancienne : ")+'<bdi dir="ltr">'+pt+'</bdi></u>':tr("توقع ","Prévision du ")+'<bdi dir="ltr">'+pt+'</bdi>')+'</small></div>'+
 Object.keys(G).map(function(k){var p=D.places[k],o=calc(p,now),nm='<b>'+esc(title(k))+'</b><small dir="auto">'+esc(G[k].map(function(x){return x.name||tr("مشروع","Projet")}).join(" · "))+'</small>';if(!o||!o.days.length)return '<div class="tq-r"><span class="tq-n">'+nm+'</span><em class="no">'+tr("لا توقع حديث","pas de prévision")+'</em></div>';
  var x=o.days[0],hh=new Date(now+HR).getUTCHours(),kk=kind(o.W);
  return '<button type="button" class="tq-r" data-tq="'+esc(k)+'" aria-expanded="'+(open===k)+'">'+ico(kk,hh<7||hh>18)+'<strong>'+num(o.T,"°")+'</strong><span class="tq-n">'+nm+'<small class="tq-w">'+tr(NAME[kk][0]+" الآن · باقي اليوم: مطر ",NAME[kk][1]+" · reste du jour : pluie ")+MM(x.r)+tr("، هبات ",", rafales ")+KM(x.g)+'</small></span>'+sure(x)+'</button>'+(open===k?'<div class="tq-x">'+detail(p,o)+'</div>':"")}).join("")+
 (miss.length?'<p>'+tr("بلا طقس لأن البلدية غير مكتوبة أو غير معروفة: ","Sans météo (commune absente ou inconnue) : ")+esc(miss.map(function(p){return p.name||tr("مشروع","Projet")}).join(tr("، ",", ")))+'</p>':"")+
 '<p>'+tr("التوقع لوسط البلدية. «مؤكد» = المصدران متفقان.","Prévision au centre de la commune. « confirmé » = les deux sources concordent.")+' <a href="https://www.dwd.de/" target="_blank" rel="noopener">Deutscher Wetterdienst</a> · <a href="https://www.ecmwf.int/" target="_blank" rel="noopener">ECMWF</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'+tr("، بيانات محوّلة",", données adaptées")+')</p>';
 var ns=el.querySelector(".tq-h");if(ns)ns.scrollLeft=sx;if(fo){var f=[].filter.call(el.querySelectorAll("[data-tq]"),function(b){return b.dataset.tq===fo})[0];if(f)f.focus({preventScroll:true})}}
function load(){if(busy||document.hidden||!A||!A.ls.length||Date.now()-last<(bad?6e4:15*6e4))return;busy=true;last=Date.now();
 fetch(URL_,{cache:"no-cache",credentials:"omit",referrerPolicy:"no-referrer"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){if(!j||j.v!==1||!j.places||!Array.isArray(j.h))throw 0;bad=false;if(!D||j.de>=D.de){D=j;try{localStorage.setItem(KEY,JSON.stringify(j))}catch(e){}}}).catch(function(){bad=true}).then(function(){busy=false;draw()})}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-tq]");if(!b)return;open=open===b.dataset.tq?null:b.dataset.tq;draw()});
document.addEventListener("visibilitychange",function(){if(!document.hidden){draw();load()}});
setInterval(function(){if(document.hidden)return;load();draw()},5*6e4);setInterval(function(){if(bad)load()},7e4);
window.egTaqs=function(ls,place,nk,fr){A={ls:ls,place:place,nk:nk,fr:fr};draw();load()};window.egTaqs.pins=pins;
})();
