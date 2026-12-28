(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var PROFILE="combi3e-profile-v4", FLOWS="combi3e-flows-v4", RESULTS="combi3e-results-v4", TEACHER="combi3e-teacher-v4";
var profile=JSON.parse(localStorage.getItem(PROFILE)||"null")||{first:"",initial:"",sex:"",className:""};profile.sex=profile.sex||"";profile.className=profile.className||"";
var flows=JSON.parse(localStorage.getItem(FLOWS)||"{}");
var results=JSON.parse(localStorage.getItem(RESULTS)||"[]");
var teacher=JSON.parse(localStorage.getItem(TEACHER)||"null")||{session:"Séance 1",decision:"done",vortexSession:"Séance 4"};
if(!teacher.session)teacher.session="Séance 1";if(!teacher.decision)teacher.decision=teacher.fourth?"fourth":"done";if(!teacher.vortexSession)teacher.vortexSession="Séance 4";
var activity=null,step=0,data={},timer=null,remaining=180,flowKey="",currentSession=1;
var SESSION_PROGRESS="combi3e-session-progress-v1";
var sessionProgress=JSON.parse(localStorage.getItem(SESSION_PROGRESS)||"null")||{current:1,completed:{}};
function saveSessionProgress(){localStorage.setItem(SESSION_PROGRESS,JSON.stringify(sessionProgress));}
function sessionActivity(n){return n===1?"vma":(n===2||n===3)?"run":(n===4||n===5)?"vortex":null;}
function sessionTitle(n){return ["","Test VMA – 3 minutes","Course de 1000 m – séance 1","Course de 1000 m – séance 2","Vortex – 10 lancers sans élan","Vortex – 10 lancers avec élan","Enchaînement du combiné et projet","Évaluation du combiné","Bilan et finalisation"][n]||"Cycle terminé";}
function renderSessionHome(){
 var owner=(profile.first+"|"+profile.initial+"|"+profile.sex+"|"+profile.className).toLocaleLowerCase("fr");if(sessionProgress.owner&&sessionProgress.owner!==owner){sessionProgress={current:1,completed:{},owner:owner};saveSessionProgress();}else if(!sessionProgress.owner&&owner){sessionProgress.owner=owner;saveSessionProgress();}currentSession=Math.min(9,Math.max(1,Number(sessionProgress.current)||1));var n=currentSession,detail;
 if(n>8)detail="<div class=\"notice\">Félicitations ! Tu as validé les 8 séances du cycle.</div>";
 else {var desc=n===1?"Réalise le test de 3 minutes sur le parcours de 200 m.":(n===2||n===3)?"Réalise les deux courses de 1000 m et renseigne tes temps et ressentis.":n===4?"Réalise 10 lancers de vortex sans élan.":n===5?"Réalise 10 lancers de vortex avec élan.":n===6?"Prépare ton enchaînement et formalise ton projet avec ton professeur.":n===7?"Réalise l’évaluation du combiné selon les consignes de ton professeur.":"Termine ton évaluation et fais le bilan de tes performances.";
 detail="<div class=\"session-step\"><div class=\"guide-number\">PARCOURS DU CYCLE · SÉANCE "+n+" / 8</div><h3>"+esc(sessionTitle(n))+"</h3><p>"+desc+"</p><div class=\"session-actions\">"+(sessionActivity(n)?"<button id=\"startCurrentSession\">Commencer la séance →</button>":"<button id=\"validateCurrentSession\">Valider ma séance →</button>")+" <button id=\"absentCurrentSession\" class=\"secondary\">Absent au dernier cours</button></div></div>";}
 $("studentWelcome").innerHTML+="<div class=\"session-gate\">"+detail+"</div>";$("activityMenu").hidden=true;
 var b=$("startCurrentSession");if(b)b.onclick=function(){start(sessionActivity(n));};
 b=$("validateCurrentSession");if(b)b.onclick=function(){if(confirm("Confirmer que tu as réalisé la séance et passer à la suivante ?")){sessionProgress.completed[n]={status:"validated",at:new Date().toISOString()};sessionProgress.current=n+1;saveSessionProgress();renderHome();}};
 b=$("absentCurrentSession");if(b)b.onclick=function(){if(confirm("Confirmer ton absence au dernier cours ? La séance sera passée sans résultat.")){sessionProgress.completed[n]={status:"absent",at:new Date().toISOString()};sessionProgress.current=n+1;saveSessionProgress();renderHome();}};
}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function name(){return profile.first+(profile.initial?" "+profile.initial+".":"")}
function saveProfile(){localStorage.setItem(PROFILE,JSON.stringify(profile))}
function saveFlow(){data.step=step;flows[flowKey]=data;localStorage.setItem(FLOWS,JSON.stringify(flows))}
function saveResults(){localStorage.setItem(RESULTS,JSON.stringify(results))}
function renderHome(){
 $("activityFlow").hidden=true;$("activityMenu").hidden=false;
 $("studentWelcome").innerHTML='<div class="guide-number">MON IDENTITÉ</div><h3>'+(profile.first?'Bonjour, '+esc(name())+' !':'Bienvenue !')+'</h3><p>Renseigne ton prénom, ton initiale, ton sexe et ta classe.</p><form id="identityForm" class="identity-fields" novalidate><label for="profileFirst">Mon prénom<input id="profileFirst" name="firstName" type="text" maxlength="30" autocomplete="given-name" autocapitalize="words" placeholder="Ex. : Lucas" value="'+esc(profile.first)+'" required></label><label for="profileInitial">Première lettre de mon nom<input id="profileInitial" name="lastInitial" type="text" maxlength="1" autocomplete="off" autocapitalize="characters" placeholder="Ex. : M" value="'+esc(profile.initial)+'" required></label><label for="profileSex">Sexe<select id="profileSex" name="sex" required><option value="">Choisir…</option><option value="Fille" '+(profile.sex==="Fille"?"selected":"")+'>Fille</option><option value="Garçon" '+(profile.sex==="Garçon"?"selected":"")+'>Garçon</option></select></label><label for="profileClass">Classe<input id="profileClass" name="className" type="text" maxlength="12" autocapitalize="characters" placeholder="Ex. : 3A" value="'+esc(profile.className)+'" required></label><button id="saveIdentity" type="submit">'+(profile.first?'Enregistrer mon identité':'Valider mon identité')+'</button><p id="identityStatus" class="muted" role="status" aria-live="polite"></p></form>';
 $("identityForm").addEventListener("submit",function(event){event.preventDefault();var first=$("profileFirst").value.replace(/\s+/g," ").trim(),initial=$("profileInitial").value.trim().normalize("NFC").slice(0,1).toLocaleUpperCase("fr"),sex=$("profileSex").value,className=$("profileClass").value.trim().toLocaleUpperCase("fr");if(!first||!initial||!/^[\p{L}]$/u.test(initial)||!["Fille","Garçon"].includes(sex)||!className){ $("identityStatus").textContent="Complète les quatre informations : prénom, initiale, sexe et classe.";return;}try{profile={first:first,initial:initial,sex:sex,className:className};saveProfile();renderHome();}catch(error){$("identityStatus").textContent="L’enregistrement a échoué. Vérifie le stockage de ton navigateur puis réessaie.";}});
 renderSessionHome();
}
function start(a){
 if(!profile.first||!profile.initial||!profile.sex||!profile.className){alert("Renseigne d’abord ton identité complète.");return}
 activity=a;currentSession=Math.min(9,Math.max(1,Number(sessionProgress.current)||1));if(sessionActivity(currentSession)!==a)return alert("Cette activité n’est pas prévue pour la séance actuellement débloquée.");flowKey="s"+currentSession+"_"+a;data=flows[flowKey]||{};step=Number.isInteger(data.step)?data.step:0;
 if(!data.observer)data.observer="";
 if(a==="vma"&&!Array.isArray(data.plots))data.plots=[];
 if(a==="run"&&!Array.isArray(data.times))data.times=["",""];
 if(a==="run"&&!Array.isArray(data.feelings))data.feelings=["",""];
 if(a==="vortex"&&!Array.isArray(data.throws))data.throws=Array(10).fill("");if(a==="vortex"&&data.throws.length!==10){var oldThrows=Array.isArray(data.throws[0])?data.throws.flat():data.throws;data.throws=Array.from({length:10},(_,i)=>oldThrows[i]||"");}
 if(a==="vortex"&&!Array.isArray(data.invalid))data.invalid=Array(10).fill(false);if(a==="vortex"&&data.invalid.length!==10){var oldInvalid=Array.isArray(data.invalid[0])?data.invalid.flat():data.invalid;data.invalid=Array.from({length:10},(_,i)=>!!oldInvalid[i]);}
 $("activityMenu").hidden=true;$("activityFlow").hidden=false;render();
}
function steps(){return activity==="vma"?["Consignes","Observateur","Passages","Bilan"]:activity==="run"?["Consignes","Observateur","Course 1","Course 2","Bilan"]:["Consignes","Observateur","10 lancers","Bilan"]}
function title(){return activity==="vma"?"Test de VMA":activity==="run"?"Course de 1000 m":"Lancer de vortex"}
function progress(){var ss=steps();$("guideProgressText").textContent="Étape "+Math.min(step+1,ss.length)+" sur "+ss.length+" · "+(ss[step]||"Bilan");$("guideProgress").style.width=Math.round(Math.min(step,ss.length-1)/(ss.length-1)*100)+"%";var locked=step===0||!!data.saved;$("guideBack").disabled=locked;$("guideBack").style.opacity=locked?".45":"1"}
function stopTimer(){if(timer){clearInterval(timer);timer=null}}
function render(){
 stopTimer();progress();
 if(activity==="vma")vma();
 if(activity==="run")run();
 if(activity==="vortex")vortex();
}
function observer(){
 $("guideCard").innerHTML='<div class="guide-number">OBSERVATEUR</div><h3>Qui observe ta performance ?</h3><p>Saisis uniquement le prénom de ton observateur.</p><label>Prénom de mon observateur<input id="observerInput" maxlength="30" placeholder="Prénom" value="'+esc(data.observer)+'"></label><div class="notice">Ton observateur relève tes résultats pendant l’activité.</div>';
 $("guideNext").textContent="Continuer →";
}
function finish(label,rows){
 var rec={id:Date.now()+"-"+Math.random().toString(36).slice(2,7),name:name(),first:profile.first,initial:profile.initial,sex:profile.sex,className:profile.className,observer:data.observer,activity:activity,activityLabel:label,rows:rows,savedAt:new Date().toISOString()};
 if(!data.saved){results.push(rec);saveResults();data.saved=true;data.step=step;flows[flowKey]=data;localStorage.setItem(FLOWS,JSON.stringify(flows));sessionProgress.completed[currentSession]={status:"validated",at:new Date().toISOString(),activity:label};sessionProgress.current=currentSession+1;saveSessionProgress();}
 $("guideCard").innerHTML='<div class="guide-number">BILAN</div><h3>Bravo, '+esc(name())+' !</h3><p>Voici le récapitulatif de ton activité.</p>'+rows.map(function(r){return '<div class="record-line"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join("")+'<div class="notice">Ton résultat est enregistré sur cette tablette. Préviens ton professeur pour lui transmettre les résultats.</div><button id="backActivities" class="secondary">Retour aux activités</button> <button id="restartActivity">Recommencer</button>';
 $("guideNext").disabled=true;$("guideNext").textContent="Terminé";
 $("backActivities").onclick=function(){activity=null;renderHome()};
 $("restartActivity").onclick=function(){if(confirm("Recommencer cette séance ?")){delete flows[flowKey];localStorage.setItem(FLOWS,JSON.stringify(flows));start(activity)}};
}
function vma(){
 var total=teacher.decision==="fourth"?4:3;
 if(step===0){$("guideCard").innerHTML='<div class="guide-number">01 · CONSIGNES</div><h3>Le test des 3 minutes</h3><div class="test-track"><div class="track-circle"><span>200 m</span><small>8 plots</small></div><div class="plot-key"><b>8 plots espacés de 25 m</b><span>Franchis un maximum de plots en 3 minutes.</span></div></div><ol class="guide-list"><li>Place-toi au départ avec ton observateur.</li><li>Au signal du professeur, cours pendant 3 minutes.</li><li>Ton observateur compte les plots franchis.</li><li>À la fin, saisis le nombre de plots validés.</li></ol><div class="notice">Séance concernée : '+esc(teacher.session||"Séance 1")+' . Tu réaliseras 3 passages. '+(teacher.decision==='fourth'?'Ton enseignant a choisi un 4e passage pour cette séance.':'Ton enseignant a choisi « Test terminé » après les 3 passages.')+'</div>';$("guideNext").textContent="J’ai compris →";return}
 if(step===1){observer();return}
 if(step===2){
  if(data.plots.length>=3&&teacher.decision==="done"){step=3;saveFlow();render();return}
  if(data.plots.length>=4){step=3;saveFlow();render();return}
  $("guideCard").innerHTML='<div class="guide-number">PASSAGE '+(data.plots.length+1)+' SUR '+total+'</div><h3>Prépare-toi pour tes 3 minutes</h3><p>Ton observateur : <b>'+esc(data.observer)+'</b>. Mets-toi en place et attends le signal de départ du professeur.</p><div class="timer-display" id="timerDisplay">03:00</div><div class="timer-controls"><button id="timerStart">Démarrer le chronomètre</button><button id="timerReset" class="secondary">Réinitialiser</button></div><label>Nombre de plots franchis<input id="plotCount" type="number" min="0" step="1" inputmode="numeric" placeholder="Ex. : 17"></label><p class="muted">Après les 3 minutes, saisis le nombre de plots comptés par ton observateur.</p>';
  $("guideNext").textContent="Valider ce passage →";remaining=180;
  function show(){if($("timerDisplay"))$("timerDisplay").textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0")}
  $("timerStart").onclick=function(){if(timer)return;timer=setInterval(function(){remaining=Math.max(0,remaining-1);show();if(remaining===0){stopTimer();alert("Les 3 minutes sont écoulées !")}},1000);$("timerStart").disabled=true};
  $("timerReset").onclick=function(){stopTimer();remaining=180;show();$("timerStart").disabled=false};return
 }
 var best=data.plots.length?Math.max.apply(null,data.plots):0;
 finish("Test de VMA",[["Identité",name()],["Observateur",data.observer],["Nombre de passages",data.plots.length],["Résultats",data.plots.map(function(n,i){return "P"+(i+1)+" : "+n+" plots ("+(n*25)+" m)"}).join(" · ")],["Meilleur résultat",best+" plots · "+(best*25)+" m"],["Vitesse indicative",best?(best*.5).toFixed(1).replace(".",",")+" km/h":"—"]]);
}
function run(){
 if(step===0){$("guideCard").innerHTML='<div class="guide-number">01 · CONSIGNES</div><h3>Ta course de 1000 mètres</h3><p>Tu vas réaliser deux courses de 1000 m au cours du cycle. Respecte les consignes de départ, de sécurité et de circulation données par ton professeur.</p><div class="notice">Après chaque course, ton observateur relève ton temps. Tu le saisis ensuite dans ton carnet.</div>';$("guideNext").textContent="J’ai compris →";return}
 if(step===1){observer();return}
 if(step===2||step===3){var i=step-2;$("guideCard").innerHTML='<div class="guide-number">COURSE '+(i+1)+' SUR 2</div><h3>'+(i===0?"Première":"Deuxième")+' course de 1000 m</h3><p>Ton observateur <b>'+esc(data.observer)+'</b> relève ton temps à l’arrivée.</p><label>Ton temps (minutes:secondes)<input id="runTime" inputmode="numeric" placeholder="Ex. : 04:32" value="'+esc(data.times[i])+'"></label><label>Ton ressenti<select id="runFeeling"><option value="">Choisir…</option>'+["Facile","Modéré","Difficile","Très difficile"].map(function(v){return '<option '+(data.feelings[i]===v?"selected":"")+'>'+v+'</option>'}).join("")+'</select></label>';$("guideNext").textContent=i===0?"Valider la première course →":"Valider la deuxième course →";return}
 finish("Course de 1000 m",[["Identité",name()],["Observateur",data.observer],["Course 1",data.times[0]],["Ressenti 1",data.feelings[0]||"Non renseigné"],["Course 2",data.times[1]],["Ressenti 2",data.feelings[1]||"Non renseigné"]]);
}
function vortex(){
 if(step===0){$("guideCard").innerHTML='<div class="guide-number">01 · CONSIGNES</div><h3>Le lancer de vortex</h3><p>Tu réalises deux séries de trois lancers. Écoute les consignes de sécurité et de lancer données par ton professeur.</p><div class="notice">Ton observateur vérifie la validité de chaque essai et relève la distance selon l’organisation retenue.</div>';$("guideNext").textContent="J’ai compris →";return}
 if(step===1){observer();return}
 if(step===2){var mode=currentSession===5?"avec élan":"sans élan";$("guideCard").innerHTML='<div class="guide-number">PRISE DE PERFORMANCE · 10 LANCERS</div><h3>10 lancers de vortex '+mode+'</h3><p>Observateur : <b>'+esc(data.observer)+'</b>. Saisis la distance de chacun de tes 10 lancers en mètres et coche les essais non valides. Respecte les consignes de sécurité et la zone de lancer.</p>'+Array.from({length:10},function(_,i){return '<div class="throw-entry"><label>Lancer '+(i+1)+' · distance (m)<input class="vortexDistance" data-index="'+i+'" type="number" min="0" step=".1" placeholder="Ex. : 18,5" value="'+esc(data.throws[i])+'"></label><label class="checkline"><input class="vortexInvalid" data-index="'+i+'" type="checkbox" '+(data.invalid[i]?"checked":"")+'> Lancer non valide</label></div>'}).join("");$("guideNext").textContent="Enregistrer mes 10 lancers →";return}
 var valid=[];data.throws.forEach(function(v,i){if(v!==""&&!data.invalid[i]&&Number.isFinite(Number(v)))valid.push(Number(v))});
 finish("Vortex · "+(currentSession===5?"avec élan":"sans élan"),[["Identité",name()],["Observateur",data.observer],["Modalité",currentSession===5?"Avec élan":"Sans élan"],["10 lancers",data.throws.map(function(v,i){return "L"+(i+1)+" : "+(v||"—")+(data.invalid[i]?" (non valide)":"")}).join(" · ")],["Meilleur lancer valide",valid.length?Math.max.apply(null,valid)+" m":"Aucun lancer valide"]]);
}
$("guideBack").onclick=function(){if(step>0){step--;saveFlow();render()}else{activity=null;renderHome()}};
$("guideNext").onclick=function(){
 if(!activity)return;
 if(step===0){step=1;saveFlow();render();return}
 if(step===1){var o=$("observerInput").value.trim();if(!o)return alert("Saisis le prénom de ton observateur.");if(o.toLocaleLowerCase("fr")===profile.first.toLocaleLowerCase("fr"))return alert("Saisis le prénom d’un autre élève.");data.observer=o;step=2;saveFlow();render();return}
 if(activity==="vma"&&step===2){var p=$("plotCount").value;if(p===""||!Number.isInteger(Number(p))||Number(p)<0)return alert("Saisis un nombre entier de plots.");data.plots.push(Number(p));if(data.plots.length===3&&teacher.decision==="fourth"){step=2}else if(data.plots.length>=3){step=3}else{step=2}saveFlow();render();return}
 if(activity==="run"&&(step===2||step===3)){var i=step-2,v=$("runTime").value.trim(),parts=v.split(":");if(parts.length!==2||!parts.every(function(x){return /^\\d+$/.test(x)})||Number(parts[1])>59)return alert("Saisis le temps au format minutes:secondes, par exemple 04:32.");data.times[i]=v;data.feelings[i]=$("runFeeling").value;step++;saveFlow();render();return}
 if(activity==="vortex"&&step===2){var vals=Array.prototype.map.call(document.querySelectorAll(".vortexDistance"),function(x){return x.value.trim()});if(vals.some(function(v){return v!==""&&(!Number.isFinite(Number(v))||Number(v)<0)}))return alert("Vérifie les distances saisies.");if(vals.every(function(v){return v===""}))return alert("Saisis au moins une distance.");data.throws=vals;data.invalid=Array.prototype.map.call(document.querySelectorAll(".vortexInvalid"),function(x){return x.checked});step=3;saveFlow();render();return}
};
function renderResults(){
 var box=$("activityResults");if(!box)return;
 box.innerHTML=results.length?results.slice().reverse().map(function(r){return '<div class="result"><span><b>'+esc(r.name)+'</b> · '+esc(r.activityLabel)+' · '+new Date(r.savedAt).toLocaleString("fr-FR")+'</span></div>'}).join(""):'<p class="muted">Aucun résultat importé sur cet appareil.</p>';
}
function exportResults(){var a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(results,null,2)],{type:"application/json"}));a.href=u;a.download="resultats-combine-athletique.json";a.click();URL.revokeObjectURL(u)}
function importResults(){ $("studentResultsFile").click()}
$("exportStudentResults").onclick=exportResults;$("importStudentResults").onclick=importResults;
$("studentResultsFile").onchange=async function(e){try{var arr=JSON.parse(await e.target.files[0].text());if(!Array.isArray(arr))throw 0;var incoming=arr.filter(function(r){return r&&r.id});var known=new Set(results.map(function(r){return String(r.id||"")}));incoming.forEach(function(r){if(!known.has(String(r.id))){results.push(r);known.add(String(r.id));}});saveResults();if(window.mergeGuidedResults)window.mergeGuidedResults(incoming);renderResults();if(window.renderClassDashboard)window.renderClassDashboard();alert(incoming.length+" résultat(s) lu(s), doublons ignorés.")}catch(err){alert("Fichier de résultats invalide.")}e.target.value=""};
function renderTeacherDecision(){ $("vmaSession").value=teacher.session||"Séance 1";var vs=$("vortexSession");if(vs)vs.value=teacher.vortexSession||"Séance 4";var radio=document.querySelector('input[name="vmaDecision"][value="'+(teacher.decision||"done")+'"]');if(radio)radio.checked=true;}
$("vmaSession").onchange=function(){teacher.session=$("vmaSession").value;localStorage.setItem(TEACHER,JSON.stringify(teacher))};
document.querySelectorAll('input[name="vmaDecision"]').forEach(function(r){r.onchange=function(){teacher.decision=r.value;localStorage.setItem(TEACHER,JSON.stringify(teacher))}});
var vortexSessionSelect=$("vortexSession");if(vortexSessionSelect)vortexSessionSelect.onchange=function(){teacher.vortexSession=vortexSessionSelect.value;localStorage.setItem(TEACHER,JSON.stringify(teacher))};
renderTeacherDecision();
$("exportTeacherConfig").onclick=function(){teacher.session=$("vmaSession").value;teacher.decision=document.querySelector('input[name="vmaDecision"]:checked')?.value||"done";var a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify({version:3,session:teacher.session,decision:teacher.decision,vortexSession:teacher.vortexSession},null,2)],{type:"application/json"}));a.href=u;a.download="reglage-seance-vma.json";a.click();URL.revokeObjectURL(u)};
$("importTeacherConfig").onclick=function(){$("teacherConfigFile").click()};
$("teacherConfigFile").onchange=async function(e){try{var c=JSON.parse(await e.target.files[0].text());if(!["done","fourth"].includes(c.decision))throw 0;teacher={session:c.session||"Séance 1",decision:c.decision,vortexSession:c.vortexSession||"Séance 4"};localStorage.setItem(TEACHER,JSON.stringify(teacher));renderTeacherDecision();alert("Réglage de séance importé.")}catch(err){alert("Fichier de réglage invalide.")}e.target.value=""};
document.querySelectorAll("[data-activity]").forEach(function(b){b.onclick=function(){start(b.dataset.activity)}});
window.renderGuide=renderHome;
renderHome();renderResults();
})();