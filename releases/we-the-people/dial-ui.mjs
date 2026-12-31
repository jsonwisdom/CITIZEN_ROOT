import {DIAL,delivery} from "./dial-core.mjs";
const $=id=>document.getElementById(id);
export function setDial(key){if(!DIAL[key])key="hourly";document.querySelectorAll("[data-dial]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.dial===key)));$("dial-reading").textContent=DIAL[key].purpose;return DIAL[key].label+". "+DIAL[key].purpose}
document.querySelectorAll("[data-dial]").forEach(b=>b.addEventListener("click",()=>setDial(b.dataset.dial)));
$("dial-calc").addEventListener("click",()=>{
 const obj=delivery($("dial-event").value,$("dial-published").value,$("dial-ack").value);
 const fmt=s=>s===null?"UNKNOWN — timestamp missing or invalid":s<60?s+" seconds":(s/60).toFixed(1)+" minutes";
 $("dial-out").textContent="Publication delay: "+fmt(obj.publicationDelaySeconds)+" · Acknowledgment delay: "+fmt(obj.acknowledgmentDelaySeconds)+". Local illustration only. No data sent or saved.";
});
setDial("hourly");
