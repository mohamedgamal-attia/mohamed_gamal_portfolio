/* The roadmap data and verified episode URLs live in assets/data/odoo-series.js. */
(function(){
'use strict';
const data=window.MG_ODOO_SERIES;
if(!data)return;
const root=document.getElementById('roadmap');
const names={youtube:'YouTube',tiktok:'TikTok',facebook:'Facebook',instagram:'Instagram'};
const total=data.stages.reduce((n,s)=>n+s.count,0);
const published=data.episodes.filter(e=>e.status==='published').length;
let lang='en';
try{lang=localStorage.getItem('mg-lang')||((navigator.language||'en').startsWith('ar')?'ar':'en')}catch(e){}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;}
function t(en,ar){return lang==='ar'?ar:en;}
function youtubeId(url){try{const u=new URL(url);let id='';if(u.hostname==='youtu.be')id=u.pathname.slice(1).split('/')[0];else if(['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)){id=u.searchParams.get('v')||(/^\/(?:shorts|embed|live)\/([^/]+)/.exec(u.pathname)||[])[1]||'';}return /^[A-Za-z0-9_-]{11}$/.test(id)?id:null;}catch(e){return null;}}
function videoPlayer(ep){const id=youtubeId(ep.links&&ep.links.youtube);if(!id)return null;const box=node('div','learn-player');const button=node('button','learn-play',t('Play on YouTube','شاهد على YouTube'));button.type='button';button.setAttribute('aria-label',t('Play episode ','شغّل الحلقة ')+ep.id);button.addEventListener('click',()=>{const frame=node('iframe','learn-frame');frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1';frame.title=ep[lang];frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';box.replaceChildren(frame);});box.append(button);return box;}
function render(){
const open=new Set(Array.from(root.querySelectorAll('details[open]')).map(e=>e.dataset.stage));
const first=!root.children.length;
document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.documentElement.classList.toggle('is-rtl',lang==='ar');
document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset[lang]);
document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
document.getElementById('total').textContent=total;document.getElementById('stages').textContent=data.stages.length;document.getElementById('published').textContent=published;
const progress=document.querySelector('.learn-progress');progress.setAttribute('aria-valuemax',total);progress.setAttribute('aria-valuenow',published);progress.firstElementChild.style.width=(published/total*100)+'%';
root.replaceChildren();let offset=0;
data.stages.forEach(s=>{
const details=node('details','learn-stage');details.dataset.stage=s.id;details.open=first?s.id===1:open.has(String(s.id));
const summary=node('summary');summary.append(node('span','learn-num',String(s.id).padStart(2,'0')));
const title=node('span','learn-stage-name');title.append(node('strong',null,s[lang]),node('small',null,t('Episodes ','الحلقات ')+(offset+1)+'–'+(offset+s.count)+' · '+data.episodes.filter(e=>e.stage===s.id&&e.status==='published').length+'/'+s.count+' '+t('published','منشورة')));summary.append(title,node('span','learn-chevron','›'));details.append(summary);
const lessons=node('div','learn-lessons');
for(let i=1;i<=s.count;i++){const id=offset+i;const ep=data.episodes.find(e=>e.id===id&&e.stage===s.id);const row=node('div','learn-lesson');row.append(node('span','learn-lesson-num',String(id).padStart(3,'0')));const label=node('div','learn-lesson-name');label.append(node('strong',null,ep?ep[lang]:t('Episode '+id,'الحلقة '+id)),node('small',null,ep&&ep.status==='published'?t('Published','منشورة'):t('Coming soon','قريبًا')));row.append(label);const watch=node('div','learn-watch');if(ep&&ep.status==='published'){Object.entries(ep.links||{}).forEach(([platform,url])=>{if(!names[platform]||!/^https:\/\//.test(url))return;const a=node('a',null,names[platform]+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';watch.append(a);});if(!watch.children.length)watch.append(node('span','learn-upcoming',t('Links coming soon','الروابط قريبًا')))}else watch.append(node('span','learn-upcoming',t('Not released yet','لم تُنشر بعد')));row.append(watch);if(ep&&ep.status==='published'){const player=videoPlayer(ep);if(player)row.append(player);}lessons.append(row);}
details.append(lessons);root.append(details);offset+=s.count;});
}
lang=lang==='ar'?'ar':'en';document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;try{localStorage.setItem('mg-lang',lang)}catch(e){}render()}));render();
})();