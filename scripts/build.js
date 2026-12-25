// Pre-renders the page content into the HTML files so search engines see real text.
// Usage: node scripts/build.js   (run automatically by GitHub Actions when content.json changes)
const fs=require('fs');
const path=require('path');
process.chdir(path.join(__dirname,'..'));
const R=require('../js/render.js');
const c=JSON.parse(fs.readFileSync('data/content.json','utf8'));
const pages=['index','biography','research','publications','books','courses','projects','students','events'];
const swap=(h,tag,inner)=>h.replace(new RegExp('<!--'+tag+'-->[\\s\\S]*?<!--/'+tag+'-->'),()=>'<!--'+tag+'-->'+inner+'<!--/'+tag+'-->');
const ver=Date.now().toString().slice(0,-5);
let changed=0;
for(const p of pages){
  const f=p+'.html';let h=fs.readFileSync(f,'utf8');const o=h;
  h=swap(h,'app',R[p](c));
  h=h.replace(/(src|href)="((?:js\/render\.js|js\/site\.js|css\/style\.css))(\?v=\d+)?"/g,(m,a,f)=>a+'="'+f+'?v='+ver+'"');
  if(p==='index')h=swap(h,'hero',R.hero(c));
  if(h!==o){fs.writeFileSync(f,h);changed++}
}
const base=(c.site&&c.site.url)||'';
const today=new Date().toISOString().slice(0,10);
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>`<url><loc>${base}${p==='index'?'':p+'.html'}</loc><lastmod>${today}</lastmod></url>`).join('\n')+'\n</urlset>\n');
console.log('pre-rendered',changed,'page(s)');
