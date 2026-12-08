/* The roadmap data and verified episode URLs live in assets/data/odoo-series.js. */
(function(){
'use strict';
const data=window.MG_ODOO_SERIES;
if(!data)return;
const root=document.getElementById('roadmap');
const names={youtube:'YouTube',tiktok:'TikTok',facebook:'Facebook',instagram:'Instagram'};
const platformIcons={"youtube":"<path fill=\"#FF0000\" d=\"M23 7c-.3-1.4-1.4-2.5-2.8-2.8C18.2 3.7 12 3.7 12 3.7s-6.2 0-8.2.5C2.4 4.5 1.3 5.6 1 7a29 29 0 0 0 0 10c.3 1.4 1.4 2.5 2.8 2.8 2 .5 8.2.5 8.2.5s6.2 0 8.2-.5c1.4-.3 2.5-1.4 2.8-2.8a29 29 0 0 0 0-10Z\"/><path fill=\"#fff\" d=\"m10 8 6 4-6 4Z\"/>","tiktok":"<path fill=\"currentColor\" d=\"M16 2h3c.3 2.5 1.7 4 4 4.5v3a9 9 0 0 1-4-1.3V16a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3Z\"/>","facebook":"<circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"#1877F2\"/><path fill=\"#fff\" d=\"M13.5 22v-8h2.7l.4-3h-3.1V9c0-.9.3-1.5 1.6-1.5h1.7V4.8c-.4-.1-1.4-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8Z\"/>","instagram":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\" fill=\"none\" stroke=\"#E1306C\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"none\" stroke=\"#E1306C\" stroke-width=\"2\"/><circle cx=\"17.5\" cy=\"6.5\" r=\"1.2\" fill=\"#E1306C\"/>"};
function platformIcon(platform){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('aria-hidden','true');svg.style.flexShrink='0';svg.innerHTML=platformIcons[platform]||'';return svg;}
const total=data.stages.reduce((n,s)=>n+s.count,0);
const published=data.episodes.filter(e=>e.status==='published').length;
let lang='en';
try{lang=localStorage.getItem('mg-lang')||((navigator.language||'en').startsWith('ar')?'ar':'en')}catch(e){}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;}
function t(en,ar){return lang==='ar'?ar:en;}
function youtubeId(url){try{const u=new URL(url);let id='';if(u.hostname==='youtu.be')id=u.pathname.slice(1).split('/')[0];else if(['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)){id=u.searchParams.get('v')||(/^\/(?:shorts|embed|live)\/([^/]+)/.exec(u.pathname)||[])[1]||'';}return /^[A-Za-z0-9_-]{11}$/.test(id)?id:null;}catch(e){return null;}}
function videoPlayer(ep){
const id=youtubeId(ep.links&&ep.links.youtube);if(!id)return null;
const box=node('div','learn-player');
const button=node('button','learn-play');button.type='button';
button.setAttribute('aria-label',(typeof ep.id==='number'?t('Play episode ','شغّل الحلقة ')+ep.id+': ':t('Play recap: ','شغّل الملخص: '))+ep[lang]);
const img=node('img','learn-poster');img.alt='';img.width=480;img.height=360;img.loading='lazy';img.decoding='async';
img.referrerPolicy='no-referrer';
const sources=['hqdefault.jpg','mqdefault.jpg','0.jpg'];let attempt=0;
img.addEventListener('error',()=>{if(++attempt<sources.length){img.src='https://i.ytimg.com/vi/'+id+'/'+sources[attempt];}else{img.hidden=true;box.classList.add('learn-poster-missing');}});
img.src='https://i.ytimg.com/vi/'+id+'/'+sources[0];
const play=node('span','learn-play-icon');play.setAttribute('aria-hidden','true');
play.innerHTML='<svg viewBox="0 0 68 48" width="68" height="48" focusable="false" aria-hidden="true"><rect x="1" y="1" width="66" height="46" rx="12" fill="#ff0033"/><path d="M27 14L45 24L27 34Z" fill="#fff"/></svg>';
button.append(img,play);
button.addEventListener('click',()=>{const frame=node('iframe','learn-frame');frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1';frame.title=ep[lang];frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';box.replaceChildren(frame);frame.focus();});
box.append(button);return box;}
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
for(let i=1;i<=s.count;i++){const id=offset+i;const ep=data.episodes.find(e=>e.id===id&&e.stage===s.id);const row=node('div','learn-lesson');row.append(node('span','learn-lesson-num',String(id).padStart(3,'0')));const label=node('div','learn-lesson-name');label.append(node('strong',null,ep?ep[lang]:t('Episode '+id,'الحلقة '+id)),node('small',null,ep&&ep.status==='published'?t('Published','منشورة'):t('Coming soon','قريبًا')));row.append(label);const watch=node('div','learn-watch');if(ep&&ep.status==='published'){Object.keys(names).forEach(platform=>{const url=(ep.links||{})[platform];if(!names[platform]||!/^https:\/\//.test(url))return;const a=node('a',null);a.append(platformIcon(platform),document.createTextNode(names[platform]+' ↗'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';watch.append(a);});if(!watch.children.length)watch.append(node('span','learn-upcoming',t('Links coming soon','الروابط قريبًا')))}else watch.append(node('span','learn-upcoming',t('Not released yet','لم تُنشر بعد')));row.append(watch);if(ep&&ep.status==='published'){const player=videoPlayer(ep);if(player)row.append(player);}lessons.append(row);}
// Bonus recaps are not included in the numbered episode progress.
(data.recaps||[]).filter(ep=>ep.stage===s.id&&ep.status==='published').forEach(ep=>{
const row=node('div','learn-lesson');
row.append(node('span','learn-lesson-num','★'));
const label=node('div','learn-lesson-name');label.append(node('strong',null,ep[lang]),node('small',null,t('Bonus recap','ملخص إضافي')));row.append(label);
const watch=node('div','learn-watch');Object.keys(names).forEach(platform=>{const url=(ep.links||{})[platform];if(!/^https:\/\//.test(url))return;const a=node('a',null);a.append(platformIcon(platform),document.createTextNode(names[platform]+' ↗'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';watch.append(a);});row.append(watch);
const player=videoPlayer(ep);if(player)row.append(player);lessons.append(row);
});
details.append(lessons);root.append(details);offset+=s.count;});
}
lang=lang==='ar'?'ar':'en';document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;try{localStorage.setItem('mg-lang',lang)}catch(e){}render()}));render();
})();