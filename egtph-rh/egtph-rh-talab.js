/* EGTPH — «طلبات التوظيف» (26/12/2026، طلب المسير): ملفات أشخاص غير مسجلين في قائمة العمال، والوثيقة نفسها تظهر فيها.
   منفصلة تماماً عن العمال: لا تدخل في الأجور ولا CNAS ولا القائمة الاسمية ولا المناقصات.
   السحابة خارج جذر البرنامج (BASE)، فلا يُنزَّل منها شيء إلا الجديد:
     people/<id>/f {N,P,ar,dd,tel,post,note,t}   people/<id>/docs/<did> {k,label,fin,type,name,size,t,del}   people/<id>/del|moved   img/<did> {t,b}
   صورة الوثيقة لا تتغير أبداً: وثيقة جديدة = did جديد، والمحذوف يُعلَّم ولا يُمسح من السحابة.
   بلا إنترنت: كل شيء في IndexedDB، والتعديلات تنتظر في «pend» وترسل بالترتيب عند رجوع الشبكة. */
(function(){
  "use strict";
  if(window.EGTPHRhTalab)return;
  const BASE="egtph-rh/talab_v1_Kq7mZ2xVtB9sLw4RfN8cYd3H";
  const D=()=>window.EGTPHRhDocs,AR=()=>{try{return LANG==="ar";}catch(e){return true;}},L=(fr,ar)=>AR()?ar:fr;
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const viewer=()=>{try{return fbIsViewer();}catch(e){return false;}},ref=()=>{try{return fbReady&&fbDb?fbDb.ref(BASE):null;}catch(e){return null;}};
  const dmy=f=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(f||"");return m?m[3]+"/"+m[2]+"/"+m[1]:"";},say=(m,k)=>{try{toast(m,k);}catch(e){}};
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),kind=k=>{const z=D().KINDS[k];return z?L(z[0],z[1]):k;};

  /* ---------- الهاتف ---------- */
  let dbp=null;
  const db=()=>dbp||(dbp=new Promise((y,n)=>{const q=indexedDB.open("egtph_rh_talab_v1",1);q.onupgradeneeded=()=>{q.result.createObjectStore("people",{keyPath:"id"});q.result.createObjectStore("img",{keyPath:"id"});q.result.createObjectStore("pend",{keyPath:"n",autoIncrement:true});};q.onsuccess=()=>y(q.result);q.onerror=()=>{dbp=null;n(q.error);};}));
  const io=async(st,m,f)=>{const d=await db();return new Promise((y,n)=>{const t=d.transaction(st,m),q=f(t.objectStore(st));t.oncomplete=()=>y(q&&q.result);t.onerror=t.onabort=()=>n(t.error);});};
  const all=st=>io(st,"readonly",s=>s.getAll()),get=(st,k)=>io(st,"readonly",s=>s.get(k)),put=(st,v)=>io(st,"readwrite",s=>s.put(v)),rm=(st,k)=>io(st,"readwrite",s=>s.delete(k));

  /* ---------- التعديل: في الهاتف فوراً، ثم إلى السحابة ---------- */
  const person=async id=>(await get("people",id))||{id,f:{},docs:{}};
  async function change(id,fn,ops){if(viewer())throw new Error(L("Lecture seule","للقراءة فقط"));
    // معاملة واحدة: التعديل وانتظاره معاً، فلا تمسحه مزامنة جارية
    const d=await db(),p=await new Promise((y,n)=>{const t=d.transaction(["people","pend"],"readwrite"),st=t.objectStore("people"),g=st.get(id);let p;g.onsuccess=()=>{p=g.result||{id,f:{},docs:{}};p.docs=p.docs||{};fn(p);st.put(p);ops.forEach(o=>t.objectStore("pend").add(o));};t.oncomplete=()=>y(p);t.onerror=t.onabort=()=>n(t.error);});
    sync();return p;
  }
  const saveInfo=(id,f)=>{f=Object.assign({N:"",P:"",ar:"",dd:"",tel:"",post:"",note:""},f,{t:Date.now()});return change(id,p=>{p.f=f;},[{p:`people/${id}/f`,v:f}]);};
  /* صورة الهاتف كبيرة: تُصغَّر قبل الحفظ حتى لا تملأ القاعدة المجانية */
  async function small(f){
    if(!/^image\//.test(f.type)||(f.size<6e5&&/jpeg/.test(f.type)))return f;
    const u=URL.createObjectURL(f);try{const im=new Image();await new Promise((y,n)=>{im.onload=y;im.onerror=n;im.src=u;});const z=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*z);c.height=Math.round(im.naturalHeight*z);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return await new Promise(y=>c.toBlob(b=>y(b||f),"image/jpeg",.8));}catch(e){return f;}finally{URL.revokeObjectURL(u);}
  }
  async function addDoc(id,file,o){
    o=o||{};let b=file;if(!o.raw&&/^image\//i.test(file.type)&&window.EGTPHScan&&EGTPHScan.autoFile){try{b=await EGTPHScan.autoFile(file);}catch(e){}}
    b=await small(b);if(!/^(image\/|application\/pdf)/.test(b.type))throw new Error(L("Image ou PDF seulement","صورة أو PDF فقط"));if(b.size>7e6)throw new Error(L("Fichier trop lourd (7 Mo max.)","الملف كبير جداً (الحد 7 ميغا)"));
    const did=id+"_"+uid(),m={k:o.k,label:o.label||"",fin:o.fin||"",type:b.type,name:file.name||did,size:b.size,t:Date.now()};
    await put("img",{id:did,blob:b});await change(id,p=>{p.docs[did]=m;},[{p:"img/"+did,img:did},{p:`people/${id}/docs/${did}`,v:m}]);return did;
  }
  const editDoc=(id,did,o)=>change(id,p=>{Object.assign(p.docs[did],o);},Object.keys(o).map(k=>({p:`people/${id}/docs/${did}/${k}`,v:o[k]})));
  const remove=id=>{const t=Date.now();return change(id,p=>{p.del=t;},[{p:`people/${id}/del`,v:t}]);};
  const live=p=>Object.keys(p.docs||{}).filter(d=>p.docs[d]&&!p.docs[d].del).map(d=>Object.assign({did:d},p.docs[d])).sort((a,b)=>a.t-b.t);
  const list=async()=>(await all("people")).filter(p=>p.f&&!p.del&&!p.moved).sort((a,b)=>String(a.f.ar||a.f.N).localeCompare(String(b.f.ar||b.f.N),"ar"));

  /* ---------- التزامن ---------- */
  let busy=false,again=false;
  const lim=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error("délai")),ms))]);
  async function sync(){
    const r=ref();if(!r||navigator.onLine===false)return;if(busy){again=true;return;}busy=true;let ch=false;
    try{
      if(!viewer())for(const o of await all("pend")){let v=o.v;if(o.img){const g=await get("img",o.img);v=g?{t:g.blob.type,b:await blobToB64(g.blob)}:null;}if(v!==null)await lim(r.child(o.p).set(v),90000);await rm("pend",o.n);}
      const rem=(await lim(r.child("people").once("value"),45000)).val()||{};
      const was=JSON.stringify(await all("people")),now=Object.keys(rem).sort().map(id=>Object.assign({docs:{}},rem[id],{id})),d=await db();
      // نسخة السحابة تحل محل نسخة الهاتف فقط إذا لم يبق تعديل ينتظر (في نفس المعاملة)
      const took=await new Promise((y,n)=>{const t=d.transaction(["people","pend"],"readwrite"),q=t.objectStore("pend").count();let ok=false;q.onsuccess=()=>{if(q.result)return;ok=true;const st=t.objectStore("people");st.clear();now.forEach(p=>st.put(p));};t.oncomplete=()=>y(ok);t.onerror=t.onabort=()=>n(t.error);});
      if(!took)again=true;
      else{
        ch=was!==JSON.stringify(await all("people"));
        const want=new Set();now.forEach(p=>{if(!p.del&&!p.moved)live(p).forEach(d=>want.add(d.did));});
        const have=new Set((await io("img","readonly",s=>s.getAllKeys())));for(const d of have)if(!want.has(d))await rm("img",d);
        for(const d of want)if(!have.has(d)){const g=(await lim(r.child("img/"+d).once("value"),60000)).val();if(g&&g.b){await put("img",{id:d,blob:b64ToBlob(g.b,g.t)});ch=true;}}
      }
    }catch(e){console.warn("[طلبات التوظيف] تزامن",e&&e.message);}
    finally{busy=false;if(ch)render();else state();if(again){again=false;setTimeout(sync,600);}}
  }
  async function state(){const e=document.getElementById("tlState");if(!e)return;const n=new Set((await all("pend")).map(o=>o.p.split("/")[1].split("_")[0])).size;e.textContent=n?L("En attente d'Internet pour l'envoi","ينتظر الإنترنت للإرسال"):"";}

  /* ---------- هل صار مسجلاً في العمال؟ ---------- */
  const up=s=>String(s||"").toUpperCase().normalize("NFKD").replace(/[^A-Z]/g,"");
  function registered(f){if(!up(f.N)||!up(f.P))return null;const h=((typeof S!=="undefined"&&S.workers)||[]).filter(w=>up(w.N)===up(f.N)&&up(w.P)===up(f.P)&&(!w.dd||!f.dd||String(w.dd).slice(0,10)===f.dd));return h.length===1?h[0]:null;}
  async function move(id){
    const p=await person(id),w=registered(p.f);if(!w)return 0;const ds=live(p);
    for(const d of ds)if(!(await get("img",d.did)))throw new Error(L("Une pièce n'est pas encore sur cet appareil","وثيقة لم تصل بعد إلى هذا الجهاز، أعد المحاولة مع الإنترنت"));
    for(const d of ds){const s=await D().freeSlot(w.id,d.k);if(!s)throw new Error(L("Maximum atteint","وصلت للحد الأقصى"));const g=await get("img",d.did);await D().storeDoc(w.id,s,new File([g.blob],d.name||d.did,{type:g.blob.type}),{label:d.label,fin:d.fin,raw:true});}
    const v={wid:w.id,t:Date.now()};await change(id,q=>{q.moved=v;},[{p:`people/${id}/moved`,v}]);return ds.length;
  }

  /* ---------- ملف واحد للطباعة ---------- */
  async function pdf(id){
    await ensurePdfLib();const {PDFDocument}=PDFLib,out=await PDFDocument.create(),W=595.28,H=841.89,M=28;
    for(const d of live(await person(id))){const g=await get("img",d.did);if(!g)continue;const a=await g.blob.arrayBuffer();
      if(/pdf/.test(g.blob.type)){const s=await PDFDocument.load(a,{ignoreEncryption:true});(await out.copyPages(s,s.getPageIndices())).forEach(x=>out.addPage(x));continue;}
      const im=/png/.test(g.blob.type)?await out.embedPng(a):await out.embedJpg(a),pg=out.addPage([W,H]),z=Math.min((W-2*M)/im.width,(H-2*M)/im.height),w=im.width*z,h=im.height*z;pg.drawImage(im,{x:(W-w)/2,y:H-M-h,width:w,height:h});}
    if(!out.getPageCount())throw new Error(L("Aucune pièce","لا توجد وثيقة"));return new Blob([await out.save()],{type:"application/pdf"});
  }
  async function print(id){const m=isMobilePrint(),w=m?cnasWaitWindow():null,p=await person(id),n="Dossier_"+(up(p.f.N)||"x")+"_"+up(p.f.P)+".pdf";try{const b=await pdf(id);if(m)cnasShowBlob(b,w,n);else cnasPrintDesktop(b,n);}catch(e){if(w)try{w.close();}catch(_){}say(e.message,"er");}}

  /* ---------- الشاشة ---------- */
  let find="";
  const css=`#pg-tl .tl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:14px}
#pg-tl .tl-c{background:var(--cd2);border:1px solid var(--br);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:12px}
#pg-tl .tl-n{font-size:17px;font-weight:700;color:var(--tx);line-height:1.5}
#pg-tl .tl-i,#mTalab .tl-i{font-size:13px;line-height:1.8;color:#c3c3dc}
#pg-tl .tl-i a{color:var(--g2)}
#pg-tl .tl-d{display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:10px}
#pg-tl .tl-t{background:#fff;border:1px solid var(--br);border-radius:10px;padding:0;overflow:hidden;cursor:pointer;text-align:start;color:#1b1b2b;display:flex;flex-direction:column}
.tl-p{height:88px;background:#eef0f5;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:12px;color:#555}
.tl-p>*{width:100%;height:100%;object-fit:cover;display:block}
#pg-tl .tl-k{padding:7px 9px;font-size:12.5px;line-height:1.6;font-weight:700}#pg-tl .tl-k span{display:block;font-weight:400}#pg-tl .tl-k b{color:#b42318!important}
#pg-tl .tl-a{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}#pg-tl .btp,#mTalab .btp{min-height:44px;font-size:14px}#pg-tl .tl-a .btp{flex:1}
#pg-tl .btp.gray,#mTalab .btp.gray{color:var(--tx)}
#pg-tl .tl-m{background:#eaf7ee;color:#0b4f2b;border-radius:10px;padding:10px;font-size:13.5px;line-height:1.7}#pg-tl .tl-m button{display:block;width:100%;margin-top:8px;min-height:44px;border:0;border-radius:9px;background:#0b6b3a;color:#fff;font-weight:700;font-size:14px;cursor:pointer}
#tlFind{width:100%;min-height:44px;background:var(--dkr);border:1px solid var(--br);border-radius:10px;padding:0 12px;color:var(--tx);font-size:16px;margin-bottom:14px}
#mTalab .fl input,#mTalab .fl select,#mTalab .fl textarea{font-size:16px;min-height:44px}#mTalab .fl label{font-size:13px;color:#c3c3dc}
#mTalab .tl-r{display:grid;grid-template-columns:72px 1fr;gap:10px;border-top:1px solid var(--br);padding:12px 0}#mTalab .tl-r .tl-p{height:72px;border-radius:8px}`;
  function page(){
    const g=document.getElementById("pg-tl");if(!g)return null;if(!document.getElementById("tlCss")){const s=document.createElement("style");s.id="tlCss";s.textContent=css;document.head.appendChild(s);}
    return g;
  }
  async function thumb(el,did){try{const g=await get("img",did);if(!g){el.textContent=L("En attente d'Internet","تظهر مع الإنترنت");return;}const c=(await D().pages(g.blob,g.blob.type,1,260))[0];if(c&&el.isConnected){el.textContent="";el.appendChild(c);}}catch(e){el.textContent="PDF";}}
  async function render(){
    const g=page();if(!g)return;const ro=viewer(),ps=await list(),q=find.trim().toLowerCase();
    const hit=ps.filter(p=>!q||[p.f.ar,p.f.N,p.f.P,p.f.tel,p.f.post,p.f.note].join(" ").toLowerCase().includes(q));
    const card=p=>{const f=p.f,w=registered(f),ds=live(p),lat=[f.N,f.P].filter(Boolean).join(" ");
      return `<div class="tl-c" data-id="${esc(p.id)}"><div><div class="tl-n">${esc(f.ar||lat)}</div><div class="tl-i">${[f.ar&&lat?`<bdi dir="ltr">${esc(lat)}</bdi>`:"",f.dd?L("Né le ","تاريخ الميلاد: ")+dmy(f.dd):"",f.post?L("Poste : ","المنصب: ")+esc(f.post):"",f.tel?`<a href="tel:${esc(String(f.tel).replace(/[^\d+]/g,""))}"><bdi dir="ltr">${esc(f.tel)}</bdi></a>`:"",esc(f.note)].filter(Boolean).join("<br>")}</div></div>
      ${w?`<div class="tl-m">${L("Cette personne est maintenant enregistrée comme travailleur.","هذا الشخص صار مسجلاً في قائمة العمال.")}${ro?"":`<button type="button" data-mv>${L("Déplacer ses pièces vers son dossier","نقل وثائقه إلى ملفه")}</button>`}</div>`:""}
      ${ds.length?`<div class="tl-d">${ds.map(d=>`<button type="button" class="tl-t" data-d="${esc(d.did)}"><span class="tl-p" data-p="${esc(d.did)}"></span><span class="tl-k">${esc(kind(d.k))}${d.label?`<span>${esc(d.label)}</span>`:""}${d.fin?`<span>${D().finTxt(d.fin).replace(/^ · /,"")}</span>`:""}</span></button>`).join("")}</div>`:`<div class="tl-i">${L("Aucune pièce","لا توجد وثيقة")}</div>`}
      <div class="tl-a">${ro?"":`<button type="button" class="btp gray" data-add>${L("Ajouter une pièce","إضافة وثيقة")}</button><button type="button" class="btp gray" data-ed>${L("Modifier","تعديل")}</button>`}${ds.length?`<button type="button" class="btp gray" data-pr>${L("Imprimer","طباعة")}</button>`:""}</div></div>`;};
    g.innerHTML=`<div class="card"><div class="ctit"><span class="t">📨 ${L("Demandes d'emploi","طلبات التوظيف")} (${ps.length})</span>${ro?"":`<button class="btp solid" type="button" id="tlNew">${L("Nouvelle demande","طلب جديد")}</button>`}</div>
      <p class="tl-i" style="margin-bottom:12px">${L("Dossiers de personnes non enregistrées dans la liste des travailleurs. Ils n'entrent ni dans la paie ni à la CNAS.","ملفات أشخاص غير مسجلين في قائمة العمال. لا تدخل في الأجور ولا في CNAS.")} <b id="tlState"></b></p>
      ${ps.length>3?`<input id="tlFind" type="search" value="${esc(find)}" placeholder="${L("Chercher un nom","ابحث عن اسم")}" aria-label="${L("Chercher un nom","ابحث عن اسم")}">`:""}
      <div class="tl-g">${hit.map(card).join("")||`<div class="tl-i">${q?L("Aucun résultat","لا نتيجة"):L("Aucune demande pour le moment","لا يوجد طلب بعد")}</div>`}</div></div>`;
    const by=(s,f)=>g.querySelectorAll(s).forEach(b=>b.onclick=()=>f(b,b.closest("[data-id]")&&b.closest("[data-id]").dataset.id));
    by("#tlNew",()=>form(null));by("[data-ed]",(b,id)=>form(id));by("[data-add]",(b,id)=>adder(id));by("[data-pr]",(b,id)=>print(id));
    by("[data-d]",async(b,id)=>{const x=await get("img",b.dataset.d),d=(await person(id)).docs[b.dataset.d];if(x)D().view({blob:x.blob,type:x.blob.type,name:d.name},kind(d.k)+(d.label?" ("+d.label+")":""));else say(L("Pièce en attente d'Internet","الوثيقة تصل عند وجود الإنترنت"),"wa");});
    by("[data-mv]",async(b,id)=>{b.disabled=true;try{const n=await move(id);say(L(n+" pièce(s) déplacée(s)","نُقلت الوثائق: "+n));}catch(e){say(e.message,"er");}render();});
    const s=document.getElementById("tlFind");if(s)s.oninput=async()=>{find=s.value;const at=s.selectionStart;await render();const z=document.getElementById("tlFind");if(z){z.focus();try{z.setSelectionRange(at,at);}catch(e){}}};
    g.querySelectorAll("[data-p]").forEach(e=>thumb(e,e.dataset.p));state();
  }
  function modal(html){let m=document.getElementById("mTalab");if(!m){m=document.createElement("div");m.className="mo";m.id="mTalab";m.innerHTML='<div class="mc"></div>';document.body.appendChild(m);}page();m.firstChild.innerHTML=html;oM("mTalab");return m;}
  const head=t=>`<h3><span>${t}</span><span class="x" onclick="closeM('mTalab')">✕</span></h3>`,fld=(n,l,v,t,full)=>`<div class="fl${full?" full":""}"><label for="tl_${n}">${l}</label>${t==="area"?`<textarea id="tl_${n}">${esc(v)}</textarea>`:`<input id="tl_${n}" type="${t||"text"}" value="${esc(v)}">`}</div>`,val=n=>(document.getElementById("tl_"+n).value||"").trim();
  const kopt=s=>Object.keys(D().KINDS).map(k=>`<option value="${k}" ${k===s?"selected":""}>${esc(kind(k))}</option>`).join("");
  async function form(id){
    const p=id?await person(id):{f:{},docs:{}},f=p.f,ds=live(p);
    const m=modal(head(id?L("Modifier la demande","تعديل الطلب"):L("Nouvelle demande","طلب جديد"))+`<div class="frm">${fld("ar",L("Nom complet en arabe","الاسم الكامل بالعربية"),f.ar,"",1)}${fld("N",L("Nom","اللقب بالفرنسية"),f.N)}${fld("P",L("Prénom","الاسم بالفرنسية"),f.P)}${fld("dd",L("Date de naissance","تاريخ الميلاد"),f.dd,"date")}${fld("tel",L("Téléphone","الهاتف"),f.tel,"tel")}${fld("post",L("Poste demandé","المنصب المطلوب"),f.post,"",1)}${fld("note",L("Remarque","ملاحظة"),f.note,"area",1)}</div>
      ${ds.map(d=>`<div class="tl-r" data-r="${esc(d.did)}"><span class="tl-p" data-p="${esc(d.did)}"></span><div class="frm"><div class="fl"><label>${L("Type","النوع")}</label><select data-k>${kopt(d.k)}</select></div><div class="fl"><label>${L("Intitulé","العنوان")}</label><input data-l value="${esc(d.label)}"></div><div class="fl"><label>${L("Valable jusqu'au","صالحة إلى")}</label><input data-f type="date" value="${esc(d.fin)}"></div><button type="button" class="btp danger" data-x>${L("Retirer","حذف الوثيقة")}</button></div></div>`).join("")}
      <div class="mft">${id?`<button class="btp danger" type="button" id="tlDel">${L("Supprimer la demande","حذف الطلب")}</button>`:""}<button class="btp gray" type="button" onclick="closeM('mTalab')">${L("Annuler","إلغاء")}</button><button class="btp solid" type="button" id="tlOk">${L("Enregistrer","حفظ")}</button></div>`);
    m.querySelectorAll("[data-p]").forEach(e=>thumb(e,e.dataset.p));
    m.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{const r=b.closest("[data-r]"),on=r.classList.toggle("off");r.style.opacity=on?.45:1;b.textContent=on?L("Annuler le retrait","تراجع عن الحذف"):L("Retirer","حذف الوثيقة");});
    const x=document.getElementById("tlDel");if(x)x.onclick=async()=>{if(!confirm(L("Supprimer cette demande et ses pièces ?","حذف هذا الطلب ووثائقه؟")))return;await remove(id);closeM("mTalab");render();};
    document.getElementById("tlOk").onclick=async()=>{
      const n={ar:val("ar"),N:val("N").toUpperCase(),P:val("P").toUpperCase(),dd:val("dd"),tel:val("tel"),post:val("post"),note:val("note")};if(!n.ar&&!n.N){say(L("Écrivez le nom","اكتب الاسم"),"er");return;}
      const pid=id||"t"+uid();try{await saveInfo(pid,n);
        for(const r of m.querySelectorAll("[data-r]")){const did=r.dataset.r,d=p.docs[did];if(r.classList.contains("off")){await editDoc(pid,did,{del:Date.now()});continue;}const o={k:r.querySelector("[data-k]").value,label:r.querySelector("[data-l]").value.trim(),fin:r.querySelector("[data-f]").value},c={};for(const k in o)if(o[k]!==(d[k]||""))c[k]=o[k];if(Object.keys(c).length)await editDoc(pid,did,c);}
        closeM("mTalab");say(L("Enregistré","حُفظ"));await render();if(!id)adder(pid);}catch(e){say(e.message,"er");}
    };
  }
  async function adder(id){
    const p=await person(id);modal(head(L("Ajouter une pièce","إضافة وثيقة")+" — "+esc(p.f.ar||p.f.N))+`<div class="frm"><div class="fl"><label for="tl_k">${L("Type","النوع")}</label><select id="tl_k">${kopt("cni")}</select></div>${fld("l",L("Intitulé (facultatif)","العنوان (اختياري)"),"")}${fld("fin",L("Valable jusqu'au (facultatif)","صالحة إلى (اختياري)"),"","date")}</div>
      <input type="file" id="tlFile" accept="application/pdf,image/*" hidden><div class="mft"><button class="btp gray" type="button" onclick="closeM('mTalab')">${L("Fermer","إغلاق")}</button><button class="btp solid" type="button" id="tlPick">${L("Choisir la photo ou le PDF","اختيار الصورة أو PDF")}</button></div>`);
    const i=document.getElementById("tlFile"),b=document.getElementById("tlPick");b.onclick=()=>i.click();
    i.onchange=async()=>{const f=i.files[0];if(!f)return;b.disabled=true;b.textContent=L("Enregistrement…","جارٍ الحفظ…");try{await addDoc(id,f,{k:val("k"),label:val("l"),fin:val("fin")});closeM("mTalab");say(L("Pièce enregistrée","حُفظت الوثيقة"));}catch(e){say(e.message||L("Échec","تعذّر الحفظ"),"er");b.disabled=false;b.textContent=L("Choisir la photo ou le PDF","اختيار الصورة أو PDF");}i.value="";render();};
  }

  let n=0;const boot=setInterval(()=>{if(ref()){clearInterval(boot);sync();}else if(++n>120)clearInterval(boot);},2000);
  setInterval(()=>{if(document.visibilityState==="visible")sync();},300000);window.addEventListener("online",()=>setTimeout(sync,1500));
  window.EGTPHRhTalab={BASE,render,sync,list,live,saveInfo,addDoc,editDoc,remove,registered,move,pdf,_all:all,_get:get};
})();
