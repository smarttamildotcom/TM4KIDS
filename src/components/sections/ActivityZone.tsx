"use client";
import { useEffect, useState } from "react";
import { Check, PawPrint, Sparkles } from "lucide-react";
import { memoryPictureLabels } from "@/lib/memory-pictures";
import { playSoundEffect } from "@/lib/audio";
import { stopAllNarration } from "@/lib/narration";
import { ArtworkGame } from "./ArtworkGame";
import type { World } from "@/lib/worlds";

const btn="min-h-12 rounded-xl border-2 border-sky-200 bg-white p-3 font-bold text-sky-900 hover:bg-sky-50 focus-visible:ring-2 focus-visible:ring-sky-600 disabled:opacity-60";
function shuffle<T,>(a:T[]):T[]{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
const instructions = { Matching: "Choose a clue, then tap its matching answer.", Memory: "Reveal two cards. Try to find matching pairs.", Jigsaw: "Choose a puzzle piece and put it in the matching spot.", Colouring: "Choose a colour and tap an area of the picture to paint it." };
const modes=["Matching","Memory","Jigsaw","Colouring"] as const;
type Mode=typeof modes[number];
export function ActivityZone({world}:{world:World}){
 const [mode,setMode]=useState<Mode|null>(null);
 const [round,setRound]=useState(0);
 return <section className="mt-8 rounded-[2rem] border-2 border-sky-200 bg-sky-50 p-4 sm:p-7" aria-label="Activity Zone">
 <h2 className="text-2xl font-bold text-sky-900">Free Activities</h2><p className="my-2 text-sky-900">Play, practise and create! Replay any game without changing your Adventure score.</p>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{modes.map(m=><button key={m} className={btn+(mode===m?" ring-2 ring-orange-500":"")} aria-pressed={mode===m} onClick={()=>{stopAllNarration();setMode(m);setRound(r=>r+1);}}>{m}</button>)}</div>
 {mode&&<div className="mt-4 rounded-2xl bg-white p-3 sm:p-5"><p className="mb-3 text-sm font-semibold text-sky-900">{instructions[mode]}</p><button className={btn} onClick={()=>{stopAllNarration();setRound(r=>r+1);}}>Restart {mode}</button><div key={world.id+":"+mode+":"+round} className="mt-4">{mode==="Matching"?<Matching world={world}/>:mode==="Memory"?<Memory world={world}/>:<ArtworkGame id={world.id} mode={mode}/>}</div></div>}
 </section>;
}
function Matching({world}:{world:World}){
 const pairs=world.mcqs.slice(0,3).map(q=>({q:q.question,a:q.options[q.answerIndex]}));
 const [order]=useState(()=>shuffle(pairs.map((_,i)=>i)));
 const [selected,setSelected]=useState<number|null>(null);
 const [done,setDone]=useState<number[]>([]);
 const [feedback,setFeedback]=useState("Choose a clue, then its matching answer.");
 return <><p role="status" className="mb-3 font-bold">{done.length===pairs.length?"Great detective work! All matched.":feedback}</p><div className="grid grid-cols-2 gap-3"><div className="grid gap-2">{pairs.map((p,i)=><button key={i} className={btn+(selected===i?" ring-2 ring-orange-500":"")} disabled={done.includes(i)} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{p.q}{done.includes(i)?" ✓":""}</button>)}</div><div className="grid gap-2">{order.map(i=><button key={i} className={btn} disabled={done.includes(i)||selected===null} onClick={()=>{playSoundEffect(selected===i?"correct":"retry");if(selected===i){setDone(d=>[...d,i]);setSelected(null);setFeedback("Correct match!");}else setFeedback("Try another match.");}}>{pairs[i].a}</button>)}</div></div></>;
}
function Memory({world}:{world:World}){
 const labels=memoryPictureLabels[world.id] ?? memoryPictureLabels[1];
 const sheet=Math.floor((world.id-1)/3)+1;
 const row=(world.id-1)%3;
 const atlas=`/images/memory/atlas-${sheet}.webp`;
 const [cards]=useState(()=>shuffle([0,1,2,3,0,1,2,3]));
 const [open,setOpen]=useState<number[]>([]);
 const [done,setDone]=useState<number[]>([]);
 const [moves,setMoves]=useState(0);
 const [message,setMessage]=useState("Find the four matching picture pairs!");
 const complete=done.length===8;
 useEffect(()=>{
  if(open.length!==2)return;
  const timer=window.setTimeout(()=>setOpen([]),1000);
  return ()=>window.clearTimeout(timer);
 },[open]);
 function reveal(i:number){
  if(done.includes(i)||open.includes(i)||open.length===2)return;
  if(open.length===0){setOpen([i]);setMessage("Find the matching picture.");return;}
  setMoves(m=>m+1);
  const first=open[0];
  playSoundEffect(cards[first]===cards[i]?"correct":"retry");
  if(cards[first]===cards[i]){
   setDone(d=>[...d,first,i]);setOpen([]);setMessage("Great match!");
  }else{setOpen([first,i]);setMessage("Not quite — try again!");}
 }
 return <div className="space-y-3">
  <div className="flex flex-wrap items-center justify-between gap-2">
   <p className="font-bold text-sky-900">Moves: {moves}</p>
   <p className="font-bold text-sky-900">Pairs: {done.length/2}/4</p>
  </div>
  <progress aria-label="Matching pairs found" max={4} value={done.length/2} className="h-2.5 w-full overflow-hidden rounded-full accent-emerald-500"/>
  <p role="status" aria-live="polite" className={`rounded-xl px-3 py-2 text-center text-sm font-semibold ${complete?"bg-yellow-100 text-amber-900":"bg-sky-50 text-sky-900"}`}>{complete?"Amazing! You found all four picture pairs!":message}</p>
  <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4">
   {cards.map((c,i)=>{
    const matched=done.includes(i),revealed=matched||open.includes(i);
    return <button key={i} type="button" onClick={()=>reveal(i)} disabled={matched||open.includes(i)||open.length===2} aria-label={revealed?`${labels[c]}${matched?", matched":""}`:`Reveal card ${i+1}`} aria-pressed={revealed} className={`relative aspect-square min-w-0 overflow-hidden rounded-2xl border-[3px] shadow-sm outline-none transition-[transform,box-shadow,border-color] duration-300 focus-visible:ring-4 focus-visible:ring-orange-400 motion-safe:active:scale-95 ${matched?"border-amber-400 shadow-[0_0_0_2px_#fef3c7]":revealed?"border-sky-400":"border-sky-300 hover:border-sky-500 hover:shadow-md"}`}>
     <div aria-hidden="true" className={`absolute inset-0 bg-no-repeat transition-[opacity,transform] duration-300 motion-reduce:transition-none ${revealed?"scale-100 opacity-100":"scale-95 opacity-0"}`} style={{backgroundImage:`url(${atlas})`,backgroundSize:"400% 300%",backgroundPosition:`${c*100/3}% ${row*50}%`}} />
     <div aria-hidden="true" className={`absolute inset-0 grid place-items-center bg-gradient-to-br from-sky-100 via-white to-amber-50 transition-opacity duration-300 motion-reduce:transition-none ${revealed?"pointer-events-none opacity-0":"opacity-100"}`}><PawPrint className="h-[37%] w-[37%] text-sky-600/70" strokeWidth={1.6}/></div>
     {matched&&<><span className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-amber-400 text-white shadow-md"><Check className="h-5 w-5" strokeWidth={3}/></span><Sparkles aria-hidden="true" className="absolute bottom-2 left-2 h-7 w-7 text-amber-500 drop-shadow-md motion-safe:animate-pulse"/></>}
    </button>;
   })}
  </div>
 </div>;
}
