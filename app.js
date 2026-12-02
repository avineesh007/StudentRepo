const poemInput=document.getElementById('poem');
const preview=document.getElementById('previewPoem');
const previewHeading=document.getElementById('previewHeading');
const artwork=document.getElementById('artwork');
const signature=document.getElementById('signature');
const signatureName=document.getElementById('signatureName');
const signatureDate=document.getElementById('signatureDate');
const poemDate=document.getElementById('poemDate');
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
function isHindi(text){
  return /[\\u0900-\\u097F]/.test(text);
}
function formatDate(value){
  if(!value)return '';
  const d=new Date(value+'T12:00:00');
  return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'long',year:'numeric'}).format(d);
}
function columnCountFor(text){
  const n=text.trim().length;
  if(n>1050)return 3;
  if(n>480)return 2;
  return 1;
}
function updatePreview(){
  const parsed=parsePoem(poemInput.value);
  previewHeading.textContent=parsed.heading;
  preview.textContent=parsed.body||'Your poem will appear here.';
  charCount.textContent=`${poemInput.value.length} characters`;
  preview.style.fontSize=`${fontSize.value}px`;
  preview.style.textAlign=alignment.value;
  previewHeading.style.textAlign='center';
  const cols=columnCountFor(parsed.body);
  preview.classList.toggle('multi-column',cols>1);
  preview.classList.remove('columns-2','columns-3');
  if(cols>1)preview.classList.add(`columns-${cols}`);
  signature.style.display=showSignature.checked?'flex':'none';
  signatureName.textContent=isHindi(poemInput.value)?'योगिता गोस्वामी':'Yogita Goswami';
  signatureDate.textContent=formatDate(poemDate.value);
  signatureDate.style.display=(poemDate.value&&showSignature.checked)?'block':'none';
  applyTheme();
  scheduleAutosave();
}
function scheduleAutosave(){
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{
    const text=poemInput.value.trim();if(!text)return;
    const items=getSaved();
    const idx=items.findIndex(x=>x.text===text);
    const item={text,theme:currentTheme,date:poemDate.value||''};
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
poemDate.addEventListener('change',updatePreview);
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
function splitIntoColumns(text,count){
  let paras=text.replace(/\r/g,'').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean);
  // If the writer used line breaks but no blank stanza separators, group lines
  // into short blocks so the poem can still flow across columns.
  if(paras.length===1 && paras[0].includes('\n')){
    const lines=paras[0].split('\n').map(x=>x.trim()).filter(Boolean);
    paras=[];
    for(let i=0;i<lines.length;i+=5)paras.push(lines.slice(i,i+5).join('\n'));
  }
  const cols=Array.from({length:count},()=>({items:[],weight:0}));
  // Keep each stanza together and place the next stanza in the currently lightest column.
  for(const para of paras){
    cols.sort((a,b)=>a.weight-b.weight);
    cols[0].items.push(para);
    cols[0].weight+=para.length+35;
  }
  return cols.map(c=>c.items.join('\n\n'));
}
async function buildPng(){
  const parsed=parsePoem(poemInput.value);
  if(!poemInput.value.trim() || !parsed.body){
    alert('Please add a heading on the first line, leave a blank line, and then write your poem.');
    return null;
  }
  if(document.fonts?.ready)await document.fonts.ready;
  const W=1200, padX=76, gap=34;
  const cols=columnCountFor(parsed.body);
  const colW=(W-padX*2-gap*(cols-1))/cols;
  let bodySize=cols===3?30:(cols===2?34:42);
  const headingSize=62, headingLineHeight=headingSize*1.24;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  ctx.font=`500 ${headingSize}px "Playfair Display","Noto Sans Devanagari",serif`;
  const headingLines=wrapText(ctx,parsed.heading,W-2*padX);
  const headingHeight=headingLines.length*headingLineHeight;
  const columnTexts=splitIntoColumns(parsed.body,cols);
  let wrappedColumns;
  function wrapColumns(size){
    ctx.font=`500 ${size}px "Noto Sans Devanagari","Playfair Display",serif`;
    return columnTexts.map(t=>wrapText(ctx,t,colW));
  }
  wrappedColumns=wrapColumns(bodySize);
  const lineHeight=()=>bodySize*1.48;
  const longest=()=>Math.max(...wrappedColumns.map(lines=>lines.length));
  // Keep the columns readable; reduce type only to a sensible minimum.
  while(longest()*lineHeight()>1250 && bodySize>25){
    bodySize-=1;wrappedColumns=wrapColumns(bodySize);
  }
  const bodyHeight=longest()*lineHeight();
  const dateText=poemDate.value?formatDate(poemDate.value):'';
  const signatureText=isHindi(poemInput.value)?'योगिता गोस्वामी':'Yogita Goswami';
  const sigExtra=showSignature.checked?150:0;
  const top=150, headingBlock=headingHeight+105, footer=160+sigExtra;
  const H=Math.max(1500,top+headingBlock+bodyHeight+footer);
  canvas.width=W;canvas.height=H;
  const bg=await loadSvg(`backgrounds/${currentTheme}.svg`);
  ctx.drawImage(bg,0,0,W,H);
  ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=3;ctx.strokeRect(42,42,W-84,H-84);
  let y=top;
  const ink=currentTheme==='night'?'#fff3d9':currentTheme==='nature'?'#344b38':currentTheme==='rain'?'#263f50':'#684b3b';
  ctx.fillStyle=ink;ctx.textAlign='center';
  ctx.font='38px "Playfair Display",serif';ctx.fillText('✦  ❧  ✦',W/2,y);y+=76;
  ctx.font=`600 ${headingSize}px "Playfair Display","Noto Sans Devanagari",serif`;
  for(const line of headingLines){ctx.fillText(line,W/2,y);y+=headingLineHeight;}
  y+=18;ctx.font='34px serif';ctx.fillText('❦',W/2,y);y+=65;
  ctx.font=`500 ${bodySize}px "Noto Sans Devanagari","Playfair Display",serif`;
  ctx.textAlign='left';
  wrappedColumns.forEach((lines,i)=>{
    let cy=y;
    const x=padX+i*(colW+gap);
    for(const line of lines){
      if(line===''){cy+=lineHeight()*.55;continue;}
      ctx.fillText(line,x,cy,colW);
      cy+=lineHeight();
    }
  });
 if(showSignature.checked){
    const sigY = y + bodyHeight + 95;
    const mark = await loadSvg('assets/inkpot-peacock-quill.svg');
    const markW = 88, markH = 88;

    ctx.textAlign = 'center';
    ctx.font = isHindi(poemInput.value)
        ? '600 48px "Noto Sans Devanagari",serif'
        : '92px "Allura",cursive';

    const sigWidth = ctx.measureText(signatureText).width;
    const gapSig = 16;
    const totalW = markW + gapSig + sigWidth;
    const startX = (W - totalW) / 2;

    // Signature
    ctx.drawImage(mark, startX, sigY - 82, markW, markH);
    ctx.textAlign = 'left';
    ctx.fillText(signatureText, startX + markW + gapSig, sigY);

    // Date below signature
    if(dateText){
        ctx.textAlign = 'center';
        ctx.font = '26px "DM Sans",sans-serif';
        ctx.fillText(dateText, W/2, sigY + 65);
    }

} else if(dateText){
    ctx.textAlign = 'center';
    ctx.font = '26px "DM Sans",sans-serif';
    ctx.fillText(dateText, W/2, H-100);
}
  ctx.textAlign='center';ctx.font='30px serif';ctx.fillText('✧',W/2,H-65);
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
    row.append(title,del);row.addEventListener('click',()=>{poemInput.value=item.text;poemDate.value=item.date||'';backgroundChoice.value='auto';updatePreview();});
    savedList.append(row);
  });
}
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
updatePreview();renderSaved();
