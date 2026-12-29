(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var PROFILE="combi3e-profile-v4", FLOWS="combi3e-flows-v4", RESULTS="combi3e-results-v4", TEACHER="combi3e-teacher-v4";
var profile=JSON.parse(localStorage.getItem(PROFILE)||"null")||{first:"",initial:"",sex:"",className:""};profile.sex=profile.sex||"";profile.className=profile.className||"";
var flows=JSON.parse(localStorage.getItem(FLOWS)||"{}");
var results=JSON.parse(localStorage.getItem(RESULTS)||"[]");
var teacher=JSON.parse(localStorage.getItem(TEACHER)||"null")||{session:"Séance 1",decision:"done",vortexSession:"Séance 4"};
if(!teacher.session)teacher.session="Séance 1";if(!teacher.vortexSession)teacher.vortexSession="Séance 4";
var activity=null,step=0,data={},timer=null,remaining=180,flowKey="",currentSession=1;
var SESSION_PROGRESS="combi3e-session-progress-v1";
var sessionProgress=JSON.parse(localStorage.getItem(SESSION_PROGRESS)||"null")||{current:1,completed:{}};
function saveSessionProgress(){localStorage.setItem(SESSION_PROGRESS,JSON.stringify(sessionProgress));}
function sessionActivity(n){return n===1?"vma":(n===2||n===3)?"run":(n===4||n===5)?"vortex":(n>=7&&n<=9)?"combined":null;}
function sessionTitle(n){return ["","Test VMA – 3 minutes","Course de 1000 m – séance 1","Course de 1000 m – séance 2","Vortex – 10 lancers sans élan","Vortex – 10 lancers avec élan","Bilan et choix des contrats","Combiné complet – entraînement 1","Combiné complet – entraînement 2","Évaluation finale du combiné"][n]||"Cycle terminé";}
var CONTRACT_KEY="combi3e-contract-v1";
var contracts=JSON.parse(localStorage.getItem(CONTRACT_KEY)||"null")||{course:90,zone:3};
function saveContracts(){localStorage.setItem(CONTRACT_KEY,JSON.stringify(contracts));}
function vmaValue(){var r=results.filter(function(x){return x.activity==="vma";}).slice(-1)[0];var row=r&&(r.rows||[]).find(function(x){return x[0]==="Vitesse indicative";});var m=row&&String(row[1]).replace(",",".").match(/[0-9.]+/);return m?Number(m[0]):null;}
function timeToSeconds(v){var m=String(v||"").match(/^(\d{1,2}):([0-5]\d)$/);return m?Number(m[1])*60+Number(m[2]):null;}
function contractEditor(readOnly){var v=vmaValue();var courseHistory=results.filter(function(r){return r.activity==="run";}).slice(-2).map(function(r){var a=(r.rows||[]).find(function(x){return x[0]==="Course 1";}),b=(r.rows||[]).find(function(x){return x[0]==="Course 2";});var aa=(r.rows||[]).find(function(x){return x[0]==="Course 1 · temps total";}),bb=(r.rows||[]).find(function(x){return x[0]==="Course 2 · temps total";});return (r.activityLabel||"Course")+": "+(a?a[1]:aa?aa[1]:"—")+" / "+(b?b[1]:bb?bb[1]:"—");}).join(" · ");var throwHistory=results.filter(function(r){return r.activity==="vortex";}).slice(-2).map(function(r){var a=(r.rows||[]).find(function(x){return x[0]==="Meilleure zone";}),b=(r.rows||[]).find(function(x){return x[0]==="Zone la plus fréquente";});return (r.activityLabel||"Lancer")+": "+(a?a[1]:"—")+" / "+(b?b[1]:"—");}).join(" · ");var courseOptions=[85,90,95,100,105,110].map(function(x){return '<option value="'+x+'" '+(Number(contracts.course)===x?"selected":"")+'>'+x+' % VMA</option>';}).join("");var zoneOptions=[0,1,2,3,4,5,6].map(function(x){return '<option value="'+x+'" '+(Number(contracts.zone)===x?"selected":"")+' >Zone '+x+'</option>';}).join("");$("studentWelcome").innerHTML+='<section class="session-step"><div class="guide-number">MES CONTRATS POUR LE COMBINÉ</div><h3>'+(readOnly?"Contrats enregistrés":"Choisis tes contrats")+'</h3><p>Analyse tes performances précédentes. Tu peux ajuster tes objectifs pendant les séances 7 et 8.</p><div class="record-line"><span>Réalisations en course</span><b>'+(courseHistory||"Aucun résultat enregistré") +'</b></div><div class="record-line"><span>Réalisations au lancer</span><b>'+(throwHistory||"Aucun résultat enregistré") +'</b></div><div class="record-line"><span>VMA indicative</span><b>'+(v?v.toFixed(1).replace(".",",")+" km/h":"À renseigner après le test")+'</b></div><label>Contrat commun aux deux courses de 1000 m<select id="contractCourse" '+(readOnly?"disabled":"")+'>'+courseOptions+'</select></label><label>Zone cible commune aux deux séries de 3 lancers<select id="contractZone" '+(readOnly?"disabled":"")+'>'+zoneOptions+'</select></label>'+(readOnly?'<p class="notice">Ces contrats sont verrouillés pour l’évaluation finale.</p>':'<button type="button" id="saveContracts">Enregistrer mes contrats</button><span id="contractStatus" class="muted" aria-live="polite"></span>')+'<button type="button" id="returnToSession" class="secondary">Retour au parcours</button></section>';var back=$("returnToSession");if(back)back.onclick=function(){renderHome();};var b=$("saveContracts");if(b)b.onclick=function(){contracts.course=Number($("contractCourse").value);contracts.zone=Number($("contractZone").value);saveContracts();if(currentSession===6){sessionProgress.completed[6]={status:"validated",at:new Date().toISOString(),activity:"Choix des contrats"};sessionProgress.current=7;saveSessionProgress();renderHome();return;}$("contractStatus").textContent="Contrats enregistrés.";};}
function renderSessionHome(){
 if(!hasValidProfile()){renderHome();return;}
 var owner=(profile.first+"|"+profile.initial+"|"+profile.sex+"|"+profile.className).toLocaleLowerCase("fr");if(sessionProgress.owner&&sessionProgress.owner!==owner){sessionProgress={current:1,completed:{},owner:owner};saveSessionProgress();}else if(!sessionProgress.owner&&owner){sessionProgress.owner=owner;saveSessionProgress();}currentSession=Math.max(1,Number(sessionProgress.current)||1);var n=currentSession,detail;
 if(n>9)detail="<div class=\"notice\">Félicitations ! Tu as terminé les 9 séances du cycle.</div>";
 else {var desc=n===1?"Réalise le test de 3 minutes sur le parcours de 200 m.":(n===2||n===3)?"Réalise les deux courses de 1000 m et renseigne tes temps et ressentis.":n===4?"Mesure ta performance sur 10 lancers sans élan.":n===5?"Mesure ta performance sur 10 lancers avec élan.":n===6?"Analyse tes résultats et choisis ton contrat commun de course et ta zone cible au lancer.":n===7?"Entraîne-toi au combiné complet et ajuste tes contrats si nécessaire.":n===8?"Répète le combiné complet et ajuste une dernière fois tes contrats.":"Évaluation finale : réalise le combiné avec tes contrats définitifs.";
 detail="<div class=\"session-step\"><div class=\"guide-number\">PARCOURS DU CYCLE · SÉANCE "+n+" / 9</div><h3>"+esc(sessionTitle(n))+"</h3><p>"+desc+"</p><div class=\"session-actions\">"+(n===6?"<button id=\"validateCurrentSession\">Choisir mes contrats →</button>":sessionActivity(n)?"<button id=\"startCurrentSession\">Commencer la séance →</button>":"<button id=\"validateCurrentSession\">Voir mes contrats →</button>")+(n===7||n===8?" <button id=\"editContracts\" class=\"secondary\">Modifier mes contrats</button>":"")+(n===9?" <button id=\"viewContracts\" class=\"secondary\">Voir mes contrats</button>":"")+" <button id=\"absentCurrentSession\" class=\"secondary\">Absent au dernier cours</button></div></div>";}
 $("studentWelcome").innerHTML+="<div class=\"session-gate\">"+detail+"</div>";$("activityMenu").hidden=true;
 var b=$("startCurrentSession");if(b)b.onclick=function(){if(n===9){contracts.locked=true;saveContracts();}start(sessionActivity(n));};
 b=$("validateCurrentSession");if(b)b.onclick=function(){if(n===6){contractEditor(false);$("activityMenu").hidden=true;return;}if(n===9){contractEditor(true);$("activityMenu").hidden=true;return;}if(confirm("Confirmer que tu as réalisé la séance et passer à la suivante ?")){sessionProgress.completed[n]={status:"validated",at:new Date().toISOString()};sessionProgress.current=n+1;saveSessionProgress();renderHome();}};
 b=$("editContracts");if(b)b.onclick=function(){contractEditor(false);$("activityMenu").hidden=true;};b=$("viewContracts");if(b)b.onclick=function(){contractEditor(true);$("activityMenu").hidden=true;};
 b=$("absentCurrentSession");if(b)b.onclick=function(){if(confirm("Confirmer ton absence au dernier cours ? La séance sera passée sans résultat.")){sessionProgress.completed[n]={status:"absent",at:new Date().toISOString()};sessionProgress.current=n+1;saveSessionProgress();renderHome();}};
}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function name(){return profile.first+(profile.initial?" "+profile.initial+".":"")}
function saveProfile(){localStorage.setItem(PROFILE,JSON.stringify(profile))}
function saveFlow(){data.step=step;flows[flowKey]=data;localStorage.setItem(FLOWS,JSON.stringify(flows))}
function saveResults(){localStorage.setItem(RESULTS,JSON.stringify(results))}
function hasValidProfile(){return !!(profile&&String(profile.first||"").trim()&&/^[A-ZÀ-ÖØ-Þ]$/i.test(String(profile.initial||""))&&["Fille","Garçon"].includes(profile.sex)&&String(profile.className||"").trim());}
function renderHome(){
 $("activityFlow").hidden=true;
 $("activityMenu").hidden=true;
 if(!hasValidProfile()){
  $("studentWelcome").innerHTML='<div class="guide-number">ÉTAPE OBLIGATOIRE · AVANT LA SÉANCE 1</div><h3>Mon identité</h3><p>Complète ces quatre informations. Tu pourras accéder à la séance 1 uniquement après leur enregistrement.</p><div id="identityForm" class="identity-fields"><label for="profileFirst">Mon prénom<input id="profileFirst" type="text" maxlength="30" autocomplete="given-name" autocapitalize="words" placeholder="Ex. : Lucas" value="'+esc(profile.first)+'"></label><label for="profileInitial">Première lettre de mon nom<input id="profileInitial" type="text" maxlength="1" autocomplete="off" autocapitalize="characters" placeholder="Ex. : M" value="'+esc(profile.initial)+'"></label><label for="profileSex">Sexe<select id="profileSex"><option value="">Choisir…</option><option value="Fille" '+(profile.sex==="Fille"?"selected":"")+'>Fille</option><option value="Garçon" '+(profile.sex==="Garçon"?"selected":"")+'>Garçon</option></select></label><label for="profileClass">Classe<input id="profileClass" type="text" maxlength="12" autocapitalize="characters" placeholder="Ex. : 3A" value="'+esc(profile.className)+'"></label><button id="saveIdentity" type="button">Valider mon identité et accéder à la séance 1</button><p id="identityStatus" class="muted" role="status" aria-live="polite"></p></div>';
  $("saveIdentity").onclick=function(event){
   if(event){event.preventDefault();event.stopPropagation();}
   var first=$("profileFirst").value.trim().replace(/\s+/g," ");
   var initial=$("profileInitial").value.trim().normalize("NFC").replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g,"").slice(0,1).toLocaleUpperCase("fr");
   var sex=$("profileSex").value;
   var className=$("profileClass").value.trim().toLocaleUpperCase("fr");
   var status=$("identityStatus");
   if(!first||!initial||!["Fille","Garçon"].includes(sex)||!className){
    status.textContent="Enregistrement impossible : complète les quatre champs. Vérifie notamment le sexe et la classe.";
    return;
   }
   var nextProfile={first:first,initial:initial,sex:sex,className:className};
   try{
    localStorage.setItem(PROFILE,JSON.stringify(nextProfile));
    var check=JSON.parse(localStorage.getItem(PROFILE)||"null");
    if(!check||check.first!==first||check.initial!==initial||check.sex!==sex||check.className!==className)throw new Error("Échec de vérification");
    profile=nextProfile;
   }catch(error){
    status.textContent="L’appareil n’a pas confirmé l’enregistrement. Vérifie les réglages de Safari et réessaie.";
    return;
   }
   renderHome();
   renderStudentOverviewSafe();
  };
  return;
 }
 $("studentWelcome").innerHTML='<div class="guide-number">IDENTITÉ VALIDÉE</div><h3>Bonjour, '+esc(name())+' !</h3><p>Ton identité est enregistrée. Tu peux maintenant suivre les séances dans l’ordre.</p><p class="muted" role="status">Identité vérifiée sur cette tablette.</p>';
 renderSessionHome();
}
function renderStudentOverviewSafe(){if(typeof window.renderStudentOverview==="function")window.renderStudentOverview();}function start(a){
 if(!hasValidProfile()){renderHome();return alert("Renseigne et valide d’abord les quatre informations de ton identité.");}
 activity=a;currentSession=Math.min(9,Math.max(1,Number(sessionProgress.current)||1));if(sessionActivity(currentSession)!==a)return alert("Cette activité n’est pas prévue pour la séance actuellement débloquée.");flowKey="s"+currentSession+"_"+a;data=flows[flowKey]||{};step=Number.isInteger(data.step)?data.step:0;
 if(!data.observer)data.observer="";
 if(a==="vma"&&!Array.isArray(data.plots))data.plots=[];
 if(a==="run"&&!Array.isArray(data.times))data.times=["",""];
 if(a==="run"&&!Array.isArray(data.feelings))data.feelings=["",""];
 if(a==="run"&&!Array.isArray(data.courseTargets))data.courseTargets=currentSession===2?[100,90]:[90,90];
 if(a==="run"&&!Array.isArray(data.runs))data.runs=[0,1].map(function(i){return {marks:[],feelings:{}};});
 if(a==="run")data.runs=data.runs.map(function(r){return r&&Array.isArray(r.marks)?r:{marks:[],feelings:{}};});
 if(a==="vortex"&&!Array.isArray(data.throws))data.throws=Array(10).fill("");if(a==="vortex"&&data.throws.length!==10){var oldThrows=Array.isArray(data.throws[0])?data.throws.flat():data.throws;data.throws=Array.from({length:10},(_,i)=>oldThrows[i]||"");}
 if(a==="vortex"&&!Array.isArray(data.invalid))data.invalid=Array(10).fill(false);if(a==="vortex"&&data.invalid.length!==10){var oldInvalid=Array.isArray(data.invalid[0])?data.invalid.flat():data.invalid;data.invalid=Array.from({length:10},(_,i)=>!!oldInvalid[i]);}if(a==="combined"){data.courseTimes=data.courseTimes||["",""];data.courseRuns=data.courseRuns||[0,1].map(function(){return {marks:[]};});data.throwSeries=data.throwSeries||[[null,null,null],[null,null,null]];data.throwModes=data.throwModes||["sans élan","sans élan"];}
 $("activityMenu").hidden=true;$("activityFlow").hidden=false;$("guideNext").onclick=handleGuideNext;render();
}
function steps(){return activity==="vma"?["Consignes","Observateur","Passages","Bilan"]:activity==="run"?["Consignes","Observateur","Course 1","Course 2","Bilan"]:activity==="combined"?["Consignes","Observateur","Course 1","3 lancers","Course 2","3 lancers","Bilan"]:["Consignes","Observateur","10 lancers","Bilan"]}
function title(){return activity==="vma"?"Test de VMA":activity==="run"?"Course de 1000 m":activity==="combined"?"Combiné complet":"Lancer de vortex"}
function progress(){var ss=steps();$("guideProgressText").textContent="Étape "+Math.min(step+1,ss.length)+" sur "+ss.length+" · "+(ss[step]||"Bilan");$("guideProgress").style.width=Math.round(Math.min(step,ss.length-1)/(ss.length-1)*100)+"%";var locked=step===0||!!data.saved;$("guideBack").disabled=locked;$("guideBack").style.opacity=locked?".45":"1"}
function stopTimer(){if(timer){clearInterval(timer);timer=null}}
function render(){
 stopTimer();progress();
 if(activity==="vma")vma();
 if(activity==="run")run();
 if(activity==="vortex")vortex();if(activity==="combined")combined();
}
function observer(){
 $("guideCard").innerHTML='<div class="guide-number">OBSERVATEUR</div><h3>Qui observe ta performance ?</h3><p>Saisis uniquement le prénom de ton observateur.</p><label>Prénom de mon observateur<input id="observerInput" maxlength="30" placeholder="Prénom" value="'+esc(data.observer)+'"></label><div class="notice">Ton observateur relève tes résultats pendant l’activité.</div>';
 $("guideNext").textContent="Continuer →";
}
function finish(label,rows){
 var rec={id:Date.now()+"-"+Math.random().toString(36).slice(2,7),name:name(),first:profile.first,initial:profile.initial,sex:profile.sex,className:profile.className,observer:data.observer,activity:activity,activityLabel:label,rows:rows,savedAt:new Date().toISOString()};
 if(!data.saved){results.push(rec);saveResults();data.saved=true;data.step=step;flows[flowKey]=data;localStorage.setItem(FLOWS,JSON.stringify(flows));}
 $("guideCard").innerHTML='<div class="guide-number">BILAN</div><h3>Bravo, '+esc(name())+' !</h3><p>Voici le récapitulatif de ton activité.</p>'+rows.map(function(r){return '<div class="record-line"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join("")+'<div class="notice">Ton résultat est enregistré sur cette tablette. Préviens ton professeur pour lui transmettre les résultats.</div><button id="backActivities" class="secondary">Retour aux activités</button> <button id="restartActivity">Recommencer</button>';
 $("guideNext").disabled=false;$("guideNext").textContent="Terminer et continuer →";$("guideNext").onclick=function(){sessionProgress.completed[currentSession]={status:"validated",at:new Date().toISOString(),activity:label};sessionProgress.current=currentSession+1;saveSessionProgress();activity=null;renderHome();};
 $("backActivities").onclick=function(){activity=null;renderHome()};
 $("restartActivity").onclick=function(){if(confirm("Recommencer cette séance ?")){sessionProgress.current=currentSession;delete sessionProgress.completed[currentSession];saveSessionProgress();delete flows[flowKey];localStorage.setItem(FLOWS,JSON.stringify(flows));start(activity)}};
}
function vma(){
 var total=4;
 if(step===2&&data.awaitingFourth){$("guideCard").innerHTML='<div class="guide-number">3 PASSAGES TERMINÉS</div><h3>Un quatrième passage ?</h3><p>Ton professeur t’a-t-il demandé oralement de réaliser un 4e passage ?</p><div class="session-actions"><button type="button" id="fourthYes">Oui, faire un 4e passage</button><button type="button" id="fourthNo" class="secondary">Non, terminer le test</button></div>';$("guideNext").textContent="";$("guideNext").disabled=true;$("fourthYes").onclick=function(){data.awaitingFourth=false;data.allowFourth=true;step=2;saveFlow();render()};$("fourthNo").onclick=function(){data.awaitingFourth=false;data.allowFourth=false;step=3;saveFlow();render()};return;}
 if(step===0){$("guideCard").innerHTML='<div class="guide-number">01 · COMPRENDRE LA VMA</div><h3>Qu’est-ce que la VMA ?</h3><p>La <b>Vitesse Maximale Aérobie (VMA)</b> est la vitesse de course à laquelle ton corps utilise au maximum l’oxygène pour produire un effort. Elle sert de repère pour choisir et adapter ton allure pendant les courses de 1000 mètres.</p><div class="notice"><b>Comment va-t-on l’estimer ?</b> Tu vas courir pendant 3 minutes sur un parcours de 200 m avec 8 plots espacés de 25 m. Plus tu franchis de plots, plus ta VMA estimée est élevée. Ton meilleur passage permettra de calculer une VMA indicative en km/h.</div><h3>Le test des 3 minutes</h3><div class="test-track"><div class="track-circle"><span>200 m</span><small>8 plots</small></div><div class="plot-key"><b>8 plots espacés de 25 m</b><span>Franchis un maximum de plots en 3 minutes.</span></div></div><ol class="guide-list"><li>Place-toi au départ avec ton observateur.</li><li>Au signal du professeur, cours pendant 3 minutes.</li><li>Ton observateur compte les plots franchis.</li><li>À la fin, saisis le nombre de plots validés.</li></ol><div class="notice">Séance concernée : '+esc(teacher.session||"Séance 1")+'. Tu réalises 3 passages. Un 4e passage sera possible uniquement si ton professeur te le demande oralement.</div>';$("guideNext").textContent="J’ai compris →";return}
 if(step===1){observer();return}
 if(step===2){
  if(data.plots.length>=3&&!data.allowFourth){step=3;saveFlow();render();return}
  if(data.plots.length>=4){data.allowFourth=false;step=3;saveFlow();render();return}
  if(!Number.isInteger(data.currentPlots)||data.currentPlots<0)data.currentPlots=0;
  $("guideCard").innerHTML='<div class="guide-number">PASSAGE '+(data.plots.length+1)+' SUR '+total+'</div><h3>Prépare-toi pour tes 3 minutes</h3><p>Ton observateur : <b>'+esc(data.observer)+'</b>. Il compte avec toi chaque plot franchi.</p><div class="timer-display" id="timerDisplay">03:00</div><div class="timer-controls"><button id="timerStart">Démarrer le chronomètre</button><button id="timerReset" class="secondary">Réinitialiser</button></div><div class="plot-counter"><span class="plot-counter-label">Plots franchis</span><div class="plot-counter-value" id="plotCounterValue">'+data.currentPlots+'</div><div class="plot-counter-actions"><button type="button" id="plotMinus" class="secondary" aria-label="Retirer un plot">−</button><button type="button" id="plotPlus" aria-label="Ajouter un plot">+ 1 plot</button></div><p class="muted" id="plotDistance">'+(data.currentPlots*25)+' mètres parcourus (distance indicative)</p></div><p class="muted">L’observateur appuie sur « + 1 plot » à chaque plot franchi. En cas d’erreur, utilise « − » pour corriger.</p>';
  $("guideNext").textContent="Valider ce passage →";remaining=180;
  function show(){if($("timerDisplay"))$("timerDisplay").textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0")}
  function showPlots(){if($("plotCounterValue"))$("plotCounterValue").textContent=data.currentPlots;if($("plotDistance"))$("plotDistance").textContent=(data.currentPlots*25)+" mètres parcourus (distance indicative)";if($("plotMinus"))$("plotMinus").disabled=data.currentPlots===0;}
  $("plotPlus").onclick=function(){data.currentPlots++;saveFlow();showPlots()};
  $("plotMinus").onclick=function(){data.currentPlots=Math.max(0,data.currentPlots-1);saveFlow();showPlots()};showPlots();
  $("timerStart").onclick=function(){if(timer)return;timer=setInterval(function(){remaining=Math.max(0,remaining-1);show();if(remaining===0){stopTimer();alert("Les 3 minutes sont écoulées !")}},1000);$("timerStart").disabled=true};
  $("timerReset").onclick=function(){stopTimer();remaining=180;show();$("timerStart").disabled=false};return
 }
 var best=data.plots.length?Math.max.apply(null,data.plots):0;
 finish("Test de VMA",[["Identité",name()],["Observateur",data.observer],["Nombre de passages",data.plots.length],["Résultats",data.plots.map(function(n,i){return "P"+(i+1)+" : "+n+" plots ("+(n*25)+" m)"}).join(" · ")],["Meilleur résultat",best+" plots · "+(best*25)+" m"],["Vitesse indicative",best?(best*.5).toFixed(1).replace(".",",")+" km/h":"—"],["VMA estimée",best?(best*.5).toFixed(1).replace(".",",")+" km/h":"—"]]);
}
function clockLabel(ms){return ms?new Date(ms).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"—";}
function fmtClockSeconds(sec){if(sec==null)return "—";return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(Math.floor(sec%60)).padStart(2,"0");}
function actualPercent(sec,vma){return sec>0&&vma>0?(3600/sec/vma*100):null;}
function courseTargetTime(vma,pct){return vma>0&&pct>0?3600/(vma*pct/100):null;}
function courseSummaryRows(runs,targets,vma){
 var rows=[["Identité",name()],["Classe",profile.className],["VMA retenue",vma?vma.toFixed(1).replace(".",",")+" km/h":"Non disponible"]];
 runs.forEach(function(r,i){var marks=r.marks||[],sec=marks.length===6&&marks[0]&&marks[5]?Math.round((marks[5]-marks[0])/1000):null,pct=actualPercent(sec,vma),target=Number(targets[i])||90,delta=pct==null?null:pct-target;rows.push(["Course "+(i+1),fmtClockSeconds(sec)],["Course "+(i+1)+" · contrat",target+" % VMA"],["Course "+(i+1)+" · temps total",fmtClockSeconds(sec)],["Course "+(i+1)+" · VMA réalisée",pct==null?"—":pct.toFixed(1).replace(".",",")+" %"],["Course "+(i+1)+" · écart au contrat",delta==null?"—":(delta>0?"+":"")+delta.toFixed(1).replace(".",",")+" points"],["Course "+(i+1)+" · contrat respecté",pct==null?"Non calculable":Math.abs(delta)<=4?"Oui":"Non"],["Course "+(i+1)+" · objectif idéal ≥ 90 %",pct==null?"Non calculable":pct>=90?"Atteint":"Non atteint"]);if(sec!=null){for(var k=0;k<5;k++){var lap=Math.round((marks[k+1]-marks[k])/1000);rows.push(["Course "+(i+1)+" · tour "+(k+1),fmtClockSeconds(lap)]);}}var f=r.feelings||{};["cardiaque","musculaire","respiratoire","psychologique"].forEach(function(key){if(f[key])rows.push(["Course "+(i+1)+" · ressenti "+key,f[key]]);});});
 if(runs[0]&&runs[1]&&runs[0].marks[5]&&runs[1].marks[0]){var rest=Math.round((runs[1].marks[0]-runs[0].marks[5])/1000);rows.push(["Récupération entre les courses",fmtClockSeconds(rest)],["Récupération conforme (3 à 4 min 30)",rest>=180&&rest<=270?"Oui":"À vérifier"]);}
 return rows;
}
function run(){
 var vma=vmaValue();
 if(step===0){$("guideCard").innerHTML='<div class="guide-number">01 · CONSIGNES</div><h3>Deux courses de 1000 mètres</h3><p>Tu réalises deux courses de 1000 m séparées par 3 à 4 min 30 de récupération.</p><div class="notice">À chaque course, ton observateur appuie sur « Maintenant » au départ, à la fin de chacun des quatre premiers tours et à l’arrivée. Chaque tour mesure 200 m.</div><p>Pour la séance 3, tu choisis un contrat pour chacune des deux courses. Le contrat est réussi si ta vitesse se situe à ±4 points de pourcentage de ton objectif. L’objectif idéal reste au moins 90 % de VMA.</p>';$("guideNext").textContent="J’ai compris →";return;}
 if(step===1){observer();return;}
 if(step===2||step===3){
  var i=step-2,r=data.runs[i],target=Number(data.courseTargets[i])||90,marks=r.marks||[],fixed=currentSession===2&&i===0;
  if(fixed)target=100;
  var title="COURSE "+(i+1)+" · 1000 M";
  var rows=["Départ","Fin du tour 1","Fin du tour 2","Fin du tour 3","Fin du tour 4","Fin de course"];
  var entries=rows.map(function(label,k){return '<div class="record-line"><span>'+label+'<small class="muted"> · '+clockLabel(marks[k])+'</small></span><button type="button" class="markNow" data-mark="'+k+'" '+(k>0&&!marks[k-1]?"disabled":"")+'>'+(marks[k]?"Modifier":"Maintenant")+'</button></div>';}).join("");
  var recovery="";
  if(i===1&&data.runs[0]&&data.runs[0].marks[5]){var finish1=data.runs[0].marks[5],earliest=finish1+180000,latest=finish1+270000,elapsed=marks[0]?Math.round((marks[0]-finish1)/1000):null;recovery='<div class="notice">Départ de la course 2 : au plus tôt à <b>'+clockLabel(earliest)+'</b> et au plus tard à <b>'+clockLabel(latest)+'</b>. Récupération actuelle : '+(elapsed==null?"à démarrer":fmtClockSeconds(elapsed))+' (objectif : 03:00 à 04:30).</div>';}
  var sensations=currentSession===3?'<h4>Mes niveaux de ressenti après la course</h4>'+["cardiaque","musculaire","respiratoire","psychologique"].map(function(key){return '<label>'+key.charAt(0).toUpperCase()+key.slice(1)+'<select class="runFeeling" data-feeling="'+key+'"><option value="">Choisir…</option>'+["Facile","Modéré","Difficile","Très difficile"].map(function(v){return '<option '+(r.feelings&&r.feelings[key]===v?"selected":"")+'>'+v+'</option>';}).join("")+'</select></label>';}).join(""):'<label>Mon ressenti<select class="runFeeling" data-feeling="general"><option value="">Choisir…</option>'+["Facile","Modéré","Difficile","Très difficile"].map(function(v){return '<option '+(r.feelings&&r.feelings.general===v?"selected":"")+'>'+v+'</option>';}).join("")+'</select></label>';
  var targetSelect=fixed?'<div class="notice">Contrat imposé pour cette course : 100 % VMA.</div>':'<label>Mon contrat pour cette course<select id="courseTarget">'+[85,90,95,100,105,110].map(function(x){return '<option value="'+x+'" '+(target===x?"selected":"")+'>'+x+' % VMA</option>';}).join("")+'</select></label>';
  var total=marks[0]&&marks[5]?Math.round((marks[5]-marks[0])/1000):null,pct=actualPercent(total,vma),goal=courseTargetTime(vma,target);
  $("guideCard").innerHTML='<div class="guide-number">'+title+'</div><h3>Ton contrat : '+target+' % VMA</h3>'+targetSelect+'<div class="record-line"><span>Temps total visé</span><b>'+fmtClockSeconds(goal)+'</b></div><div class="record-line"><span>Temps visé par tour (200 m)</span><b>'+fmtClockSeconds(goal/5)+'</b></div><p>Observateur : <b>'+esc(data.observer)+'</b>. Enregistre les passages dans l’ordre.</p>'+recovery+entries+'<div class="record-line"><span>Temps réalisé</span><b>'+fmtClockSeconds(total)+'</b></div><div class="record-line"><span>VMA réalisée</span><b>'+(pct==null?"—":pct.toFixed(1).replace(".",",")+" %")+'</b></div>'+sensations;
  $("guideNext").textContent=i===0?"Valider la course 1 →":"Valider les deux courses →";
  Array.prototype.forEach.call(document.querySelectorAll(".markNow"),function(btn){btn.onclick=function(){var k=Number(btn.getAttribute("data-mark"));if(k>0&&!r.marks[k-1])return alert("Enregistre d’abord le passage précédent.");if(k===0&&i===1&&data.runs[0].marks[5]){var rest=(Date.now()-data.runs[0].marks[5])/1000;if(rest<180)return alert("Attends au moins 3 minutes de récupération avant de démarrer la deuxième course.");if(rest>270&&!confirm("Plus de 4 min 30 se sont écoulées. Enregistrer quand même le départ ?"))return;}r.marks[k]=Date.now();if(k===0&&i===1&&data.runs[0].marks[5])r.restSeconds=Math.round((r.marks[0]-data.runs[0].marks[5])/1000);saveFlow();render();};});
  var targetInput=$("courseTarget");if(targetInput)targetInput.onchange=function(){data.courseTargets[i]=Number(targetInput.value);saveFlow();render();};
  Array.prototype.forEach.call(document.querySelectorAll(".runFeeling"),function(sel){sel.onchange=function(){r.feelings=r.feelings||{};r.feelings[sel.getAttribute("data-feeling")]=sel.value;saveFlow();};});
  return;
 }
 finish("Course de 1000 m · séance "+currentSession,courseSummaryRows(data.runs,data.courseTargets,vma));
}
function combined(){
 var vma=vmaValue(),contract=Number(contracts.course)||90,zoneTarget=Number(contracts.zone)||0;
 if(step===0){$("guideCard").innerHTML='<div class="guide-number">COMBINÉ COMPLET · SÉANCE '+currentSession+' / 9</div><h3>Enchaîne les quatre épreuves</h3><ol class="guide-list"><li>Course de 1000 m</li><li>3 lancers de vortex – technique au choix</li><li>Course de 1000 m – même contrat</li><li>3 lancers de vortex – technique au choix</li></ol><div class="notice">Contrat identique sur les deux courses : '+contract+' % VMA. Zone cible identique pour les deux séries : '+zoneTarget+'. La technique choisie pour lancer n’intervient pas dans la note.</div><p>Ton observateur relève les temps et les zones atteintes. Enchaîne chaque course et sa série de lancers.</p>';$("guideNext").textContent="J’ai compris →";return;}
 if(step===1){observer();return;}
 if(step===2||step===4){
  var i=step===2?0:1,r=data.courseRuns[i],marks=r.marks||[],targetTime=courseTargetTime(vma,contract),total=marks[0]&&marks[5]?Math.round((marks[5]-marks[0])/1000):null,pct=actualPercent(total,vma),labels=["Départ","Fin du tour 1","Fin du tour 2","Fin du tour 3","Fin du tour 4","Fin de course"];
  var entries=labels.map(function(label,k){return '<div class="record-line"><span>'+label+' <small class="muted">· '+clockLabel(marks[k])+'</small></span><button type="button" class="combinedMark" data-mark="'+k+'" '+(k>0&&!marks[k-1]?"disabled":"")+'>'+(marks[k]?"Modifier":"Maintenant")+'</button></div>';}).join("");
  $("guideCard").innerHTML='<div class="guide-number">COURSE '+(i+1)+' · 1000 M</div><h3>Contrat commun : '+contract+' % VMA</h3><div class="record-line"><span>Temps total visé</span><b>'+fmtClockSeconds(targetTime)+'</b></div><div class="record-line"><span>Temps visé par tour</span><b>'+fmtClockSeconds(targetTime/5)+'</b></div><p>Observateur : <b>'+esc(data.observer)+'</b>. Enregistre les passages dans l’ordre.</p>'+entries+'<div class="record-line"><span>Temps réalisé</span><b>'+fmtClockSeconds(total)+'</b></div><div class="record-line"><span>VMA réalisée</span><b>'+(pct==null?"—":pct.toFixed(1).replace(".",",")+" %")+'</b></div><p class="muted">Tolérance : '+(contract-4)+' à '+(contract+4)+' % VMA. Objectif idéal : au moins 90 %.</p>';
  $("guideNext").textContent="Valider la course →";
  Array.prototype.forEach.call(document.querySelectorAll(".combinedMark"),function(btn){btn.onclick=function(){var k=Number(btn.getAttribute("data-mark"));if(k>0&&!marks[k-1])return alert("Enregistre d’abord le passage précédent.");marks[k]=Date.now();saveFlow();render();};});
  return;
 }
 if(step===3||step===5){var j=step===3?0:1,throws=data.throwSeries[j]||[null,null,null];$("guideCard").innerHTML='<div class="guide-number">3 LANCERS · SÉRIE '+(j+1)+'</div><h3>Ta zone cible : '+zoneTarget+'</h3><label>Technique choisie (sans incidence sur la note)<select id="combinedMode"><option value="sans élan" '+(data.throwModes[j]==="sans élan"?"selected":"")+'>Sans élan</option><option value="avec élan" '+(data.throwModes[j]==="avec élan"?"selected":"")+'>Avec élan</option></select></label><p>Pour chaque lancer, indique la zone atteinte. Une zone égale ou supérieure à ta cible respecte le contrat. Un lancer mordu ou hors couloir ne le respecte pas.</p>'+[0,1,2].map(function(k){var x=throws[k]==null?"":String(throws[k]);return '<label>Lancer '+(k+1)+'<select class="combinedZone" data-index="'+k+'"><option value="">Choisir…</option>'+[0,1,2,3,4,5,6].map(function(z){return '<option value="'+z+'" '+(x===String(z)?"selected":"")+'>Zone '+z+'</option>';}).join("")+'<option value="mordu" '+(x==="mordu"?"selected":"")+'>Mordu</option><option value="hors" '+(x==="hors"?"selected":"")+'>Hors couloir</option></select></label>';}).join("");$("guideNext").textContent="Valider les 3 lancers →";return;}
 var rows=[["Identité",name()],["Classe",profile.className],["Contrat course commun",contract+" % VMA"],["Zone cible commune",zoneTarget]];
 [0,1].forEach(function(i){var run=data.courseRuns[i],marks=run.marks||[],t=marks[0]&&marks[5]?Math.round((marks[5]-marks[0])/1000):null,pct=actualPercent(t,vma),delta=pct==null?null:pct-contract;rows.push(["Course "+(i+1),fmtClockSeconds(t)],["VMA réalisée course "+(i+1),pct==null?"—":pct.toFixed(1).replace(".",",")+" %"],["Contrat respecté course "+(i+1),delta==null?"Non calculable":Math.abs(delta)<=4?"Oui":"Non"],["Objectif idéal ≥ 90 % course "+(i+1),pct==null?"Non calculable":pct>=90?"Atteint":"Non atteint"]);for(var k=0;k<5;k++)rows.push(["Course "+(i+1)+" · tour "+(k+1),marks[k]&&marks[k+1]?fmtClockSeconds(Math.round((marks[k+1]-marks[k])/1000)):"—"]);var arr=data.throwSeries[i]||[],ok=arr.filter(function(z){return z!=="mordu"&&z!=="hors"&&z!==null&&Number(z)>=zoneTarget;}).length;rows.push(["Technique série "+(i+1),data.throwModes[i]],["Lancers respectant la cible "+(i+1),ok+"/3"],["Lancers ne respectant pas la cible "+(i+1),(3-ok)+"/3"]);});
 finish(currentSession===9?"Évaluation finale du combiné":"Entraînement au combiné – séance "+currentSession,rows);
}
function vortex(){
 if(step===0){$("guideCard").innerHTML='<div class="guide-number">01 · CONSIGNES</div><h3>Le lancer de vortex</h3><p>Tu réalises 10 lancers. Écoute les consignes de sécurité et de lancer données par ton professeur.</p><div class="notice">Ton observateur indique la zone atteinte pour chaque lancer. Un lancer mordu ou hors couloir ne compte pas comme valide.</div>';$("guideNext").textContent="J’ai compris →";return}
 if(step===1){observer();return}
 if(step===2){var mode=currentSession===5?"avec élan":"sans élan";$("guideCard").innerHTML='<div class="guide-number">PRISE DE PERFORMANCE · 10 LANCERS</div><h3>10 lancers de vortex '+mode+'</h3><p>Observateur : <b>'+esc(data.observer)+'</b>. Pour chaque lancer, indique la zone atteinte. Si le lancer est mordu ou hors couloir, sélectionne l’option correspondante.</p>'+Array.from({length:10},function(_,i){var v=String(data.throws[i]||"");return '<label>Lancer '+(i+1)+'<select class="vortexZone" data-index="'+i+'"><option value="">Choisir la zone…</option>'+[0,1,2,3,4,5,6].map(function(z){return '<option value="'+z+'" '+(v===String(z)?"selected":"")+'>Zone '+z+'</option>';}).join("")+'<option value="mordu" '+(v==="mordu"?"selected":"")+'>Mordu</option><option value="hors" '+(v==="hors"?"selected":"")+'>Hors couloir</option></select></label>';}).join("");$("guideNext").textContent="Enregistrer mes 10 lancers →";return}
 var valid=data.throws.filter(function(v){return /^\d$/.test(String(v));}).map(Number),best=valid.length?Math.max.apply(null,valid):null,counts={};valid.forEach(function(z){counts[z]=(counts[z]||0)+1;});var highestCount=valid.length?Math.max.apply(null,Object.keys(counts).map(function(k){return counts[k];})):0,modeZones=valid.length?Object.keys(counts).filter(function(k){return counts[k]===highestCount;}).map(Number).sort(function(a,b){return a-b;}):[];var male=currentSession===4?[0,0,.25,.75,1.25,1.75,2]:[0,.5,1,2,3,3.5,4];var female=currentSession===4?[0,.25,.75,1.25,1.75,2,2]:[0,1,2,3,3.5,4,4];var scale=profile.sex==="Fille"?female:male;
 finish("Vortex · "+(currentSession===5?"avec élan":"sans élan"),[["Identité",name()],["Observateur",data.observer],["Modalité",currentSession===5?"Avec élan":"Sans élan"],["10 lancers",data.throws.map(function(v,i){return "L"+(i+1)+" : "+(v||"—");}).join(" · ")],["Meilleure zone",best==null?"Aucun lancer valide":"Zone "+best],["Note du meilleur lancer",best==null?"—":String(scale[best]).replace(".",",")+" pt"],["Zone la plus fréquente",modeZones.length?modeZones.map(function(z){return "Zone "+z+" ("+highestCount+" fois)";}).join(" / "):"—"],["Note de la zone la plus fréquente",modeZones.length?modeZones.map(function(z){return String(scale[z]).replace(".",",")+" pt";}).join(" / "):"—"]]);
}
$("guideBack").onclick=function(){if(step>0){step--;saveFlow();render()}else{activity=null;renderHome()}};
function handleGuideNext(){
 if(!activity)return;
 if(step===0){step=1;saveFlow();render();return}
 if(step===1){var o=$("observerInput").value.trim();if(!o)return alert("Saisis le prénom de ton observateur.");if(o.toLocaleLowerCase("fr")===profile.first.toLocaleLowerCase("fr"))return alert("Saisis le prénom d’un autre élève.");data.observer=o;step=2;saveFlow();render();return}
 if(activity==="vma"&&step===2){var p=Number(data.currentPlots)||0;if(!Number.isInteger(p)||p<0)return alert("Vérifie le nombre de plots.");data.plots.push(p);data.currentPlots=0;if(data.plots.length===3){data.awaitingFourth=true;step=2}else if(data.plots.length>=4){step=3}else{step=2}saveFlow();render();return}
 if(activity==="run"&&(step===2||step===3)){var i=step-2,r=data.runs[i];if(!r.marks||r.marks.length!==6||r.marks.some(function(x){return !x;}))return alert("Enregistre les six passages : départ, quatre tours et arrivée.");if(currentSession===3&&["cardiaque","musculaire","respiratoire","psychologique"].some(function(k){return !r.feelings[k];}))return alert("Renseigne les quatre niveaux de ressenti.");if(currentSession!==3&&!r.feelings.general) return alert("Renseigne ton ressenti.");data.times[i]=fmtClockSeconds(Math.round((r.marks[5]-r.marks[0])/1000));step++;saveFlow();render();return}
 if(activity==="combined"&&(step===2||step===4)){var ci=step===2?0:1,cr=data.courseRuns[ci];if(!cr.marks||cr.marks.length!==6||cr.marks.some(function(x){return !x;}))return alert("Enregistre les six passages : départ, quatre tours et arrivée.");data.courseTimes[ci]=fmtClockSeconds(Math.round((cr.marks[5]-cr.marks[0])/1000));step++;saveFlow();render();return}if(activity==="combined"&&(step===3||step===5)){var ti=step===3?0:1,zones=Array.prototype.map.call(document.querySelectorAll(".combinedZone"),function(x){return x.value===""?null:x.value;});if(zones.some(function(x){return x===null;}))return alert("Renseigne les trois lancers.");data.throwSeries[ti]=zones;data.throwModes[ti]=$("combinedMode").value;step++;saveFlow();render();return}if(activity==="vortex"&&step===2){var vals=Array.prototype.map.call(document.querySelectorAll(".vortexZone"),function(x){return x.value;});if(vals.some(function(v){return v==="";}))return alert("Renseigne la zone ou la validité des 10 lancers.");data.throws=vals;data.invalid=vals.map(function(v){return v==="mordu"||v==="hors";});step=3;saveFlow();render();return}
};
$("guideNext").onclick=handleGuideNext;
function renderResults(){
 var box=$("activityResults");if(!box)return;
 box.innerHTML=results.length?results.slice().reverse().map(function(r){return '<div class="result"><span><b>'+esc(r.name)+'</b> · '+esc(r.activityLabel)+' · '+new Date(r.savedAt).toLocaleString("fr-FR")+'</span></div>'}).join(""):'<p class="muted">Aucun résultat importé sur cet appareil.</p>';
}
function exportResults(){var a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(results,null,2)],{type:"application/json"}));a.href=u;a.download="resultats-combine-athletique.json";a.click();URL.revokeObjectURL(u)}
function importResults(){ $("studentResultsFile").click()}
$("exportStudentResults").onclick=exportResults;$("importStudentResults").onclick=importResults;
$("studentResultsFile").onchange=async function(e){try{var arr=JSON.parse(await e.target.files[0].text());if(!Array.isArray(arr))throw 0;var incoming=arr.filter(function(r){return r&&r.id});var known=new Set(results.map(function(r){return String(r.id||"")}));incoming.forEach(function(r){if(!known.has(String(r.id))){results.push(r);known.add(String(r.id));}});saveResults();if(window.mergeGuidedResults)window.mergeGuidedResults(incoming);renderResults();if(window.renderClassDashboard)window.renderClassDashboard();alert(incoming.length+" résultat(s) lu(s), doublons ignorés.")}catch(err){alert("Fichier de résultats invalide.")}e.target.value=""};
function renderTeacherDecision(){ $("vmaSession").value=teacher.session||"Séance 1";var vs=$("vortexSession");if(vs)vs.value=teacher.vortexSession||"Séance 4";}
$("vmaSession").onchange=function(){teacher.session=$("vmaSession").value;localStorage.setItem(TEACHER,JSON.stringify(teacher))};

var vortexSessionSelect=$("vortexSession");if(vortexSessionSelect)vortexSessionSelect.onchange=function(){teacher.vortexSession=vortexSessionSelect.value;localStorage.setItem(TEACHER,JSON.stringify(teacher))};
renderTeacherDecision();
$("exportTeacherConfig").onclick=function(){teacher.session=$("vmaSession").value;var a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify({version:4,session:teacher.session,vortexSession:teacher.vortexSession},null,2)],{type:"application/json"}));a.href=u;a.download="reglage-seance-vma.json";a.click();URL.revokeObjectURL(u)};
$("importTeacherConfig").onclick=function(){$("teacherConfigFile").click()};
$("teacherConfigFile").onchange=async function(e){try{var c=JSON.parse(await e.target.files[0].text());teacher={session:c.session||"Séance 1",vortexSession:c.vortexSession||"Séance 4"};localStorage.setItem(TEACHER,JSON.stringify(teacher));renderTeacherDecision();alert("Réglage de séance importé.")}catch(err){alert("Fichier de réglage invalide.")}e.target.value=""};
document.querySelectorAll("[data-activity]").forEach(function(b){b.onclick=function(){start(b.dataset.activity)}});
window.renderGuide=renderHome;
renderHome();renderResults();
if(window.tab)window.tab("guided");
})();