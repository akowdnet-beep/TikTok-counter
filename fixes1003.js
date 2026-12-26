(function(){
'use strict';
if(window.__akFix1003)return;window.__akFix1003=1;
var css=document.createElement('style');
css.textContent='.app>header{direction:rtl!important;position:static!important;justify-content:space-between!important;padding-left:0!important;padding-right:0!important}'+'.app>header .brand{order:1;direction:rtl;flex:0 1 auto;min-width:0;justify-content:flex-start;text-align:right;margin:0}'+'.header-actions-v1003{order:2;display:flex;align-items:center;gap:10px;direction:ltr;flex:0 0 auto;margin-inline-start:auto}'+'.header-actions-v1003 #bellBtn,.header-actions-v1003 #cloudAccountBtn{position:static!important;margin:0!important;flex:0 0 auto}'+'.saved-video-title{-webkit-line-clamp:2!important;max-height:3.2em}'+'.saved-video-card{padding-bottom:14px!important}'+'.saved-video-more{display:inline-block;margin-top:8px;padding:5px 10px;border:1px solid var(--border);border-radius:999px;background:var(--panel);color:var(--accent);font-size:12px;font-weight:800}';
document.head.appendChild(css);
function moveButtons(){
var header=document.querySelector('.app>header');if(!header)return;
var row=header.querySelector('.header-actions-v1003');
if(!row){row=document.createElement('div');row.className='header-actions-v1003';header.appendChild(row);}
var bell=document.getElementById('bellBtn');var account=document.getElementById('cloudAccountBtn');
if(bell&&bell.parentElement!==row)row.appendChild(bell);
if(account&&account.parentElement!==row)row.appendChild(account);
if(bell){bell.style.position='static';bell.style.margin='0';}
if(account){account.style.position='static';account.style.margin='0';}
}
function toggleExpanded(card,link,btn,expanded){
card.classList.toggle('expanded',expanded);
link.style.webkitLineClamp=expanded?'unset':'2';
link.style.maxHeight=expanded?'none':'3.2em';
link.style.overflow=expanded?'visible':'hidden';
link.style.display=expanded?'block':'-webkit-box';
btn.textContent=expanded?(document.documentElement.lang==='en'?'Show less':'عرض أقل'):(document.documentElement.lang==='en'?'Show more':'عرض المزيد');
}
function fixSavedLinks(){
document.querySelectorAll('.saved-video-card').forEach(function(card){
if(card.dataset.moreReady)return;
var link=card.querySelector('.saved-video-title');if(!link)return;
card.dataset.moreReady='1';
var btn=document.createElement('button');btn.type='button';btn.className='saved-video-more';btn.textContent=document.documentElement.lang==='en'?'Show more':'عرض المزيد';
link.insertAdjacentElement('afterend',btn);
btn.addEventListener('click',function(){toggleExpanded(card,link,btn,!card.classList.contains('expanded'));});
});
}
function run(){moveButtons();fixSavedLinks();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});
setTimeout(run,400);setTimeout(run,1200);
})();
