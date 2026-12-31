import {ERAS,CELLS,SOURCES,inspect} from "./comms-core.mjs";
const $=id=>document.getElementById(id);
let era="now",cell="inspector-content";
const passed=new Set();
function render(){
 const e=ERAS[era],t=e.tasks[cell];
 $("comms-era-title").textContent=e.label+" · "+e.kind;
 $("comms-story").textContent=e.story;
 $("comms-time").textContent=e.time;$("comms-platform").textContent=e.platform;$("comms-function").textContent=e.function;
 $("comms-question").textContent=t.question;
 $("comms-choices").replaceChildren();
 t.choices.forEach((text,i)=>{const b=document.createElement("button");b.type="button";b.className="choice";b.textContent=text;b.addEventListener("click",()=>answerComms(i));$("comms-choices").append(b)});
 $("comms-feedback").textContent="Choose an answer. Findings in one cell do not change another.";
 $("comms-source-links").replaceChildren();
 e.sources.forEach(key=>{const a=document.createElement("a");a.href=SOURCES[key].url;a.textContent=SOURCES[key].label;a.rel="noopener noreferrer";a.target="_blank";$("comms-source-links").append(a)});
 document.querySelectorAll("[data-comms-era]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.commsEra===era)));
 document.querySelectorAll("[data-comms-cell]").forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.commsCell===cell));b.querySelector("small").textContent=passed.has(era+"/"+b.dataset.commsCell)?"Practice passed":"Not completed"});
 $("comms-score").textContent=passed.size+" / 12 practice checks";
}
export function showEra(which){if(!ERAS[which])which="now";era=which;render();return ERAS[era].label+". "+ERAS[era].tasks[cell].question}
export function showCell(which){if(!CELLS.includes(which))return"Unknown inspection cell.";cell=which;render();return ERAS[era].tasks[cell].question}
export function answerComms(index){
 const a=inspect(era,cell,index);
 if(a.status==="INVALID")return"No valid training answer at that position.";
 if(a.status==="PASS")passed.add(era+"/"+cell);
 const b=$("comms-choices").querySelectorAll("button");b.forEach((x,i)=>{x.classList.remove("correct","incorrect");if(i===index)x.classList.add(a.status==="PASS"?"correct":"incorrect")});
 $("comms-feedback").textContent=a.status+" · "+a.explanation;
 $("comms-score").textContent=passed.size+" / 12 practice checks";
 document.querySelectorAll("[data-comms-cell]").forEach(b=>{b.querySelector("small").textContent=passed.has(era+"/"+b.dataset.commsCell)?"Practice passed":"Not completed"});
 return $("comms-feedback").textContent;
}
function reset(){passed.clear();era="now";cell="inspector-content";render()}
document.querySelectorAll("[data-comms-era]").forEach(b=>b.addEventListener("click",()=>showEra(b.dataset.commsEra)));
document.querySelectorAll("[data-comms-cell]").forEach(b=>b.addEventListener("click",()=>showCell(b.dataset.commsCell)));
$("comms-reset").addEventListener("click",reset);
render();
