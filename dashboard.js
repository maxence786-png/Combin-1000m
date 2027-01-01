(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var selectedStudentId="";
var norm=function(v){var s=String(v||"").normalize("NFD").toLocaleLowerCase("fr");return Array.from(s).filter(function(ch){var n=ch.charCodeAt(0);return (n<768||n>879)&&/[a-z]/i.test(ch)}).join("")};
function merge(items){
 if(!Array.isArray(items))return;
 db.guidedResults=Array.isArray(db.guidedResults)?db.guidedResults:[];
 var seen=new Set(db.guidedResults.map(function(x){return String(x.id||"")}));
 items.forEach(function(x){if(x&&x.id&&!seen.has(String(x.id))){db.guidedResults.push(x);seen.add(String(x.id));}});
 save();
}
window.mergeGuidedResults=merge;
function matchRecord(r){
 var first=norm(r.first||(r.name||"").split(" ")[0]);
 var initial=norm(r.initial||((r.name||"").split(" ")[1]||"").replace(".","").slice(0,1));
 if(!first||!initial)return {status:"incomplete"};
 var candidates=(window.getActiveTeacherStudents?window.getActiveTeacherStudents():db.students||[]).filter(function(s){return norm(s.first)===first&&norm(s.last).startsWith(initial);});
 if(candidates.length===1)return {status:"matched",student:candidates[0]};
 if(candidates.length>1)return {status:"ambiguous",students:candidates};
 return {status:"unmatched"};
}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function csvCell(v){var s=String(v==null?"":v);return '"'+s.replace(/"/g,'""')+'"';}
function download(name,content,type){var u=URL.createObjectURL(new Blob([content],{type:type}));var a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(u)},1000);}
function studentExportData(id){
 var s=(db.students||[]).find(function(x){return x.id===id;});
 var guided=(db.guidedResults||[]).filter(function(r){return matchRecord(r).status==="matched"&&matchRecord(r).student.id===id;});
 var assessments=(db.assessments||[]).filter(function(r){return r.studentId===id;});
 var legacy=(db.results||[]).filter(function(r){return r.studentId===id;});
 return {student:s,guided:guided,assessments:assessments,legacy:legacy,feedback:(db.studentFeedback&&db.studentFeedback[id])||{strengths:"",next:""}};
}
function exportStudent(id,format){
 var data=studentExportData(id);if(!data.student)return;
 var base=("combi-athletique-"+data.student.last+"-"+data.student.first).replace(/[^a-z0-9-]/gi,"-").toLowerCase();
 if(format==="json"){download(base+".json",JSON.stringify(data,null,2),"application/json;charset=utf-8");return;}
 var lines=[["Élève","Source","Date","Activité","Indicateur","Valeur","Commentaire"]];
 function add(source,date,activity,label,value,note){lines.push([data.student.last+" "+data.student.first,source,date||"",activity||"",label||"",value==null?"":value,note||""]);}
 data.guided.forEach(function(r){(r.rows||[]).forEach(function(row){add("Carnet élève",r.savedAt,r.activityLabel||r.activity,row[0],row[1],"");});});
 data.assessments.forEach(function(a){
  add("Évaluation professeur",a.savedAt,"Combiné","VMA",a.vma+" km/h",a.notes);
  (a.courses||[]).forEach(function(c,i){add("Évaluation professeur",a.savedAt,"Course "+(i+1),"Contrat",c.target+" % VMA","");add("Évaluation professeur",a.savedAt,"Course "+(i+1),"Temps",c.time,"");});
  [["sans élan",a.throws&&a.throws.no],["avec élan",a.throws&&a.throws.run]].forEach(function(pair){(pair[1]||[]).forEach(function(t,i){add("Évaluation professeur",a.savedAt,"Vortex "+pair[0],"Lancer "+(i+1),t.distance+(t.invalid?" m — invalide":" m"),"");});});
  add("Évaluation professeur",a.savedAt,"Vortex","Zones sans élan","Meilleure : "+(a.zones&&a.zones.noBest)+" / fréquente : "+(a.zones&&a.zones.noMode),"");
  add("Évaluation professeur",a.savedAt,"Vortex","Zones avec élan","Meilleure : "+(a.zones&&a.zones.runBest)+" / fréquente : "+(a.zones&&a.zones.runMode),"");
 });
 data.legacy.forEach(function(r){
  add("Ancienne fiche",r.savedAt||"","Course","Contrat",r.contract,"");
  add("Ancienne fiche",r.savedAt||"","Course","Temps course 1",r.r1,"");
  add("Ancienne fiche",r.savedAt||"","Course","Temps course 2",r.r2,"");
  [["sans objet",r.throws]].forEach(function(pair){(pair[1]||[]).forEach(function(t,i){add("Ancienne fiche",r.savedAt||"","Lancer","Essai "+(i+1),t.distance+(t.invalid?" m — invalide":" m"),"");});});
  add("Ancienne fiche",r.savedAt||"","Ressentis","Respiration",r.resp,"");
  add("Ancienne fiche",r.savedAt||"","Ressentis","Musculaire",r.mus,"");
  add("Ancienne fiche",r.savedAt||"","Ressentis","Psychologique",r.psy,r.notes||"");
 });
 download(base+".csv","\uFEFF"+lines.map(function(row){return row.map(csvCell).join(";")}).join("\r\n"),"text/csv;charset=utf-8");
}

function rowValue(record,label){
 var row=(record.rows||[]).find(function(x){return String(x[0]||"").toLocaleLowerCase("fr")===label.toLocaleLowerCase("fr")});
 return row?String(row[1]||""):"";
}
function timeSeconds(value){
 var m=String(value||"").match(/^(\d{1,2}):([0-5]\d)$/);
 return m?Number(m[1])*60+Number(m[2]):null;
}
function fmtSeconds(value){
 return value==null?"—":Math.floor(value/60)+":"+String(value%60).padStart(2,"0");
}
function profileSummary(id,guided,teacher){
 var dated=guided.slice().sort(function(a,b){return String(a.savedAt||"").localeCompare(String(b.savedAt||""));});
 var vmaRecords=dated.map(function(r){return rowValue(r,"Vitesse indicative");}).filter(function(x){return x&&x!=="—";});
 var vmaLatest=vmaRecords.length?vmaRecords[vmaRecords.length-1]:"";
 var vmaBest=vmaRecords.map(function(x){var m=String(x).replace(",",".").match(/[\d.]+/);return m?Number(m[0]):NaN;}).filter(Number.isFinite);
 var courseProgress=[1,2].map(function(n){
  var vals=dated.map(function(r){var pct=rowValue(r,"Course "+n+" · VMA réalisée")||rowValue(r,"VMA réalisée course "+n),target=rowValue(r,"Course "+n+" · contrat")||rowValue(r,"Contrat course commun");return {time:timeSeconds(rowValue(r,"Course "+n)),pct:pct,target:target,contract:rowValue(r,"Course "+n+" · contrat respecté")||rowValue(r,"Contrat respecté course "+n)};}).filter(function(x){return x.time!=null;});
  if(!vals.length)return '<div class="profile-insight"><small>Course '+n+' · 1000 m</small><b>Pas encore de temps</b><span>Les temps saisis dans le carnet apparaîtront ici.</span></div>';
  var first=vals[0],last=vals[vals.length-1],delta=first.time-last.time;
  var change=vals.length>1?(delta>0?"Gain de "+fmtSeconds(delta):delta<0?"Écart de "+fmtSeconds(-delta):"Temps identique"):"Un seul relevé";
  return '<div class="profile-insight"><small>Course '+n+' · 1000 m</small><b>'+fmtSeconds(last.time)+'</b><span>'+esc(change)+(last.pct?" · "+esc(last.pct):"")+(last.target?" · contrat "+esc(last.target):"")+(last.contract?" · "+esc(last.contract):"")+(vals.length>1?' · '+vals.length+' relevés':'')+'</span></div>';
 }).join("");
 var targetThrowProgress=[1,2].map(function(n){var vals=dated.map(function(r){return rowValue(r,"Lancers respectant la cible "+n);}).filter(function(v){return v&&v!=="—";});var last=vals.length?vals[vals.length-1]:null;return '<div class="profile-insight"><small>Lancers conformes · série '+n+'</small><b>'+(last||"Pas encore de résultat")+(last&&last.indexOf("/")<0?"/3":"") +'</b><span>Nombre de lancers atteignant la zone cible commune.</span></div>';}).join("");
 var launch={no:[],run:[],noZones:[],runZones:[]};
 dated.forEach(function(r){
  if(String(r.activityLabel||"").toLowerCase().indexOf("vortex")<0)return;
  var mode=String(rowValue(r,"Modalité")).toLowerCase(),isRun=mode.indexOf("avec")>=0;
  var zone=rowValue(r,"Meilleure zone").match(/\d+/);
  if(zone){(isRun?launch.runZones:launch.noZones).push(Number(zone[0]));return;}
  var raw=rowValue(r,"Meilleur lancer valide").match(/[\d]+(?:[,.]\d+)?/);
  if(!raw)return;var value=Number(raw[0].replace(",",".")); 
  if(Number.isFinite(value)){if(isRun)launch.run.push(value);else launch.no.push(value);}
 });
 teacher.forEach(function(a){var no=a.throws&&a.throws.no||[],run=a.throws&&a.throws.run||[];[[no,launch.no],[run,launch.run]].forEach(function(pair){pair[0].forEach(function(t){var value=Number(String(t.distance||"").replace(",","."));if(!t.invalid&&t.distance!==""&&Number.isFinite(value)&&value>=0)pair[1].push(value);});});});
 var bestNo=launch.no.length?Math.max.apply(null,launch.no):null;
 var bestRun=launch.run.length?Math.max.apply(null,launch.run):null;
 var bestNoZone=launch.noZones.length?Math.max.apply(null,launch.noZones):null,bestRunZone=launch.runZones.length?Math.max.apply(null,launch.runZones):null;
 var latestTeacher=teacher.length?teacher.slice().sort(function(a,b){return String(a.savedAt||"").localeCompare(String(b.savedAt||""));}).slice(-1)[0]:null;
 var vmaTeacher=latestTeacher&&latestTeacher.vma?latestTeacher.vma+" km/h":"";
 var feedback=(db.studentFeedback&&db.studentFeedback[id])||{strengths:"",next:""};
 var vmaText=vmaLatest||vmaTeacher||(vmaBest.length?Math.max.apply(null,vmaBest).toFixed(1).replace(".",",")+" km/h":"Non renseignée");
 return '<div class="profile-summary"><h4>Repères de progression</h4><div class="profile-insights">'+
 '<div class="profile-insight"><small>VMA indicative / retenue</small><b>'+esc(vmaText)+'</b><span>'+(vmaLatest?"Issue du test de 3 minutes":vmaTeacher?"Issue de l’évaluation professeur":"À renseigner")+'</span></div>'+
 courseProgress+targetThrowProgress+
 '<div class="profile-insight"><small>Meilleur vortex sans élan</small><b>'+(bestNoZone!=null?"Zone "+bestNoZone:bestNo==null?"—":String(bestNo).replace(".",",")+" m")+'</b><span>'+(launch.no.length?launch.no.length+" prise(s) de performance":"Aucun relevé importé")+'</span></div>'+
 '<div class="profile-insight"><small>Meilleur vortex avec élan</small><b>'+(bestRunZone!=null?"Zone "+bestRunZone:bestRun==null?"—":String(bestRun).replace(".",",")+" m")+'</b><span>'+(launch.run.length?launch.run.length+" prise(s) de performance":"Aucun relevé importé")+'</span></div>'+
 '</div><p class="muted profile-method">L’évolution des courses compare le premier et le dernier temps disponible pour chaque course. Les performances de vortex sans et avec élan restent séparées car les conditions ne sont pas identiques.</p>'+
 '<h4>Observations pédagogiques</h4><p class="muted">Ces deux champs sont à compléter par l’enseignant : aucune appréciation automatique n’est inventée à partir des seuls chiffres.</p>'+
 '<label>Points d’appui / réussites<textarea id="feedbackStrengths" rows="3" placeholder="Ex. : régularité de l’allure, engagement, précision du lancer…">'+esc(feedback.strengths)+'</textarea></label>'+
 '<label>Axes de travail / prochain objectif<textarea id="feedbackNext" rows="3" placeholder="Ex. : stabiliser le contrat, améliorer la coordination de l’élan…">'+esc(feedback.next)+'</textarea></label>'+
 '<button type="button" id="saveStudentFeedback" data-student="'+esc(id)+'">Enregistrer les observations</button><span id="feedbackStatus" class="muted" aria-live="polite"></span></div>';
}

function renderStudentProfile(id,records,assessments,legacy){
 var s=(db.students||[]).find(function(x){return x.id===id;});if(!s)return "";
 var guided=records.slice().sort(function(a,b){return String(a.savedAt||"").localeCompare(String(b.savedAt||""));});
 var teacher=assessments.slice().sort(function(a,b){return String(a.savedAt||"").localeCompare(String(b.savedAt||""));});
 var old=legacy.slice().sort(function(a,b){return String(a.savedAt||"").localeCompare(String(b.savedAt||""));});
 function date(v){var d=v?new Date(v):null;return d&&!isNaN(d.getTime())?d.toLocaleString("fr-FR"):"Date non renseignée";}
 function detailRows(rows){return (rows||[]).map(function(r){return '<div class="profile-result-line"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>';}).join("");}
 function throwSummary(list){if(!Array.isArray(list))return "Non renseigné";return list.map(function(t,i){return "Essai "+(i+1)+" : "+(t.distance||"—")+" m"+(t.invalid?" (invalide)":"");}).join(" · ");}
 var guidedHtml=guided.map(function(r){return '<article class="profile-entry"><div class="profile-entry-head"><b>'+esc(r.activityLabel||r.activity||"Séance")+'</b><small>'+date(r.savedAt)+'</small></div>'+detailRows(r.rows||[])+'</article>';}).join("");
 var teacherHtml=teacher.map(function(a){
  var courses=(a.courses||[]).map(function(c,i){return '<div class="profile-result-line"><span>Course '+(i+1)+' · contrat '+esc(c.target||"—")+' % VMA</span><b>'+esc(c.time||"—")+'</b></div>';}).join("");
  var no=a.throws&&a.throws.no||[],run=a.throws&&a.throws.run||[];
  return '<article class="profile-entry"><div class="profile-entry-head"><b>Évaluation professeur</b><small>'+date(a.savedAt)+'</small></div><div class="profile-result-line"><span>VMA retenue</span><b>'+esc(a.vma||"—")+' km/h</b></div>'+courses+
  '<div class="profile-result-line"><span>Vortex sans élan</span><b>Meilleure zone : '+esc(a.zones&&a.zones.noBest!=null?a.zones.noBest:"—")+' · Zone fréquente : '+esc(a.zones&&a.zones.noMode!=null?a.zones.noMode:"—")+'</b></div><small>'+esc(throwSummary(no))+'</small>'+
  '<div class="profile-result-line"><span>Vortex avec élan</span><b>Meilleure zone : '+esc(a.zones&&a.zones.runBest!=null?a.zones.runBest:"—")+' · Zone fréquente : '+esc(a.zones&&a.zones.runMode!=null?a.zones.runMode:"—")+'</b></div><small>'+esc(throwSummary(run))+'</small>'+
  '<div class="profile-result-line"><span>Zone cible du projet</span><b>'+esc(a.targetZone||"—")+'</b></div><div class="profile-notes">'+(a.notes?'<b>Observations :</b> '+esc(a.notes):"Aucune observation.")+'</div></article>';
 }).join("");
 var oldHtml=old.map(function(r){return '<article class="profile-entry"><div class="profile-entry-head"><b>Ancienne fiche de résultats</b><small>'+date(r.savedAt)+'</small></div>'+
  '<div class="profile-result-line"><span>Contrat</span><b>'+esc(r.contract||"—")+'</b></div><div class="profile-result-line"><span>Course 1</span><b>'+esc(r.r1||"—")+'</b></div><div class="profile-result-line"><span>Course 2</span><b>'+esc(r.r2||"—")+'</b></div>'+
  '<div class="profile-result-line"><span>Ressentis</span><b>Respiration : '+esc(r.resp||"—")+' · Musculaire : '+esc(r.mus||"—")+' · Psychologique : '+esc(r.psy||"—")+'</b></div><small>'+esc(throwSummary(r.throws||[]))+'</small>'+
  '<div class="profile-notes">'+(r.notes?esc(r.notes):"")+'</div></article>';}).join("");
 return '<section class="student-profile" id="studentProfile"><div class="profile-head"><div><small>FICHE INDIVIDUELLE</small><h3>'+esc(s.last+" "+s.first)+'</h3></div><button type="button" class="secondary" id="closeStudentProfile">Fermer</button></div>'+
 '<div class="profile-export"><button type="button" data-export="csv" data-student="'+esc(id)+'">Exporter la fiche (CSV)</button><button type="button" class="secondary" data-export="json" data-student="'+esc(id)+'">Exporter les données (JSON)</button></div>'+
 profileSummary(id,guided,teacher)+'<div class="dashboard-stats"><div><b>'+guided.length+'</b><small>carnets importés</small></div><div><b>'+teacher.length+'</b><small>évaluations professeur</small></div><div><b>'+old.length+'</b><small>anciennes fiches</small></div></div>'+
 '<h4>Parcours guidé de l’élève</h4>'+(guidedHtml||'<p class="muted">Aucun carnet importé pour cet élève.</p>')+
 '<h4>Évaluations du professeur</h4>'+(teacherHtml||'<p class="muted">Aucune évaluation enregistrée pour cet élève.</p>')+
 '<h4>Résultats des anciennes fiches</h4>'+(oldHtml||'<p class="muted">Aucune ancienne fiche enregistrée pour cet élève.</p>')+'</section>';
}
function render(){
 var box=$("classDashboard");if(!box)return;
 var records=Array.isArray(db.guidedResults)?db.guidedResults:[];
 var assessments=Array.isArray(db.assessments)?db.assessments:[];
 var legacy=Array.isArray(db.results)?db.results:[];
 var mapped=new Map(),unmatched=[];
 records.forEach(function(r){var m=matchRecord(r);if(m.status==="matched"){var id=m.student.id;if(!mapped.has(id))mapped.set(id,[]);mapped.get(id).push(r);}else unmatched.push({record:r,match:m});});
 var rows=(db.students||[]).map(function(s){
  var rr=mapped.get(s.id)||[],aa=assessments.filter(function(a){return a.studentId===s.id;}),ll=legacy.filter(function(r){return r.studentId===s.id;});
  var dates=rr.concat(aa,ll).map(function(x){return x.savedAt||""}).filter(Boolean).sort();
  return '<tr class="dashboard-student-row" data-student-id="'+esc(s.id)+'"><td><button type="button" class="student-open">'+esc(s.last+" "+s.first)+'</button></td><td>'+rr.length+'</td><td>'+aa.length+'</td><td>'+ll.length+'</td><td>'+(dates.length?new Date(dates[dates.length-1]).toLocaleDateString("fr-FR"):"—")+'</td></tr>';
 }).join("");
 var total=records.length,matched=records.length-unmatched.length;
 box.innerHTML='<div class="dashboard-stats"><div><b>'+total+'</b><small>résultats importés</small></div><div><b>'+matched+'</b><small>rattachés à un élève</small></div><div><b>'+assessments.length+'</b><small>évaluations professeur</small></div></div>'+
 (db.students&&db.students.length?'<div class="table-wrap"><table class="class-table"><thead><tr><th>Élève</th><th>Carnets</th><th>Évaluations</th><th>Anciennes fiches</th><th>Dernière activité</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="muted">Ajoute d’abord les élèves dans l’onglet « Élèves ».</p>')+
 (selectedStudentId&&(db.students||[]).some(function(s){return s.id===selectedStudentId;})?renderStudentProfile(selectedStudentId,mapped.get(selectedStudentId)||[],assessments.filter(function(a){return a.studentId===selectedStudentId;}),legacy.filter(function(r){return r.studentId===selectedStudentId;})):"")+
 (unmatched.length?'<div class="dashboard-alert"><b>À vérifier : '+unmatched.length+' résultat(s) non rattaché(s)</b>'+unmatched.map(function(x){var r=x.record;var why=x.match.status==="ambiguous"?"Plusieurs élèves correspondent à cette initiale.":x.match.status==="incomplete"?"Identité incomplète dans le carnet.":"Aucun élève correspondant dans la liste.";return '<div class="unmatched-row"><span><b>'+esc(r.name||"Identité inconnue")+'</b><small>'+esc(r.activityLabel||"Activité")+" · "+esc(why)+'</small></span></div>'}).join("")+'</div>':'<p class="muted">Tous les résultats importés ont été rapprochés d’un élève.</p>');
}
var legacyGuided=JSON.parse(localStorage.getItem("combi3e-results-v4")||"[]");
merge(legacyGuided);
document.addEventListener("DOMContentLoaded",function(){
 var nav=document.querySelector('[data-tab="prof"]');if(nav)nav.addEventListener("click",function(){setTimeout(render,0)});
 var refresh=$("refreshClassDashboard");if(refresh)refresh.onclick=render;
 var box=$("classDashboard");if(box)box.addEventListener("click",function(e){
  var exportButton=e.target.closest("[data-export]");if(exportButton){exportStudent(exportButton.getAttribute("data-student"),exportButton.getAttribute("data-export"));return;}var feedbackButton=e.target.closest("#saveStudentFeedback");if(feedbackButton){var fid=feedbackButton.getAttribute("data-student");db.studentFeedback=db.studentFeedback||{};db.studentFeedback[fid]={strengths:$("feedbackStrengths").value,next:$("feedbackNext").value,savedAt:new Date().toISOString()};save();var status=$("feedbackStatus");if(status)status.textContent="Observations enregistrées.";return;}
  var row=e.target.closest("[data-student-id]");
  if(row){selectedStudentId=row.getAttribute("data-student-id");render();var p=$("studentProfile");if(p)p.scrollIntoView({behavior:"smooth",block:"start"});return;}
  if(e.target&&e.target.id==="closeStudentProfile"){selectedStudentId="";render();}
 });
 render();
});
window.renderClassDashboard=render;
})();