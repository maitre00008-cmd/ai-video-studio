const promptEl=document.querySelector("#prompt"), count=document.querySelector("#count"), button=document.querySelector("#generate"), preview=document.querySelector("#preview"), result=document.querySelector("#result"), toast=document.querySelector("#toast");
let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),4500)}
promptEl.addEventListener("input",()=>count.textContent=`${promptEl.value.length} / 2500`);
document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{promptEl.value=b.dataset.prompt;promptEl.dispatchEvent(new Event("input"));promptEl.focus()}));
async function api(url,options={}){const r=await fetch(url,options);const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Une erreur est survenue.");return d}
button.addEventListener("click",async()=>{
 const prompt=promptEl.value.trim();if(prompt.length<8){notify("Écris une description plus détaillée.");promptEl.focus();return}
 button.disabled=true;button.textContent="ENVOI DE LA DEMANDE…";result.classList.add("hidden");preview.classList.remove("hidden");
 preview.innerHTML="<div class='orb'>✦</div><strong>Préparation de ta vidéo…</strong><p>Connexion au moteur IA.</p>";
 try{
   const job=await api("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,duration:document.querySelector("#duration").value,ratio:document.querySelector("#ratio").value,audio:document.querySelector("#audio").checked})});
   preview.innerHTML=`<div class="orb">◌</div><strong>Création en cours…</strong><p>Projet : ${job.id}<br>Ne ferme pas cette page. Cela peut prendre plusieurs minutes.</p>`;
   notify(`Demande envoyée. Crédits estimés : ${job.credits_charged ?? "voir compte"}`);
   await poll(job.id);
 }catch(e){preview.innerHTML="<div class='orb'>!</div><strong>Impossible de générer</strong><p>"+escapeHtml(e.message)+"</p>";notify(e.message)}
 finally{button.disabled=false;button.innerHTML="<span>✦</span> GÉNÉRER MA VIDÉO <span class='arrow'>→</span>"}
});
async function poll(id){
 for(let i=0;i<90;i++){
  await new Promise(r=>setTimeout(r,10000));
  const data=await api("/api/status/"+encodeURIComponent(id));
  const status=(data.status||data.state||"").toLowerCase();
  if(status==="complete"||status==="completed"||status==="succeeded"){
   const url=data.downloads?.[0]?.url||data.download_url||data.video?.url||data.output_url;
   if(!url)throw new Error("Vidéo terminée, mais le lien MP4 n'a pas été retourné. Consulte ton projet dans Magic Hour.");
   preview.classList.add("hidden");result.classList.remove("hidden");
   result.innerHTML=`<video controls playsinline src="${escapeAttr(url)}"></video><a class="download" href="${escapeAttr(url)}" target="_blank" rel="noopener">⬇ Télécharger la vidéo MP4</a>`;
   notify("Ta vidéo est prête !");
   return;
  }
  if(["error","failed","canceled","cancelled"].includes(status))throw new Error(data.error||"Le moteur IA n'a pas pu terminer la vidéo.");
  preview.innerHTML=`<div class="orb">◌</div><strong>Création en cours…</strong><p>Statut : ${escapeHtml(status||"traitement")}<br>Projet : ${escapeHtml(id)}<br>Vérification automatique…</p>`;
 }
 throw new Error("Le rendu prend plus de temps que prévu. Ton projet peut continuer sur Magic Hour. Garde cet identifiant : "+id);
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function escapeAttr(s){return escapeHtml(s)}