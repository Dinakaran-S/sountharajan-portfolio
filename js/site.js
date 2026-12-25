/* Loads content.json and refreshes the page (the HTML is also pre-rendered at build time for search engines). */
(function(){
const R=window.SiteRender;
const page=document.body.dataset.page;
if(!page)return;
function enhance(c){
 // publications search
 const q=document.getElementById('q');
 if(q){const items=[...document.querySelectorAll('#pl li')],cnt=document.getElementById('qc');
  q.addEventListener('input',()=>{const t=q.value.trim().toLowerCase();let n=0;items.forEach(li=>{const m=!t||li.textContent.toLowerCase().includes(t);li.style.display=m?'':'none';if(m)n++});cnt.textContent=t?n+' of '+items.length+' shown':''})}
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
