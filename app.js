const poemInput=document.getElementById('poem');
const preview=document.getElementById('previewPoem');
const artwork=document.getElementById('artwork');
const signature=document.getElementById('signature');
const charCount=document.getElementById('charCount');
const fontSize=document.getElementById('fontSize');
const fontOutput=document.getElementById('fontOutput');
const alignment=document.getElementById('alignment');
const showSignature=document.getElementById('showSignature');
const savedList=document.getElementById('savedList');
let currentTheme='paper';
const themes=['paper','blush','night','garden','sand'];

function updatePreview(){
  preview.textContent=poemInput.value.trim()||'Your words deserve a beautiful place.';
  charCount.textContent=`${poemInput.value.length} characters`;
  preview.style.fontSize=`${fontSize.value}px`;
  preview.style.textAlign=alignment.value;
  signature.style.display=showSignature.checked?'block':'none';
}
poemInput.addEventListener('input',updatePreview);
fontSize.addEventListener('input',()=>{fontOutput.value=fontSize.value;updatePreview()});
alignment.addEventListener('change',updatePreview);
showSignature.addEventListener('change',updatePreview);
document.getElementById('clearBtn').addEventListener('click',()=>{poemInput.value='';updatePreview();poemInput.focus()});
document.querySelectorAll('.theme').forEach(btn=>btn.addEventListener('click',()=>{
  currentTheme=btn.dataset.theme;
  artwork.classList.remove(...themes);artwork.classList.add(currentTheme);
  document.querySelectorAll('.theme').forEach(b=>b.classList.toggle('selected',b===btn));
}));
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function exportImage(){
  if(!poemInput.value.trim()){alert('Please write or paste your poem first.');return;}
  const style=getComputedStyle(artwork);
  const bg=style.backgroundImage;
  const color=style.color;
  const poem=escapeHtml(poemInput.value).replace(/\n/g,'<br>');
  const sig=showSignature.checked?'<div class="sig">Yogita</div>':'';
  const html=`<html><head><meta charset="utf-8"><style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;1,500&family=Allura&family=Noto+Sans+Devanagari:wght@400;500;600&display=swap');
  *{box-sizing:border-box}body{margin:0;width:1080px;height:1350px;background:${bg};color:${color};display:flex;align-items:center;justify-content:center}
  .frame{width:86%;height:86%;border:1px solid #ffffff80;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8%;text-align:${alignment.value};position:relative}
  .orn{font:36px serif;opacity:.7;margin-bottom:55px}.poem{font:500 ${Number(fontSize.value)*2.2}px/1.65 'Noto Sans Devanagari','Playfair Display',serif;white-space:normal;overflow-wrap:anywhere;width:100%}
  .sig{font:100px 'Allura',cursive;margin-top:60px}.bottom{position:absolute;bottom:4%;font-size:30px;opacity:.6}
  </style></head><body><div class="frame"><div class="orn">✦</div><div class="poem">${poem}</div>${sig}<div class="bottom">✧</div></div></body></html>`;
  const blob=new Blob([html],{type:'text/html'});
  const url=URL.createObjectURL(blob);
  const win=window.open(url,'_blank');
  if(!win){alert('Allow pop-ups for this app to export your image.');URL.revokeObjectURL(url);return;}
  win.onload=()=>{setTimeout(()=>{win.print();URL.revokeObjectURL(url)},700)};
}
document.getElementById('saveBtn').addEventListener('click',exportImage);

function getSaved(){try{return JSON.parse(localStorage.getItem('yogita-poems')||'[]')}catch{return []}}
function renderSaved(){
  const items=getSaved();savedList.innerHTML='';
  if(!items.length){savedList.innerHTML='<p class="empty">Your saved poems will appear here.</p>';return;}
  items.forEach((item,index)=>{
    const row=document.createElement('div');row.className='saved-item';
    const title=document.createElement('span');title.textContent=item.text.replace(/\s+/g,' ').slice(0,42)+(item.text.length>42?'…':'');
    const del=document.createElement('button');del.textContent='Delete';del.addEventListener('click',()=>{const next=getSaved();next.splice(index,1);localStorage.setItem('yogita-poems',JSON.stringify(next));renderSaved()});
    row.append(title,del);row.addEventListener('click',e=>{if(e.target!==del){poemInput.value=item.text;currentTheme=item.theme;artwork.classList.remove(...themes);artwork.classList.add(currentTheme);document.querySelectorAll('.theme').forEach(b=>b.classList.toggle('selected',b.dataset.theme===currentTheme));updatePreview()}});
    savedList.append(row);
  });
}
poemInput.addEventListener('change',()=>{if(!poemInput.value.trim())return;const items=getSaved();if(!items.some(x=>x.text===poemInput.value))items.unshift({text:poemInput.value,theme:currentTheme});localStorage.setItem('yogita-poems',JSON.stringify(items.slice(0,50)));renderSaved()});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
updatePreview();renderSaved();
