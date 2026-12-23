// One-off preview-only asset generation. Do not merge this script into production.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const stories = [{"id":9,"paragraphs":["The Copycat Gadget","Ben's block collector now works well. He is excited to show it at the Idea Festival.","Before the festival ends, another stall displays a machine that appears to use the same unusual mechanism. Ben is surprised.","Inventors sometimes explore patent protection for new inventions. A patent is not automatic, so real inventors usually ask an expert for help.","A patent is not a magic sticker for every idea. For now, remember that patents are connected with some inventions."]},{"id":10,"paragraphs":["What Makes It Special?","Questy receives three cards: ‘a flying backpack’, a detailed new buckle mechanism, and a picture of an ordinary existing spoon.","Saying ‘I wish backpacks could fly’ is a starting idea, but inventors need to work out how a solution actually works.","Ben looks at books and existing products with an adult. Some ideas already exist, while one part of his solution seems different.","Inventors ask: What problem am I solving? How does my solution work? What already exists? What is different about my idea?"]},{"id":11,"paragraphs":["A New Look","Questy shows three fictional desk lamps. All provide light, but each has a very different shape, surface pattern and visual style.","The children describe curved arms, geometric shades and decorative patterns. Questy asks them to focus on how the products look rather than how the electricity works.","The special appearance of some products can be protected by design rights. This adventure is about what we can see: shape, pattern and overall look.","One product can contain different I P clues. How it works may connect with inventions; how it looks may connect with design; its name may connect with trademarks."]},{"id":12,"paragraphs":["Design Detectives","Questy invites the children to design a backpack for Idea City. The bag must carry books, but its appearance is up to the designer.","Mia chooses a cloud-shaped pocket, Ben chooses angular panels, and Sam uses a repeating comet pattern. All three bags do the same basic job but look different.","A fourth bag appears that copies almost every visible feature of Mia's design. Questy asks the children to compare the overall appearances.","Questy encourages everyone to make their own visual choices instead of copying another person's finished design. Same job, different look - show your imagination!"]},{"id":13,"paragraphs":["I P All Around Us","Questy opens a fictional smart story lamp. It has a brand name, a distinctive outer shape, a new light-control mechanism and illustrated stories in its app.","Questy places four clue cards beside it: BRAND NAME, PRODUCT LOOK, TECHNICAL MECHANISM and ILLUSTRATED STORY.","The children connect brand name with trademarks, product appearance with design, technical invention with patents, and creative illustrations with copyright.","I P is not one single right. Different parts of the same product can raise different I P questions."]},{"id":14,"paragraphs":["Real-Life Challenges","Questy receives four messages from Idea City: a copied drawing, two similar shop signs, a new water-saving gadget and a copied chair appearance.","Questy says, ‘First identify the type of problem. We are not judges. We are learning which I P questions to ask.’","The children sort the messages into copyright, trademark, patent and design folders.","Our game helps us spot the first I P clue. Real problems can be more complicated, so adults may need expert help."]},{"id":15,"paragraphs":["The Big Idea Festival","Idea City hosts its biggest festival. There are stories, drawings, fictional brands, inventions and product designs everywhere. Questy says, ‘You have seen all these clues before!’","Visit Creator Corner, Brand Street, Inventor Lab, Design District and Book Corner. Each station contains one playful I P mystery.","Rather than asking for legal definitions, Questy asks you to notice what kind of creation or sign you are looking at and what question you would ask first.","Questy says, ‘Be curious. Create your own things. Give creators credit. Build original brands. Invent solutions. Design boldly. And keep reading.’"]}];
const expectedBranch = 'preview-coral-9-15-generation';
if(process.env.VERCEL_ENV!=='preview' || process.env.VERCEL_GIT_COMMIT_REF!==expectedBranch) throw Error('Generation is restricted to the isolated review branch.');
const token = process.env.VERCEL_OIDC_TOKEN;
if(!token) throw Error('Vercel OIDC authentication unavailable. No requests made.');
const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
const billable=stories.flatMap(w=>w.paragraphs).join('').length*0.00003;
if(billable>.20) throw Error('Estimated cost exceeds one-time limit.');
const credit = await fetch('https://ai-gateway.vercel.sh/v1/credits',{headers,signal:AbortSignal.timeout(15000)});
if(!credit.ok) throw Error('Credit check unavailable (HTTP '+credit.status+'). No speech requested.');
const creditData=await credit.json();
const balance=Number(creditData.balance);
if(!Number.isFinite(balance) || balance<billable+.03) throw Error('Insufficient existing AI Gateway credit. No speech requested.');
console.log('Existing credits sufficient for estimated one-time cost USD '+billable.toFixed(3)+'.');
const table1=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,0];
const table2=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0];
function frames(b) {
 let pos=0, frames=[], duration=0;
 if(b.subarray(0,3).toString()==='ID3'){
  const size=(b[6]<<21)|(b[7]<<14)|(b[8]<<7)|b[9]; pos=10+size+((b[5]&16)?10:0);
 }
 while(pos+4<=b.length){
  if(b.subarray(pos,pos+3).toString()==='TAG' && b.length-pos===128) break;
  const h=b.readUInt32BE(pos);
  if((h>>>21)!==0x7ff) throw Error('Invalid MPEG frame offset '+pos);
  const version=(h>>>19)&3, layer=(h>>>17)&3, br=(h>>>12)&15, sr=(h>>>10)&3, pad=(h>>>9)&1;
  if(version===1||layer!==1||!br||br===15||sr===3)throw Error('Unsupported MPEG frame');
  const rate=[44100,48000,32000][sr]/(version===3?1:version===2?2:4);
  const n=Math.floor((version===3?144000:72000)*(version===3?table1:table2)[br]/rate)+pad;
  if(n<24||pos+n>b.length)throw Error('Truncated MPEG frame');
  const frame=b.subarray(pos,pos+n);
  const mode=(h>>>6)&3; const side=version===3?(mode===3?17:32):(mode===3?9:17);
  const xoff=4+(((h>>>16)&1)?0:2)+side;
  const tag=frame.subarray(xoff,xoff+4).toString();
  if(!(frames.length===0&&(tag==='Xing'||tag==='Info'||frame.subarray(36,40).toString()==='VBRI'))){
    frames.push(frame);duration+=(version===3?1152:576)/rate;
  }
  pos+=n;
 }
 if(!frames.length||duration<.25)throw Error('No valid speech frames');
 return {bytes:Buffer.concat(frames),duration};
}
async function speech(text){
 const res=await fetch('https://ai-gateway.vercel.sh/v4/ai/speech-model',{
  method:'POST',headers:{...headers,'ai-gateway-protocol-version':'0.0.1','ai-speech-model-specification-version':'4','ai-model-id':'openai/tts-1-hd'},
  body:JSON.stringify({text,voice:'coral',outputFormat:'mp3',speed:.9}),signal:AbortSignal.timeout(60000)
 });
 if(!res.ok) { const data=await res.json().catch(()=>({})); throw Error('Coral request failed: HTTP '+res.status+' '+(data?.error?.type??'unknown')); }
 const data=await res.json();
 if(typeof data.audio!=='string')throw Error('Gateway returned no audio');
 return frames(Buffer.from(data.audio,'base64'));
}
const map=JSON.parse(await readFile('src/lib/narration-recordings.json','utf8'));
const dir='public/audio/narration/coral'; const out='public/coral-review-export'; await mkdir(dir,{recursive:true});await mkdir(out,{recursive:true});
const manifest={};
for(const story of stories){
 const parts=[];const marks=[];let seconds=0;
 for(let i=0;i<story.paragraphs.length;i++){
  const piece=await speech(story.paragraphs[i]);parts.push(piece.bytes);
  const start=seconds;seconds+=piece.duration;marks.push({start:+start.toFixed(3),end:+seconds.toFixed(3),paragraph:i});
 }
 const combined=Buffer.concat(parts);
 if(seconds<15||seconds>100)throw Error('Unexpected speech duration for adventure '+story.id);
 const id=story.id;const recording={src:'/audio/narration/coral/w'+id+'.mp3',signature:story.paragraphs.join(' '),voice:'coral',marks};
 if(map['w'+id+'-passage'].signature!==recording.signature)throw Error('Story signature changed.');
 map['w'+id+'-passage']=recording;
 await writeFile(dir+'/w'+id+'.mp3',combined);
 const base64=combined.toString('base64');const chunks=base64.match(/.{1,60000}/g);for(let i=0;i<chunks.length;i++)await writeFile(out+'/w'+id+'-'+i+'.json',JSON.stringify({data:chunks[i]}));
 manifest[id]={recording,chunks:chunks.length,bytes:combined.length,sha256:createHash('sha256').update(combined).digest('hex')};
 console.log('Completed Coral adventure '+id+'; '+seconds.toFixed(2)+' seconds; '+combined.length+' bytes.');
}
await writeFile('src/lib/narration-recordings.json',JSON.stringify(map));
await writeFile(out+'/manifest.json',JSON.stringify(manifest));
console.log('All seven Coral passages generated, timing markers validated, and preview assets exported.');
