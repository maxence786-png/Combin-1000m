(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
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
 var initial=norm(r.initial||((r.name||"").split(" ")[1]||"").replace(/\\./g,"").slice(0,1));
 if(!first||!initial)return {status:"incomplete"};
 var candidates=(db.students||[]).filter(function(s){return norm(s.first)===first&&norm(s.last).startsWith(initial);});
 if(candidates.length===1)return {status:"matched",student:candidates[0]};
 if(candidates.length>1)return {status:"ambiguous",students:candidates};
 return {status:"unmatched"};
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
  return '<tr><td><b>'+esc(s.last+' '+s.first)+'</b></td><td>'+rr.length+'</td><td>'+aa.length+'</td><td>'+(dates.length?new Date(dates[dates.length-1]).toLocaleDateString("fr-FR"):"—")+'</td></tr>';
 }).join("");
 var total=records.length,matched=records.length-unmatched.length;
 box.innerHTML='<div class="dashboard-stats"><div><b>'+total+'</b><small>résultats importés</small></div><div><b>'+matched+'</b><small>rattachés à un élève</small></div><div><b>'+assessments.length+'</b><small>évaluations professeur</small></div></div>'+
 (db.students&&db.students.length?'<div class="table-wrap"><table class="class-table"><thead><tr><th>Élève</th><th>Carnets</th><th>Évaluations</th><th>Dernière activité</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="muted">Ajoute d’abord les élèves dans l’onglet « Élèves ».</p>')+
 (unmatched.length?'<div class="dashboard-alert"><b>À vérifier : '+unmatched.length+' résultat(s) non rattaché(s)</b>'+unmatched.map(function(x){var r=x.record;var why=x.match.status==="ambiguous"?"Plusieurs élèves correspondent à cette initiale.":x.match.status==="incomplete"?"Identité incomplète dans le carnet.":"Aucun élève correspondant dans la liste.";return '<div class="unmatched-row"><span><b>'+esc(r.name||"Identité inconnue")+'</b><small>'+esc(r.activityLabel||"Activité")+" · "+esc(why)+'</small></span></div>'}).join("")+'</div>':'<p class="muted">Tous les résultats importés ont été rapprochés d’un élève.</p>');
}
function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var legacy=JSON.parse(localStorage.getItem("combi3e-results-v4")||"[]");
merge(legacy);
document.addEventListener("DOMContentLoaded",function(){
 var nav=document.querySelector('[data-tab="prof"]');if(nav)nav.addEventListener("click",function(){setTimeout(render,0)});
 var refresh=$("refreshClassDashboard");if(refresh)refresh.onclick=render;
 render();
});
window.renderClassDashboard=render;
})();