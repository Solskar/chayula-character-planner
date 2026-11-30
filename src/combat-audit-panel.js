/* Read-only scenario audit using the current legacy combat simulator. */
(()=>{
'use strict';
const E=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
const panel=E('section');panel.id='combatAudit11';panel.hidden=true;Object.assign(panel.style,{position:'fixed',inset:'0',zIndex:'10002',background:'#171b26',color:'#e8e8f2',overflow:'auto',padding:'24px'});
const title=E('h1','Audit combat · V11.1');const close=E('button','Fermer');close.onclick=()=>panel.hidden=true;
const intro=E('p','Contrôles de cohérence et scénarios de stress. Les résultats restent des projections ; aucun changement au build ni aux formules historiques.');
const run=E('button','Auditer le personnage courant');const out=E('div');panel.append(title,close,intro,run,out);document.body.append(panel);
const labels={death_dps_not_admissible:'Mort : DPS exclu du score',channel_starvation:'Canalisation interrompue',rotation_missed:'Rotation manquée',no_target:'Pas de cible',conditional_flask_stats_assumed_active:'Bonus de flacon supposés actifs',actualRegen_combines_regen_leech_and_breach:'Récupération normale agrégée (régénération, leech et Breach)',preview_mechanics_unverified:'Mécaniques 1.0 non vérifiées'};
const fmt=n=>n==null?'—':Number.isFinite(n)?n.toFixed(1):'Invalide';
function scenarioAudit(){
 const G=calculate(true),q=prepare87({...C5},G);
 if(!G)throw Error('Personnage non chargé');
 const cases=[['Actuel',{}],['Sans cible',{targetUptime:0}],['Cible intermittente',{targetUptime:50}],['Sans dégâts entrants',{incoming:0}],['Pression extrême',{incoming:50000}]];
 return cases.map(([name,overrides])=>{
 const config={...q,...overrides};const ctx=makeContext84(settings84());
 const sim=simulate5({...config,otherCost:0,rotation84:ctx.events.filter(e=>e[0]<config.seconds)},G,'boss');
 const report=ChayulaCombatAudit.inspect(sim.summary,config,G);
 return {name,...report,death:sim.summary.death,starved:sim.summary.starved,missed:sim.summary.rotationMissed};
 });
}
run.onclick=()=>{out.replaceChildren();try{const rows=scenarioAudit();const table=E('table');table.style.width='100%';const h=E('tr');for(const x of ['Scénario','DPS projeté','DPS admissible (combat seul)','Mort (s)','Interruption (s)','Rotation manquée','Récupération utile/s','Contrôles'])h.append(E('th',x));table.append(h);for(const r of rows){const tr=E('tr');for(const x of [r.name,fmt(r.metrics.projectedDps),fmt(r.metrics.admissibleDps),fmt(r.death),fmt(r.starved),r.missed,fmt(r.metrics.effectiveCombinedManaRecovery),r.failures.length?r.failures.join(', '):'OK'])tr.append(E('td',x));table.append(tr)}out.append(table);out.append(E('p','DPS admissible signifie seulement : contrôles numériques, survie, cible présente et rotation non interrompue. Attributs, équipement, résistances et topologie doivent encore être validés séparément.'));const ul=E('ul');for(const w of new Set(rows.flatMap(r=>r.warnings)))ul.append(E('li',labels[w]||w));out.append(ul);}catch(e){out.append(E('p','Audit impossible : '+e.message));}};
const nav=E('button','Audit combat · V11.1');nav.id='combatAudit11nav';nav.onclick=()=>{panel.hidden=false;run.click()};document.querySelector('.ui-nav')?.prepend(nav);
window.runCombatAudit11=scenarioAudit;
})();
