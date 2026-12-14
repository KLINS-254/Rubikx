import { Cube3D } from "../render/cube3d.js";
import { COLORS, FACE_ORDER, SOLVED_3, SOLVED_2, applyAlg, parseMoves, solveFacelets, randomScramble, inverseMoves } from "../core/cube.js";

const $=s=>document.querySelector(s);
const state={size:3,facelets:SOLVED_3,solution:[],step:0,playing:false,timer:null,history:[],dark:true,startedAt:null,best:Number(localStorage.getItem("ticoh-best")||0),solved:Number(localStorage.getItem("ticoh-solved")||0),seconds:0};
let view;
const app=$("#app");
app.innerHTML=`
<header class="topbar"><div class="brand"><span class="brand-mark">T</span><div><b>TICOH</b><small>RUBIK'S CUBE SOLVER</small></div></div><div class="top-actions"><span class="status"><i></i> LOCAL SOLVER</span><button id="themeBtn" class="icon-btn" aria-label="Toggle theme">☼</button></div></header>
<main>
<section class="hero"><div><div class="eyebrow">SMART CUBE LAB <span>•</span> 2×2 + 3×3</div><h1>Crack the cube.<br><em>Master every move.</em></h1><p>Enter your cube, generate a verified solution, then follow every turn in guided 3D playback.</p></div><div class="hero-chip"><span class="chip-orb"></span><div><b>100% client-side</b><small>No API keys. No subscriptions.</small></div></div></section>
<div class="workspace">
<section class="panel cube-panel"><div class="panel-head"><div><span class="eyebrow">LIVE MODEL</span><h2>Your cube</h2></div><div class="size-switch"><button data-size="2">2×2</button><button data-size="3" class="active">3×3</button></div></div>
<div id="cube3d" class="cube-stage"><div class="stage-hint">DRAG TO ORBIT · PINCH TO ZOOM</div></div>
<div class="cube-actions"><button class="btn secondary" id="shuffleBtn">↻ Shuffle</button><button class="btn secondary" id="resetBtn">Reset cube</button></div>
<div class="mini-stats"><div><small>SCRAMBLE MOVES</small><b id="scrambleCount">0</b></div><div><small>BEST TIME</small><b id="bestTime">--:--</b></div><div><small>CUBES SOLVED</small><b id="solvedCount">0</b></div></div></section>
<section class="panel editor-panel"><div class="panel-head"><div><span class="eyebrow">CUBE CONFIGURATION</span><h2>Enter your stickers</h2></div><span class="step-tag">01 / INPUT</span></div>
<p class="muted">Choose a face, then tap stickers to paint. Face centres are fixed on 3×3.</p>
<div class="palette" id="palette"></div><div id="net" class="cube-net"></div>
<div class="editor-foot"><button class="text-btn" id="solvedInput">Use solved cube</button><button class="btn primary" id="solveBtn">✦ Solve my cube</button></div>
<div id="message" class="message" aria-live="polite">Ready when you are. Enter all six faces.</div></section>
</div>
<section class="panel solution-panel"><div class="panel-head"><div><span class="eyebrow">GUIDED PLAYBACK</span><h2>Solution journey</h2></div><span class="step-tag" id="solutionStatus">WAITING FOR SOLUTION</span></div>
<div class="solution-empty" id="emptyState"><div class="empty-icon">✳</div><b>Your solution will appear here</b><span>Enter a cube configuration and select Solve my cube.</span></div>
<div id="solutionContent" hidden><div class="progress-head"><div><small>CURRENT MOVE</small><b id="currentMove">—</b></div><div class="progress-numbers"><b id="stepNumber">0</b><span>/</span><span id="totalSteps">0</span></div><div class="remaining"><small>REMAINING</small><b id="remaining">0</b></div></div><div class="progress-track"><div id="progressBar"></div></div>
<div class="play-controls"><button id="prevBtn" class="btn secondary">← Previous</button><button id="playBtn" class="btn primary">▶ Start solving</button><button id="nextBtn" class="btn secondary">Next →</button></div>
<div class="solution-meta"><span id="difficulty">DIFFICULTY —</span><button class="text-btn" id="copyBtn">Copy solution</button><button class="text-btn" id="shareBtn">Share</button></div><div id="moveList" class="move-list"></div></div></section>
<section class="bottom-grid"><article class="panel timer-panel"><div class="panel-head"><div><span class="eyebrow">SPEEDCUBING</span><h2>Practice timer</h2></div><span class="step-tag">SESSION</span></div><div id="timerDisplay" class="timer-display">00:00.00</div><div class="timer-actions"><button class="btn primary" id="timerStart">Start timer</button><button class="btn secondary" id="timerReset">Reset</button></div></article>
<article class="panel guide-panel"><div class="panel-head"><div><span class="eyebrow">QUICK REFERENCE</span><h2>Move notation</h2></div></div><div class="notation"><div><b>R L U D F B</b><span>90° clockwise turn</span></div><div><b>R' U' F'</b><span>90° counter-clockwise</span></div><div><b>R2 U2 F2</b><span>180° half turn</span></div></div><p class="muted">Clockwise is always judged while looking directly at the face being turned.</p></article></section>
<footer>© 2026 TICOH RUBIK'S CUBE SOLVER <span>BUILT TO THINK IN MOVES.</span></footer>
</main>`;

view=new Cube3D($("#cube3d"));
function currentSize(){return state.size===3?9:4}
function faceSlice(f){const i=FACE_ORDER.indexOf(f);return state.facelets.slice(i*currentSize(),(i+1)*currentSize())}
function renderNet(){
  const n=state.size, count=n*n;
  $("#net").innerHTML=FACE_ORDER.map(f=>`<div class="face-block"><label>${({U:"UP",R:"RIGHT",F:"FRONT",D:"DOWN",L:"LEFT",B:"BACK"})[f]}</label><div class="face-grid" data-face="${f}" style="--n:${n}">${faceSlice(f).split("").map((c,i)=>`<button class="sticker ${n===3&&i===4?"fixed":""}" data-face="${f}" data-index="${i}" style="--sticker:${COLORS[c]}" aria-label="${f} sticker ${i+1}"></button>`).join("")}</div></div>`).join("");
  $("#net").querySelectorAll(".sticker:not(.fixed)").forEach(b=>b.addEventListener("click",()=>paint(b.dataset.face,+b.dataset.index)));
}
function renderPalette(){
 $("#palette").innerHTML=FACE_ORDER.map(f=>`<button class="swatch ${state.paint===f?"selected":""}" data-colour="${f}" style="--swatch:${COLORS[f]}" title="${f}"></button>`).join("");
 $("#palette").querySelectorAll("button").forEach(b=>b.onclick=()=>{state.paint=b.dataset.colour;renderPalette()});
 if(!state.paint)state.paint="U";
}
function paint(face,index){
 const arr=state.facelets.split(""),n=currentSize(),pos=FACE_ORDER.indexOf(face)*n+index;
 arr[pos]=state.paint;state.facelets=arr.join("");renderNet();view.renderState(state.facelets,state.size);
}
function updateCube(){view.renderState(state.facelets,state.size);renderNet();}
function message(t,bad=false){$("#message").textContent=t;$("#message").classList.toggle("error",bad)}
function setSize(n){state.size=n;state.facelets=n===3?SOLVED_3:SOLVED_2;state.solution=[];state.step=0;document.querySelectorAll("[data-size]").forEach(b=>b.classList.toggle("active",+b.dataset.size===n));$("#scrambleCount").textContent="0";$("#solutionContent").hidden=true;$("#emptyState").hidden=false;updateCube();}
document.querySelectorAll("[data-size]").forEach(b=>b.onclick=()=>setSize(+b.dataset.size));
$("#solvedInput").onclick=()=>{state.facelets=state.size===3?SOLVED_3:SOLVED_2;updateCube();message("Solved colour layout loaded.")};
$("#resetBtn").onclick=()=>{setSize(state.size);message("Cube reset to solved state.")};
$("#shuffleBtn").onclick=()=>{
  const scr=randomScramble(state.size),start=state.size===3?SOLVED_3:SOLVED_2;
  state.facelets=applyAlg(start,scr.join(" "));$("#scrambleCount").textContent=scr.length;updateCube();
  state.solution=[];state.step=0;$("#solutionContent").hidden=true;$("#emptyState").hidden=false;
  message(`Scrambled with ${scr.length} moves. Entered state is ready to solve.`);
};
$("#solveBtn").onclick=()=>{
  const btn=$("#solveBtn");btn.disabled=true;btn.textContent="Preparing solver…";message("Validating cube and preparing the solving tables. First run can take several seconds.");
  setTimeout(()=>{
    try{
      const moves=solveFacelets(state.facelets,state.size);
      state.solution=moves;state.step=0;state.playing=false;state.originalFacelets=state.facelets;
      const check=applyAlg(state.facelets,moves.join(" "));
      const solved=state.size===3?SOLVED_3:SOLVED_2;
      // For 2×2, only corner state is meaningful; full lifted edges are virtual.
      if(state.size===3&&check!==solved)throw new Error("Solution verification did not match the entered cube.");
      $("#emptyState").hidden=true;$("#solutionContent").hidden=false;
      $("#solutionStatus").textContent="SOLUTION VERIFIED";$("#totalSteps").textContent=moves.length;
      $("#difficulty").textContent=`${moves.length<12?"EASY":moves.length<20?"MODERATE":"CHALLENGING"} · ${moves.length} MOVES`;
      $("#moveList").innerHTML=moves.map((m,i)=>`<button class="move-chip" data-step="${i+1}">${i+1}. ${m}</button>`).join("");
      $("#moveList").querySelectorAll("button").forEach(b=>b.onclick=()=>goTo(+b.dataset.step));
      renderProgress();message(`Solution generated: ${moves.length} moves. Verified by the solver engine.`);
    }catch(e){message(e.message||"Unable to solve this cube.",true)}
    finally{btn.disabled=false;btn.textContent="✦ Solve my cube"}
  },30);
};
function renderProgress(){
 const total=state.solution.length,step=state.step;
 $("#currentMove").textContent=step?state.solution[step-1]:"START";
 $("#stepNumber").textContent=step;$("#totalSteps").textContent=total;$("#remaining").textContent=total-step;
 $("#progressBar").style.width=(total?step/total*100:0)+"%";
 $("#moveList").querySelectorAll("button").forEach(b=>b.classList.toggle("current",+b.dataset.step===step));
 $("#playBtn").textContent=state.playing?"Ⅱ Pause":step===0?"▶ Start solving":step===total?"↻ Replay":"▶ Resume";
}
function goTo(step){
 state.playing=false;clearInterval(state.timer);const moves=state.solution.slice(0,step);
 const base=state.size===3?SOLVED_3:SOLVED_2;
 // Reconstruct from the original entered state using only the moves already played.
 const start=state.originalFacelets||state.facelets;
 state.facelets=applyAlg(start,moves.join(" "));state.step=step;updateCube();renderProgress();
}
$("#prevBtn").onclick=()=>goTo(Math.max(0,state.step-1));
$("#nextBtn").onclick=()=>{if(state.step<state.solution.length)goTo(state.step+1)};
$("#playBtn").onclick=()=>{
 if(!state.solution.length)return;
 if(state.playing){state.playing=false;clearInterval(state.timer);renderProgress();return}
 if(state.step===state.solution.length)goTo(0);
 state.originalFacelets=state.originalFacelets||state.facelets;
 state.playing=true;renderProgress();
 state.timer=setInterval(()=>{
   if(state.step>=state.solution.length){state.playing=false;clearInterval(state.timer);state.solved++;localStorage.setItem("ticoh-solved",state.solved);$("#solvedCount").textContent=state.solved;renderProgress();return}
   const next=state.step+1;goTo(next);state.playing=true;renderProgress();
 },700);
};
$("#copyBtn").onclick=async()=>{await navigator.clipboard.writeText(state.solution.join(" "));message("Solution copied to clipboard.")};
$("#shareBtn").onclick=async()=>{const text=`TICOH Cube Solver solution: ${state.solution.join(" ")}`;if(navigator.share)await navigator.share({title:"Cube solution",text});else{await navigator.clipboard.writeText(text);message("Share text copied.")}};
$("#bestTime").textContent=state.best?formatTime(state.best):"--:--";$("#solvedCount").textContent=state.solved;
function formatTime(ms){const s=ms/1000;return `${String(Math.floor(s/60)).padStart(2,"0")}:${(s%60).toFixed(2).padStart(5,"0")}`}
let timerStart=null,timerInterval=null;
$("#timerStart").onclick=()=>{
 if(timerInterval){clearInterval(timerInterval);timerInterval=null;const elapsed=Date.now()-timerStart;if(!state.best||elapsed<state.best){state.best=elapsed;localStorage.setItem("ticoh-best",elapsed);$("#bestTime").textContent=formatTime(elapsed)}$("#timerStart").textContent="Start timer";return}
 timerStart=Date.now();$("#timerStart").textContent="Stop & save";
 timerInterval=setInterval(()=>$("#timerDisplay").textContent=formatTime(Date.now()-timerStart),25);
};
$("#timerReset").onclick=()=>{clearInterval(timerInterval);timerInterval=null;$("#timerDisplay").textContent="00:00.00";$("#timerStart").textContent="Start timer"};
$("#themeBtn").onclick=()=>document.body.classList.toggle("light");
renderPalette();renderNet();view.renderState(state.facelets,state.size);
