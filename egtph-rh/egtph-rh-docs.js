/* EGTPH — وثائق العامل للمناقصات + صندوق الوارد الذكي (برنامج العمال egtph-rh).
   1) في نافذة العامل: قسم «📂 وثائق العامل» : الشهادة الجامعية، شهادة الخبرة، شهادة العمل الممضاة، بطاقة التعريف.
      إرفاق / استبدال (الصور تُقص وتُنظف بـ egtph-scan.js) — فتح — حذف ؛ عند الاستبدال تُحفظ النسخة القديمة في السجل files_hist.
   2) تزامن مع Firebase في نفس عقدة الملفات «files» (مفاتيح dip_/exp_/att_/cni_/nais_ + معرّف العامل)، منفصل تماماً عن تزامن CNAS.
   3) «📥 صندوق الوارد» في صفحة العمال: تختار صوراً أو PDF، البرنامج يقرأها (EGTPHOcr)، يعرف النوع (قواعد + ذكاء يتعلم من تصحيحاتك)
      ويعرف العامل (رقم الضمان الاجتماعي، الاسم واللقب، تاريخ الميلاد)، ثم يعرض كل شيء للتأكيد. لا يُحفظ شيء قبل «اعتماد».
   يعتمد على دوال البرنامج: getWorkerDoc, putWorkerDoc, deleteWorkerDoc, idbGetDoc, idbPutDoc, blobToB64, b64ToBlob, fbRef, fbReady,
   fbIsViewer, fbNormalize, editW, S, toast, oM, closeM, LANG — وعلى egtph-doc.js و egtph-scan.js و egtph-ocr.js. */
(function(){
  "use strict";
  if(window.EGTPHRhDocs)return;
  const AR=()=>{try{return LANG==="ar";}catch(e){return document.documentElement.lang==="ar";}};
  const L=(fr,ar)=>AR()?ar:fr;
  const KINDS={dip:["Diplôme","الشهادة الجامعية / المهنية"],exp:["Attestation d'expérience","شهادة الخبرة"],att:["Attestation de travail signée","شهادة العمل (ممضاة)"],cni:["Pièce d'identité","بطاقة التعريف"],nais:["Acte de naissance","شهادة الميلاد"],permis:["Permis de conduire","رخصة السياقة"],capac:["Certificat de capacité professionnelle (transport)","شهادة الكفاءة المهنية للنقل"],contrat:["Contrat de travail","عقد العمل"],cv:["CV / demande d'emploi","السيرة الذاتية / طلب العمل"]};
  const PK=Object.keys(KINDS),MAXN=9;
  const base=k=>String(k||"").replace(/\d+$/,"");            // dip2 → dip
  const isPK=k=>PK.includes(base(k));
  const slots=k=>[k].concat(Array.from({length:MAXN-1},(_,i)=>k+(i+2)));   // dip, dip2 … dip9
  async function docsOf(wid,k){const out=[];for(const s of slots(k)){let r=null;try{r=await getWorkerDoc(wid,s);}catch(e){}if(r)out.push({slot:s,r});}return out;}
  async function freeSlot(wid,k){for(const s of slots(k)){let r=null;try{r=await getWorkerDoc(wid,s);}catch(e){}if(!r)return s;}return null;}
  const TYPE2K={diplome:"dip",attestation_travail:"att",experience:"exp",cni:"cni"};
  const TOMB="egtph_rh_pers_tombs_v1",MKEY="egtph_ai_model_rh";
  const esc2=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const D=()=>window.EGTPHDoc;
  const key=(kind,wid)=>kind+"_"+wid;
  const ready=()=>{try{return !!(fbReady&&fbRef);}catch(e){return false;}};
  const viewer=()=>{try{return fbIsViewer();}catch(e){return false;}};
  const tombs=()=>{try{return JSON.parse(localStorage.getItem(TOMB)||"{}");}catch(e){return {};}};
  const saveTombs=t=>{try{localStorage.setItem(TOMB,JSON.stringify(t));}catch(e){}};
  /* الصلاحية المقروءة من الوثيقة: «صالحة إلى …» أو «انتهت في …» */
  const finTxt=f=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(f||"");if(!m)return "";const n=new Date(),t=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0"),d=m[3]+"/"+m[2]+"/"+m[1];return f<t?` · <b style="color:#ff9d94">${L("expiré le ","انتهت في ")}${d}</b>`:` · ${L("valable jusqu'au ","صالحة إلى ")}${d}`;};
  const fdate=iso=>{try{return new Date(iso).toLocaleDateString(AR()?"ar-DZ":"fr-DZ");}catch(e){return "";}};

  /* ---------- حفظ وثيقة (مع السجل) ---------- */
  async function cleanFile(f){
    if(/^image\//i.test(f.type)&&window.EGTPHScan&&EGTPHScan.autoFile){try{return await EGTPHScan.autoFile(f);}catch(e){}}
    return f;
  }
  async function archiveOld(wid,kind){
    try{const old=await getWorkerDoc(wid,kind);if(!old||!old.blob||!ready()||viewer())return;
      await fbRef.child("files_hist/"+key(kind,wid)+"/"+Date.now()).set(fbNormalize({name:old.name,type:old.type,size:old.size,updatedAtMs:Number(old.updatedAtMs)||0,b64:await blobToB64(old.blob)}));
    }catch(e){console.warn("[RH docs] historique",e);}
  }
  async function storeDoc(wid,kind,file,extra){
    if(!(extra&&extra.raw))file=await cleanFile(file);
    await archiveOld(wid,kind);let base0=0,ms0=0;try{const o=await getWorkerDoc(wid,kind)||{};base0=Number(o.cloudMs)||0;ms0=Number(o.updatedAtMs)||0;}catch(e){}
    await putWorkerDoc(wid,kind,file,extra||{});
    const rec=await idbGetDoc(kind+":"+wid);if(rec){rec.cloudMs=base0;rec.updatedAtMs=Math.max(Date.now(),ms0+1);if(extra&&extra.label)rec.label=extra.label;if(extra&&extra.fin)rec.fin=extra.fin;await idbPutDoc(rec);}
    const t=tombs();if(t[key(kind,wid)]){delete t[key(kind,wid)];saveTombs(t);}
    sync();return rec;
  }
  async function removeDoc(wid,kind){
    await deleteWorkerDoc(wid,kind);const t=tombs();t[key(kind,wid)]=Date.now();saveTombs(t);sync();
  }

  /* ---------- التزامن (نفس منطق CNAS، لأنواع وثائق العامل فقط، مع الاحتفاظ بنوع الملف) ---------- */
  let busy=false,pending=false,_h=0;const hT=()=>_h=Math.max(Date.now(),_h+1);// مفتاح أرشيف لا يتكرر
  /* قبل الفتح: هل هي آخر نسخة؟ طابع صغير، ولا مزامنة إلا إذا تغيّرت */
  async function fresh1(wid,kind){if(!ready()||!navigator.onLine)return false;const job=(async()=>{const ms=Number((await fbRef.child("files/"+key(kind,wid)+"/updatedAtMs").once("value")).val())||0,r=await getWorkerDoc(wid,kind);if(ms>((r&&Number(r.updatedAtMs))||0)){for(let i=0;i<20&&busy;i++)await new Promise(x=>setTimeout(x,200));await sync();}return true;})().catch(()=>false);return Promise.race([job,new Promise(x=>setTimeout(()=>x(false),9000))]);}
  async function sync(){
    if(!ready())return;if(busy){pending=true;return;}busy=true;let changed=false;
    try{
      const remote=(await fbRef.child("files").once("value")).val()||{};
      const local={};(await idbAllDocs()).forEach(r=>{if(r&&isPK(r.kind))local[key(r.kind,r.workerId)]=r;});
      const tb=tombs();
      for(const k of Object.keys(remote)){
        const rv=remote[k];if(!rv||typeof rv!=="object")continue;const kind=rv.kind||k.split("_")[0];if(!isPK(kind))continue;
        const rms=Number(rv.updatedAtMs)||0,lr=local[k];
        if(tb[k]&&tb[k]>=rms)continue;const lm=lr?Number(lr.updatedAtMs)||0:0;if(lr&&lm===rms)continue;
        if(lr&&lm!==(Number(lr.cloudMs)||0)&&rms!==(Number(lr.cloudMs)||0)&&!rv.deleted&&rv.b64){/* تغيّرت هنا وهناك: تاريخ الوثيقة يحسم ثم آخر حفظ، والخاسرة إلى الأرشيف */
          const c=window.EGTPHLatest?EGTPHLatest.cmp({fin:lr.fin},{fin:rv.fin}):0;
          if(c>0||(c===0&&lm>rms)){lr.updatedAtMs=Math.max(lm,rms+1);await idbPutDoc(lr);continue;}
          if(!viewer())await fbRef.child("files_hist/"+k+"/"+hT()).set(fbNormalize({kind:lr.kind,wid:lr.workerId,name:lr.name,label:lr.label||"",fin:lr.fin||"",type:lr.type,size:lr.size,updatedAtMs:lm,b64:await blobToB64(lr.blob)}));
        }else if(lr&&lm>rms)continue;
        const wid=k.slice(k.indexOf("_")+1);
        if(rv.deleted){if(lr){await idbDelDoc(lr.id);delete local[k];changed=true;}continue;}
        if(!S.workers.some(w=>w.id===wid)||!rv.b64)continue;
        const rec={id:kind+":"+wid,workerId:wid,kind,name:rv.name||k,type:rv.type||"application/pdf",size:Number(rv.size)||0,
          updatedAt:new Date(rms).toISOString(),updatedAtMs:rms,cloudMs:rms,blob:b64ToBlob(rv.b64,rv.type||"application/pdf"),ocrText:rv.ocrText||"",label:rv.label||"",fin:rv.fin||""};
        await idbPutDoc(rec);local[k]=rec;changed=true;
      }
      if(!viewer()){
        for(const k of Object.keys(local)){
          const lr=local[k],lms=Number(lr.updatedAtMs)||0,rv=remote[k],rms=rv?Number(rv.updatedAtMs)||0:0;
          if(!lms||(rv&&rms>=lms))continue;
          try{if(rv&&!rv.deleted&&rv.b64&&rms!==(Number(lr.cloudMs)||0))await fbRef.child("files_hist/"+k+"/"+hT()).set(rv);
            await fbRef.child("files/"+k).set(fbNormalize({kind:lr.kind,wid:lr.workerId,name:lr.name,label:lr.label||"",fin:lr.fin||"",type:lr.type,size:lr.size,updatedAtMs:lms,ocrText:String(lr.ocrText||"").slice(0,5000),b64:await blobToB64(lr.blob)}));
            lr.cloudMs=lms;await idbPutDoc(lr);}catch(e){console.warn("[RH docs] envoi",k,e&&e.message);}
        }
        for(const k of Object.keys(tb)){const ms=tb[k],rv=remote[k],rms=rv?Number(rv.updatedAtMs)||0:0;
          if(!rv||(rv.deleted&&rms>=ms)||(!rv.deleted&&rms>ms)){delete tb[k];continue;}
          try{await fbRef.child("files/"+k).set({kind:k.split("_")[0],deleted:true,updatedAtMs:ms});delete tb[k];}catch(e){}}
        saveTombs(tb);
      }
    }catch(e){console.warn("[RH docs] synchronisation",e);}
    finally{busy=false;if(changed)renderPers();if(pending){pending=false;setTimeout(sync,500);}}
  }

  /* ---------- عارض داخل البرنامج (صورة أو PDF)، يعمل بلا إنترنت ---------- */
  async function pagesOf(blob,type,max,width){
    if(/^image\//.test(type||blob.type)){const u=URL.createObjectURL(blob),im=new Image();await new Promise((y,n)=>{im.onload=y;im.onerror=()=>n(new Error("image"));im.src=u;});im.dataset.u=u;return [im];}
    const pdf=await (await EGTPHOcr.lib()).getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false}).promise,out=[];
    for(let i=1;i<=Math.min(pdf.numPages,max);i++){const pg=await pdf.getPage(i),v=pg.getViewport({scale:1}),w=pg.getViewport({scale:width/v.width}),c=document.createElement("canvas");c.width=Math.round(w.width);c.height=Math.round(w.height);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:w}).promise;out.push(c);}
    return out;
  }
  async function view(r,title){
    const o=document.createElement("div");o.id="rhView";o.style.cssText="position:fixed;inset:0;z-index:100000;background:#1b1f24;display:flex;flex-direction:column";
    o.innerHTML=`<div style="display:flex;gap:10px;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) 12px 8px;background:#fff;color:#111"><button type="button" data-x style="min-height:44px;padding:0 18px;font-size:16px;font-weight:700;border-radius:10px;border:1px solid #111;background:#fff;color:#111">${L("Fermer","إغلاق")}</button><b style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc2(title||r.name||"")}</b></div><div data-p style="flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:8px;text-align:center;color:#fff">${L("Ouverture…","جارٍ الفتح…")}</div>`;
    const end=()=>{o.querySelectorAll("img").forEach(i=>i.dataset.u&&URL.revokeObjectURL(i.dataset.u));o.remove();};o.querySelector("[data-x]").onclick=end;document.body.appendChild(o);const b=o.querySelector("[data-p]");
    try{const ps=await pagesOf(r.blob,r.type,30,1600);b.textContent="";ps.forEach(p=>{p.style.cssText="display:block;margin:0 auto 10px;max-width:100%;height:auto;background:#fff";b.appendChild(p);});}
    catch(e){b.innerHTML="";const a=document.createElement("a");a.href=URL.createObjectURL(r.blob);a.download=r.name||"document";a.textContent=L("Télécharger le fichier","تنزيل الملف");a.style.cssText="color:#fff;font-size:18px";b.appendChild(a);}
  }

  /* ---------- قراءة أرقام بطاقة التعريف من صورتها المحفوظة ----------
     رقم البطاقة والصلاحية من السطر الآلي (MRZ) ولكل منهما رقم مراقبة ؛ الرقم الوطني 18 رقماً، أرقامه 3 إلى 5 هي آخر سنة الميلاد.
     ما لم تؤكده المراقبة لا يُكتب: يبقى فارغاً. لا يُحفظ شيء إلا بزر الحفظ. القراءة في الجهاز وحده (ai:false). */
  const mrzSum=t=>[...t].reduce((a,c,i)=>a+(c==="<"?0:/\d/.test(c)?+c:c.charCodeAt(0)-55)*[7,3,1][i%3],0)%10;
  const iso6=(t,fut)=>{const y=+t.slice(0,2),Y=(fut?2000:(y>new Date().getFullYear()%100?1900:2000))+y,m=t.slice(2,4),d=t.slice(4,6);return +m>=1&&+m<=12&&+d>=1&&+d<=31?`${Y}-${m}-${d}`:"";};
  const ninOk=(n,dob)=>/^1\d{17}$/.test(n)&&(!/^\d{4}/.test(dob||"")||n.slice(2,5)===dob.slice(1,4));
  function cardRead(text,dob,ss){
    const out={cn:"",cnf:"",nin:"",dob:"",weak:[]},T=String(text||"").replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).toUpperCase().replace(/[«≤]/g,"<"),num=t=>t.replace(/[OQ]/g,"0").replace(/[IL]/g,"1").replace(/S/g,"5").replace(/B/g,"8").replace(/Z/g,"2");
    let chk="";for(const l of T.split(/\n/)){const z=l.replace(/\s/g,"");
      const a=/[DO0]ZA([\dOQILSBZ]{9})([\dOQILSBZ])(?:<|$)/.exec(z);if(a&&!out.cn){const n=num(a[1]);chk=num(a[2]);if(String(mrzSum(n))===chk)out.cn=n;}
      const b=/([\dOQILSBZ]{6})([\dOQILSBZ])[MF<]([\dOQILSBZ]{6})([\dOQILSBZ])[DO0]ZA/.exec(z);if(b&&!out.cnf){const d=num(b[1]),e=num(b[3]);if(String(mrzSum(d))===num(b[2]))out.dob=iso6(d,false);if(String(mrzSum(e))===num(b[4]))out.cnf=iso6(e,true);}
    }
    const birth=dob||out.dob,c=new Set();for(const l of T.split(/\n/))for(const m of l.replace(/(\d)[ .]+(?=\d)/g,"$1").matchAll(/(?<!\d)\d{18}(?!\d)/g))if(ninOk(m[0],birth))c.add(m[0]);
    if(c.size===1&&birth)out.nin=[...c][0];
    // رقم عقد الميلاد داخل الرقم الوطني (الأرقام 10 إلى 14) هو نفسه داخل رقم الضمان الاجتماعي (3 إلى 6): مراقبة ثانية
    const sd=String(ss||"").replace(/\D/g,"");if(out.nin&&(sd.length<10||out.nin.slice(9,14)!=="0"+sd.slice(2,6)))out.weak.push("nin");
    // الوجه الأمامي وحده: الرقم من 9 أرقام، وتاريخ الانتهاء = تاريخ الإصدار + 10 سنوات − يوم
    if(!out.cn){const f=new Set([...T.matchAll(/(?<![\d.])\d{9}(?![\d.])/g)].map(m=>m[0]));if(f.size===1){out.cn=[...f][0];if(!chk||String(mrzSum(out.cn))!==chk)out.weak.push("cn");}}
    if(!out.cnf){const ds=[...new Set([...T.matchAll(/(?<!\d)((?:19|20)\d{2})[.\/-](\d{2})[.\/-](\d{2})(?!\d)/g)].map(m=>m[1]+"-"+m[2]+"-"+m[3]))],e=ds.filter(x=>ds.some(i=>{const q=new Date(Date.UTC(+i.slice(0,4)+10,+i.slice(5,7)-1,+i.slice(8,10)-1));return !isNaN(q)&&q.toISOString().slice(0,10)===x;}));if(e.length===1)out.cnf=e[0];}
    if(dob&&out.dob&&out.dob!==dob)return Object.assign(out,{cn:"",cnf:"",nin:"",other:true}); // بطاقة شخص آخر، أو تاريخ ميلاد مختلف
    return out;
  }
  async function readCard(){
    const $=id=>document.getElementById(id),info=$("wNinInfo"),say=(t,c)=>{if(info){info.textContent=t;info.style.color=c||"";}};
    const list=editW?await docsOf(editW,"cni"):[];if(!list.length){say(L("Joignez d'abord la carte d'identité (plus bas).","أرفق بطاقة التعريف أولاً (في الأسفل)."),"#ff9d94");return null;}
    const wid=editW;say(L("Lecture de la carte…","جارٍ قراءة البطاقة…"));let txt="";
    try{for(const {r} of list)for(const p of await pagesOf(r.blob,r.type,2,1800)){const x=await EGTPHOcr.recognize(p,"fra",{ai:false,fast:true});txt+="\n"+((x.data||{}).text||"");if(p.dataset&&p.dataset.u)URL.revokeObjectURL(p.dataset.u);}}
    catch(e){console.warn("[RH docs] carte",e);say(L("Lecture impossible : il faut Internet la première fois.","تعذرت القراءة: يلزم الإنترنت في المرة الأولى."),"#ff9d94");return null;}
    if(editW!==wid)return null;const v=cardRead(txt,$("wDD")?$("wDD").value:"",$("wSS")?$("wSS").value:"");
    if(v.other){say(L("Date de naissance différente entre la carte et la fiche : rien n'a été écrit.","تاريخ الميلاد في البطاقة مختلف عن ملف العامل: لم يُكتب شيء."),"#ff9d94");return v;}
    const miss=[],weak=[];[["cn","wCN",L("n° de carte","رقم البطاقة")],["cnf","wCNF",L("validité","الصلاحية")],["nin","wNIN",L("NIN","الرقم الوطني")]].forEach(([k,id,n])=>{if(v[k]&&$(id)){$(id).value=v[k];if(v.weak.includes(k))weak.push(n);}else miss.push(n);});
    const J=a=>a.join(L(", ","، ")),bad=miss.length||weak.length;
    say(bad?(weak.length?L("Lu sans double contrôle, comparez avec la carte : ","قُرئ بلا مراقبة ثانية، قارنه بالبطاقة: ")+J(weak)+". ":"")+(miss.length?L("Non lu, à écrire à la main : ","لم يُقرأ، اكتبه من الصورة: ")+J(miss)+".":""):L("Lu et contrôlé ✓ Comparez avec la carte puis enregistrez.","قُرئت وتأكدت ✓ قارنها بالبطاقة ثم احفظ."),bad?"#ffd166":"#7ee2a8");return v;
  }

  /* ---------- قسم الوثائق في نافذة العامل ---------- */
  function injectSection(){
    const box=document.getElementById("wCnasDocBox");if(!box||document.getElementById("wPersDocs"))return;
    const d=document.createElement("div");d.className="fl full doc-store";d.id="wPersDocs";box.after(d);
    const inp=document.createElement("input");inp.type="file";inp.id="wPersFile";inp.accept="application/pdf,image/*";inp.style.display="none";document.body.appendChild(inp);
    inp.onchange=async()=>{const f=inp.files&&inp.files[0],kind=inp.dataset.kind;inp.value="";if(!f||!kind||!editW)return;
      const label=(window.prompt(L("Intitulé (ex. Master génie civil) — facultatif","العنوان (مثلاً: ماستر هندسة مدنية) — اختياري"),"")||"").trim();
      try{await storeDoc(editW,kind,f,{label});toast(L("Pièce enregistrée ✓","حُفظت الوثيقة ✓"));renderPers();}catch(e){toast(L("Échec de l'enregistrement","تعذّر الحفظ"),"er");}};
  }
  async function renderPers(){
    injectSection();const box=document.getElementById("wPersDocs");if(!box)return;
    let wid=null;try{wid=editW;}catch(e){}
    let rows="";
    for(const k of PK){
      const list=wid?await docsOf(wid,k):[];
      rows+=`<div style="margin:8px 0;padding-top:6px;border-top:1px solid var(--br)"><b>${esc2(L(KINDS[k][0],KINDS[k][1]))}</b>`;
      if(!list.length)rows+=`<div class="doc-store-info">${L("— aucune —","— لا توجد —")}</div>`;
      for(const {slot,r} of list)rows+=`<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0">
        <button type="button" data-pk-open="${slot}" data-th="${slot}" aria-label="${L("Ouvrir","فتح")}" style="width:64px;height:64px;padding:0;overflow:hidden;border:1px solid var(--br);border-radius:8px;background:#fff;flex:none"></button>
        <span class="doc-store-info" style="flex:1 1 calc(100% - 80px)">✓ ${esc2(r.label||r.name)} · ${fdate(r.updatedAt)}${finTxt(r.fin)}</span>
        <button class="btp gray" type="button" data-pk-add="${slot}">📎 ${L("Remplacer","استبدال")}</button>
        <button class="btp gray" type="button" data-pk-open="${slot}">👁️</button>
        <button class="btp danger" type="button" data-pk-del="${slot}" ${viewer()?"disabled":""}>🗑️</button></div>`;
      rows+=`<button class="btp gray" type="button" data-pk-new="${k}" ${wid?"":"disabled"}>➕ ${list.length?L("Ajouter une autre","إضافة أخرى"):L("Joindre","إرفاق")}</button></div>`;
    }
    box.innerHTML=`<label>📂 ${L("Pièces du travailleur (soumissions)","وثائق العامل (للمناقصات)")}</label>
      ${wid?"":`<div class="doc-store-info">${L("Enregistrez d'abord le travailleur, puis joignez ses pièces.","احفظ العامل أولاً، ثم أرفق وثائقه.")}</div>`}${rows}`;
    const pick=slot=>{const i=document.getElementById("wPersFile");i.dataset.kind=slot;i.click();};
    box.querySelectorAll("[data-pk-add]").forEach(b=>b.onclick=()=>pick(b.dataset.pkAdd));
    box.querySelectorAll("[data-pk-new]").forEach(b=>b.onclick=async()=>{const s=await freeSlot(editW,b.dataset.pkNew);if(!s){toast(L("Maximum atteint","وصلت للحد الأقصى"),"er");return;}pick(s);});
    box.querySelectorAll("[data-pk-open]").forEach(b=>b.onclick=async()=>{const w0=editW,s0=b.dataset.pkOpen;if(!await fresh1(w0,s0))toast(L("Dernière version non vérifiée (Internet).","لم يُتأكد أنها آخر نسخة (الشبكة)."),"wa");const r=await getWorkerDoc(w0,s0);if(r&&r.blob)view(r,r.label||r.name);});
    // صورة صغيرة من الوثيقة نفسها، فتظهر عند فتح العامل
    (async()=>{for(const b of box.querySelectorAll("[data-th]")){try{const r=await getWorkerDoc(wid,b.dataset.th),p=r&&r.blob&&(await pagesOf(r.blob,r.type,1,160))[0];if(p&&b.isConnected){p.style.cssText="width:100%;height:100%;object-fit:cover;display:block";b.appendChild(p);}}catch(e){}}})();
    box.querySelectorAll("[data-pk-del]").forEach(b=>b.onclick=async()=>{if(!confirm(L("Retirer cette pièce ? (une copie reste dans l'historique)","حذف هذه الوثيقة؟ (تبقى نسخة في السجل)")))return;
      await archiveOld(editW,b.dataset.pkDel);await removeDoc(editW,b.dataset.pkDel);renderPers();});
  }

  /* ---------- الذكاء: النموذج المتعلّم ---------- */
  let MODEL=null;
  async function loadModel(){
    if(MODEL)return MODEL;try{MODEL=JSON.parse(localStorage.getItem(MKEY)||"null");}catch(e){}
    try{if(ready()){const m=(await fbRef.child("ai/model").once("value")).val();if(m&&m.docs&&(!MODEL||JSON.stringify(m.docs)!==JSON.stringify(MODEL.docs)))MODEL=m;}}catch(e){}
    if(!MODEL)MODEL=D().newModel();return MODEL;
  }
  async function saveModel(){try{localStorage.setItem(MKEY,JSON.stringify(MODEL));}catch(e){}try{if(ready()&&!viewer())await fbRef.child("ai/model").set(MODEL);}catch(e){}}

  /* ---------- القراءة ---------- */
  async function readText(f){
    try{
      if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)){
        const pdfjs=await EGTPHOcr.lib(),pdf=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;let txt="";
        for(let i=1;i<=Math.min(pdf.numPages,4);i++){const pg=await pdf.getPage(i);const tc=await pg.getTextContent();let t=tc.items.map(x=>x.str).join(" ");
          if(t.replace(/\s/g,"").length<40){const cv=await EGTPHOcr.pdfPageCanvas(pg,200);t=((await EGTPHOcr.recognize(cv,"ara+fra",{fast:true})).data||{}).text||"";}
          txt+=t+"\n";}
        return txt;
      }
      return ((await EGTPHOcr.recognize(await cleanFile(f),"ara+fra",{fast:true})).data||{}).text||"";
    }catch(e){console.warn("[RH inbox] lecture",e);return "";}
  }
  /* النوع من عنوان الورقة، لا من كلمة داخلها: رسالة أو عقد يذكران «بطاقة التعريف الوطنية رقم» ليسا بطاقة تعريف. القواعد من مكتب الأمانة وملف المؤسسة، تُحمّل عند فتح الصندوق */
  let RL=null;
  const loadRules=()=>window.EGTPHKind&&window.AMRules?Promise.resolve():RL=RL||["../amana/rules.js","../dossier/kind.js"].reduce((p,u)=>p.then(()=>new Promise((y,n)=>{const c=document.createElement("script");c.src=u;c.onload=y;c.onerror=n;document.head.appendChild(c);})),Promise.resolve()).catch(()=>{RL=null;});
  const TITLE={permis:/permis\s*de\s*conduire|driving\s*licen[cs]e|رخصه\s*(?:ال)?سياقه/g,capac:/شهاده\s*(?:ال)?كفاءه?\s*(?:ال)?مهنيه|certificat\s*de\s*capacite/g,contrat:/contrat\s*de\s*travail|عقد\s*(?:ال)?عمل(?!\S)/g,nais:/(?:acte|extrait|bulletin)\s*(?:d\S{0,2}\s*acte\s*)?de\s*naissance|(?:شهاده|عقد|مستخرج\s*(?:من\s*)?(?:عقد|شهاده))\s*(?:ال)?ميلاد/g,cv:/curriculum\s*vitae|سيره\s*(?:ال)?ذاتيه/g,cni:/passeport|جواز\s*(?:ال)?سفر/g};
  function titled(x){let best=null;for(const k in TITLE){let m;TITLE[k].lastIndex=0;while((m=TITLE[k].exec(x))){const a=x.lastIndexOf("\n",m.index)+1,b=x.indexOf("\n",m.index+m[0].length),line=x.slice(a,b<0?x.length:b).trim(),pre=x.slice(a,m.index).replace(/[^\p{L}]/gu,"");if(m.index<900&&line.length<=m[0].length+36&&pre.length<=12&&!/طلب|نسخ|مرفق|حامل|demande|copie/.test(x.slice(a,m.index))&&(!best||m.index<best.i))best={k,i:m.index};}}return best;}
  function guessKind(text){
    if(window.EGTPHKind&&window.AMRules){const x=AMRules.norm(EGTPHKind.flat(text)),k=EGTPHKind.of(text,null),h=titled(x);
      if(/^(?:cnas|casnos|cacobatph|affiliation)$/.test(k.type||"")&&k.title)return {k:null,cnas:true,sure:k.sure};
      const z=k.title&&TYPE2K[k.type];if(z&&!(h&&h.i<120))return {k:z,sure:k.sure};if(h)return {k:h.k,sure:true};
      if(k.sure&&(k.other||k.type)&&k.other!=="وثيقة شخصية")return {k:null,sure:false,other:k.other||EGTPHKind.NAME[k.type]||""};
      const q=D().decide(text,MODEL),y=TYPE2K[q.type]||(PK.includes(q.type)?q.type:null);if(y)return y!=="cni"||q.by==="appris"?{k:y,sure:!!q.sure}:{k:null,sure:false};return /حاله[^\n]{0,60}مدنيه/.test(x)&&/ميلاد|مولود|يلد|ازداد/.test(x)?{k:"nais",sure:false}:{k:null,sure:false};}
    const n=String(text).toLowerCase();
    if(/attestation d.exp[ée]rience|شهادة (ال)?خبرة|certificat de travail/.test(n))return {k:"exp",sure:true};
    if(/permis de conduire|driving licen[cs]e|رخصة السياقة/.test(n))return {k:"permis",sure:true};
    if(/الكفاءة المهنية/.test(n))return {k:"capac",sure:true};
    if(/contrat de travail|عقد عمل/.test(n))return {k:"contrat",sure:true};
    if(/(acte|extrait|bulletin) (d.acte )?de naissance|شهادة (ال)?ميلاد|عقد (ال)?ميلاد/.test(n))return {k:"nais",sure:true};
    if(/carte nationale d.identit|بطاقة التعريف الوطنية|passeport|جواز السفر/.test(n))return {k:"cni",sure:true};
    const d=D().decide(text,MODEL);
    if(["cnas","casnos","cacobatph","affiliation"].includes(d.type))return {k:null,cnas:true,sure:d.sure};
    const k=TYPE2K[d.type]||(PK.includes(d.type)?d.type:null);return {k,sure:!!(k&&d.sure)};
  }
  const up=s=>String(s||"").toUpperCase().normalize("NFKD").replace(/[̀-ͯ]/g,"");
  function guessWorker(text){
    const T=up(text),digits=String(text).replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/\D/g,"");
    const ws=(S.workers||[]);
    const bySS=ws.filter(w=>{const s=String(w.ss||"").replace(/\D/g,"");return s.length>=10&&digits.includes(s);});if(bySS.length===1)return bySS[0];
    const byName=ws.filter(w=>w.N&&w.P&&T.includes(up(w.N))&&T.includes(up(w.P)));if(byName.length===1)return byName[0];
    const ds=D().datesIn(text);const byDob=byName.length>1?byName.filter(w=>w.dd&&ds.includes(w.dd)):[];if(byDob.length===1)return byDob[0];
    return null;
  }

  /* ---------- صندوق الوارد ---------- */
  function modal(html){
    let m=document.getElementById("mInbox");
    if(!m){m=document.createElement("div");m.className="mo";m.id="mInbox";m.innerHTML='<div class="mc" style="max-width:760px"></div>';document.body.appendChild(m);}
    m.querySelector(".mc").innerHTML=html;oM("mInbox");return m;
  }
  function openInbox(){
    if(!D()||!window.EGTPHOcr){toast(L("Moteur en cours de chargement, réessayez.","المحرك قيد التحميل، أعد المحاولة."),"er");return;}
    const inp=document.createElement("input");inp.type="file";inp.multiple=true;inp.accept="application/pdf,image/*";inp.dataset.noscan="1";
    inp.onchange=()=>{const fs=[...inp.files];if(fs.length)runInbox(fs);};inp.click();
  }
  async function runInbox(files){
    modal(`<h3>📥 ${L("Boîte de réception","صندوق الوارد")}<span class="x" onclick="closeM('mInbox')">✕</span></h3><p id="ibxP">${L("Préparation…","جارٍ التحضير…")}</p>`);
    await Promise.all([loadModel(),loadRules()]);const rows=[];
    for(let i=0;i<files.length;i++){const f=files[i];const p=document.getElementById("ibxP");if(p)p.textContent=L("Lecture ","قراءة ")+(i+1)+" / "+files.length+" …";
      const text=await readText(f),g=guessKind(text),w=guessWorker(text);rows.push({file:f,text,k:g.k,sure:g.sure,cnas:g.cnas,other:g.other||"",wid:w?w.id:""});}
    review(rows);
  }
  function review(rows){
    const ws=(S.workers||[]).slice().sort((a,b)=>String(a.N).localeCompare(String(b.N)));
    const wopt=sel=>`<option value="">${L("— travailleur —","— العامل —")}</option>`+ws.map(w=>`<option value="${esc2(w.id)}" ${sel===w.id?"selected":""}>${esc2(w.N+" "+w.P)}</option>`).join("");
    const kopt=sel=>`<option value="">${L("— type —","— النوع —")}</option>`+PK.map(k=>`<option value="${k}" ${sel===k?"selected":""}>${esc2(L(KINDS[k][0],KINDS[k][1]))}</option>`).join("");
    const H=rows.map((r,i)=>`<div style="border:1px solid var(--br);border-radius:10px;padding:8px;margin:8px 0">
      <label style="font-weight:700"><input type="checkbox" data-ok="${i}" ${r.k&&r.wid?"checked":""}> ${esc2(r.file.name)}</label>
      ${r.cnas?`<div class="doc-store-info">⚠️ ${L("Pièce CNAS / CASNOS / CACOBATPH : utilisez l'import CNAS habituel (lecture automatique des dates).","وثيقة CNAS / CASNOS / CACOBATPH : استعمل استيراد CNAS المعتاد (قراءة التواريخ تلقائياً).")}</div>`:""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><select data-k="${i}">${kopt(r.k)}</select><select data-w="${i}">${wopt(r.wid)}</select>
        <select data-m="${i}"><option value="add" ${r.k==="cni"||r.k==="att"?"":"selected"}>${L("Ajouter (garder les autres)","إضافة (مع الإبقاء على الأخرى)")}</option><option value="rep" ${r.k==="cni"||r.k==="att"?"selected":""}>${L("Remplacer la première","استبدال الأولى")}</option></select>
        <input data-l="${i}" placeholder="${L("Intitulé (facultatif)","العنوان (اختياري)")}" style="flex:1;min-width:140px"></div>
      <div class="doc-store-info">${r.k?(r.sure?"✓ ":"? ")+L("type reconnu","نوع متعرَّف عليه"):r.other?L("pas une pièce de travailleur : ","ليست وثيقة عامل: ")+esc2(r.other):L("type inconnu — choisissez","نوع غير معروف — اختر")}${r.wid?" · "+L("travailleur reconnu","عامل متعرَّف عليه"):""}</div></div>`).join("");
    modal(`<h3>📥 ${L("Boîte de réception","صندوق الوارد")}<span class="x" onclick="closeM('mInbox')">✕</span></h3>
      <p class="hint">${rows.length} ${L("pièce(s) lue(s). Vérifiez le type et le travailleur, puis validez. Rien n'est enregistré avant « Valider ».","وثيقة مقروءة. تحقق من النوع والعامل ثم اعتمد. لا يُحفظ شيء قبل «اعتماد».")}</p>
      <div style="max-height:60vh;overflow:auto">${H}</div><p class="hint" id="ibxP"></p>
      <div class="mft"><button class="btp gray" type="button" onclick="closeM('mInbox')">${L("Annuler","إلغاء")}</button><button class="btp solid" type="button" id="ibxGo">${L("Valider","اعتماد")}</button></div>`);
    document.getElementById("ibxGo").onclick=async()=>{
      document.getElementById("ibxGo").disabled=true;let n=0,learned=0;
      for(let i=0;i<rows.length;i++){const ok=document.querySelector(`#mInbox [data-ok="${i}"]`);if(!ok||!ok.checked)continue;
        const k=document.querySelector(`#mInbox [data-k="${i}"]`).value,wid=document.querySelector(`#mInbox [data-w="${i}"]`).value;if(!k||!wid)continue;
        const mode=document.querySelector(`#mInbox [data-m="${i}"]`).value,label=(document.querySelector(`#mInbox [data-l="${i}"]`).value||"").trim();
        const slot=mode==="rep"?k:(await freeSlot(wid,k));if(!slot){toast(L("Maximum atteint","وصلت للحد الأقصى"),"er");continue;}
        await storeDoc(wid,slot,rows[i].file,{ocrText:rows[i].text.slice(0,5000),label});n++;
        if(rows[i].text.length>20){const typ=Object.keys(TYPE2K).find(t=>TYPE2K[t]===k)||k;D().train(MODEL,typ,rows[i].text);learned++;}
        const p=document.getElementById("ibxP");if(p)p.textContent=n+" …";}
      if(learned)await saveModel();closeM("mInbox");toast(L(n+" pièce(s) rangée(s) ✓",n+" وثيقة رُتّبت ✓"));
    };
  }

  /* ---------- التركيب في الصفحة ---------- */
  function mount(){
    injectSection();
    const tit=document.querySelector("#pg-wk .ctit");
    if(tit&&!document.getElementById("rhInboxBtn")){const b=document.createElement("button");b.className="btp gray";b.id="rhInboxBtn";b.type="button";
      b.textContent="📥 "+L("Boîte de réception","صندوق الوارد");b.onclick=openInbox;const add=tit.querySelector("button");if(add)add.before(b);else tit.appendChild(b);}
    // كلما فُتحت نافذة العامل (refreshWorkerCnasDoc تُستدعى عند الفتح) نُحدّث قسم الوثائق
    if(typeof window.refreshWorkerCnasDoc==="function"&&!window.refreshWorkerCnasDoc._pers){
      const orig=window.refreshWorkerCnasDoc;const wrapped=async function(){const r=await orig.apply(this,arguments);try{await renderPers();}catch(e){}return r;};wrapped._pers=true;window.refreshWorkerCnasDoc=wrapped;}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
  // التزامن: عند جاهزية Firebase ثم كل دقيقتين
  let tries=0;const boot=setInterval(()=>{if(ready()){clearInterval(boot);sync();}else if(++tries>120)clearInterval(boot);},2000);
  setInterval(()=>{if(ready())sync();},120000);
  window.EGTPHRhDocs={view,cardRead,readCard,ninOk,pages:pagesOf,finTxt,KINDS,docsOf,freeSlot,storeDoc,removeDoc,sync,renderPers,openInbox,runInbox,review,guessKind,guessWorker,loadRules,loadModel,_model:()=>MODEL};
})();
