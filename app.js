const poemInput=document.getElementById('poem');
const preview=document.getElementById('previewPoem');
const previewHeading=document.getElementById('previewHeading');
const artwork=document.getElementById('artwork');
const signature=document.getElementById('signature');
const charCount=document.getElementById('charCount');
const fontSize=document.getElementById('fontSize');
const fontOutput=document.getElementById('fontOutput');
const alignment=document.getElementById('alignment');
const showSignature=document.getElementById('showSignature');
const savedList=document.getElementById('savedList');
const backgroundChoice=document.getElementById('backgroundChoice');
const backgroundReason=document.getElementById('backgroundReason');
const themes=['floral','nature','night','rain','sunrise','parchment'];
let currentTheme='parchment';
let saveTimer;

function parsePoem(value){
  const lines=value.replace(/\r/g,'').split('\n');
  const first=lines.findIndex(x=>x.trim());
  if(first<0)return {heading:'Your poem heading',body:''};
  const heading=lines[first].trim();
  let rest=lines.slice(first+1);
  while(rest.length && !rest[0].trim())rest.shift();
  return {heading,body:rest.join('\n').trim()};
}
function detectTheme(text){
  const t=text.toLowerCase();
  const has=words=>words.some(w=>t.includes(w));
  if(has(['चाँद','चांद','रात','तारे','सितारे','moon','night','stars','आसमान','ख्वाब']))return ['night','A moonlit background was selected for the dreamy/night-time words.'];
  if(has(['बारिश','बरसात','बूंद','बूँद','आँसू','आंसू','rain','बारिशों','भीग']))return ['rain','A soft rainy background was selected to match the mood.'];
  if(has(['फूल','गुलाब','खुशबू','मोहब्बत','प्यार','दिल','प्रेम','इश्क','इश्क़','love','rose','फिज़ा','फिजा']))return ['floral','A floral background was selected for the romantic words.'];
  if(has(['सूरज','सुबह','सवेरा','उम्मीद','नई शुरुआत','किरण','sunrise','hope','रोशनी']))return ['sunrise','A warm sunrise background was selected for the hopeful words.'];
  if(has(['पेड़','पत्ते','नदी','पहाड़','धरती','प्रकृति','हवा','हरियाली','nature','river','mountain','leaves']))return ['nature','A nature background was selected for the nature imagery.'];
  return ['parchment','A classic parchment background was selected.'];
}
function applyTheme(){
  let theme=backgroundChoice.value;
  if(theme==='auto'){
    const detected=detectTheme(poemInput.value);
    theme=detected[0];backgroundReason.textContent=detected[1];
  }else{
    backgroundReason.textContent='You selected the '+theme+' background.';
  }
  currentTheme=theme;
  artwork.classList.remove(...themes.map(t=>'bg-'+t));
  artwork.classList.add('bg-'+theme);
}
function updatePreview(){
  const parsed=parsePoem(poemInput.value);
  previewHeading.textContent=parsed.heading;
  preview.textContent=parsed.body||'Your poem will appear here.';
  charCount.textContent=`${poemInput.value.length} characters`;
  preview.style.fontSize=`${fontSize.value}px`;
  preview.style.textAlign=alignment.value;
  previewHeading.style.textAlign='center';
  signature.style.display=showSignature.checked?'flex':'none';
  applyTheme();
  scheduleAutosave();
}
function scheduleAutosave(){
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{
    const text=poemInput.value.trim();if(!text)return;
    const items=getSaved();
    const idx=items.findIndex(x=>x.text===text);
    const item={text,theme:currentTheme};
    if(idx>=0)items.splice(idx,1);
    items.unshift(item);
    localStorage.setItem('yogita-poems',JSON.stringify(items.slice(0,50)));
    renderSaved();
  },700);
}
poemInput.addEventListener('input',updatePreview);
fontSize.addEventListener('input',()=>{fontOutput.value=fontSize.value;updatePreview()});
alignment.addEventListener('change',updatePreview);
showSignature.addEventListener('change',updatePreview);
backgroundChoice.addEventListener('change',updatePreview);
document.getElementById('clearBtn').addEventListener('click',()=>{poemInput.value='';updatePreview();poemInput.focus()});

function loadSvg(src){
  return new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;
  });
}
function wrapText(ctx,text,maxWidth){
  const output=[];
  for(const paragraph of text.split('\n')){
    if(!paragraph.trim()){output.push('');continue;}
    const words=paragraph.split(/\s+/);let line='';
    for(const word of words){
      const test=line?line+' '+word:word;
      if(line && ctx.measureText(test).width>maxWidth){output.push(line);line=word;}
      else line=test;
      // Break a single exceptionally long token safely.
      if(ctx.measureText(line).width>maxWidth){
        let piece='';
        for(const char of Array.from(line)){
          if(piece && ctx.measureText(piece+char).width>maxWidth){output.push(piece);piece=char;}
          else piece+=char;
        }
        line=piece;
      }
    }
    if(line)output.push(line);
  }
  return output;
}
async function buildPng(){
  const parsed=parsePoem(poemInput.value);
  if(!poemInput.value.trim() || !parsed.body){alert('Please add a heading on the first line, leave a blank line, and then write your poem.');return null;}
  if(document.fonts?.ready)await document.fonts.ready;
  const W=1080, padX=125, textW=W-padX*2;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  let bodySize=Math.max(17,Math.round(Number(fontSize.value)*2.05));
  const headingSize=58, bodyLineHeight=bodySize*1.55;
  ctx.font=`500 ${headingSize}px "Playfair Display","Noto Sans Devanagari",serif`;
  const headingLines=wrapText(ctx,parsed.heading,textW);
  const headingLineHeight=headingSize*1.25;
  ctx.font=`500 ${bodySize}px "Noto Sans Devanagari","Playfair Display",serif`;
  let bodyLines=wrapText(ctx,parsed.body,textW);
  // Shrink long poems gradually, then expand the canvas height instead of clipping any lines.
  while(bodyLines.length*bodyLineHeight>1550 && bodySize>30){
    bodySize-=2;
    ctx.font=`500 ${bodySize}px "Noto Sans Devanagari","Playfair Display",serif`;
    bodyLines=wrapText(ctx,parsed.body,textW);
  }
  const lineHeight=bodySize*1.55;
  const sigHeight=showSignature.checked?145:0;
  const topSpace=175, headingSpace=headingLines.length*headingLineHeight+75;
  const poemSpace=bodyLines.length*lineHeight;
  const bottomSpace=190;
  const H=Math.max(1350,topSpace+headingSpace+poemSpace+sigHeight+bottomSpace);
  canvas.width=W;canvas.height=H;
  const bg=await loadSvg(`backgrounds/${currentTheme}.svg`);
  ctx.drawImage(bg,0,0,W,H);
  ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=3;ctx.strokeRect(48,48,W-96,H-96);
  let y=topSpace;
  ctx.textAlign='center';ctx.fillStyle=currentTheme==='night'?'#fff3d9':currentTheme==='nature'?'#344b38':currentTheme==='rain'?'#263f50':'#684b3b';
  ctx.font='38px "Playfair Display",serif';ctx.fillText('✦  ❧  ✦',W/2,y);y+=80;
  ctx.font=`600 ${headingSize}px "Playfair Display","Noto Sans Devanagari",serif`;
  for(const line of headingLines){ctx.fillText(line,W/2,y);y+=headingLineHeight;}
  y+=18;ctx.font='34px serif';ctx.fillText('❦',W/2,y);y+=65;
  ctx.font=`500 ${bodySize}px "Noto Sans Devanagari","Playfair Display",serif`;
  ctx.textAlign=alignment.value;
  const x=alignment.value==='left'?padX:alignment.value==='right'?W-padX:W/2;
  for(const line of bodyLines){if(line===''){y+=lineHeight*.65;continue;}ctx.fillText(line,x,y);y+=lineHeight;}
  if(showSignature.checked){
    y+=85;
    ctx.textAlign='left';ctx.font='100px "Allura",cursive';
    const signatureText='Yogita Goswami';
    const textWidth=ctx.measureText(signatureText).width;
    const mark=await loadSvg('assets/inkpot-peacock-quill.svg');
    const markW=92, markH=92, gap=18;
    const totalW=markW+gap+textWidth;
    const startX=(W-totalW)/2;
    ctx.drawImage(mark,startX,y-78,markW,markH);
    ctx.fillText(signatureText,startX+markW+gap,y);
  }
  ctx.font='30px serif';ctx.textAlign='center';ctx.fillText('✧',W/2,H-85);
  return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
async function exportImage(){
  const btn=document.getElementById('saveBtn');btn.disabled=true;btn.textContent='Preparing your image…';
  try{
    const blob=await buildPng();if(!blob)return;
    const file=new File([blob],'Yogita-Poetry.png',{type:'image/png'});
    if(navigator.canShare && navigator.canShare({files:[file]}) && navigator.share){
      await navigator.share({files:[file],title:'Yogita Poetry',text:'A poem by Yogita Goswami'});
    }else{
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=url;a.download='Yogita-Poetry.png';document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      alert('Your PNG is ready. If you are on iPhone and it opens as an image, use Share → Save Image to add it to Photos.');
    }
  }catch(err){
    if(err.name!=='AbortError')alert('Could not create the image. Please try again.');
  }finally{btn.disabled=false;btn.textContent='Save poem as image';}
}
document.getElementById('saveBtn').addEventListener('click',exportImage);

function getSaved(){try{return JSON.parse(localStorage.getItem('yogita-poems')||'[]')}catch{return []}}
function renderSaved(){
  const items=getSaved();savedList.innerHTML='';
  if(!items.length){savedList.innerHTML='<p class="empty">Your saved poems will appear here.</p>';return;}
  items.forEach((item,index)=>{
    const parsed=parsePoem(item.text);
    const row=document.createElement('div');row.className='saved-item';
    const title=document.createElement('span');title.textContent=parsed.heading||'Untitled poem';
    const del=document.createElement('button');del.textContent='Delete';del.addEventListener('click',e=>{e.stopPropagation();const next=getSaved();next.splice(index,1);localStorage.setItem('yogita-poems',JSON.stringify(next));renderSaved()});
    row.append(title,del);row.addEventListener('click',()=>{poemInput.value=item.text;backgroundChoice.value='auto';updatePreview();});
    savedList.append(row);
  });
}
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
updatePreview();renderSaved();
