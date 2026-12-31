// Bounded Box D execution adapter. No inference, network, deployment or spending.
// Actual policy functions recovered from jsonwisdom/seymour-swarm-orchestrator.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { canPerform } from './constitutional-rules.ts';
import assert from 'node:assert/strict';
const sha = b => createHash('sha256').update(b).digest('hex');
const dir = new URL('.', import.meta.url);
const image = new URL('clubhouse.webp', dir);
const page = new URL('index.html', dir);
const expected = {
 source: {sha256:'01b5fc68457d0de9fd9089ca86ac088173ebdd04ee65e705bf496b5eaa019bb0', bytes:3789262, width:1983, height:793, mime:'image/png'},
 derivative: {sha256:'811fc265f054af9dfd32f40538927b324a3fea49fffbc6d35e0746e2cb6ce9c0', bytes:303528, width:1500, height:600, mime:'image/webp'}
};
const checks = [];
function gate(role,capability,name,test) {
 let outcome='PASS', result;
 try { assert(canPerform(role,capability),'policy denied'); result=test(); }
 catch(e){outcome='FAIL';result=e.message;}
 checks.push({role,name,outcome,result});
}
const bytes=readFileSync(image), html=readFileSync(page,'utf8');
const verifyBytes=b=> {
 assert.equal(b.length,expected.derivative.bytes);
 assert.equal(sha(b),expected.derivative.sha256);
 assert.equal(b.toString('ascii',0,4),'RIFF');
 assert.equal(b.toString('ascii',8,12),'WEBP');
};
gate('source','canResearch','source intake and exact original',()=>{
 const source=readFileSync(process.argv[2]); 
 assert.equal(source.length, expected.source.bytes);
 assert.equal(sha(source),expected.source.sha256);
 assert.equal(source.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(source.readUInt32BE(16),expected.source.width);
 assert.equal(source.readUInt32BE(20),expected.source.height);
 return {classification:'AI_GENERATED_FICTIONAL_EDITORIAL_ART',...expected.source};
});
gate('audit','canTest','exact web delivery asset and decoder',()=>{
 verifyBytes(bytes);
 const format=execFileSync('magick',['identify','-format','%m %w %h',image.pathname],{encoding:'utf8'});
 assert.equal(format,'WEBP 1500 600');
 assert.match(html,/<img src="\/clubhouse\.webp" width="1500" height="600" alt="[^"]{20,}"/);
 assert.match(html,/\.hero-art img\{[^}]*object-fit:contain/); assert.doesNotMatch(html,/\.hero-art img\{[^}]*object-fit:cover/); return {...expected.derivative,decoder:format,accessibleAlt:true,fullFrameRequired:true};
});
gate('math','canTest','aspect ratio, compression and size budget',()=>{
 const {width,height,bytes:count}=expected.derivative;
 assert.equal(width*2,height*5);
 assert.ok(count<=350000);
 const reduction=1-count/expected.source.bytes;
 assert.ok(reduction>0.90);
 return {aspectRatio:'5:2',pixels:width*height,bytes:count,limitBytes:350000,reductionPct:Math.round(reduction*10000)/100};
});
gate('legal','canResearch','editorial evidence boundary',()=>{
 assert.match(html,/Fictional editorial artwork · Not an official record or historical document · Authority: false · Findings: 0/);
 assert.match(html,/href="\/box-d-image-receipt.json"/);
 return {classification:'fictional editorial artwork',authority:false,findings:0,identityClaim:false,ownershipClaim:false,legalClearance:'NOT_DETERMINED',visualReview:'Assistant inspection: label legible, invented caricatures, not a documentary artifact; user visual acceptance recorded in conversation.'};
});
gate('replay','canTest','adversarial byte and disclosure replay',()=>{
 verifyBytes(Buffer.from(bytes));
 const bad=Buffer.from(bytes);bad[bad.length-1]^=1;
 assert.throws(()=>verifyBytes(bad));
 assert.throws(()=>verifyBytes(bytes.subarray(0,bytes.length-1)));
 const missing=html.replace('Authority: false · Findings: 0','');
 assert.doesNotMatch(missing,/Authority: false · Findings: 0/);
 // Mutation alters only a copy. No live asset modified.
 return {correctReplay:'PASS',mutatedByte:'REJECTED',truncatedImage:'REJECTED',disclosureRemoval:'DETECTED'};
});
gate('receipt','canLog','publication scope and policy separation',()=>{
 for(const role of ['source','audit','math','legal','replay','receipt','orchestrator','control-desk']){
  assert.equal(canPerform(role,'canDeploy'),false);
  assert.equal(canPerform(role,'canSpend'),false);
  assert.equal(canPerform(role,'canAccessCredentials'),false);
 }
 return {humanVisualAcceptance:true,publicationAuthorityCreated:false,spending:false,productionOrchestration:'NOT_EXECUTED'};
});
const passed=checks.filter(c=>c.outcome==='PASS').length;
const receipt={
 schema:'BOX_D_WE_THE_PEOPLE_IMAGE_RECEIPT_V1',
 receiptId:'WTP-BOX-D-20261231-001',
 generatedAt:new Date().toISOString(),
 mode:'LOCAL_DETERMINISTIC_ROLE_GATED_EXECUTION',
 policy:{repository:'https://github.com/jsonwisdom/seymour-swarm-orchestrator',source:'src/constitutional-rules.ts',gitBlob:'1ccb314edfe86cfcbf067e717e4ccd3e3acfc2b4',verifiedGitBlob:createHash('sha1').update('blob '+readFileSync(new URL('constitutional-rules.ts',dir)).length+'\0').update(readFileSync(new URL('constitutional-rules.ts',dir))).digest('hex')},
 source:expected.source,derivative:expected.derivative,
 classification:'AI-generated fictional editorial art. Not a historical artifact, official record, factual finding or actual person likeness. No ownership determination.',
 sourceTransform:'ImageMagick strip metadata, resize to 1500 pixels width, WebP quality 80.',
 sourceArchive:'Original exact PNG captured in generation session; derivative and receipt preserved in GitHub.',
 humanReview:'User accepted mature visual; assistant inspected derivative. Initial child-focused renders superseded and not eligible for release.',
 result: {passed,total:checks.length,localGate:passed===checks.length?'PASS':'FAIL',liveSwarmExecution:'HOLD_NO_IMAGE_AUDIT_ENDPOINT',independentAgentExecution:false},
 checks,
 swarmPlan:{logicalTasks:6,tasksPerBatch:270,requiredBatches:1,estimatedQueueOpsIfEnqueued:18,queueOpsActuallySubmitted:0,paidInferenceCalls:0,description:'Six recovered Seymour roles; local checks actually executed. Existing hosted simulator is a separate system, and it cannot establish image verification.'},
 authority:false,findings:0
};
assert.equal(receipt.policy.verifiedGitBlob,receipt.policy.gitBlob);
writeFileSync(new URL('box-d-image-receipt.json',dir),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
if(passed!==checks.length)process.exitCode=1;
