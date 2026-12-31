// HEX64: bounded public command routing. No arbitrary transcript egress.
export const PRESETS=Object.freeze({
 channels:"How many logical channels does the engine have?",
 receipt:"How does the SHA-256 receipt work?",
 math:"8 * 8",
 voice:"Does the engine accept voice transcripts?"
});
export function route(raw){
 const original=String(raw??"").trim().slice(0,700);
 const t=original.toLowerCase().replace(/^[\s]*(?:hey\s+)?hex\s*(?:sixty[ -]?four|64)\s*[,.:!?-]?\s*/,"").trim();
 const normalized=t.replace(/[.!?]+$/,"").replace(/\s+/g," ");
 const exact={
 "government dial":"dial-hourly","dc desk":"dial-hourly","live proceedings":"dial-hourly","daily press":"dial-daily","government decades":"dial-decades","government annual":"dial-annual","government quarterly":"dial-quarterly","government monthly":"dial-monthly","government weekly":"dial-weekly","government daily":"dial-daily","government hourly":"dial-hourly",
 "civic comms":"comms-now","cosmic comms":"comms-future","comms lab":"comms-now","inspect sheath":"comms-now","comms now":"comms-now","comms past":"comms-past","bletchley park":"comms-past","post quantum":"comms-now","post-quantum":"comms-now","comms future":"comms-future","inspector content":"comms-inspector-content","inspector metadata":"comms-inspector-metadata","legal content":"comms-legal-content","legal metadata":"comms-legal-metadata",
 "help":"help","commands":"help","latest":"latest","latest update":"latest","what's new":"latest","whats new":"latest","live desk":"latest",
 "read latest":"read","read update":"read","read the update":"read","read aloud":"read",
 "stop":"stop","stop speaking":"stop","home":"home","go home":"home",
 "play":"play","start challenge":"play","start quiz":"play","play the constitution challenge":"play","constitution challenge":"play",
 "next clue":"next","next question":"next","finish case":"next","restart":"restart","restart quiz":"restart",
 "subjects":"subjects","show subjects":"subjects","crew":"crew","meet the crew":"crew","case files":"case","open case file":"case",
 "machine watch":"audit","audit ourselves":"audit","machine audit":"audit","check machine":"audit","verify machine":"audit",
 "refresh":"refresh","refresh update":"refresh","show all":"clear","clear search":"clear"
 };
 if(exact[normalized])return {action:exact[normalized]};
 const ca=normalized.match(/^comms answer (one|two|three|1|2|3)$/);
 if(ca)return {action:"comms-answer",index:({one:0,two:1,three:2,1:0,2:1,3:2})[ca[1]]};
 const a=normalized.match(/^answer (one|two|three|four|1|2|3|4|a|b|c|d)$/);
 if(a)return {action:"answer",index:({one:0,two:1,three:2,four:3,1:0,2:1,3:2,4:3,a:0,b:1,c:2,d:3})[a[1]]};
 const p=normalized.match(/^(?:ask (?:the )?machine(?: about)?|quad(?: hex64)?|ask hex64) (channels|receipt|math|voice)$/);
 if(p)return {action:"engine",preset:p[1],query:PRESETS[p[1]]};
 const f=t.match(/^(?:search(?: for)?|find subject)\s+(.+)$/i);
 if(f)return {action:"search",value:f[1].slice(0,120)};
 const q=original.replace(/^[\s]*(?:hey\s+)?hex\s*(?:sixty[ -]?four|64)\s*[,.:!?-]?\s*/i,"").match(/^(?:question|ask|case file|draft)\s*[:,-]?\s+(.+)$/i);
 if(q)return {action:"draft",value:q[1].slice(0,500)};
 return {action:"unknown"};
}
export function canonical(v){if(v===null||typeof v!=="object")return JSON.stringify(v);if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}"}
export async function checkReceipt(r){
 if(!r||r.engine!=="QUAD_HEX64_ENGINE_001"||!["ANSWERED","HOLD"].includes(r.status)||!r.channel||!r.receipt||!Array.isArray(r.evidence)||typeof r.answer!=="string"||r.governance?.authority!==false||r.governance?.production_hold!==true||r.governance?.paid_resources_activated!==false)return false;
 if(!["LIBRARIAN","SILICON","SHAMIR","WISDOM"].includes(r.channel.lane)||r.channel.total_channels!==256||!Number.isInteger(r.channel.index)||r.channel.index<0||r.channel.index>255||r.receipt.algorithm!=="SHA-256"||!/^([a-f0-9]{64})$/.test(r.receipt.hash)||!Object.values(PRESETS).some(q=>q.toLowerCase()===String(r.question).toLowerCase()))return false;
 const payload={engine:r.engine,version:r.version,channel:r.channel.index,lane:r.channel.lane,question:r.question,status:r.status,answer:r.answer,evidence_ids:r.evidence.map(e=>e.id),issued_at:r.receipt.issued_at};
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonical(payload)));
 return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("")===r.receipt.hash;
}
