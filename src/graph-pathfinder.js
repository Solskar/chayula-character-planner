/* Evidence-aware route search, separate from character simulation. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChayulaPaths=api})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const key=(a,b)=>JSON.stringify([a,b].sort());
const replacement=new Set(['replaced_by_socket','old_socket_repurposed','replaced_by_node']);
function makeGraph(g,mode='confirmed'){
 if(!['confirmed','projected','exploratory'].includes(mode))throw Error('Unknown evidence policy');
 if(!g||g.schema!=='poe2-preview-graph-v1'||!Array.isArray(g.nodes)||!Array.isArray(g.edges)||!Array.isArray(g.projectedEdges))throw Error('Invalid Atlas graph');
 const blocked=new Set();
 for(const c of g.unresolvedNodeConflicts||[])for(const r of [c.incoming,c.local])if(r)for(const id of [r.beta,r.old])if(id)blocked.add(id);
 const nodes=new Map();
 for(const n of g.nodes){if(!n||typeof n.id!=='string'||nodes.has(n.id))throw Error('Invalid or duplicate node');nodes.set(n.id,n)}
 for(const [id,n] of nodes)if(n.kind==='decorative'||blocked.has(id)||blocked.has(n.oldId))nodes.delete(id);
 const adj=new Map([...nodes.keys()].map(id=>[id,[]])),records=new Map(),disputed=new Set();
 for(const c of g.unresolvedEdgeConflicts||[]){for(const e of [c.incoming,c.local])if(e?.a&&e?.b)disputed.add(key(e.a,e.b))}
 for(const e of g.edges){const k=key(e.a,e.b);if(!records.has(k))records.set(k,[]);records.get(k).push(e)}
 function add(e,evidence){if(e.a===e.b||!nodes.has(e.a)||!nodes.has(e.b))return;adj.get(e.a).push({to:e.b,evidence});adj.get(e.b).push({to:e.a,evidence})}
 for(const [k,es] of records){
  if(disputed.has(k)||es.some(e=>e.conflictPending||e.status==='absent')||new Set(es.map(e=>e.status)).size!==1)continue;
  const e=es[0],status=e.status,mutual=g.adjacencyConfirmed?.[e.a]?.includes(e.b)&&g.adjacencyConfirmed?.[e.b]?.includes(e.a);
  if(status==='confirmed'&&mutual)add(e,'confirmed');
  else if(mode==='exploratory'&&['probable','uncertain'].includes(status))add(e,status);
 }
 if(mode!=='confirmed'){
  const seen=new Set();
  for(const e of g.projectedEdges){const k=key(e.a,e.b);if(seen.has(k)||records.has(k)||disputed.has(k))continue;seen.add(k);add(e,'projected')}
 }
 return {nodes,adj};
}
function search(g,opts={}){
 const mode=opts.mode||'confirmed',budget=opts.budget??113,maxResults=opts.maxResults??20;
 if(!Number.isInteger(budget)||budget<1||budget>500||!Number.isInteger(maxResults)||maxResults<1||maxResults>200)throw Error('Invalid search limits');
 const {nodes,adj}=makeGraph(g,mode),allocated=new Set((opts.allocated||[]).map(String)),root=opts.root;
 if(!Array.isArray(opts.allocated||[])||!nodes.has(root))throw Error('A valid start marker is required');
 // Only the root-connected part of the current allocation can seed a path.
 const connected=new Set([root]),queue=[root];
 for(let i=0;i<queue.length;i++)for(const e of adj.get(queue[i]))if(allocated.has(e.to)&&!connected.has(e.to)){connected.add(e.to);queue.push(e.to)}
 const disconnected=[...allocated].filter(id=>!connected.has(id));
 const cost=new Map(),prev=new Map(),frontier=new Set(connected);
 for(const id of connected)cost.set(id,[0,0,0]);
 const less=(a,b)=>a[0]<b[0]||(a[0]===b[0]&&(a[1]<b[1]||(a[1]===b[1]&&a[2]<b[2])));
 const penalty={confirmed:0,projected:1,probable:2,uncertain:3};
 while(frontier.size){
  let a=null;for(const id of frontier)if(a===null||less(cost.get(id),cost.get(a)))a=id;
  frontier.delete(a);const c=cost.get(a);
  for(const e of adj.get(a)){
   if(connected.has(e.to))continue;
   const candidate=[c[0]+(allocated.has(e.to)?0:1),c[1]+(e.evidence==='confirmed'?0:1),c[2]+penalty[e.evidence]];
   if(candidate[0]>budget||!less(candidate,cost.get(e.to)||[Infinity,Infinity,Infinity]))continue;
   cost.set(e.to,candidate);prev.set(e.to,{from:a,evidence:e.evidence});frontier.add(e.to);
  }
 }
 const targets=opts.targets?new Set(opts.targets):new Set([...nodes].filter(([,n])=>n.kind==='jewel').map(([id])=>id));
 const results=[];
 for(const id of targets){if(!cost.has(id)||connected.has(id)||!nodes.has(id))continue;
  const path=[id],edges=[];let p=id;
  while(prev.has(p)){const e=prev.get(p);edges.push({a:e.from,b:p,evidence:e.evidence});p=e.from;path.push(p)}
  path.reverse();edges.reverse();
  const c=cost.get(id),n=nodes.get(id),basePoints=opts.basePoints??[...allocated].filter(x=>x!==root).length;
  results.push({target:id,name:n.name||id,kind:n.kind||'unknown',additionalPoints:c[0],totalPoints:basePoints+c[0],withinBudget:basePoints+c[0]<=budget,unconfirmedEdges:c[1],path,edges});
 }
 results.sort((a,b)=>a.additionalPoints-b.additionalPoints||a.unconfirmedEdges-b.unconfirmedEdges||a.target.localeCompare(b.target));
 return {schema:'chayula-path-search-v1',mode,root,budget,connectedAllocated:[...connected],disconnectedAllocated:disconnected,results:results.slice(0,maxResults),totalTargets:targets.size,reachableTargets:results.length,warning:'Routes are conditional on the selected graph evidence; projected connections and node stats are not official.'};
}
function mapAllocation(g,ids,rootId){
 const byOld=new Map();for(const n of g.nodes){if(!n.oldId)continue;if(!byOld.has(n.oldId))byOld.set(n.oldId,[]);byOld.get(n.oldId).push(n)}
 const allocation=[],unmapped=[];
 for(const id of ids){const candidates=byOld.get('O'+id)||[];const n=candidates[0];if(candidates.length!==1||replacement.has(n.change)||n.kind==='decorative'){unmapped.push(String(id));continue}allocation.push(n.id)}
 const candidates=byOld.get('O'+rootId)||[];
 const root=candidates.length===1&&!replacement.has(candidates[0].change)&&candidates[0].kind!=='decorative'?candidates[0].id:null;
 return {allocation,unmapped,root};
}
return {makeGraph,search,mapAllocation};
});
