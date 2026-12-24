/* Renders every page from content.json. Edit content via admin.html. */
(function(){
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nl=s=>esc(s).replace(/\n/g,'<br>');
const safeUrl=u=>/^(https?:|mailto:|#|[\w./-]+\.html)/i.test(u||'')?u:'#';
const table=(head,rows,cls)=>'<div class="tw"><table class="table '+(cls||'')+'"><thead><tr>'+head.map(h=>`<th scope="col">${h}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>`<td data-label="${esc(head[i])}">${c}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>';
const ul=a=>'<ul class="big">'+a.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>';
const link=(u,t)=>u?`<a href="${esc(safeUrl(u))}" rel="noopener">${esc(t)}</a>`:esc(t);
const badge=s=>`<span class="lb ${/ongoing/i.test(s)?'go':'ok'}">${esc(s)}</span>`;
const stats=c=>`<div class="stats">${c.stats.map(s=>`<div><b>${esc(s.value)}</b>${esc(s.label)}</div>`).join('')}</div>`;
const panels=(areas,more)=>'<div class="rows">'+areas.map((a,i)=>`<div class="col3"><div class="panel panel${i%6+1}"><div class="ph"><h3>${esc(a.title)}</h3></div><div class="pb"><p class="big">${esc(a.desc)}</p>${more?'<p class="tc"><a class="btn" href="research.html">Read more<span class="sr-only"> about '+esc(a.title)+'</span></a></p>':''}</div></div></div>`).join('')+'</div>';
const R={
hero:c=>{const p=c.profile,n=p.name.replace(/^Dr\.?\s*/i,'').toUpperCase();
 return `<div class="container"><div class="row"><div class="c2"><img src="photo.png" width="240" height="280" alt="Portrait of ${esc(p.name)}" class="circ" fetchpriority="high"></div><div class="c10"><h1 class="name">DR. ${esc(n)}</h1><p class="ctext">${esc(p.role)}<br>${esc(p.role2)}<br><br><a href="${esc(safeUrl(p.dept_url))}">${esc(p.dept)}</a><br><a href="${esc(safeUrl(p.univ_url))}">${esc(p.univ)}</a></p></div><div class="c3 logo"><a href="${esc(safeUrl(p.univ_url))}" aria-label="${esc(p.univ)}"><img src="amrita-logo.png" width="260" height="76" alt="Amrita Vishwa Vidyapeetham logo"></a></div></div></div>`},
index:c=>`<section class="about"><h2 class="sec">About</h2><p class="big lead">${esc(c.home_about)}</p>${stats(c)}<p><a class="btn dark" href="biography.html">Full biography</a> <a class="btn dark" href="publications.html">Publications</a></p></section>
<section class="showcase"><h2 class="sec">Research &amp; Development</h2>${panels(c.areas,true)}</section>
<section id="contact"><h2 class="sec">Contact</h2><div class="rowb"><div class="c5"><address>${nl(c.profile.address)}</address></div><div class="c4">${c.emails.map(e=>`<span class="fa fa-envelope-o fa-active" aria-hidden="true"></span> <a href="mailto:${esc(e.text)}">${esc(e.text)}</a>`).join('<br>')}</div><div class="c3">${c.links.map(l=>link(l.url,l.label)).join('<br>')}</div></div></section>`,
biography:c=>c.bio.map(p=>`<p class="big">${esc(p)}</p>`).join('')+stats(c)+'<h2>Career objective</h2><p class="big">'+esc(c.objective)+'</p><h2>Education</h2>'+table(['Degree','Institution','Year'],c.education.map(e=>[esc(e.degree),esc(e.institution),esc(e.year)]))+'<h2>Positions Held</h2>'+table(['Position','Institution','Period'],c.positions.map(e=>[esc(e.position),esc(e.institution),esc(e.period)]))+'<h2>Professional strengths</h2>'+ul(c.strengths)+'<h2>Memberships &amp; Certifications</h2>'+ul(c.memberships),
research:c=>`<p class="big">${esc(c.research_intro)}</p>`+panels(c.areas,false)+`<h2>Research profile</h2><p class="big">${esc(c.research_profile)}</p>`,
publications:c=>`<p class="big">${esc(c.publications_intro)} <a href="${esc(safeUrl((c.links.find(l=>/scholar/i.test(l.label))||{}).url))}" rel="noopener">Google Scholar</a></p><div class="search"><label for="q" class="sr-only">Search publications</label><input id="q" type="search" placeholder="Search by title, author, journal or year…"><span id="qc" class="meta" aria-live="polite"></span></div><ol class="big pubs" id="pl">${c.publications.map(p=>`<li>${esc(p.text)} <i>${esc(p.venue)}</i></li>`).join('')}</ol>`,
books:c=>`<p class="big">${esc(c.books_intro)}</p>`+table(['#','Title','Publisher'],c.books.map((b,i)=>[i+1,link(b.url,b.title),esc(b.publisher)])),
courses:c=>`<p class="big">${esc(c.courses_intro)}</p>`+ul(c.courses),
projects:c=>table(['Agency','Title','Year','Role','Status'],c.grants.map(g=>[esc(g.agency),esc(g.title),esc(g.year),esc(g.role),badge(g.status)]))+'<h2>Laboratories &amp; Consultancy</h2>'+ul(c.labs),
students:c=>`<p class="big">${esc(c.students_intro)}</p>`+table(['#','Scholar','University','Mode','Status'],c.students.map((s,i)=>[i+1,esc(s.name),esc(s.university),esc(s.mode),esc(s.status)])),
events:c=>'<h2>Conferences Organized</h2><ul class="big">'+c.conferences.map(x=>`<li>${link(x.url,x.text)}</li>`).join('')+'</ul><h2>Workshops &amp; FDPs Organized</h2>'+table(['Programme','Type','Duration','Date'],c.workshops.map(w=>[esc(w.title),esc(w.type),esc(w.duration),esc(w.date)]))+'<h2>Recent Invited Talks</h2>'+table(['Date','Topic','Venue'],c.talks.map(t=>[esc(t.date),esc(t.topic),esc(t.venue)]))+`<p class="meta">${esc(c.talks_note)}</p>`
};
window.SiteRender=R;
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
fetch('content.json?v='+Date.now()).then(r=>{if(!r.ok)throw 0;return r.json()}).then(c=>{
 if(page==='index')document.getElementById('hero').innerHTML=R.hero(c);
 document.getElementById('app').innerHTML=R[page](c);
 document.title=document.querySelector('h1')&&page!=='index'?document.querySelector('h1').textContent+' | '+c.profile.name:c.profile.name+' | '+c.profile.role+', '+c.profile.univ.split(',')[0];
 enhance(c);
}).catch(()=>{document.getElementById('app').innerHTML='<p class="big">Sorry, the content of this page could not be loaded. Please check your connection and reload. (If you opened the file directly from disk, use a local web server or the published site.)</p>'});
// back to top
const bt=document.getElementById('top-btn');
if(bt){addEventListener('scroll',()=>bt.classList.toggle('show',scrollY>600),{passive:true});bt.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}))}
})();
