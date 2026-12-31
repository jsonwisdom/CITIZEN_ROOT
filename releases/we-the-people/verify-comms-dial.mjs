import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {ERAS,CELLS,SOURCES,inspect} from './comms-core.mjs';
import {DIAL,delivery} from './dial-core.mjs';
import {route} from './hex64-core.mjs';
let positives=0,negatives=0;
for(const era of Object.keys(ERAS))for(const cell of CELLS){
 const t=ERAS[era].tasks[cell];assert.equal(inspect(era,cell,t.right).status,"PASS");positives++;
 for(let i=0;i<t.choices.length;i++)if(i!==t.right){assert.equal(inspect(era,cell,i).status,"TRY AGAIN");negatives++}
 assert.equal(inspect(era,cell,3).status,"INVALID");assert(ERAS[era].sources.every(s=>SOURCES[s]?.url.startsWith("https://")));
}
const voice=[["comms past","comms-past"],["comms now","comms-now"],["comms future","comms-future"],["Bletchley Park","comms-past"],["inspect sheath","comms-now"],["inspector content","comms-inspector-content"],["legal metadata","comms-legal-metadata"],["comms answer two","comms-answer"],["daily press","dial-daily"],["government dial","dial-hourly"],["government decades","dial-decades"],["government quarterly","dial-quarterly"],["government weekly","dial-weekly"]];
for(const [cmd,expected] of voice)assert.equal(route("Hex 64, "+cmd).action,expected);
assert.equal(route("comms answer two").index,1);
assert.deepEqual(delivery("2026-12-31T14:00:00Z","2026-12-31T14:10:00Z","2026-12-31T14:05:00Z"),{publicationDelaySeconds:600,acknowledgmentDelaySeconds:300});
assert.deepEqual(delivery("2026-12-31T14:00:00Z","","2026-12-31T13:59:00Z"),{publicationDelaySeconds:null,acknowledgmentDelaySeconds:null});
assert.deepEqual(delivery("","",""),{publicationDelaySeconds:null,acknowledgmentDelaySeconds:null});
assert.equal(Object.keys(DIAL).length,7);
const receipt={schema:"WTP_COMMS_DIAL_TEST_V1",mode:"LOCAL_DETERMINISTIC_TRAINING_TEST",timestamp:new Date().toISOString(),positiveTrainingChecks:positives,incorrectChoiceChecks:negatives,invalidChoiceChecks:positives,voiceCommandRouteChecks:voice.length,deliveryClockChecks:3,dialPositions:7,sources:Object.values(SOURCES),scope:"Fictional training evidence. Independent inspector/legal selected cells. No real surveillance, private data collection, actual standards certification or legal authority.",result:"PASS",authority:false,liveDeviceVoiceCapture:"UNVERIFIED"};
writeFileSync(new URL("comms-dial-audit.json",import.meta.url),JSON.stringify(receipt,null,2)+"\n");
console.log(JSON.stringify(receipt,null,2));
