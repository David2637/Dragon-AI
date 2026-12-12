const $=s=>document.querySelector(s);
const messages=$("#messages"),welcome=$("#welcome"),prompt=$("#prompt"),historyList=$("#history");
let chats=[],activeChat=[],recognition=null;
let wakeDetector=null,wakeAudioCtx=null,wakeMicStream=null,wakeWorklet=null,wakeBusy=false,wakeModulePromise=null;

function addMessage(role,text){
  const wrap=document.createElement("div");wrap.className="message "+role;
  if(role==="assistant"){const img=document.createElement("img");img.src="./dragon.svg";img.className="avatar";img.alt="Dragon";wrap.append(img)}
  const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=text;wrap.append(bubble);messages.append(wrap);welcome.hidden=true;return wrap;
}
function refreshHistory(){historyList.replaceChildren();chats.forEach(chat=>{const b=document.createElement("button");b.className="history-item"+(chat===activeChat?" active":"");b.textContent=chat[0]?.text.slice(0,32)||"New chat";b.onclick=()=>{activeChat=chat;renderChat();refreshHistory();$("#sidebar").classList.remove("open")};historyList.append(b)})}
function renderChat(){messages.replaceChildren();welcome.hidden=activeChat.length>0;activeChat.forEach(m=>addMessage(m.role,m.text))}
function saveChat(){if(!chats.includes(activeChat))chats.unshift(activeChat);refreshHistory()}
async function send(text){
  text=text.trim();if(!text)return;
  let accessCode=sessionStorage.getItem("dragon-access-code");
  if(!accessCode){
    accessCode=window.prompt("Enter your Dragon AI access code (the value you set as DRAGON_ACCESS_CODE in Vercel):");
    if(!accessCode)return;
    accessCode=accessCode.trim();
    sessionStorage.setItem("dragon-access-code",accessCode);
  }
  const history=activeChat.slice(-20).map(m=>({role:m.role,content:m.text}));
  addMessage("user",text);activeChat.push({role:"user",text});saveChat();
  prompt.value="";prompt.style.height="auto";
  const waiting=addMessage("assistant","Dragon is thinking…");
  const bubble=waiting.querySelector(".bubble");
  $("#send-button").disabled=true;
  try{
    const response=await fetch("/api/chat",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-dragon-access-code":accessCode},
      body:JSON.stringify({messages:[...history,{role:"user",content:text}]})
    });
    const data=await response.json().catch(()=>({}));
    if(response.status===401){sessionStorage.removeItem("dragon-access-code");throw new Error("That access code wasn't accepted. Send your message again and enter the correct code.");}
    if(!response.ok)throw new Error(data.error||"Dragon couldn't reach its AI service. Please try again.");
    const answer=String(data.reply||"").trim()||"I didn't receive a text reply. Please try again.";
    bubble.textContent=answer;activeChat.push({role:"assistant",text:answer});saveChat();
  }catch(error){
    bubble.textContent=error.message||"Something went wrong. Please try again.";
  }finally{$("#send-button").disabled=false;prompt.focus()}
}
$("#chat-form").addEventListener("submit",e=>{e.preventDefault();send(prompt.value)});
prompt.addEventListener("input",()=>{prompt.style.height="auto";prompt.style.height=Math.min(prompt.scrollHeight,150)+"px"});
prompt.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#chat-form").requestSubmit()}});
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>{prompt.value=b.textContent;prompt.focus()}));
$("#new-chat").onclick=()=>{activeChat=[];messages.replaceChildren();welcome.hidden=false;saveChat();$("#sidebar").classList.remove("open")};
$("#theme-button").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("dragon-theme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("dragon-theme")==="light")document.body.classList.add("light");
$("#menu-button").onclick=()=>$("#sidebar").classList.toggle("open");

function startVoiceCapture(fromWakeWord=false){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){setWakeStatus(fromWakeWord?"Dragon detected. Speech recognition isn't supported here — use the microphone button in a supported browser.":"Voice input isn't supported in this browser. Try a recent version of Chrome or Safari.");return}
  if(recognition){recognition.stop();recognition=null;return}
  recognition=new SR();recognition.lang=navigator.language||"en-GB";recognition.interimResults=false;
  recognition.onresult=e=>{const spoken=e.results?.[0]?.[0]?.transcript||"";if(spoken){prompt.value+=(prompt.value?" ":"")+spoken;prompt.focus()}};
  recognition.onerror=()=>{if(fromWakeWord)setWakeStatus("Dragon detected, but I couldn't hear your command. Try again.");else addMessage("assistant","I couldn't hear that. Please try again.")};
  recognition.onend=()=>{recognition=null;if(fromWakeWord)setWakeStatus("Dragon detected. Tap Start listening to enable the wake word again.")};
  try{recognition.start()}catch(e){recognition=null;setWakeStatus("Couldn't start speech recognition: "+e.message)}
}
$("#voice-button").onclick=()=>startVoiceCapture(false);

function setWakeStatus(text){const el=$("#wake-status");if(el)el.textContent=text}
async function stopWakeWord(updateStatus=true){
  if(wakeWorklet){wakeWorklet.port.onmessage=null;wakeWorklet.disconnect();wakeWorklet=null}
  if(wakeMicStream){wakeMicStream.getTracks().forEach(track=>track.stop());wakeMicStream=null}
  if(wakeAudioCtx){const ctx=wakeAudioCtx;wakeAudioCtx=null;try{await ctx.close()}catch{}}
  wakeDetector?.reset();wakeBusy=false;
  $("#start-wake").disabled=!wakeDetector;
  $("#stop-wake").disabled=true;
  if(updateStatus)setWakeStatus(wakeDetector?'Dragon detector ready. Listening is off.':'Model not loaded.');
}
async function handleWakeDetected(){
  setWakeStatus('Dragon detected — opening voice input…');
  await stopWakeWord(false);
  startVoiceCapture(true);
}
async function loadDragonModel(fileList){
  const files=Array.from(fileList||[]);
  const onnx=files.find(f=>f.name.toLowerCase().endsWith(".onnx"));
  const json=files.find(f=>f.name.toLowerCase().endsWith(".json"));
  if(!onnx||!json){setWakeStatus("Choose both the Dragon .onnx model and its matching wake.json file.");return}
  if(!window.ort){setWakeStatus("ONNX Runtime did not load. Check your internet connection and refresh.");return}
  setWakeStatus("Loading the local Dragon model…");
  try{
    if(wakeAudioCtx)await stopWakeWord(false);
    const meta=JSON.parse(await json.text());
    if(String(meta.phrase||"").trim().toLowerCase()!=="dragon")throw new Error('This model is for "'+(meta.phrase||"an unknown phrase")+'", not the exact wake word "Dragon".');
    if(!wakeModulePromise)wakeModulePromise=import("./wakeword.js");
    const {WakeWordDetector}=await wakeModulePromise;
    const bytes=new Uint8Array(await onnx.arrayBuffer());
    const session=await window.ort.InferenceSession.create(bytes,{executionProviders:["wasm"]});
    wakeDetector=new WakeWordDetector(session,meta);
    $("#start-wake").disabled=false;
    setWakeStatus('Dragon model loaded. Press "Start listening" to enable foreground wake-word detection.');
  }catch(error){wakeDetector=null;$("#start-wake").disabled=true;setWakeStatus("Could not load Dragon model: "+error.message)}
}
$("#wake-model-files").addEventListener("change",e=>loadDragonModel(e.target.files));
async function startWakeWord(){
  if(!wakeDetector)return;
  if(!navigator.mediaDevices?.getUserMedia){setWakeStatus("Microphone access is unavailable. Use HTTPS in a supported browser.");return}
  $("#start-wake").disabled=true;setWakeStatus("Requesting microphone permission…");
  try{
    wakeMicStream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    wakeAudioCtx=new AudioContext();
    if(wakeAudioCtx.state==="suspended")await wakeAudioCtx.resume();
    await wakeAudioCtx.audioWorklet.addModule("./audio-worklet.js");
    const source=wakeAudioCtx.createMediaStreamSource(wakeMicStream);
    wakeWorklet=new AudioWorkletNode(wakeAudioCtx,"wake-word-capture");
    wakeWorklet.port.onmessage=async event=>{
      if(wakeBusy||!wakeDetector)return;
      wakeBusy=true;
      try{const result=await wakeDetector.step(new Float32Array(event.data));if(result.triggered)await handleWakeDetected()}
      catch(error){setWakeStatus("Wake-word processing error: "+error.message);await stopWakeWord(false)}
      finally{wakeBusy=false}
    };
    source.connect(wakeWorklet);
    $("#stop-wake").disabled=false;setWakeStatus('Listening locally for "Dragon". Standby audio is not uploaded.');
  }catch(error){
    await stopWakeWord(false);
    setWakeStatus("Could not start wake-word listening: "+error.message);
  }
}
$("#start-wake").addEventListener("click",startWakeWord);
$("#stop-wake").addEventListener("click",()=>stopWakeWord(true));

// Load the trained Dragon model shipped with the site automatically.
// The upload control remains available for testing a different matching pair.
async function loadBundledDragonModel(){
  try{
    const [modelResponse,metaResponse]=await Promise.all([
      fetch("./models/dragon/wake.onnx",{cache:"no-store"}),
      fetch("./models/dragon/wake.json",{cache:"no-store"})
    ]);
    if(!modelResponse.ok||!metaResponse.ok){
      setWakeStatus("Dragon model is not published yet. The model-training workflow must finish first.");
      return;
    }
    await loadDragonModel([
      {name:"wake.onnx",arrayBuffer:()=>modelResponse.arrayBuffer()},
      {name:"wake.json",text:()=>metaResponse.text()}
    ]);
  }catch(error){
    setWakeStatus("Could not load the bundled Dragon model: "+error.message);
  }
}

document.addEventListener("visibilitychange",()=>{if(document.hidden&&wakeAudioCtx)stopWakeWord(true)});
window.addEventListener("pagehide",()=>{if(wakeAudioCtx)stopWakeWord(false)});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
loadBundledDragonModel();
