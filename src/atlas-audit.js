/* V11.0: read-only Atlas integration. Does not change the simulation or allocation. */
(()=>{'use strict';
const BASE='poe2-05-10preview-20261130-1137';
const $=id=>document.getElementById(id), E=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
let graph=null,report=null;
const pair=(a,b)=>JSON.stringify([String(a),String(b)].sort());
const rowsOf=(g,k)=>{if(!Array.isArray(g[k]))throw Error('Liste absente : '+k);return g[k]};
function validate(g){
 if(!g||g.schema!=='poe2-preview-graph-v1'||g.baseline!==BASE)throw Error('Export Developer graph de la même base Atlas requis.');
 const ids=new Set();for(const n of rowsOf(g,'nodes')){if(!n||typeof n.id!=='string'||!Number.isFinite(n.x)||!Number.isFinite(n.y)||ids.has(n.id))throw Error('Repère invalide ou dupliqué.');ids.add(n.id);if(n.oldId!=null&&!/^O\d+$/.test(n.oldId))throw Error('Identifiant historique invalide.');}
 for(const k of ['edges','projectedEdges'])for(const e of rowsOf(g,k)){if(!e||!ids.has(e.a)||!ids.has(e.b)||e.a===e.b)throw Error('Connexion invalide.');}
 if(!g.adjacencyConfirmed||typeof g.adjacencyConfirmed!=='object')throw Error('Adjacence confirmée absente.');
 for(const [a,bs] of Object.entries(g.adjacencyConfirmed)){if(!ids.has(a)||!Array.isArray(bs)||bs.some(b=>!ids.has(b)||a===b))throw Error('Adjacence invalide.');}
 return g;
}
function audit(g,allocation,root,oldNodes,oldEdges){
 validate(g);const selected=new Set(allocation.map(String)), index=new Map(), disputes=new Set(), links=new Map(), projected=new Set(), confirmed=new Set();
 for(const n of g.nodes){if(n.oldId){const k=n.oldId.slice(1);if(!index.has(k))index.set(k,[]);index.get(k).push(n)}}
 for(const p of g.unresolvedNodeConflicts||[]){for(const r of [p.incoming,p.local])if(r)for(const id of [r.old,r.beta])if(id)disputes.add(id)}
 for(const e of g.edges){const k=pair(e.a,e.b);if(!links.has(k))links.set(k,[]);links.get(k).push(e)}
 for(const e of g.projectedEdges)projected.add(pair(e.a,e.b));
 for(const [a,bs] of Object.entries(g.adjacencyConfirmed))for(const b of bs)if(g.adjacencyConfirmed[b]?.includes(a))confirmed.add(pair(a,b));
 const mapped=new Map(),nodes=[];
 for(const id of selected){if(id===String(root))continue;const candidates=index.get(id)||[],n=candidates[0];let status='non relevé';if(candidates.length>1)status='ambigu';else if(n){if(disputes.has(n.id)||disputes.has(n.oldId))status='en conflit';else if(['replaced_by_socket','old_socket_repurposed','replaced_by_node'].includes(n.change))status='remplacement';else if(n.kind==='decorative')status='non allouable';else {status=n.identityStatus==='visuellement identique'?'identité visuelle':n.identityStatus==='probable'?'probable':'incertain';mapped.set(id,n)}}
 const stats=n?.observedStats?.length?'tooltip rapporté':n?.reportedOfficialStats?.length?'source officielle rapportée':n?.estimatedStats?.length?'estimation':n?.projectedHistoricalStats?.length?'projection historique':'non renseigné';
 nodes.push({id,name:oldNodes[id]?.n||id,atlasId:n?.id||null,status,stats,source:n?.statsSource||null});}
 const edges=[],seen=new Set();for(const [a0,b0] of oldEdges){const a=String(a0),b=String(b0),k=pair(a,b);if(!selected.has(a)||!selected.has(b)||seen.has(k))continue;seen.add(k);const x=mapped.get(a),y=mapped.get(b);let status='extrémité non vérifiée';if(x&&y){const p=pair(x.id,y.id),es=links.get(p)||[];if(es.some(e=>e.conflictPending)||new Set(es.map(e=>e.status)).size>1)status='en conflit';else if(es.some(e=>e.status==='absent'))status='absence observée';else if(es.some(e=>e.status==='confirmed')&&confirmed.has(p))status='liaison confirmée';else if(es.length)status='observation incertaine';else if(projected.has(p))status='projection historique';else status='non relevée';}edges.push({a,b,atlasA:x?.id||null,atlasB:y?.id||null,status});}
 const count=arr=>arr.reduce((o,r)=>(o[r.status]=(o[r.status]||0)+1,o),{});
 return {schema:'chayula-atlas-audit-v11',baseline:g.baseline,points:nodes.length,root:String(root),nodeCounts:count(nodes),edgeCounts:count(edges),nodes,edges,warning:'Audit du build historique. Les identités visuelles et les projections ne valident pas les valeurs ni la topologie 1.0. Aucun changement appliqué au moteur.'};
}
function table(parent,headers,rows){const t=E('table'),h=E('tr');headers.forEach(x=>h.append(E('th',x)));t.append(h);for(const row of rows){const tr=E('tr');row.forEach(x=>tr.append(E('td',x??'—')));t.append(tr)}parent.append(t)}
function render(){if(!graph)return;const ref=$('atlas11scope').value==='reference';report=audit(graph,ref?window.CHAYULA_V92_REFERENCE:[...S],D.start,N,D.edges);report.selection=ref?'V9.2 référence':'Allocation active';const out=$('atlas11out');out.replaceChildren();const intro=E('p',report.selection+' · '+report.points+' points (hors racine)');out.append(intro);const cards=E('div');cards.className='a11cards';for(const [title,counts] of [['Passifs',report.nodeCounts],['Connexions historiques du build',report.edgeCounts]]){const box=E('section');box.append(E('h3',title));for(const [k,v] of Object.entries(counts))box.append(E('p',v+' · '+k));cards.append(box)}out.append(cards);const f=$('atlas11filter').value;out.append(E('h3','Passifs'));table(out,['Skill hash 0.5','Passif','Repère Atlas','Identité','Valeurs','Source'],report.nodes.filter(n=>f==='all'||n.status!=='identité visuelle'||n.stats!=='tooltip rapporté').map(n=>[n.id,n.name,n.atlasId,n.status,n.stats,n.source]));out.append(E('h3','Connexions'));table(out,['Départ 0.5','Arrivée 0.5','Repère A','Repère B','État'],report.edges.filter(e=>f==='all'||e.status!=='liaison confirmée').map(e=>[e.a,e.b,e.atlasA,e.atlasB,e.status]));$('atlas11export').disabled=false;}
$('atlas11open').onclick=()=>{$('atlas11').hidden=false;render()};$('atlas11close').onclick=()=>{$('atlas11').hidden=true};$('atlas11scope').onchange=render;$('atlas11filter').onchange=render;$('atlas11refresh').onclick=render;
$('atlas11file').onchange=async()=>{const file=$('atlas11file').files[0];if(!file)return;try{if(file.size>32*1024*1024)throw Error('Fichier trop volumineux (32 Mio maximum).');graph=validate(JSON.parse(await file.text()));$('atlas11status').textContent='Importé : '+file.name+' · '+graph.nodes.length+' repères. Aucun changement au moteur.';render()}catch(e){graph=null;report=null;$('atlas11out').replaceChildren();$('atlas11export').disabled=true;$('atlas11status').textContent='Import refusé : '+e.message}finally{$('atlas11file').value=''}};
$('atlas11export').onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=E('a');a.href=u;a.download='Chayula_Atlas_audit_V11.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)};
window.ChayulaAtlas11={validate,audit};document.title='Chayula Character Planner V11.0';const k=document.querySelector('aside .ui-kicker');if(k)k.textContent='Planner V11.0 / Atlas';
const nav=E('button','Atlas communautaire · audit V11');nav.id='atlas11nav';nav.onclick=$('atlas11open').onclick;document.querySelector('.ui-nav')?.prepend(nav);
})();
