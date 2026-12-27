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
 var candidates=(db.students||[]).filter(function(s){return norm(s.first)===first&&norm(s.last).startsWith(initial);});
 if(candidates.length===1)return {status:"matched",student:candidates[0]};
 if(candidates.length>1)return {status:"ambiguous",students:candidates};
 return {status:"unmatched"};
}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function renderStudentProfile(id,records,assessments){
 var s=(db.students||[]).find(function(x){return x.id===id;});if(!s)return "";
 var guided=records.slice().sort(function(a,b){return String(a.savedAt||"").localeCompare(String(b.savedAt||""));});
 var teacher=assessments.slice().sort(function(a,b){return String(a.savedAt||"").localeCompare(String(b.savedAt||""));});
 function date(v){var d=v?new Date(v):null;return d&&!isNaN(d.getTime())?d.toLocaleString("fr-FR"):"Date non renseignée";}
 function detailRows(rows){return (rows||[]).map(function(r){return '<div class="profile-result-line"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>';}).join("");}
 function throwSummary(list){if(!Array.isArray(list))return "Non renseigné";return list.map(function(t,i){return "L"+(i+1)+" : "+(t.distance||"—")+" m"+(t.invalid?" (invalide)":"");}).join(" · ");}
 var guidedHtml=guided.map(function(r){return '<article class="profile-entry"><div class="profile-entry-head"><b>'+esc(r.activityLabel||r.activity||"Séance")+'</b><small>'+date(r.savedAt)+'</small></div>'+detailRows(r.rows||[])+'</article>';}).join("");
 var teacherHtml=teacher.map(function(a){
  var courses=(a.courses||[]).map(function(c,i){return '<div class="profile-result-line"><span>Course '+(i+1)+' · contrat '+esc(c.target||"—")+' % VMA</span><b>'+esc(c.time||"—")+'</b></div>';}).join("");
  var no=a.throws&&a.throws.no||[],run=a.throws&&a.throws.run||[];
  return '<article class="profile-entry"><div class="profile-entry-head"><b>Évaluation professeur</b><small>'+date(a.savedAt)+'</small></div><div class="profile-result-line"><span>VMA retenue</span><b>'+esc(a.vma||"—")+' km/h</b></div>'+courses+
  '<div class="profile-result-line"><span>Vortex sans élan</span><b>Meilleure zone : '+esc(a.zones&&a.zones.noBest!=null?a.zones.noBest:"—")+' · Zone fréquente : '+esc(a.zones&&a.zones.noMode!=null?a.zones.noMode:"—")+'</b></div><small>'+esc(throwSummary(no))+'</small>'+
  '<div class="profile-result-line"><span>Vortex avec élan</span><b>Meilleure zone : '+esc(a.zones&&a.zones.runBest!=null?a.zones.runBest:"—")+' · Zone fréquente : '+esc(a.zones&&a.zones.runMode!=null?a.zones.runMode:"—")+'</b></div><small>'+esc(throwSummary(run))+'</small>'+
  '<div class="profile-result-line"><span>Zone cible du projet</span><b>'+esc(a.targetZone||"—")+'</b></div><div class="profile-notes">'+(a.notes?'<b>Observations :</b> '+esc(a.notes):"Aucune observation.")+'</div></article>';
 }).join("");
 return '<section class="student-profile" id="studentProfile"><div class="profile-head"><div><small>FICHE INDIVIDUELLE</small><h3>'+esc(s.last+" "+s.first)+'</h3></div><button type="button" class="secondary" id="closeStudentProfile">Fermer</button></div>'+
 '<div class="dashboard-stats"><div><b>'+guided.length+'</b><small>carnets importés</small></div><div><b>'+teacher.length+'</b><small>évaluations professeur</small></div><div><b>'+(guided.length+teacher.length)+'</b><small>traces disponibles</small></div></div>'+
 '<h4>Parcours guidé de l’élève</h4>'+(guidedHtml||'<p class="muted">Aucun carnet importé pour cet élève.</p>')+
 '<h4>Évaluations du professeur</h4>'+(teacherHtml||'<p class="muted">Aucune évaluation enregistrée pour cet élève.</p>')+'</section>';
}
function render(){
 var box=$("classDashboard");if(!box)return;
 var records=Array.isArray(db.guidedResults)?db.guidedResults:[];
 var assessments=Array.isArray(db.assessments)?db.assessments:[];
 var mapped=new Map(),unmatched=[];
 records.forEach(function(r){var m=matchRecord(r);if(m.status==="matched"){var id=m.student.id;if(!mapped.has(id))mapped.set(id,[]);mapped.get(id).push(r);}else unmatched.push({record:r,match:m});});
 var rows=(db.students||[]).map(function(s){
  var rr=mapped.get(s.id)||[],aa=assessments.filter(function(a){return a.studentId===s.id;});
  var dates=rr.concat(aa).map(function(x){return x.savedAt||""}).filter(Boolean).sort();
  return '<tr class="dashboard-student-row" data-student-id="'+esc(s.id)+'"><td><button type="button" class="student-open">'+esc(s.last+" "+s.first)+'</button></td><td>'+rr.length+'</td><td>'+aa.length+'</td><td>'+(dates.length?new Date(dates[dates.length-1]).toLocaleDateString("fr-FR"):"—")+'</td></tr>';
 }).join("");
 var total=records.length,matched=records.length-unmatched.length;
 box.innerHTML='<div class="dashboard-stats"><div><b>'+total+'</b><small>résultats importés</small></div><div><b>'+matched+'</b><small>rattachés à un élève</small></div><div><b>'+assessments.length+'</b><small>évaluations professeur</small></div></div>'+
 (db.students&&db.students.length?'<div class="table-wrap"><table class="class-table"><thead><tr><th>Élève</th><th>Carnets</th><th>Évaluations</th><th>Dernière activité</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="muted">Ajoute d’abord les élèves dans l’onglet « Élèves ».</p>')+
 (selectedStudentId&&(db.students||[]).some(function(s){return s.id===selectedStudentId;})?renderStudentProfile(selectedStudentId,mapped.get(selectedStudentId)||[],assessments.filter(function(a){return a.studentId===selectedStudentId;})):"")+
 (unmatched.length?'<div class="dashboard-alert"><b>À vérifier : '+unmatched.length+' résultat(s) non rattaché(s)</b>'+unmatched.map(function(x){var r=x.record;var why=x.match.status==="ambiguous"?"Plusieurs élèves correspondent à cette initiale.":x.match.status==="incomplete"?"Identité incomplète dans le carnet.":"Aucun élève correspondant dans la liste.";return '<div class="unmatched-row"><span><b>'+esc(r.name||"Identité inconnue")+'</b><small>'+esc(r.activityLabel||"Activité")+" · "+esc(why)+'</small></span></div>'}).join("")+'</div>':'<p class="muted">Tous les résultats importés ont été rapprochés d’un élève.</p>');
}
var legacy=JSON.parse(localStorage.getItem("combi3e-results-v4")||"[]");
merge(legacy);
document.addEventListener("DOMContentLoaded",function(){
 var nav=document.querySelector('[data-tab="prof"]');if(nav)nav.addEventListener("click",function(){setTimeout(render,0)});
 var refresh=$("refreshClassDashboard");if(refresh)refresh.onclick=render;
 var box=$("classDashboard");if(box)box.addEventListener("click",function(e){
  var row=e.target.closest("[data-student-id]");
  if(row){selectedStudentId=row.getAttribute("data-student-id");render();var p=$("studentProfile");if(p)p.scrollIntoView({behavior:"smooth",block:"start"});return;}
  if(e.target&&e.target.id==="closeStudentProfile"){selectedStudentId="";render();}
 });
 render();
});
window.renderClassDashboard=render;
})();