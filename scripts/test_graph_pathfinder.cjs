const test=require('node:test');
const assert=require('node:assert/strict');
const {search,mapAllocation}=require('../src/graph-pathfinder.js');
const graph=()=>({schema:'poe2-preview-graph-v1',nodes:[
{id:'R',oldId:'O1',kind:'class_start'},{id:'A',oldId:'O2'},{id:'B',oldId:'O3'},{id:'J',kind:'jewel'},{id:'K',kind:'jewel'},{id:'X',kind:'decorative'}],
edges:[{a:'R',b:'A',status:'confirmed'},{a:'A',b:'J',status:'confirmed'},{a:'B',b:'K',status:'absent'}],
projectedEdges:[{a:'A',b:'B'},{a:'B',b:'K'},{a:'R',b:'X'},{a:'X',b:'K'}],adjacencyConfirmed:{R:['A'],A:['R','J'],J:['A']}});
test('confirmed route counts new points only',()=>{let r=search(graph(),{root:'R',allocated:['A'],budget:2});assert.equal(r.results.length,1);assert.deepEqual(r.results[0].path,['A','J']);assert.equal(r.results[0].additionalPoints,1);assert.equal(r.results[0].totalPoints,2);assert.equal(r.results[0].withinBudget,true)});
test('negative observations override projections and decoration cannot be traversed',()=>{let r=search(graph(),{root:'R',mode:'projected',budget:10});assert.deepEqual(r.results.map(x=>x.target),['J'])});
test('disconnected allocation is not a free seed',()=>{let r=search(graph(),{root:'R',allocated:['B'],budget:10});assert.deepEqual(r.disconnectedAllocated,['B']);assert.equal(r.results[0].additionalPoints,2)});
test('projection enabled only by policy',()=>{let g=graph();g.projectedEdges.push({a:'B',b:'J'});let a=search(g,{root:'R',targets:['B'],budget:10});assert.equal(a.results.length,0);let b=search(g,{root:'R',targets:['B'],mode:'projected',budget:10});assert.equal(b.results[0].unconfirmedEdges,1)});
test('disputes block connections',()=>{let g=graph();g.unresolvedEdgeConflicts=[{incoming:{a:'A',b:'J'}}];assert.equal(search(g,{root:'R',budget:10}).results.length,0)});
test('replacements and duplicate matches are not mapped',()=>{let g=graph();g.nodes[1].change='replaced_by_socket';g.nodes.push({id:'B2',oldId:'O3'});let r=mapAllocation(g,['2','3'],'1');assert.deepEqual(r,{allocation:[],unmapped:['2','3'],root:'R'})});
test('unknown root and invalid budgets fail',()=>{assert.throws(()=>search(graph(),{root:'unknown'}));assert.throws(()=>search(graph(),{root:'R',budget:0}))});
