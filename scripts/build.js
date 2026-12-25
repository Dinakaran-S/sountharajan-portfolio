// Builds every page from templates/page.html + data/content.json + data/pages.json.
// Usage: node scripts/build.js   (run automatically by GitHub Actions when data/content.json changes)
const fs=require('fs');
const path=require('path');
process.chdir(path.join(__dirname,'..'));
const R=require('../js/render.js');
const c=JSON.parse(fs.readFileSync('data/content.json','utf8'));
const pages=JSON.parse(fs.readFileSync('data/pages.json','utf8'));
const tpl=fs.readFileSync('templates/page.html','utf8');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const base=((c.site&&c.site.url)||'/').replace(/\/?$/,'/');
const ver=Date.now().toString().slice(0,-5);
const href=p=>p.slug==='index'?'/':'/pages/'+p.slug+'.html';
const nav=cur=>{
  const li=p=>`<li class="${p.slug===cur?'active':''}"><a href="${href(p)}"${p.slug===cur?' aria-current="page"':''}><span class="fa ${p.icon}" aria-hidden="true"></span> ${esc(p.label)}</a></li>`;
  const more=pages.filter(p=>p.nav==='more');
  const sub=more.map(p=>`<li><a href="${href(p)}"${p.slug===cur?' aria-current="page"':''}>${esc(p.label)}</a></li>`).join('')+'<li><a href="/#contact">Contact</a></li>';
  const open=more.some(p=>p.slug===cur);
  return '<ul id="navbar">'+pages.filter(p=>p.nav==='top').map(li).join('')+`<li class="dd${open?' active':''}"><a href="#" aria-haspopup="true" aria-expanded="false" onclick="var o=this.parentNode.classList.toggle('open');this.setAttribute('aria-expanded',o);return false"><span class="fa fa-bookmark" aria-hidden="true"></span> Others <span class="caret" aria-hidden="true"></span></a><ul>${sub}</ul></li></ul>`;
};
fs.mkdirSync('pages',{recursive:true});
for(const p of pages){
  const url=base+(p.slug==='index'?'':'pages/'+p.slug+'.html');
  const title=p.slug==='index'?`Home | ${c.profile.name}`:`${p.h1} | ${c.profile.name}`;
  const body=p.slug==='index'
    ?`<header class="hero" id="hero" aria-label="Introduction"><!--hero-->${R.hero(c)}<!--/hero--></header><main id="main" class="container"><div id="app"><!--app-->${R.index(c)}<!--/app--></div></main>`
    :`<main id="main" class="container"><div class="page-lead"><h1>${esc(p.h1)}</h1></div><div id="app"><!--app-->${R[p.slug](c)}<!--/app--></div></main>`;
  const map={title:esc(title),description:esc(p.description),url,ogtitle:esc(c.profile.name+' | '+p.h1),base,ver,slug:p.slug,name:esc(c.profile.name),nav:nav(p.slug),body,year:new Date().getFullYear(),affiliation:esc(c.profile.dept.split(', ').pop()+', '+c.profile.univ.replace(/, India$/,''))};
  const html=tpl.replace(/\{\{(\w+)\}\}/g,(m,k)=>map[k]!==undefined?map[k]:m);
  fs.writeFileSync(p.slug==='index'?'index.html':'pages/'+p.slug+'.html',html);
}
const today=new Date().toISOString().slice(0,10);
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>`<url><loc>${base}${p.slug==='index'?'':'pages/'+p.slug+'.html'}</loc><lastmod>${today}</lastmod></url>`).join('\n')+'\n</urlset>\n');
console.log('built',pages.length,'pages');
