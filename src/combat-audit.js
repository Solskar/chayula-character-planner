/* Independent audit layer: does not replace legacy simulation formulas. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChayulaCombatAudit=api})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const EPS=1e-6;
function inspect(summary,q,G){
 const failures=[],warnings=[],metrics={};
 function check(ok,code){if(!ok)failures.push(code)}
 const s=summary||{};
 check(Number.isFinite(q.seconds)&&q.seconds>0,'invalid_duration');
 for(const k of ['dps','actualAPS','decayPerSec','leech','manaMin','divMin','divRegen','starved','rotationMissed','spent','actualRegen','actualLav','actualUht'])check(Number.isFinite(s[k])&&s[k]>=-EPS,'invalid_'+k);
 const channels=Object.values(s.damage||{});
 check(channels.length>0&&channels.every(v=>Number.isFinite(v)&&v>=-EPS),'invalid_damage_channels');
 const sum=channels.reduce((a,b)=>a+b,0);
 check(Math.abs(sum-s.dps*q.seconds)<=Math.max(EPS,Math.abs(sum)*1e-9),'damage_ledger_mismatch');
 for(const k of ['archUptime','ancUptime','cycloneUptime','flaskUptime','overflowUptime'])check(Number.isFinite(s[k])&&s[k]>=-EPS&&s[k]<=100+EPS,'invalid_'+k);
 check(Number.isFinite(s.availableTime)&&s.availableTime>=-EPS&&s.availableTime<=q.seconds+EPS,'invalid_available_time');
 check(s.starved<=s.availableTime+EPS,'starvation_exceeds_target_time');
 check(s.cycloneUptime*q.seconds/100<=s.availableTime+EPS,'channel_exceeds_target_time');
 check(s.divMin<=G.div+EPS,'divinity_above_capacity');
 check(s.spent<=G.div+s.divRegen*q.seconds+EPS,'divinity_resource_violation');
 if(q.targetUptime===0){check(Math.abs(sum)<=EPS,'damage_without_target');check(Math.abs(s.actualAPS)<=EPS,'hits_without_target')}
 const survived=s.death===null;
 check(survived||Number.isFinite(s.death)&&s.death>=0&&s.death<=q.seconds,'invalid_death');
 if(!survived)warnings.push('death_dps_not_admissible');
 if(s.starved>EPS)warnings.push('channel_starvation');
 if(s.rotationMissed>0)warnings.push('rotation_missed');
 if(q.targetUptime===0)warnings.push('no_target');
 if(G.lines?.some(t=>/during (?:Effect of any Mana Flask|any Flask Effect)/i.test(t)))warnings.push('conditional_flask_stats_assumed_active');
 warnings.push('actualRegen_combines_regen_leech_and_breach','preview_mechanics_unverified');
 metrics.projectedDps=s.dps;
 metrics.admissibleDps=failures.length===0&&survived&&s.starved<=EPS&&s.rotationMissed===0&&q.targetUptime>0?s.dps:null;
 metrics.effectiveCombinedManaRecovery=s.actualRegen+s.actualLav+s.actualUht;
 metrics.divinityNetBudget=G.div+s.divRegen*q.seconds-s.spent;
 return {failures,warnings,metrics,survived,combatAdmissible:metrics.admissibleDps!==null};
}
return {inspect};
});
