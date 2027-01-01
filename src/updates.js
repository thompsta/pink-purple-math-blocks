// No background reloads. Download updates in the background and only activate on
// an explicit parent action, after the app confirms that progress is saved.
export function createUpdates({
  serviceWorker, onChange=()=>{}, beforeApply=()=>"", canReload=()=>true,
  reload=()=>{}, now=Date.now, schedule=setTimeout, cancel=clearTimeout
}={}){
  let phase=serviceWorker?"idle":"unsupported",message="",registration=null,startPromise=null;
  let waiting=null,applying=false,activationRequested=false,reloadReady=false,controller=serviceWorker?.controller||null,timer=null,lastCheck=-Infinity,checking=false;
  const seen=new WeakSet();
  const state=()=>({phase,message});
  const set=(next,detail="")=>{phase=next;message=detail;onChange(state());};
  const clearTimer=()=>{if(timer!==null){cancel(timer);timer=null;}};
  const ready=(worker)=>{
    if(!worker||!serviceWorker.controller||worker.state==="redundant")return false;
    waiting=worker;if(!applying&&!reloadReady)set("waiting");return true;
  };
  function observe(worker){
    if(!worker||seen.has(worker))return;
    seen.add(worker);
    const changed=()=>{
      if(worker.state==="installing"&&serviceWorker.controller&&!applying&&!reloadReady)set("downloading");
      if(worker.state==="installed")ready(registration?.waiting||worker);
      if(worker.state==="activated"&&!serviceWorker.controller&&!applying&&!reloadReady)set("idle");
      if(worker.state==="redundant"&&!applying&&!reloadReady){
        if(waiting===worker)waiting=null;
        set("error","The update could not be downloaded. Try again when online.");
      }
    };
    worker.addEventListener("statechange",changed);changed();
  }
  function inspect(){
    if(reloadReady||applying)return true;
    if(registration?.waiting&&ready(registration.waiting))return true;
    if(waiting?.state==="installed"&&ready(waiting))return true;
    if(registration?.installing){observe(registration.installing);return true;}
    return false;
  }
  async function start(){
    if(!serviceWorker)return false;
    if(registration)return true;
    if(startPromise)return startPromise;
    startPromise=(async()=>{
      try{
        registration=await serviceWorker.register("./sw.js",{updateViaCache:"none"});
        registration.addEventListener("updatefound",()=>observe(registration.installing));
        inspect();return true;
      }catch{set("error","Could not connect to the update service. Try again when online.");return false;}
      finally{startPromise=null;}
    })();
    return startPromise;
  }
  async function check({automatic=false}={}){
    if(!serviceWorker||applying||checking||reloadReady)return;
    if(automatic&&now()-lastCheck<60000)return;
    checking=true;lastCheck=now();
    try{
      if(!await start())return;
      if(inspect()&&phase==="waiting")return;
      if(phase!=="downloading")set("checking");
      await registration.update();
      if(!inspect()&&phase!=="error")set("current");
    }catch{
      if(!inspect())set("error","Could not check for updates. Connect to the internet and try again.");
    }finally{checking=false;}
  }
  function safelyReload(){
    if(!canReload()){set("reload-ready","Finish this activity, then apply the update from parent settings.");return false;}
    const blocker=beforeApply();if(blocker){set("reload-ready",blocker);return false;}
    set("applying");reload();return true;
  }
  function controllerChanged(){
    const next=serviceWorker.controller,previous=controller;
    controller=next;
    if(!next||next===previous)return;
    // First installation is not a release update.
    if(!previous&&!activationRequested){if(phase==="checking"||phase==="downloading")set("idle");return;}
    clearTimer();waiting=null;reloadReady=true;applying=false;
    if(activationRequested){activationRequested=false;safelyReload();}
    else set("reload-ready");
  }
  serviceWorker?.addEventListener("controllerchange",controllerChanged);
  function apply(){
    if(!serviceWorker||applying||!(phase==="waiting"||phase==="reload-ready"))return false;
    if(!canReload())return false;
    if(reloadReady)return safelyReload();
    const blocker=beforeApply();
    if(blocker){set("waiting",blocker);return false;}
    const worker=registration?.waiting||waiting;
    if(!worker||worker.state!=="installed"){set("error","The update is no longer ready. Check again online.");return false;}
    applying=true;activationRequested=true;set("applying");
    try{
      worker.postMessage({type:"ACTIVATE_UPDATE"});
      timer=schedule(()=>{
        timer=null;applying=false;activationRequested=false;
        // Never force a reload after a timed-out request. Late activation can
        // still be applied manually when the current activity is finished.
        if(registration?.waiting||waiting?.state==="installed")set("waiting","Update is taking longer than expected. Try again, or close and reopen the app.");
        else set("error","Update is taking longer than expected. Close and reopen the app when ready.");
      },15000);
      return true;
    }catch{
      applying=false;activationRequested=false;clearTimer();
      set("waiting","Could not activate the update. Try again or reopen the app.");return false;
    }
  }
  return {state,start,check,apply};
}

const status={
  idle:"Check for a newer version when online.",
  unsupported:"Updates are unavailable in this browser context.",
  checking:"Checking for updates…",
  downloading:"Downloading the new version…",
  current:"No newer version found.",
  waiting:"An update is available!",
  applying:"Installing update…",
  "reload-ready":"An update is ready to open.",
  error:"Unable to check for updates."
};
const escape=value=>String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
export function updatePanel(state,release,notice=false){
  const {phase,message}=state,offer=["waiting","reload-ready","applying"].includes(phase);
  if(notice&&!offer)return "";
  const busy=["checking","downloading","applying"].includes(phase);
  const check=!notice&&!offer?`<button class="secondary" data-action="update-check" ${busy||phase==="unsupported"?"disabled":""}>Check for updates</button>`:"";
  const apply=offer?`<button class="secondary" data-action="update-apply" ${phase==="applying"?"disabled":""}>${phase==="applying"?"Installing…":"Update now"}</button>`:"";
  return `<section class="app-update-panel ${notice?"update-notice":""}">
    ${notice?"":`<h2>App information</h2><p><strong>Version ${escape(release.version)}</strong> · ${escape(release.title)}</p><p class="update-note">Build date: ${escape(release.date)}</p>`}
    <p class="update-status" role="status" aria-live="polite">${escape(status[phase]||status.idle)}${message?" "+escape(message):""}</p>
    ${check}${apply}
    ${offer?`<p class="update-note">Saved progress and settings stay on this device.</p>`:""}
  </section>`;
}
