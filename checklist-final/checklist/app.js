import {sbp} from "./sb.js";
const $=id=>document.getElementById(id),p=n=>n<10?"0"+n:""+n,K="chk-v3-",MAX=12;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=d=>d?d.split("-").reverse().join("/"):"—";
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const toast=t=>window.chk.toast(t), ms=t=>t?(t.toMillis?t.toMillis():+new Date(t)):0;
const getSb=async()=>{const r=await sbp;return r&&r.sb?r.sb:null};
let SALA="",CX=0,FOTOS=[],SEL={},R=[],SB=null,ch=null;
const show=v=>{["home","retirar","comp","prof"].forEach(k=>$(k).hidden=k!==v);scrollTo(0,0)};
const agora=()=>{const d=new Date();return{data:d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate()),hora:p(d.getHours())+":"+p(d.getMinutes())}};

/* ===== ALUNO: abrir caixa (QR ou manual) ===== */
const lista=()=>window.chk.cat().filter(c=>(!c.a||CX>=c.a)&&(!c.b||CX<=c.b));
function itens(){$("ritens").innerHTML=lista().map(c=>`<div class="it"><label><input type="checkbox" data-n="${esc(c.n)}" ${SEL[c.n]?"checked":""}> ${esc(c.n)}</label>${c.q>1?`<select data-q="${esc(c.n)}" aria-label="Quantidade">${Array.from({length:c.q},(_,k)=>`<option ${SEL[c.n]===k+1?"selected":""}>${k+1}</option>`).join("")}</select>`:""}</div>`).join("")}
function abrir(sala,cx){if(!(cx>=1&&cx<=MAX))return toast("Caixa inválida (1 a "+MAX+")");
 SALA=String(sala||"").trim();CX=cx;FOTOS=[];SEL={};const a=ld(K+"aluno",{});
 $("rnome").value=a.nome||"";$("rturma").value=a.turma||"";$("rlgpd").checked=false;
 $("rtit").textContent=(SALA?SALA+" · ":"")+"Caixa "+p(cx);prev();itens();relogio();show("retirar")}
const relogio=()=>{const a=agora();$("rdh").textContent="Data: "+fmt(a.data)+" · Hora: "+a.hora+" (registradas automaticamente)"};
setInterval(()=>{if(!$("retirar").hidden)relogio()},20000);
document.addEventListener("cat-ok",()=>{if(!$("retirar").hidden)itens()});
$("abrir").onclick=()=>abrir($("sala").value,parseInt($("cxn").value,10));
$("voltar1").onclick=()=>show("home");$("nova").onclick=()=>show("home");
$("ritens").onchange=e=>{const t=e.target;
 if(t.dataset.n!==undefined){if(t.checked){const s=$("ritens").querySelector(`select[data-q="${CSS.escape(t.dataset.n)}"]`);SEL[t.dataset.n]=s?+s.value:1}else delete SEL[t.dataset.n]}
 else if(t.dataset.q!==undefined&&SEL[t.dataset.q])SEL[t.dataset.q]=+t.value};
// QR: o código contém ?sala=...&caixa=N
let cam=null;
const parar=()=>{if(cam)cam.getTracks().forEach(t=>t.stop());cam=null;$("cam").hidden=true;$("stopcam").hidden=true};
$("stopcam").onclick=parar;
$("scan").onclick=async()=>{
 if(!("BarcodeDetector" in window)||!navigator.mediaDevices)return toast("Este navegador não lê QR aqui. Use a câmera do celular no QR code.");
 try{cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})}catch(e){return toast("Não foi possível abrir a câmera")}
 const v=$("cam");v.srcObject=cam;v.hidden=false;$("stopcam").hidden=false;await v.play();
 const bd=new BarcodeDetector({formats:["qr_code"]});
 (async function loop(){while(cam){try{const r=await bd.detect(v);if(r[0]){const u=new URL(r[0].rawValue),q=u.searchParams;parar();return abrir(q.get("sala"),parseInt(q.get("caixa"),10))}}catch(e){}await new Promise(r=>setTimeout(r,300))}})()};
const q0=new URLSearchParams(location.search);if(q0.get("caixa"))abrir(q0.get("sala"),parseInt(q0.get("caixa"),10));

/* ===== ALUNO: fotos, confirmar, comprovante ===== */
function foto(file){return new Promise(res=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{const k=Math.min(1,640/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.6))};i.onerror=()=>res(null);i.src=u})}
function prev(){$("rprev").innerHTML=FOTOS.map((f,i)=>`<div><img src="${f}" alt="foto ${i+1}"><br><button data-x="${i}">Remover</button></div>`).join("")}
$("rfoto").onchange=async e=>{for(const f of e.target.files){if(FOTOS.length>=3)break;const d=await foto(f);if(d)FOTOS.push(d)}e.target.value="";prev()};
$("rprev").onclick=e=>{const b=e.target.closest("[data-x]");if(b){FOTOS.splice(+b.dataset.x,1);prev()}};
$("rok").onclick=async()=>{const nome=$("rnome").value.trim(),turma=$("rturma").value.trim(),its=Object.entries(SEL).map(([n,q])=>({nome:n,qtd:q,dev:false}));
 if(!nome||!turma)return toast("Preencha nome e turma");
 if(!its.length)return toast("Escolha ao menos uma ferramenta");
 if(!FOTOS.length)return toast("Tire uma foto da ferramenta");
 if(!$("rlgpd").checked)return toast("Aceite o aviso de uso dos dados (LGPD)");
 $("rok").disabled=true;const doc={sala:SALA,caixa:CX,nome,turma,...agora(),itens:its,fotos:FOTOS,devolvido:false},sb=await getSb();sv(K+"aluno",{nome,turma});
 if(sb){const {error}=await sb.from("retiradas").insert(doc);if(error){console.error(error);sv(K+"pend",[...ld(K+"pend",[]),doc]);toast("Não enviou ("+(error.message||"erro")+"). Será reenviada.")}}
 else{const a=ld(K+"ret",[]);a.unshift({...doc,id:"l"+Date.now()});sv(K+"ret",a);toast("Salvo só neste aparelho (sem Supabase)")}
 $("cbody").innerHTML=`<h2>Retirada registrada</h2><p><b>${esc(nome)}</b> · ${esc(turma)}<br>${esc(SALA)} · Caixa ${p(CX)}<br>${fmt(doc.data)} às ${doc.hora}</p><ul>${its.map(i=>`<li>${esc(i.nome)} × ${i.qtd}</li>`).join("")}</ul><div class="prev">${FOTOS.map(f=>`<img src="${f}" alt="foto">`).join("")}</div>`;
 $("rok").disabled=false;show("comp")};
// reenvia retiradas que falharam por falta de internet
async function enviarPend(){const sb=await getSb(),a=ld(K+"pend",[]);if(!sb||!a.length)return;const rest=[];for(const d of a){const {error}=await sb.from("retiradas").insert(d);if(error)rest.push(d)}sv(K+"pend",rest)}
addEventListener("online",enviarPend);enviarPend();

/* ===== PROFESSOR ===== */
const unwatch=()=>{if(ch&&SB){SB.removeChannel(ch)}ch=null};
$("aprof").onclick=async()=>{show("prof");SB=await getSb();if(!SB)return entrar();const {data:{session}}=await SB.auth.getSession();if(session&&!session.user.is_anonymous)entrar()};
$("voltar2").onclick=()=>show("home");
$("pin").onclick=async()=>{$("perr").textContent="";if(!SB)return;
 const {error}=await SB.auth.signInWithPassword({email:$("pem").value.trim(),password:$("pps").value});
 if(error)$("perr").textContent="Não foi possível entrar: "+error.message;else entrar()};
function entrar(){$("gate").hidden=true;$("pa").hidden=false;document.dispatchEvent(new Event("prof-ok"));watch();document.querySelector('.tabs button[data-t="painel"]').click()}
$("sair").onclick=async()=>{unwatch();if(SB){await SB.auth.signOut();await SB.auth.signInAnonymously()}$("gate").hidden=!SB;$("pa").hidden=!!SB;show("home")};
async function load(){const {data,error}=await SB.from("retiradas").select("*").order("criado_em",{ascending:false}).limit(300);
 if(error){console.error(error);toast("Sem permissão ou erro ao ler as retiradas");return}R=data;draw()}
function watch(){unwatch();
 if(SB){load();ch=SB.channel("ret").on("postgres_changes",{event:"*",schema:"public",table:"retiradas"},load).subscribe()}
 else{R=ld(K+"ret",[]);draw()}}
function draw(){const mostrar=$("pdev").checked,by={};let abertas=0;
 R.forEach(r=>(r.itens||[]).forEach((it,k)=>{if(!it.dev)abertas+=it.qtd;if(it.dev&&!mostrar)return;(by[it.nome]=by[it.nome]||[]).push({r,k,it})}));
 const ns=Object.keys(by).sort();
 $("pl").innerHTML=`<p class="nota"><b>${abertas}</b> unidade(s) fora das caixas agora.</p>`+(ns.length?ns.map(n=>{const rows=by[n],fora=rows.filter(x=>!x.it.dev).reduce((a,x)=>a+x.it.qtd,0);
  return `<details open><summary><b>${esc(n)}</b> · <span class="${fora?"bad":"ok"}">${fora} fora</span></summary>${rows.map(x=>`<div class="pr"><label><input type="checkbox" data-id="${esc(x.r.id)}" data-k="${x.k}" ${x.it.dev?"checked":""}> devolvido</label><span><b>${esc(x.r.nome)}</b> · ${esc(x.r.turma)} · ${esc(x.r.sala)} cx ${esc(x.r.caixa)} · ${x.it.qtd} un. · ${fmt(x.r.data)} ${esc(x.r.hora)}</span>${(x.r.fotos||[]).length?`<details><summary>foto</summary>${x.r.fotos.filter(f=>String(f).startsWith("data:image/")).map(f=>`<img src="${esc(f)}" alt="foto">`).join("")}</details>`:""}</div>`).join("")}</details>`}).join(""):'<p class="nota">Nenhuma ferramenta em aberto.</p>')}
$("pdev").onchange=draw;
$("pl").onchange=e=>{const t=e.target;if(t.dataset.id===undefined)return;const r=R.find(x=>x.id===t.dataset.id);if(!r)return;
 r.itens[+t.dataset.k].dev=t.checked;const all=r.itens.every(i=>i.dev),em=all?new Date().toISOString():null;
 if(SB)SB.from("retiradas").update({itens:r.itens,devolvido:all,devolvido_em:em}).eq("id",r.id).then(({error})=>{if(error){console.error(error);toast("Falha ao salvar a devolução");load()}});
 else{r.devolvido=all;r.devolvido_em=em;sv(K+"ret",R);draw()}};
$("limpar").onclick=async()=>{const lim=Date.now()-30*864e5,v=R.filter(r=>r.devolvido&&ms(r.devolvido_em)&&ms(r.devolvido_em)<lim);
 if(!v.length)return toast("Nada devolvido há mais de 30 dias");
 if(!confirm("Apagar "+v.length+" retirada(s) devolvidas há mais de 30 dias?"))return;
 if(SB){const {error}=await SB.from("retiradas").delete().in("id",v.map(r=>r.id));if(error){console.error(error);return toast("Falha ao apagar")}}
 else{sv(K+"ret",R.filter(r=>!v.includes(r)));watch()}toast("Apagadas")};
