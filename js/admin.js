(function(){
const CFG={owner:'Dinakaran-S',repo:'sountharajan-portfolio',branch:'main',file:'data/content.json'};
const API=`https://api.github.com/repos/${CFG.owner}/${CFG.repo}`;
const $=id=>document.getElementById(id);
let token=null,data=null,sha=null,tab=0,dirty=false;
const status=['Completed','Ongoing'];
const T=(k,label,t,extra)=>Object.assign({k,label,t:t||'text'},extra||{});
const TABS=[
{name:'Profile & Contact',f:[
 {t:'obj',k:'profile',label:'Header details',fields:[T('name','Full name (with Dr.)'),T('role','Designation'),T('role2','Additional role'),T('dept','Department / School'),T('dept_url','Department link (URL)'),T('univ','University line'),T('univ_url','University link (URL)'),T('address','Postal address (one line per row)','area')]},
 {t:'text',k:'home_about',label:'Home page "About" text'},
 {t:'text',k:'news_title',label:'News section heading'},
 {t:'text',k:'contact_form_intro',label:'Contact form: introduction'},
 {t:'text',k:'contact_form_endpoint',label:'Contact form: Formspree address (e.g. https://formspree.io/f/abcdwxyz). Leave empty to open the visitor\'s email app instead.'},
 {t:'rows',k:'news',label:'Latest news on the home page (newest first)',cols:[T('date','Date'),T('text','News','area'),T('url','Link (URL, optional)')],item:'News item',top:true},
 {t:'rows',k:'emails',label:'Email addresses',cols:[T('text','Email')],item:'Email'},
 {t:'rows',k:'links',label:'Profile links (Scholar, ORCID...)',cols:[T('label','Label'),T('url','URL')],item:'Link'}]},
{name:'Biography',f:[
 {t:'strings',k:'bio',label:'Biography paragraphs'},
 {t:'text',k:'objective',label:'Career objective'},
 {t:'rows',k:'stats',label:'Numbers (citations, h-index...)',cols:[T('value','Value'),T('label','Label')],item:'Number'},
 {t:'rows',k:'education',label:'Education',cols:[T('degree','Degree'),T('institution','Institution'),T('year','Year')],item:'Degree'},
 {t:'rows',k:'positions',label:'Positions held',cols:[T('position','Position'),T('institution','Institution'),T('period','Period')],item:'Position'},
 {t:'strings',k:'strengths',label:'Professional strengths'},
 {t:'strings',k:'memberships',label:'Memberships & certifications'}]},
{name:'Research',f:[
 {t:'text',k:'research_intro',label:'Introduction'},
 {t:'rows',k:'areas',label:'Research areas (shown as cards on the home page)',cols:[T('title','Title'),T('desc','Description','area')],item:'Area'},
 {t:'text',k:'research_profile',label:'Research profile line'}]},
{name:'Publications',f:[
 {t:'text',k:'publications_intro',label:'Introduction'},
 {t:'rows',k:'publications',label:'Journal papers',cols:[T('text','Authors, year, title','area'),T('venue','Journal / venue')],item:'Paper',top:true}]},
{name:'Books',f:[
 {t:'text',k:'books_intro',label:'Introduction'},
 {t:'rows',k:'books',label:'Books',cols:[T('title','Title'),T('publisher','Publisher'),T('url','Link (URL)')],item:'Book',top:true}]},
{name:'Courses',f:[
 {t:'text',k:'courses_intro',label:'Introduction'},
 {t:'text',k:'course_materials_intro',label:'Note about materials'},
 {t:'rows',k:'courses',label:'Courses taught (add a notes/video/online-course link if available)',cols:[T('title','Course'),T('level','Level (UG / PG)'),T('platform','Platform name'),T('url','Link (URL)')],item:'Course'},
 {t:'strings',k:'certifications',label:'Certifications'},

 {t:'text',k:'lectures_intro',label:'Introduction'},
 {t:'rows',k:'lecture_links',label:'Other platforms (YouTube, LinkedIn, SlideShare...)',cols:[T('label','Button text'),T('url','Link (URL)')],item:'Platform'},
 {t:'rows',k:'lectures',label:'Lectures (add the recording or slides link in the last two columns)',cols:[T('date','Date'),T('topic','Topic','area'),T('venue','Institution'),T('platform','Platform name'),T('url','Link (URL)')],item:'Lecture',top:true}]},
{name:'Projects',f:[
 {t:'rows',k:'grants',label:'Funded projects',cols:[T('agency','Agency'),T('title','Title','area'),T('year','Year'),T('role','Role'),T('status','Status','select',{opts:status})],item:'Project',top:true},
 {t:'strings',k:'labs',label:'Laboratories & consultancy'}]},
{name:'Students',f:[
 {t:'text',k:'students_intro',label:'Introduction'},
 {t:'rows',k:'students',label:'Ph.D. scholars',cols:[T('name','Name'),T('university','University'),T('mode','Mode'),T('status','Status')],item:'Scholar'}]},
{name:'Events & Talks',f:[
 {t:'rows',k:'conferences',label:'Conferences organized',cols:[T('text','Description','area'),T('url','Link (URL, optional)')],item:'Conference'},
 {t:'rows',k:'workshops',label:'Workshops & FDPs organized',cols:[T('title','Programme','area'),T('type','Type'),T('duration','Duration'),T('date','Date')],item:'Workshop',top:true},
 {t:'rows',k:'talks',label:'Invited talks',cols:[T('date','Date'),T('topic','Topic'),T('venue','Venue')],item:'Talk',top:true},
 {t:'text',k:'talks_note',label:'Note under talks'}]},
{name:'Gallery',gallery:true,f:[
 {t:'text',k:'gallery_intro',label:'Gallery introduction'},
 {t:'rows',k:'gallery',label:'Photos shown on the Events page (caption also acts as the image description)',cols:[T('src','Image path'),T('caption','Caption','area')],item:'Photo'}]},
{name:'Photo',photo:true}
];
function upd(){const b=$('save');b.textContent=dirty?'Save changes ●':'Save changes';b.classList.toggle('dirty',dirty);const d=$('discard');if(d)d.style.display=dirty?'':'none'}
function msg(t,err){const m=$('msg');m.textContent=t;m.className=err?'err':'';m.style.display='block';clearTimeout(msg.t);msg.t=setTimeout(()=>m.style.display='none',err?7000:3500)}
function el(tag,attrs,kids){const e=document.createElement(tag);for(const k in attrs||{}){if(k==='on')for(const ev in attrs.on)e.addEventListener(ev,attrs.on[ev]);else if(k==='text')e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(c=>e.appendChild(c));return e}
function input(spec,val,onch){let i;if(spec.t==='area')i=el('textarea');else if(spec.t==='select'){i=el('select',{},spec.opts.map(o=>el('option',{value:o,text:o})))}else i=el('input',{type:'text'});i.value=val==null?'':val;i.addEventListener('input',()=>{onch(i.value);dirty=true;upd()});if(spec.t==='select'&&!spec.opts.includes(val)&&val){i.appendChild(el('option',{value:val,text:val}));i.value=val}return i}
function fld(spec,val,onch){return el('div',{class:'fld'},[el('label',{text:spec.label}),input(spec,val,onch)])}
function renderBlock(b){
 const box=el('div',{class:'blk'},[el('h3',{text:b.label})]);
 if(b.t==='text'){box.appendChild(input({t:'area'},data[b.k],v=>data[b.k]=v))}
 else if(b.t==='obj'){const o=data[b.k];b.fields.forEach(f=>box.appendChild(fld(f,o[f.k],v=>o[f.k]=v)))}
 else{
  const arr=data[b.k];
  const redraw=()=>{renderPanel()};
  const add=el('button',{class:'ad-btn pri',text:'+ Add '+(b.item||'item'),on:{click:()=>{arr[b.top?'unshift':'push'](b.t==='strings'?'':Object.fromEntries(b.cols.map(c=>[c.k,c.t==='select'?c.opts[0]:''])));dirty=true;upd();redraw();const nr=box.querySelectorAll('details.row')[b.top?0:arr.length-1];if(nr){nr.open=true;nr.scrollIntoView({block:'center'});const f=nr.querySelector('input,textarea');if(f)f.focus()}}}});
  box.appendChild(add);
  const label=(item)=>{const v=b.t==='strings'?item:(b.cols.map(c=>item[c.k]).find(x=>x&&String(x).trim())||'');const t=String(v).replace(/\s+/g,' ').trim();return t?t.slice(0,90):'(empty)'};
  if(arr.length>6){const fi=el('input',{type:'text',placeholder:'Filter '+arr.length+' entries…','aria-label':'Filter entries'});fi.style.margin='12px 0 0';fi.addEventListener('input',()=>{const q=fi.value.toLowerCase();box.querySelectorAll('details.row').forEach(r=>r.style.display=!q||r.dataset.text.includes(q)?'':'none')});box.appendChild(fi)}
  arr.forEach((item,i)=>{
   const row=el('details',{class:'row'});row.dataset.text=(b.t==='strings'?item:Object.values(item).join(' ')).toLowerCase();
   if(arr.length<=6||!b.top&&arr.length<=10||item===arr[0]&&b.top&&false)row.open=true;
   const sm=el('summary',{},[el('b',{text:(i+1)+'. '}),el('span',{text:label(item)})]);row.appendChild(sm);
   const body=el('div',{class:'rb'});
   if(b.t==='strings'){body.appendChild(input({t:b.single?'text':'area'},item,v=>{arr[i]=v;sm.lastChild.textContent=label(v)}))}
   else body.appendChild(el('div',{class:'grid'},b.cols.map(c=>fld(c,item[c.k],v=>{item[c.k]=v;sm.lastChild.textContent=label(item)}))));
   const mv=(d)=>{const j=i+d;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];dirty=true;upd();redraw()};
   body.appendChild(el('div',{class:'acts'},[el('button',{class:'ad-btn sm',text:'↑ Up',on:{click:()=>mv(-1)}}),el('button',{class:'ad-btn sm',text:'↓ Down',on:{click:()=>mv(1)}}),el('button',{class:'ad-btn sm del',text:'Delete',on:{click:()=>{if(confirm('Delete this entry?')){arr.splice(i,1);dirty=true;upd();redraw()}}}})]));
   row.appendChild(body);box.appendChild(row)});
 }
 return box}
function renderPanel(){
 const p=$('panel'),y=window.scrollY;p.innerHTML='';const t=TABS[tab];
 if(t.photo){p.appendChild(photoBlock())}else{if(t.gallery)p.appendChild(galleryUpload());t.f.forEach(b=>p.appendChild(renderBlock(b)))}
 window.scrollTo(0,y)}
function renderTabs(){const t=$('tabs');t.innerHTML='';TABS.forEach((x,i)=>t.appendChild(el('button',{text:x.name,class:i===tab?'on':'',on:{click:()=>{tab=i;renderTabs();renderPanel()}}})))}
function galleryUpload(){
 const f=el('input',{type:'file',accept:'image/png,image/jpeg,image/webp',multiple:'multiple','aria-label':'Choose photos'});
 const b=el('button',{class:'ad-btn pri',text:'Upload photos',on:{click:async()=>{
  if(!f.files.length){msg('Choose one or more photos first',true);return}
  b.disabled=true;let n=0;
  try{for(const file of f.files){
    const bmp=await createImageBitmap(file);const sc=Math.min(1,1600/Math.max(bmp.width,bmp.height));
    const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*sc);cv.height=Math.round(bmp.height*sc);cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
    const b64=cv.toDataURL('image/jpeg',0.85).split(',')[1];
    const name=Date.now()+'-'+file.name.replace(/\.[^.]+$/,'').replace(/[^a-z0-9]+/gi,'-').toLowerCase().slice(0,40)+'.jpg';
    await putFile('assets/gallery/'+name,b64,'Add gallery photo');
    data.gallery.unshift({src:'/assets/gallery/'+name,caption:''});n++}
   dirty=true;upd();renderPanel();msg(n+' photo(s) uploaded. Add a caption to each one, then press Save changes.')}
  catch(e){msg('Upload failed: '+e.message,true)}b.disabled=false}}});
 return el('div',{class:'blk'},[el('h3',{text:'Upload photos'}),el('p',{class:'note',text:'Photos are resized automatically. After uploading, give each photo a caption below and press Save changes so it appears on the site.'}),f,el('p'),b])}
function photoBlock(){
 const f=el('input',{type:'file',accept:'image/png,image/jpeg'});const img=el('img',{src:'assets/photo.png?'+Date.now(),style:'max-width:200px;border-radius:12px;display:block;margin:10px 0'});
 const b=el('button',{class:'ad-btn pri',text:'Upload new photo',on:{click:async()=>{
  const file=f.files[0];if(!file){msg('Choose a photo first',true);return}
  if(file.size>2e6){msg('Photo is larger than 2 MB. Please use a smaller one.',true);return}
  b.disabled=true;try{const buf=await file.arrayBuffer();let s='';new Uint8Array(buf).forEach(c=>s+=String.fromCharCode(c));
   await putFile('assets/photo.png',btoa(s),'Update profile photo');msg('Photo saved. It appears on the site in about a minute.');}catch(e){msg(e.message,true)}b.disabled=false}}});
 return el('div',{class:'blk'},[el('h3',{text:'Profile photo'}),el('p',{class:'note',text:'Current photo:'}),img,f,el('p'),b])}
/* GitHub API */
async function gh(path,opt){let r;try{r=await fetch(API+path,Object.assign({headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}},opt))}catch(x){throw new Error('Cannot reach GitHub. Check your internet connection and try again.')}if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}const err=new Error(r.status===401?'Token is invalid or expired.':r.status===403||r.status===404?'No permission. The token needs "Contents: Read and write" on this repository. ('+m+')':'GitHub error '+r.status+': '+m);err.status=r.status;throw err}return r.json()}
const b64u=s=>btoa(unescape(encodeURIComponent(s)));
const unb64=s=>decodeURIComponent(escape(atob(s.replace(/\n/g,''))));
async function putFile(path,contentB64,message){let cur=null;try{cur=await gh('/contents/'+path+'?ref='+CFG.branch)}catch(e){if(e.status!==404)throw e}
 const body={message,content:contentB64,branch:CFG.branch};if(cur&&cur.sha)body.sha=cur.sha;
 return gh('/contents/'+path,{method:'PUT',body:JSON.stringify(body)})}
async function load(){const r=await gh('/contents/'+CFG.file+'?ref='+CFG.branch);sha=r.sha;data=JSON.parse(unb64(r.content));normalize()}
function normalize(){TABS.forEach(t=>(t.f||[]).forEach(b=>{if(b.t==='obj'){if(!data[b.k]||typeof data[b.k]!=='object')data[b.k]={}}else if(b.t==='text'){if(typeof data[b.k]!=='string')data[b.k]=''}else if(!Array.isArray(data[b.k]))data[b.k]=[]}))}
async function save(){const b=$('save');b.disabled=true;
 try{const body={message:'Update website content via admin',content:b64u(JSON.stringify(data,null,1)),branch:CFG.branch,sha:sha};
  const o=await gh('/contents/'+CFG.file,{method:'PUT',body:JSON.stringify(body)});sha=o.content.sha;dirty=false;upd();msg('Saved. The live site updates in about a minute.')}
 catch(e){if(e.status===409||e.status===422)msg('Not saved: the content was changed elsewhere since you opened it. Copy anything you need, then use Discard changes to reload the latest version.',true);else msg('Could not save: '+e.message,true);if(e.status===401){localStorage.removeItem('adm_tok');sessionStorage.removeItem('adm_tok')}}b.disabled=false}
async function enter(t,remember){token=t;$('loginErr').textContent='';
 try{const repo=await gh('');if(!(repo.permissions&&repo.permissions.push))throw new Error('This token cannot write to the repository.');await load();
  if(remember)localStorage.setItem('adm_tok',t);else sessionStorage.setItem('adm_tok',t);
  $('loginView').style.display='none';$('appView').style.display='block';renderTabs();renderPanel()}
 catch(e){token=null;if(e.status===401){localStorage.removeItem('adm_tok');sessionStorage.removeItem('adm_tok')}$('loginView').style.display='block';$('appView').style.display='none';$('loginErr').textContent=e.message}}
$('loginBtn').addEventListener('click',()=>{const t=$('tok').value.trim();if(!t){$('loginErr').textContent='Paste your token first.';return}enter(t,$('rem').checked)});
$('tok').addEventListener('keydown',e=>{if(e.key==='Enter')$('loginBtn').click()});
$('save').addEventListener('click',save);
$('discard').addEventListener('click',async()=>{if(!confirm('Discard all unsaved changes?'))return;try{await load();dirty=false;upd();renderPanel();msg('Changes discarded.')}catch(e){msg(e.message,true)}});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();if($('appView').style.display!=='none')save()}});
$('logout').addEventListener('click',()=>{if(dirty&&!confirm('You have unsaved changes. Sign out anyway?'))return;localStorage.removeItem('adm_tok');sessionStorage.removeItem('adm_tok');location.reload()});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
const saved=localStorage.getItem('adm_tok')||sessionStorage.getItem('adm_tok');
if(saved)enter(saved,!!localStorage.getItem('adm_tok'));else $('loginView').style.display='block';
})();
