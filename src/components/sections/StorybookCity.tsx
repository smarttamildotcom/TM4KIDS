"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Map, Play, Sparkles } from "lucide-react";
import { useExperience } from "@/lib/experience/ExperienceProvider";
import { useGame } from "@/lib/gamification/GameProvider";
import { useAuth } from "@/lib/auth/AuthProvider";
import { journeyChapters, worlds } from "@/lib/worlds";
import { adventureContent } from "@/lib/adventures/adventure-content";
import { questyArt } from "@/lib/questy-art";

export const districts = [
  { name:"Creator Park", icon:"🌳", color:"#3b925f", position:"0% 13%", description:"Discover the creator in you." },
  { name:"Brand Street", icon:"🏪", color:"#db792b", position:"49% 13%", description:"Explore names, logos and brands." },
  { name:"Inventor Lab", icon:"💡", color:"#2176c5", position:"100% 12%", description:"Think like an inventor." },
  { name:"Creator Studio & Design", icon:"🎨", color:"#9360ba", position:"100% 75%", description:"Celebrate art and design." },
  { name:"Idea City HQ", icon:"🏆", color:"#bd8a25", position:"43% 100%", description:"Become a Master IP Detective." },
];
export const quickGames = [
  { title:"Daily Mystery", description:"A fresh detective clue each day.", position:"0% 0%" },
  { title:"Guess the Invention", description:"25 puzzles about everyday inventions.", position:"0% 100%" },
  { title:"Word Scramble", description:"25 secret idea words to unscramble.", position:"100% 100%" },
];
const points = [[13,36],[21,39],[29,37],[39,33],[47,35],[55,35],[63,34],[72,35],[81,36],[90,37],[95,53],[89,68],[78,73],[58,84],[44,85]];

export function StorybookHome() {
  const {t,locale} = useExperience();
  const portraitRef = useRef<HTMLDivElement>(null);
  const [greet, setGreet] = useState(false);
  useEffect(() => {
    const node = portraitRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") { setGreet(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setGreet(true); observer.disconnect(); }
    }, { threshold: .25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div className="storybook">
    <section className="sb-shell sb-hero">
      <div className="sb-hero-copy idea-enter"><span className="sb-eyebrow"><Sparkles size={17}/> LITTLE IP DETECTIVES</span>
        <h1>{locale==="en"?<>Big Ideas.<br/><em style={{whiteSpace:"nowrap"}}>Little Detectives.</em></>:<>{t.heading} <em>{t.headingAccent}</em></>}</h1>
        <p>{locale==="en"?"Join Questy on 15 exciting adventures, solve mysteries and discover the magic behind everyday ideas.":t.intro}</p>
        <div className="sb-actions"><Link href="/worlds/1" className="sb-btn sb-orange"><Play size={18}/> {locale==="en"?"Let’s Begin!":"Start Adventure"}</Link><Link href="/adventures" className="sb-btn sb-outline"><Map size={18}/> Explore Idea City</Link></div>
        <div className="sb-free"><Check size={17}/> All 15 adventures are free to explore!</div>
      </div>
      <div className="sb-hero-image"><Image src="/storybook/hero.webp" alt="Questy welcomes you to Idea City, with gardens, shops and an inventor laboratory" fill priority sizes="(min-width: 900px) 58vw, 100vw" className="object-cover cine-home-camera"/><div aria-hidden="true" className="cine-home-sunlight"/><div className="cine-hero-stars" aria-hidden="true"><Sparkles className="cine-hero-star cine-hero-star-one"/><Sparkles className="cine-hero-star cine-hero-star-two"/><Sparkles className="cine-hero-star cine-hero-star-three"/></div><div className="sb-hero-caption">Let's find your first clue! ✨</div></div>
    </section>
    <section id="meet-questy" className="sb-shell sb-space">
      <div className="sb-meet-questy">
        <div ref={portraitRef} className={`sb-meet-portrait cine-questy-portrait ${greet?"cine-questy-welcome":""}`}><span aria-hidden="true" className="cine-questy-halo"/><Image src={questyArt.detective} alt="Questy, the orange kitten detective with a blue cap and magnifying glass" width={300} height={340} sizes="(max-width: 760px) 180px, 250px" className="cine-questy-character"/><span aria-hidden="true" className="cine-questy-sparkle cine-questy-sparkle-one"><Sparkles /></span><span aria-hidden="true" className="cine-questy-sparkle cine-questy-sparkle-two"><Sparkles /></span></div>
        <div className="sb-meet-copy"><h2>Meow! I’m Questy.</h2><p>I'm your little IP detective and your guide to Idea City! I love discovering clever inventions, colourful creations and the stories behind our favourite brands.</p><p>Come with me on 15 exciting adventures. We’ll solve mysteries, find clues, and learn why our ideas — and other people’s ideas — are worth respecting.</p><span className="sb-meet-promise">🔎 Be curious. Create bravely. Respect every idea.</span></div>
      </div>
    </section>
    <section id="journey" className="sb-shell sb-space">
      <div className="sb-section-head"><div><span className="sb-eyebrow">YOUR ADVENTURE MAP</span><h2>Explore 5 amazing districts</h2><p>15 adventures. One curious detective. Every clue counts.</p></div><Link href="/adventures" className="sb-link">View the full map <ArrowRight size={17}/></Link></div>
      <div className="sb-district-grid">{districts.map((d,i)=><Link className="sb-district sb-card" href={"/adventures#district-"+(i+1)} key={d.name}><div className="sb-district-art" style={{backgroundPosition:d.position}}/><div className="sb-district-info"><span className="sb-district-num" style={{background:d.color}}>{d.icon}</span><h3>{d.name}</h3><p>{d.description}</p><span style={{color:d.color}} className="sb-card-link">{journeyChapters[i].worldIds.length} adventures <ArrowRight size={15}/></span></div></Link>)}</div>
    </section>
    <section className="sb-shell sb-space"><div className="sb-section-head"><div><span className="sb-eyebrow">A LITTLE PLAY, A LOT OF DISCOVERY</span><h2>Take a brain break!</h2><p>Quick games to play anytime.</p></div><Link href="/fun-zone" className="sb-link">Visit Fun Zone <ArrowRight size={17}/></Link></div><div className="sb-game-grid sb-quick-games">{quickGames.map((g,i)=><Link href={"/fun-zone#game-"+i} className="sb-card sb-game" key={g.title}><div className="sb-game-art" style={{backgroundPosition:g.position}}/><div className="sb-district-info"><h3>{g.title}</h3><p>{g.description}</p><span className="sb-card-link">Play now <Play size={14}/></span></div></Link>)}</div></section>
    <section className="sb-shell sb-space sb-home-bottom"><div className="sb-banner"><Image src={questyArt.reading} alt="Questy reading" width={128} height={160} className="h-28 w-auto object-contain"/><div><h2>Discover more in the Book Corner</h2><p>Enjoy books, activities and creative ideas with Questy.</p><Link className="sb-btn sb-blue" href="/books">Explore books <ArrowRight size={17}/></Link></div></div><div className="sb-banner"><div><h2>Welcome, grown-ups!</h2><p>See how IP2Kids helps children create, invent and respect ideas.</p><Link className="sb-btn sb-outline" href="/parents-educators">Parents & Educators <ArrowRight size={17}/></Link></div></div></section>
  </div>;
}

export function StorybookMap() {
  const [district,setDistrict] = useState(0);
  const {player} = useGame(); const {user} = useAuth();
  const completed = user ? player.completedWorldIds : [];
  useEffect(()=>{const read=()=>{const n=Number(window.location.hash.replace("#district-",""));if(n>=1&&n<=5)setDistrict(n-1)};read();window.addEventListener("hashchange",read);return()=>window.removeEventListener("hashchange",read)},[]);
  const selected=districts[district];const chapter=journeyChapters[district];
  return <main className="storybook sb-shell sb-space">
    <div className="sb-section-head"><div><span className="sb-eyebrow">QUESTY'S IDEA ADVENTURES</span><h1 className="sb-page-title">Explore Idea City</h1><p>Choose a district or tap a numbered adventure on the map.</p></div><span className="sb-pill">⭐ {completed.length} / 15 completed</span></div>
    <div className="sb-map-layout">
      <aside className="sb-card sb-map-sidebar" aria-label="Selected district"><span className="sb-eyebrow" style={{color:selected.color}}>DISTRICT {district+1} OF 5</span><h2>{selected.icon} {selected.name}</h2><p>{selected.description}</p><div className="sb-world-list">{chapter.worldIds.map(id=>{const w=worlds.find(x=>x.id===id)!;const a=adventureContent.find(x=>x.id===id);return <Link key={id} href={"/worlds/"+id} className="sb-world-row"><span className="sb-world-number" style={{background:selected.color}}>{completed.includes(id)?"✓":id}</span><div><strong>{a?.title??w.name}</strong><small>{completed.includes(id)?"Completed · Replay":w.time+" · Free"}</small></div><ArrowRight size={17}/></Link>})}</div></aside>
      <div className="sb-map-art"><Image src="/storybook/map.webp" alt="Illustrated Idea City map with Creator Park, Brand Street, Inventor Lab, Creator Studio and Detective HQ" fill priority sizes="(min-width: 900px) 65vw, 100vw" className="object-contain"/>{points.map(([x,y],i)=>{const id=i+1;const di=journeyChapters.findIndex(c=>c.worldIds.includes(id));return <Link href={"/worlds/"+id} key={id} title={adventureContent.find(a=>a.id===id)?.title} aria-label={"Adventure "+id+": "+(adventureContent.find(a=>a.id===id)?.title??worlds[i].name)} className={"sb-map-node "+(di===district?"sb-node-active":"")} style={{left:x+"%",top:y+"%",background:districts[di].color}}>{completed.includes(id)?"✓":id}</Link>})}</div>
    </div>
    <div className="sb-map-tabs" aria-label="Districts">{districts.map((d,i)=><button type="button" aria-pressed={district===i} onClick={()=>setDistrict(i)} key={d.name} style={{borderColor:district===i?d.color:undefined}}><span>{d.icon}</span><strong>{d.name}</strong><small>{journeyChapters[i].worldIds.length} adventures</small></button>)}</div>
    <p className="sb-map-tip">💡 All 15 adventures are free. Sign in to save your progress and badges.</p>
  </main>;
}
