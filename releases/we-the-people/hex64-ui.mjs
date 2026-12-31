import {route,checkReceipt,PRESETS} from "./hex64-core.mjs";
import {showEra,showCell,answerComms} from "./comms-ui.mjs";
import {setDial} from "./dial-ui.mjs";
const $=id=>document.getElementById(id);
const status=$("hex-status"),result=$("hex-result"), receipt=$("hex-receipt"), input=$("hex-command"), talk=$("hex-talk"), read=$("hex-read"), stop=$("hex-stop");
const synth=window.speechSynthesis, Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
const floating=$("hex-float");
let recognition=null, listening=false, speakingUtterance=null, busy=false, lastSpeechPublic=true;
function sayStatus(text){status.textContent=text}
function speak(text,publicText=true){
 if(!synth||!window.SpeechSynthesisUtterance){sayStatus("Speech output unavailable; read the text below.");return;}
 synth.cancel();const u=new SpeechSynthesisUtterance(String(text).slice(0,1800));u.lang="en-US";u.rate=.93;
 const voices=synth.getVoices().filter(v=>v.localService&&v.lang?.startsWith("en"));
 const selected=voices.find(v=>/Samantha|Victoria|Karen|Zira|Jenny|Ava|Joanna|Moira|Tessa|Serena/i.test(v.name))||voices[0];if(selected)u.voice=selected;
 else if(!publicText){sayStatus("No local English voice; private commands stay as text.");return;}
 else {sayStatus("Reading public text with the browser default voice.");}
 speakingUtterance=u;
 u.onend=()=>{if(speakingUtterance===u){speakingUtterance=null;sayStatus("Sister Syntax ready.")}};
 u.onerror=()=>{if(speakingUtterance===u){speakingUtterance=null;sayStatus("Audio unavailable. Read the response below.")}};
 synth.speak(u);
}
function go(id){$(id)?.scrollIntoView({block:"start",behavior:"smooth"});if(history.replaceState)history.replaceState(null,"","#"+id)}
function respond(text,voice=false,publicText=true){result.textContent=text;lastSpeechPublic=publicText;if(voice)speak(text,publicText)}
function latest(){const article=$("hero");return article?.innerText?.trim()||"The public ledger is loading."}
async function askEngine(key,voice){
 if(busy){sayStatus("One machine request at a time.");return;}
 const query=PRESETS[key];if(!query)return;
 busy=true;receipt.textContent="";sayStatus("Quad Hex64: checking public preset…");respond("Public preset: "+query);
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),12000);
 try{
 const r=await fetch("https://quad-hex64-engine-001.jaywisdom44.workers.dev/v1/ask",{method:"POST",headers:{"content-type":"application/json"},credentials:"omit",referrerPolicy:"no-referrer",body:JSON.stringify({transcript:query}),signal:controller.signal});
 if(!r.ok)throw Error("Engine returned "+r.status); const data=await r.json();if(data.question!==query.toLowerCase()||!await checkReceipt(data))throw Error("Receipt replay failed");
 const evidence=data.evidence.map(e=>e.id).join(", ")||"None; see response status";
 receipt.textContent="Receipt hash replayed: "+data.receipt.hash+" · "+data.channel.lane+" "+data.channel.slot+" · Evidence IDs: "+evidence+" · Authority: false";
 sayStatus(data.status==="ANSWERED"?"Quad response · receipt replay PASS":"Quad returned HOLD · receipt replay PASS");respond(data.answer,voice&&data.status==="ANSWERED");
 }catch(err){sayStatus("Quad response unavailable or unverified. No answer asserted.");respond("HOLD — "+String(err.message||"Request failed"))}finally{clearTimeout(timer);busy=false}
}
async function run(raw,voice=false){
 if(busy){sayStatus("Wait for the current Quad response.");return;}
 const cmd=route(raw);receipt.textContent="";
 switch(cmd.action){
 case "home":go("home");respond("Back to the front page.",voice);break;
 case "latest":go("latest");respond("Live desk open.",voice);break;
 case "read":respond(latest(),true);go("latest");break;
 case "stop":synth?.cancel();if(listening)recognition?.abort();sayStatus("Stopped.");respond("Audio stopped.");break;
 case "play":go("missions");respond("Constitution challenge. "+$("quiz-question").textContent,voice);break;
 case "case":go("headline-case");respond("Case file open.",voice);break;
 case "subjects":go("subjects");respond("Subjects open.",voice);break;
 case "crew":go("characters");respond("Meet the crew.",voice);break;
 case "audit":$("clear").click();$("search").value="machine watch";$("search").dispatchEvent(new Event("input",{bubbles:true}));go("subjects");respond("Machine Watch: inspect the public self-audit.",voice);break;
 case "refresh":$("refresh").click();respond("Refreshing the public ledger.",voice);break;
 case "clear":$("clear").click();go("editions");respond("All editions.",voice);break;
 case "next":{const b=$("quiz-next");if(b.disabled){respond("Answer the current clue first.",voice);break}b.click();respond($("quiz-question").textContent,voice);break;}
 case "restart":$("quiz-reset").click();go("missions");respond($("quiz-question").textContent,voice);break;
 case "answer":{const b=$("quiz-choices").querySelectorAll("button")[cmd.index];if(!b||b.disabled){respond("There is no available answer at that position.",voice);break}b.click();respond($("quiz-feedback").textContent||"Answer recorded.",voice);break}
 case "search":$("search").value=cmd.value;$("search").dispatchEvent(new Event("input",{bubbles:true}));go("subjects");respond("Searching the public editions for "+cmd.value+".",false,false);if(voice)speak("Search loaded.");break;
 case "draft":$("ask-input").value=cmd.value;$("make-case").click();go("ask");respond("Your private, on-page investigation checklist is ready. It was not submitted or published.",voice);break;
 case "engine":await askEngine(cmd.preset,voice);break;
 case "dial-decades":case "dial-annual":case "dial-quarterly":case "dial-monthly":case "dial-weekly":case "dial-daily":case "dial-hourly":go("government-dial");respond(setDial(cmd.action.slice(5)),voice);break;
 case "comms-past":case "comms-now":case "comms-future":go("comms");respond(showEra(cmd.action.slice(6)),voice);break;
 case "comms-inspector-content":case "comms-inspector-metadata":case "comms-legal-content":case "comms-legal-metadata":go("comms");respond(showCell(cmd.action.slice(6)),voice);break;
 case "comms-answer":respond(answerComms(cmd.index),voice);break;
 case "help":respond("Try: latest update, read latest, play, answer one, next clue, machine audit, search Congress, question Why do laws change, comms past, inspector metadata, comms answer one, or ask machine channels.",voice);break;
 default:respond("Command not recognized. Say help, or begin with “question” to create a private checklist.",voice);
 }
}
$("hex-form").addEventListener("submit",e=>{e.preventDefault();if(input.value.trim())void run(input.value,false)});
$("hex-presets").addEventListener("click",e=>{let b=e.target.closest("button[data-preset]");if(b)void run("ask machine "+b.dataset.preset,false)});
read.disabled=!synth||!window.SpeechSynthesisUtterance;
read.addEventListener("click",()=>speak(result.textContent||latest(),lastSpeechPublic));stop.addEventListener("click",()=>{void run("stop")});
floating.addEventListener("click",()=>{if(!Speech){go("hex64");input.focus();return}talk.click()});
if(!Speech){talk.disabled=true;floating.textContent="HEX64 · Type";sayStatus("Microphone recognition is not available in this browser. Type a command below.");}
else {
 sayStatus("Ready · tap to talk. Browser speech processing may use its provider.");
 talk.addEventListener("click",()=>{
  if(listening){try{recognition?.stop()}catch{}return}
  synth?.cancel();
  try{
   recognition=new Speech();recognition.lang="en-US";recognition.interimResults=false;recognition.continuous=false;recognition.maxAlternatives=1;
   recognition.onstart=()=>{listening=true;talk.setAttribute("aria-pressed","true");talk.textContent="Release / stop";floating.textContent="HEX64 · Stop";floating.setAttribute("aria-pressed","true");sayStatus("Listening… say one command.")};
   recognition.onresult=e=>{const words=e.results?.[0]?.[0]?.transcript||"";input.value=words.slice(0,700);sayStatus("Transcript received.");void run(words,true)};
   recognition.onerror=e=>{sayStatus("Microphone unavailable ("+e.error+"). Type a command instead.")};
   recognition.onend=()=>{listening=false;talk.setAttribute("aria-pressed","false");talk.textContent="Tap to talk";floating.textContent="HEX64 · Talk";floating.setAttribute("aria-pressed","false")};
   recognition.start();
  }catch{sayStatus("Microphone could not start. Type a command instead.")}
 })
}
