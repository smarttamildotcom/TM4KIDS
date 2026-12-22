"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { quickGames } from "@/components/sections/StorybookCity";
import { ReadToMeButton } from "@/components/audio/ReadToMeButton";
const mysteries=[
 {q:"Mia creates a new comic. Which clue is her original creative work?",choices:["Her comic","A cloud","The paper price"],answer:0,why:"A comic is an original creative work."},
 {q:"A bakery wants people to recognise its products. What could help?",choices:["A rainy day","A distinctive name and logo","A shopping bag price"],answer:1,why:"A brand name or logo can help people recognise a business."},
 {q:"An inventor makes a clever new way to keep a backpack dry. Which clue is about how it works?",choices:["The bag colour","The shop name","The new rain cover mechanism"],answer:2,why:"An invention clue is about the technical solution."},
 {q:"Three lamps look different but all light a room. What does their appearance show?",choices:["Design","Weather","Music"],answer:0,why:"Design is about a product's appearance."},
];
const inventions=[
 {q:"I have two wheels and pedals. I help you travel without a motor. What am I?",choices:["Bicycle","Toaster","Camera"],answer:0,why:"A bicycle turns pedal power into movement."},
 {q:"I keep food cold, even when the room is warm. What am I?",choices:["Umbrella","Refrigerator","Pencil"],answer:1,why:"A refrigerator moves heat away from food."},
 {q:"I help you see tiny things that your eyes cannot see clearly. What am I?",choices:["Clock","Kettle","Microscope"],answer:2,why:"A microscope magnifies tiny objects."},
];
const words=[{clue:"A name or symbol that identifies a brand",word:"LOGO",mix:"OGOL"},{clue:"A new thought or plan",word:"IDEA",mix:"EAID"},{clue:"The appearance or shape of something",word:"DESIGN",mix:"GNSIDE"},{clue:"A right that can protect a qualifying invention",word:"PATENT",mix:"TNPEAT"}];
const first=["🎨","💡","📚","🐱","🎒","⭐","🖍️","🔎","🎈"];
const second=["🎨","🔦","📚","🐱","🎒","🌙","🖍️","🔎","🎁"];
const differences=[1,5,8];

export function StorybookFun(){
 const [game,setGame]=useState(0);const [round,setRound]=useState(0);const [daily,setDaily]=useState(0);const [answer,setAnswer]=useState<number|null>(null);const [found,setFound]=useState<number[]>([]);const [word,setWord]=useState("");const [feedback,setFeedback]=useState("");const [solved,setSolved]=useState(false);
 function reset(){setAnswer(null);setFound([]);setWord("");setFeedback("");setSolved(false)}
 function selectGame(i:number){setGame(i);setRound(0);reset()}
 useEffect(()=>{const n=Number(window.location.hash.replace("#game-",""));if(n>=0&&n<4)setGame(n);setDaily(Math.floor(Date.now()/86400000)%mysteries.length)},[]);
 const quiz=game===0?mysteries[daily]:inventions[round%inventions.length];const scramble=words[round%words.length];
 function choose(i:number){setAnswer(i);if(i===quiz.answer){setSolved(true);setFeedback("Great detective work! "+quiz.why)}else setFeedback("Not quite. Look at the clue and try again.")}
 function spot(i:number){if(differences.includes(i)){const next=found.includes(i)?found:[...found,i];setFound(next);setFeedback(next.length===3?"Amazing! You found all three changes.":"Well spotted! Keep looking.");setSolved(next.length===3)}else setFeedback("That one matches. Try another tile.")}
 function checkWord(){const correct=word.trim().toUpperCase()===scramble.word;setSolved(correct);setFeedback(correct?"Excellent! You cracked the secret word.":"Almost! Rearrange the letters and try again.")}
 const instruction=game===1?"Compare the two clue boards. Tap the three changed tiles on the second board.":game===3?scramble.clue:quiz.q;
 return <main className="storybook sb-shell sb-space"><div className="sb-section-head"><div><span className="sb-eyebrow">PLAY WITH QUESTY</span><h1 className="sb-page-title">Fun Zone</h1><p>Pick a quick game. No login needed, just curiosity!</p></div><Link href="/adventures" className="sb-link">Back to adventures <ArrowRight size={17}/></Link></div>
 <div className="sb-game-grid">{quickGames.map((g,i)=><button key={g.title} className={"sb-card sb-game sb-game-picker "+(game===i?"sb-selected":"")} onClick={()=>selectGame(i)} type="button" aria-pressed={game===i}><div className="sb-game-art" style={{backgroundPosition:g.position}}/><div className="sb-district-info"><h3>{g.title}</h3><p>{g.description}</p><span className="sb-card-link">{game===i?"Playing":"Play now"} →</span></div></button>)}</div>
 <section className="sb-card sb-play" aria-label={quickGames[game].title}><div className="sb-section-head"><div><h2>{quickGames[game].title}</h2><p>{instruction}</p></div><button className="sb-btn sb-outline" onClick={reset}><RotateCcw size={16}/> Restart</button></div><ReadToMeButton text={instruction} label="Read clue to me"/>
 {(game===0||game===2)&&<div className="sb-choices">{quiz.choices.map((choice,i)=><button type="button" disabled={solved} className={answer===i?(solved?"correct":"retry"):""} key={choice} onClick={()=>choose(i)}>{choice}</button>)}</div>}
 {game===1&&<div className="sb-spot"><div><h3>Original board</h3><div className="sb-tiles">{first.map((x,i)=><span key={i}>{x}</span>)}</div></div><div><h3>Find changes · {found.length}/3</h3><div className="sb-tiles">{second.map((x,i)=><button key={i} type="button" aria-label={"Tile "+(i+1)+" "+x} className={found.includes(i)?"correct":""} onClick={()=>spot(i)}>{x}</button>)}</div></div></div>}
 {game===3&&<div className="sb-scramble"><div className="sb-letter-row">{scramble.mix.split("").map((l,i)=><span key={i}>{l}</span>)}</div><form onSubmit={e=>{e.preventDefault();checkWord()}}><label htmlFor="secret-word">Your answer</label><input id="secret-word" value={word} onChange={e=>setWord(e.target.value)} autoComplete="off" maxLength={scramble.word.length} disabled={solved}/><button className="sb-btn sb-orange" disabled={solved}>Check answer</button></form></div>}
 <p aria-live="polite" className={solved?"sb-feedback sb-success":"sb-feedback"}>{feedback}</p>{solved&&game!==0&&game!==1&&<button className="sb-btn sb-blue" onClick={()=>{setRound(r=>r+1);reset()}}>Next puzzle <ArrowRight size={17}/></button>}{solved&&game===0&&<p>Come back tomorrow for another daily mystery!</p>}</section></main>
}