"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { playSoundEffect } from "@/lib/audio";
import { quickGames } from "@/components/sections/StorybookCity";
const mysteries=[
 {q:"Mia creates a new comic. Which clue is her original creative work?",choices:["Her comic","A cloud","The paper price"],answer:0,why:"A comic is an original creative work."},
 {q:"A bakery wants people to recognise its products. What could help?",choices:["A rainy day","A distinctive name and logo","A shopping bag price"],answer:1,why:"A brand name or logo can help people recognise a business."},
 {q:"An inventor makes a clever new way to keep a backpack dry. Which clue is about how it works?",choices:["The bag colour","The shop name","The new rain cover mechanism"],answer:2,why:"An invention clue is about the technical solution."},
 {q:"Three lamps look different but all light a room. What does their appearance show?",choices:["Design","Weather","Music"],answer:0,why:"Design is about a product's appearance."},
];
const inventions=[
  {
    "q": "I have two wheels and pedals. I help you travel without a motor. What am I?",
    "choices": [
      "Bicycle",
      "Toaster",
      "Camera"
    ],
    "answer": 0,
    "why": "A bicycle turns pedal power into movement."
  },
  {
    "q": "I keep food cold, even when the room is warm. What am I?",
    "choices": [
      "Umbrella",
      "Refrigerator",
      "Pencil"
    ],
    "answer": 1,
    "why": "A refrigerator moves heat away from food."
  },
  {
    "q": "I help you see tiny things your eyes cannot see clearly.",
    "choices": [
      "Clock",
      "Kettle",
      "Microscope"
    ],
    "answer": 2,
    "why": "A microscope magnifies tiny objects."
  },
  {
    "q": "I let you talk to someone far away using your voice.",
    "choices": [
      "Telephone",
      "Ruler",
      "Scissors"
    ],
    "answer": 0,
    "why": "A telephone carries your voice over a distance."
  },
  {
    "q": "I turn sunlight into electricity on a roof.",
    "choices": [
      "Bookcase",
      "Solar panel",
      "Doorbell"
    ],
    "answer": 1,
    "why": "A solar panel converts sunlight into electricity."
  },
  {
    "q": "I have keys and a screen to help you write, calculate and learn.",
    "choices": [
      "Spoon",
      "Helmet",
      "Computer"
    ],
    "answer": 2,
    "why": "A computer processes information."
  },
  {
    "q": "I make dark rooms bright when electricity flows through me.",
    "choices": [
      "Light bulb",
      "Compass",
      "Guitar"
    ],
    "answer": 0,
    "why": "A light bulb changes electrical energy into light."
  },
  {
    "q": "I use a spinning blade to move air and help you feel cooler.",
    "choices": [
      "Flashlight",
      "Electric fan",
      "Stapler"
    ],
    "answer": 1,
    "why": "A fan moves air around you."
  },
  {
    "q": "I use a needle and thread to join pieces of cloth quickly.",
    "choices": [
      "Thermometer",
      "Binoculars",
      "Sewing machine"
    ],
    "answer": 2,
    "why": "A sewing machine stitches fabric together."
  },
  {
    "q": "I let you take a picture and keep a moment forever.",
    "choices": [
      "Camera",
      "Washing machine",
      "Scale"
    ],
    "answer": 0,
    "why": "A camera captures light to create an image."
  },
  {
    "q": "I have a needle that points north, helping you find your way.",
    "choices": [
      "Calculator",
      "Compass",
      "Mug"
    ],
    "answer": 1,
    "why": "A compass helps you find directions."
  },
  {
    "q": "I use lenses to help you see distant stars and planets.",
    "choices": [
      "Microwave",
      "Keyboard",
      "Telescope"
    ],
    "answer": 2,
    "why": "A telescope gathers light from distant objects."
  },
  {
    "q": "I clean clothes using water, detergent and a rotating drum.",
    "choices": [
      "Washing machine",
      "Toaster",
      "Printer"
    ],
    "answer": 0,
    "why": "A washing machine tumbles clothes to clean them."
  },
  {
    "q": "I have two blades joined in the middle and help you cut paper.",
    "choices": [
      "Magnifying glass",
      "Scissors",
      "Radio"
    ],
    "answer": 1,
    "why": "Scissors use two blades to cut."
  },
  {
    "q": "I measure how hot or cold something is.",
    "choices": [
      "Measuring tape",
      "Clock",
      "Thermometer"
    ],
    "answer": 2,
    "why": "A thermometer measures temperature."
  },
  {
    "q": "I heat bread slices until they become crisp.",
    "choices": [
      "Toaster",
      "Vacuum cleaner",
      "Radio"
    ],
    "answer": 0,
    "why": "A toaster uses heat to brown bread."
  },
  {
    "q": "I use suction to gather dust from the floor.",
    "choices": [
      "Telephone",
      "Vacuum cleaner",
      "Desk lamp"
    ],
    "answer": 1,
    "why": "A vacuum cleaner draws in air and dust."
  },
  {
    "q": "I let you hear music and news sent through the air.",
    "choices": [
      "Pencil",
      "Bicycle",
      "Radio"
    ],
    "answer": 2,
    "why": "A radio receives signals and turns them into sound."
  },
  {
    "q": "I carry people up and down between floors without stairs.",
    "choices": [
      "Lift",
      "Skateboard",
      "Broom"
    ],
    "answer": 0,
    "why": "A lift moves people vertically between floors."
  },
  {
    "q": "I use a rotating propeller above me and can rise straight into the air.",
    "choices": [
      "Train",
      "Helicopter",
      "Sailboat"
    ],
    "answer": 1,
    "why": "A helicopter's rotor produces lift."
  },
  {
    "q": "I print words and pictures from a computer onto paper.",
    "choices": [
      "Refrigerator",
      "Calculator",
      "Printer"
    ],
    "answer": 2,
    "why": "A printer puts digital information on paper."
  },
  {
    "q": "I help you see in the dark and can be carried in your hand.",
    "choices": [
      "Torch",
      "Alarm clock",
      "Umbrella"
    ],
    "answer": 0,
    "why": "A torch provides portable light."
  },
  {
    "q": "I let you listen to sound privately, one speaker over each ear.",
    "choices": [
      "Binoculars",
      "Headphones",
      "Gloves"
    ],
    "answer": 1,
    "why": "Headphones play sound close to your ears."
  },
  {
    "q": "I use a spring and metal legs to fasten sheets of paper together.",
    "choices": [
      "Paintbrush",
      "Compass",
      "Stapler"
    ],
    "answer": 2,
    "why": "A stapler pushes a small metal staple through paper."
  },
  {
    "q": "I turn wind into useful electricity with tall spinning blades.",
    "choices": [
      "Wind turbine",
      "Bicycle pump",
      "Water bottle"
    ],
    "answer": 0,
    "why": "A wind turbine uses moving air to generate electricity."
  }
];
const words=[
  {
    "clue": "A symbol that helps people recognise a brand",
    "word": "LOGO",
    "mix": "OGOL"
  },
  {
    "clue": "A new thought or plan",
    "word": "IDEA",
    "mix": "EAID"
  },
  {
    "clue": "The appearance or shape of something",
    "word": "DESIGN",
    "mix": "GNSIDE"
  },
  {
    "clue": "A right that can protect a qualifying invention",
    "word": "PATENT",
    "mix": "TNPEAT"
  },
  {
    "clue": "A person who makes an original work",
    "word": "CREATOR",
    "mix": "TROCARE"
  },
  {
    "clue": "Something new that solves a problem",
    "word": "INVENTION",
    "mix": "VNEINOTIN"
  },
  {
    "clue": "A name or identity that helps people recognise a product",
    "word": "BRAND",
    "mix": "DNARB"
  },
  {
    "clue": "A right that can protect original creative works",
    "word": "COPYRIGHT",
    "mix": "RYCOPHTIG"
  },
  {
    "clue": "A distinctive sign that identifies a business's goods or services",
    "word": "TRADEMARK",
    "mix": "KRAMEDART"
  },
  {
    "clue": "A rough drawing made before the final artwork",
    "word": "SKETCH",
    "mix": "CHETKS"
  },
  {
    "clue": "A short memorable phrase used by a business",
    "word": "SLOGAN",
    "mix": "GONALS"
  },
  {
    "clue": "An original picture made with pencils or colours",
    "word": "DRAWING",
    "mix": "WINGDAR"
  },
  {
    "clue": "A person who creates a new solution",
    "word": "INVENTOR",
    "mix": "TORNEVIN"
  },
  {
    "clue": "A tool detectives use to examine tiny details",
    "word": "LENS",
    "mix": "NSLE"
  },
  {
    "clue": "A story told with pictures in panels",
    "word": "COMIC",
    "mix": "MOCIC"
  },
  {
    "clue": "A person who writes a book",
    "word": "AUTHOR",
    "mix": "THROAU"
  },
  {
    "clue": "Something that helps a detective solve a mystery",
    "word": "CLUE",
    "mix": "LEUC"
  },
  {
    "clue": "To make something new yourself",
    "word": "CREATE",
    "mix": "ETACRE"
  },
  {
    "clue": "Giving recognition to the person who made something",
    "word": "CREDIT",
    "mix": "TIDERC"
  },
  {
    "clue": "A model made to test a new invention",
    "word": "PROTOTYPE",
    "mix": "TYPEPROOT"
  },
  {
    "clue": "A repeated decoration on an object",
    "word": "PATTERN",
    "mix": "TERPNAT"
  },
  {
    "clue": "A container or wrapping that protects a product",
    "word": "PACKAGE",
    "mix": "KAGECAP"
  },
  {
    "clue": "A written or spoken tale",
    "word": "STORY",
    "mix": "YROTS"
  },
  {
    "clue": "Something that helps keep an idea or work safe",
    "word": "PROTECT",
    "mix": "TECPROT"
  },
  {
    "clue": "Using your own imagination instead of copying",
    "word": "ORIGINAL",
    "mix": "GINALORI"
  }
];

export function StorybookFun(){
 const [game,setGame]=useState(0);const [round,setRound]=useState(0);const [daily,setDaily]=useState(0);const [answer,setAnswer]=useState<number|null>(null);const [word,setWord]=useState("");const [feedback,setFeedback]=useState("");const [solved,setSolved]=useState(false);
 function reset(){setAnswer(null);setWord("");setFeedback("");setSolved(false)}
 function selectGame(i:number){setGame(i);setRound(0);reset()}
 useEffect(()=>{const n=Number(window.location.hash.replace("#game-",""));if(Number.isInteger(n)&&n>=0&&n<quickGames.length)setGame(n);setDaily(Math.floor(Date.now()/86400000)%mysteries.length)},[]);
 const count=game===1?inventions.length:words.length;
 const quiz=game===0?mysteries[daily]:inventions[Math.min(round,inventions.length-1)];const scramble=words[Math.min(round,words.length-1)];
 const complete=game!==0&&solved&&round===count-1;
 function restart(){setRound(0);reset()}
 function choose(i:number){if(solved)return;playSoundEffect(i===quiz.answer?"correct":"retry");setAnswer(i);if(i===quiz.answer){setSolved(true);setFeedback("Great detective work! "+quiz.why)}else setFeedback("Not quite. Look at the clue and try again.")}
 function checkWord(){if(solved)return;const correct=word.trim().toUpperCase()===scramble.word;playSoundEffect(correct?"correct":"retry");setSolved(correct);setFeedback(correct?"Excellent! You cracked the secret word.":"Almost! Rearrange the letters and try again.")}
 const instruction=game===2?scramble.clue:quiz.q;
 return <main className="storybook sb-shell sb-space"><div className="sb-section-head"><div><span className="sb-eyebrow">PLAY WITH QUESTY</span><h1 className="sb-page-title">Fun Zone</h1><p>Pick a quick game. No login needed, just curiosity!</p></div><Link href="/adventures" className="sb-link">Back to adventures <ArrowRight size={17}/></Link></div>
 <div className="sb-game-grid sb-quick-games">{quickGames.map((g,i)=><button key={g.title} className={"sb-card sb-game sb-game-picker "+(game===i?"sb-selected":"")} onClick={()=>selectGame(i)} type="button" aria-pressed={game===i}><div className="sb-game-art" style={{backgroundPosition:g.position}}/><div className="sb-district-info"><h3>{g.title}</h3><p>{g.description}</p><span className="sb-card-link">{game===i?"Playing":"Play now"} →</span></div></button>)}</div>
 <section className="sb-card sb-play" aria-label={quickGames[game].title}>{game!==0&&<div className="mb-4 flex flex-wrap items-center gap-3 text-sm font-bold text-blue-900"><span>Puzzle {round+1} of {count}</span><progress className="h-2 min-w-24 flex-1 accent-detective-blue-600" max={count} value={round+(solved?1:0)} aria-label="Puzzles completed"/><span>{round+(solved?1:0)} solved</span></div>}<div className="sb-section-head"><div><h2>{quickGames[game].title}</h2><p>{instruction}</p></div><button className="sb-btn sb-outline" onClick={restart}><RotateCcw size={16}/> Restart</button></div>
 {(game===0||game===1)&&<div className="sb-choices">{quiz.choices.map((choice,i)=><button type="button" disabled={solved} className={answer===i?(solved?"correct":"retry"):""} key={choice} onClick={()=>choose(i)}>{choice}</button>)}</div>}
 {game===2&&<div className="sb-scramble"><div className="sb-letter-row">{scramble.mix.split("").map((l,i)=><span key={i}>{l}</span>)}</div><form onSubmit={e=>{e.preventDefault();checkWord()}}><label htmlFor="secret-word">Your answer</label><input id="secret-word" value={word} onChange={e=>setWord(e.target.value)} autoComplete="off" maxLength={scramble.word.length} disabled={solved}/><button className="sb-btn sb-orange" disabled={solved}>Check answer</button></form></div>}
 <p aria-live="polite" className={solved?"sb-feedback sb-success":"sb-feedback"}>{feedback}</p>{solved&&game!==0&&!complete&&<button className="sb-btn sb-blue" onClick={()=>{setRound(r=>Math.min(r+1,count-1));reset()}}>Next puzzle <ArrowRight size={17}/></button>}{complete&&<div className="mt-4 rounded-2xl border-2 border-yellow-300 bg-yellow-50 p-4 text-center"><span className="text-3xl">🏆</span><h3 className="mt-2 font-display text-xl font-black text-blue-950">All {count} puzzles solved!</h3><p className="mt-1 mb-3 text-sm text-blue-800">Amazing detective work!</p><button type="button" className="sb-btn sb-orange" onClick={restart}><RotateCcw size={16}/> Play again</button></div>}{solved&&game===0&&<p>Come back tomorrow for another daily mystery!</p>}</section></main>
}