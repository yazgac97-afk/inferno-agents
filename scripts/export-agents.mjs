// Mechanically derive documentation data; this file is not used by the scene.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { agents, groups, edges, pathFor, nameOf, validateRoutes } from '../src/data.js';

const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
function between(start, end) {
  const first = start.exec(main);
  assert(first, 'Scene layout changed; review extractor');
  const remainder = main.slice(first.index);
  const last = end.exec(remainder);
  assert(last, 'Scene layout changed; review extractor');
  return remainder.slice(0,last.index);
}
// Execute the actual anchor definitions and territory loop, not a rewritten formula.
const anchorSource = between(/const anchors\s*=/, /const groupMats\s*=/);
const groupSource = between(/for\s*\(let k\s*=\s*0;\s*k\s*<\s*5;\s*k\+\+\)\s*\{\s*const g\s*=\s*groups\[k\]/, /\/\/ Heraldic monument/);
const colorSource = between(/function colorFor\(a\)/, /function makeLabel\(a\)/);
const motionSource = between(/function advance\(dt\)/, /function draw\(\)/);
class Vector3 {
  constructor(x=0,y=0,z=0){ Object.assign(this,{x,y,z}); }
  copy(p){ Object.assign(this,p);return this; }
  toArray(){ return [this.x,this.y,this.z]; }
}
const context = {
  T: {Vector3,MeshStandardMaterial:class {}},
  groups: structuredClone(groups), agents: structuredClone(agents), groupMats:{},
  annulus(){}, paused:false, document:{hidden:false}, time:0, speed:1,
  sparks:{rotation:{y:0}}, entities:Object.fromEntries(agents.map(a=>[a.id,{
    root:{position:new Vector3(),rotation:{}},mixer:{update(){}},lantern:{rotation:{}}
  }])),
};
vm.createContext(context);
vm.runInContext(anchorSource + '\n' + groupSource + '\n}\n' + colorSource + '\n' + motionSource + `
 globalThis.extractedAnchors=anchors;
 globalThis.colors=agents.map(a=>({id:a.id,color:colorFor(a)}));
 advance(0);
`,context);
const derivedAgents = agents.map(a=>({
  ...a,
  derived:{
    color:context.colors.find(c=>c.id===a.id).color,
    baseAnchor:context.extractedAnchors[a.id].toArray(),
    positionAtSimulationTimeZero:context.entities[a.id].root.position.toArray(),
    reportingPath:pathFor(a.id), reportingNames:pathFor(a.id).map(nameOf),
  },
}));
const output={
  schemaVersion:1,
  provenance:{data:'src/data.js exports (unmodified values)',layout:'src/main.js anchor/group/color/advance functions executed in a restricted documentation harness',note:'derived fields are documentation additions, not original data.js fields; base anchors are not static animated positions'},
  simulationOnly:true,
  groups:context.groups.map(g=>({...g,center:g.center.toArray()})),
  agents:derivedAgents,
  edges,
  receiver:{id:0,name:nameOf(0),isAgent:false,role:'Decision authority / receiving endpoint',anchor:context.extractedAnchors[0].toArray()},
  sourceFragments:{anchorSource,groupSource:groupSource+'\n}',colorSource,motionSource},
  routeValidation:validateRoutes(),
};
const target = new URL('../agents.json', import.meta.url);
if (process.argv.includes('--check')) {
  assert.deepEqual(JSON.parse(fs.readFileSync(target,'utf8')),JSON.parse(JSON.stringify(output)));
  console.log('PASS: agents.json matches source: 14 agents, five territories, 14 edges, Eray separate.');
} else {
  fs.writeFileSync(target,JSON.stringify(output,null,2)+'\n');
  console.log('Wrote agents.json from source exports and evaluated scene expressions.');
}
