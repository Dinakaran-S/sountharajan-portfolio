/* Loads content.json and refreshes the page (the HTML is also pre-rendered at build time for search engines). */
(function(){
const R=window.SiteRender;
const page=document.body.dataset.page;
if(!page)return;
function enhance(c){
 // publications search + year filter
 const q=document.getElementById('q'),yf=document.getElementById('yf');
 if(q){const items=[...document.querySelectorAll('#pl li')],cnt=document.getElementById('qc');
  const run=()=>{const t=q.value.trim().toLowerCase(),y=yf?yf.value:'';let n=0;items.forEach(li=>{const m=(!t||li.textContent.toLowerCase().includes(t))&&(!y||li.dataset.year===y);li.hidden=!m;if(m)n++});cnt.textContent=(t||y)?n+' of '+items.length+' shown':''};
  q.addEventListener('input',run);if(yf)yf.addEventListener('change',run)}
 // contact form
 const cf=document.getElementById('cf');
 if(cf){const st=document.getElementById('cf-s');
  cf.addEventListener('submit',e=>{e.preventDefault();
   const d=Object.fromEntries(new FormData(cf));
   if(d._gotcha)return;
   if(!d.name.trim()||!/^\S+@\S+\.\S+$/.test(d.email)||!d.message.trim()){st.textContent='Please enter your name, a valid email address and a message.';st.className='meta err';return}
   const ep=cf.dataset.endpoint;
   if(ep){st.className='meta';st.textContent='Sending…';
    fetch(ep,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:d.name,email:d.email,message:d.message})})
     .then(r=>{if(!r.ok)throw 0;cf.reset();st.textContent='Thank you. Your message has been sent.'})
     .catch(()=>{st.className='meta err';st.textContent='Sorry, the message could not be sent. Please email '+cf.dataset.mail+' directly.'})}
   else{location.href='mailto:'+cf.dataset.mail+'?subject='+encodeURIComponent('Message from '+d.name+' (website)')+'&body='+encodeURIComponent(d.message+'\n\n'+d.name+'\n'+d.email);st.className='meta';st.textContent='Your email app should open with the message ready to send.'}
  })}
 // gallery lightbox
 const gl=[...document.querySelectorAll('a.gl')];
 if(gl.length){const dlg=document.createElement('dialog');dlg.className='lb-d';dlg.setAttribute('aria-label','Photo viewer');dlg.innerHTML='<button type="button" class="lb-x" aria-label="Close photo">&times;</button><img alt=""><p class="lb-c"></p>';document.body.appendChild(dlg);
  const im=dlg.querySelector('img'),cap=dlg.querySelector('.lb-c');
  gl.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();im.src=a.href;im.alt=a.dataset.cap||'Event photograph';cap.textContent=a.dataset.cap||'';if(dlg.showModal)dlg.showModal();else window.open(a.href)}));
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.classList.contains('lb-x'))dlg.close()})}
 // scroll reveal
 const els=document.querySelectorAll('.panel,.stats>div,.tw,.rowb,.row-card,.about .lead');
 if('IntersectionObserver' in window){els.forEach(e=>e.classList.add('rv'));const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.08});els.forEach(e=>io.observe(e));setTimeout(()=>els.forEach(e=>e.classList.add('in')),2500)}
 // structured data (helps search engines)
 const p=c.profile,s=document.createElement('script');s.type='application/ld+json';
 s.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Person',name:p.name,jobTitle:p.role,affiliation:{'@type':'CollegeOrUniversity',name:p.univ},url:(c.site||{}).url,email:(c.emails[0]||{}).text,sameAs:c.links.map(l=>l.url),knowsAbout:['Artificial Intelligence','Data Science','Cloud Computing','Quantum Computing']});
 document.head.appendChild(s);
}
fetch('/data/content.json?v='+Date.now()).then(r=>{if(!r.ok)throw 0;return r.json()}).then(c=>{
 if(page==='index')document.getElementById('hero').innerHTML=R.hero(c);
 document.getElementById('app').innerHTML=R[page](c);
 document.title=document.querySelector('h1')&&page!=='index'?document.querySelector('h1').textContent+' | '+c.profile.name:c.profile.name+' | '+c.profile.role+', '+c.profile.univ.split(',')[0];
 enhance(c);
}).catch(()=>{document.getElementById('app').innerHTML='<p class="big">Sorry, the content of this page could not be loaded. Please check your connection and reload. (If you opened the file directly from disk, use a local web server or the published site.)</p>'});
// back to top
const bt=document.getElementById('top-btn');
if(bt){addEventListener('scroll',()=>bt.classList.toggle('show',scrollY>600),{passive:true});bt.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}))}
})();

(function(){var b=document.getElementById('theme-btn');if(!b)return;b.addEventListener('click',function(){var d=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',d);try{localStorage.setItem('theme',d)}catch(e){}})})();
