const plan=[
 {name:"Échauffement",desc:"Mobilité et mouvements légers",work:150,rest:0,rounds:1,detail:"Prépare ton corps en douceur",kind:"warm"},
 {name:"Pompes",desc:"Corps gainé, poitrine vers le sol",work:40,rest:25,rounds:3,detail:"8 à 12 répétitions",kind:"push"},
 {name:"Squats",desc:"Pieds stables, genoux dans l’axe",work:40,rest:25,rounds:3,detail:"15 répétitions",kind:"squat"},
 {name:"Rowing / tractions",desc:"Tire avec le dos, contrôle le retour",work:45,rest:25,rounds:3,detail:"5 à 8 répétitions",kind:"pull"},
 {name:"Gainage",desc:"Corps aligné, ventre contracté",work:40,rest:20,rounds:2,detail:"Maintiens la position",kind:"core"},
 {name:"Retour au calme",desc:"Marche lente et respiration",work:125,rest:0,rounds:1,detail:"Relâche les épaules et respire",kind:"cool"}
];
let step=0,round=1,mode="work",left=plan[0].work,playing=false,interval=null,checks=new Set();
const $=id=>document.getElementById(id);
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
function durationTotal(){return plan.reduce((a,p)=>a+p.work*p.rounds+p.rest*Math.max(0,p.rounds-1),0)}
function elapsed(){let n=0;for(let i=0;i<step;i++)n+=plan[i].work*plan[i].rounds+plan[i].rest*Math.max(0,plan[i].rounds-1);const p=plan[step];n+=(round-1)*(p.work+p.rest)+(mode==="rest"?p.work:left===p.work?0:p.work-left);return n}
function update(){const p=plan[step],pct=Math.round(elapsed()/durationTotal()*100);$("percent").textContent=pct+"%";$("progress").style.width=pct+"%";$("completed").textContent=checks.size+" / 5 exercices cochés";$("remaining-total").textContent=fmt(Math.max(0,durationTotal()-elapsed()));$("phase").textContent=mode==="rest"?"PAUSE":playing?"EN COURS":"PRÊT";$("step").textContent=`ÉTAPE ${step+1} / ${plan.length}`;$("exercise").textContent=p.name;$("description").textContent=p.desc;$("timer").textContent=fmt(left);$("instruction").textContent=mode==="rest"?"Récupère et prépare la série suivante":p.detail;$("start").textContent=playing?"En cours":"▶ "+(elapsed()>0?"Reprendre":"Démarrer");renderList()}
function renderList(){const names=plan.slice(1,5);$("list").innerHTML=names.map((p,i)=>`<label class="item ${checks.has(i+1)?"done":""}"><input type="checkbox" data-check="${i+1}" ${checks.has(i+1)?"checked":""}><span class="item-main"><strong>${p.name}</strong><small>${p.desc}</small></span><span class="count">${checks.has(i+1)?"FAIT":p.rounds+" séries"}</span></label>`).join("");document.querySelectorAll("[data-check]").forEach(c=>c.addEventListener("change",()=>{const n=Number(c.dataset.check);c.checked?checks.add(n):checks.delete(n);update()}))}
function stop(){playing=false;if(interval)clearInterval(interval);interval=null}
function advance(){const p=plan[step];if(mode==="work"&&p.rest>0&&round<p.rounds){mode="rest";left=p.rest}else if(round<p.rounds){round++;mode="work";left=p.work}else if(step<plan.length-1){step++;round=1;mode="work";left=plan[step].work}else{stop();left=0;$("phase").textContent="TERMINÉ";$("instruction").textContent="Bravo ! Séance terminée.";if(!checks.has(1)){};update();$("phase").textContent="TERMINÉ";return}update()}
function tick(){if(left>0)left--;if(left<=0)advance();else update()}
$("start").addEventListener("click",()=>{if(step===plan.length-1&&left===0)return;if(playing)return;playing=true;interval=setInterval(tick,1000);update()});
$("skip").addEventListener("click",()=>{if(step===plan.length-1&&left===0)return;advance()});
$("reset").addEventListener("click",()=>{stop();step=0;round=1;mode="work";left=plan[0].work;checks.clear();update()});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
update();
// Course à pied : distance, durée, allure moyenne et historique local.
const runKm=document.getElementById("run-km");
const runMin=document.getElementById("run-min");
const runPace=document.getElementById("run-pace");
const runFeedback=document.getElementById("run-feedback");
const runList=document.getElementById("run-list");
let runs=[];
try{runs=JSON.parse(localStorage.getItem("lafayRuns")||"[]")}catch(e){runs=[]}
function getRunValues(){const km=Number(String(runKm.value).replace(",","."));const min=Number(runMin.value);return {km,min,valid:Number.isFinite(km)&&Number.isFinite(min)&&km>0&&min>0}}
function paceText(km,min){const pace=min/km;const whole=Math.floor(pace);const sec=Math.round((pace-whole)*60);return `${whole}:${String(sec).padStart(2,"0")} min/km`}
function updateRunPreview(){const v=getRunValues();if(v.valid){runPace.textContent=paceText(v.km,v.min);runFeedback.textContent=`Vitesse moyenne : ${(v.km/(v.min/60)).toFixed(1).replace(".",",")} km/h.`}else{runPace.textContent="— min/km";runFeedback.textContent="Renseigne une distance et un temps supérieurs à zéro."}}
function renderRuns(){if(!runs.length){runList.textContent="Aucune course enregistrée.";return}runList.innerHTML=runs.slice(0,8).map(r=>`<div class="run-entry"><span>${r.date} · ${r.km.toFixed(2).replace(".",",")} km</span><span>${r.min} min · ${r.pace}</span></div>`).join("")}
runKm.addEventListener("input",updateRunPreview);runMin.addEventListener("input",updateRunPreview);
document.getElementById("save-run").addEventListener("click",()=>{const v=getRunValues();if(!v.valid){runFeedback.textContent="Entre une distance et une durée valides avant d’enregistrer.";return}const entry={km:v.km,min:Math.round(v.min),pace:paceText(v.km,v.min),date:new Date().toLocaleDateString("fr-FR")};runs.unshift(entry);runs=runs.slice(0,50);try{localStorage.setItem("lafayRuns",JSON.stringify(runs))}catch(e){}renderRuns();runFeedback.textContent="Course enregistrée ! Bien joué.";runKm.value="";runMin.value="";runPace.textContent="— min/km"});
renderRuns();
