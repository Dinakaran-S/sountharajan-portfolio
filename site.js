/* Renders every page from content.json. Edit content via admin.html. */
(function(){
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nl=s=>esc(s).replace(/\n/g,'<br>');
const table=(head,rows)=>'<div class="tw"><table class="table"><thead><tr>'+head.map(h=>`<th>${h}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>`<td>${c}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>';
const ul=a=>'<ul class="big">'+a.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>';
const link=(u,t)=>u?`<a href="${esc(u)}">${esc(t)}</a>`:esc(t);
const badge=s=>`<span class="lb ${/ongoing/i.test(s)?'go':'ok'}">${esc(s)}</span>`;
const panels=(areas,more)=>'<div class="rows">'+areas.map((a,i)=>`<div class="col3"><div class="panel panel${i%6+1}"><div class="ph"><h4>${esc(a.title)}</h4></div><div class="pb"><p class="big">${esc(a.desc)}</p>${more?'<p class="tc"><a class="btn" href="research.html">Read more</a></p>':''}</div></div></div>`).join('')+'</div>';
const R={
hero:c=>{const p=c.profile,n=p.name.replace(/^Dr\.?\s*/i,'');
 const words=n.split(' ').map(w=>w.toUpperCase());
 return `<div class="container"><div class="row"><div class="c2"><img src="photo.png" alt="${esc(p.name)}" class="circ"></div><div class="c10"><h1 class="name">DR. ${words.join(' ')}</h1><p class="ctext">${esc(p.role)}<br>${esc(p.role2)}<br><br><a href="${esc(p.dept_url)}">${esc(p.dept)}</a><br><a href="${esc(p.univ_url)}">${esc(p.univ)}</a></p></div><div class="c3 logo"><a href="${esc(p.univ_url)}"><img src="amrita-logo.png" alt="Logo"></a></div></div></div>`},
index:c=>`<section class="showcase"><h1>Research &amp; Development</h1>${panels(c.areas,true)}</section>
<section id="contact"><h1>Contact</h1><div class="rowb"><div class="c5"><address>${nl(c.profile.address)}</address></div><div class="c4">${c.emails.map(e=>`<span class="fa fa-envelope-o fa-active"></span> <a href="mailto:${esc(e.text)}">${esc(e.text)}</a>`).join('<br>')}</div><div class="c3">${c.links.map(l=>`<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('<br>')}</div></div></section>`,
biography:c=>c.bio.map(p=>`<p class="big">${esc(p)}</p>`).join('')+`<div class="stats">${c.stats.map(s=>`<div><b>${esc(s.value)}</b>${esc(s.label)}</div>`).join('')}</div><h2>Education</h2>`+table(['Degree','Institution','Year'],c.education.map(e=>[esc(e.degree),esc(e.institution),esc(e.year)]))+'<h2>Positions Held</h2>'+table(['Position','Institution','Period'],c.positions.map(e=>[esc(e.position),esc(e.institution),esc(e.period)]))+'<h2>Memberships &amp; Certifications</h2>'+ul(c.memberships),
research:c=>`<p class="big">${esc(c.research_intro)}</p>`+panels(c.areas,false)+`<h2>Research profile</h2><p class="big">${esc(c.research_profile)}</p>`,
publications:c=>`<p class="big">${esc(c.publications_intro)} <a href="${esc(c.links.find(l=>/scholar/i.test(l.label))?.url||'#')}">Google Scholar</a></p><h2>Journal Papers</h2><ol class="big pubs">${c.publications.map(p=>`<li>${esc(p.text)} <i>${esc(p.venue)}</i></li>`).join('')}</ol>`,
books:c=>`<p class="big">${esc(c.books_intro)}</p>`+table(['#','Title','Publisher'],c.books.map((b,i)=>[i+1,link(b.url,b.title),esc(b.publisher)])),
courses:c=>`<p class="big">${esc(c.courses_intro)}</p>`+ul(c.courses),
projects:c=>table(['Agency','Title','Year','Role','Status'],c.grants.map(g=>[esc(g.agency),esc(g.title),esc(g.year),esc(g.role),badge(g.status)]))+'<h2>Laboratories &amp; Consultancy</h2>'+ul(c.labs),
students:c=>`<p class="big">${esc(c.students_intro)}</p>`+table(['#','Scholar','University','Mode','Status'],c.students.map((s,i)=>[i+1,esc(s.name),esc(s.university),esc(s.mode),esc(s.status)])),
events:c=>'<h2>Conferences Organized</h2><ul class="big">'+c.conferences.map(x=>`<li>${link(x.url,x.text)}</li>`).join('')+'</ul><h2>Recent Invited Talks</h2>'+table(['Date','Topic','Venue'],c.talks.map(t=>[esc(t.date),esc(t.topic),esc(t.venue)]))+`<p class="meta">${esc(c.talks_note)}</p>`
};
window.SiteRender=R;
const page=document.body.dataset.page;
if(!page)return;
fetch('content.json?v='+Date.now()).then(r=>r.json()).then(c=>{
 const app=document.getElementById('app');
 if(page==='index'){document.getElementById('hero').innerHTML=R.hero(c)}
 app.innerHTML=R[page](c);
 document.title=c.profile.name+' – '+c.profile.univ.split(',')[0];
}).catch(e=>{document.getElementById('app').innerHTML='<p class="big">Could not load content.json. If you opened this file directly, run it with a local server (e.g. VS Code Live Server) or view the published site.</p>'});
})();
