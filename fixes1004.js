(function(){
'use strict';
if(window.__akFix1004)return;window.__akFix1004=1;
var css=document.createElement('style');
css.textContent='.app>header.header-actions-v1004{direction:rtl!important;position:static!important;justify-content:flex-start!important;align-items:center!important;padding-left:0!important;padding-right:0!important}'+'.app>header.header-actions-v1004 .brand{order:1;direction:rtl;flex:0 1 auto;min-width:0;justify-content:flex-start;text-align:right;margin:0}'+'.app>header.header-actions-v1004 #bellBtn{order:2;position:static!important;transform:none!important;margin-inline-start:auto!important;margin-inline-end:0!important;flex:0 0 auto}'+'.app>header.header-actions-v1004 #accountOpenBtn{order:3;position:static!important;transform:none!important;margin:0!important;flex:0 0 auto}'+'.saved-video-title{-webkit-line-clamp:2!important;max-height:3.2em}'+'.saved-video-card{padding-bottom:14px!important}'+'.saved-video-more{display:inline-block;margin-top:8px;padding:5px 10px;border:1px solid var(--border);border-radius:999px;background:var(--panel);color:var(--accent);font-size:12px;font-weight:800}';
document.head.appendChild(css);
function arrangeHeader(){
var header=document.querySelector('.app>header');if(!header)return;
if(!header.classList.contains('header-actions-v1004'))header.classList.add('header-actions-v1004');
var brand=header.querySelector('.brand');var bell=document.getElementById('bellBtn');var account=document.getElementById('accountOpenBtn');
if(brand&&header.firstElementChild!==brand)header.insertBefore(brand,header.firstElementChild);
if(bell&&bell.parentElement!==header)header.appendChild(bell);
if(account&&bell&&account.previousElementSibling!==bell)bell.after(account);
else if(account&&account.parentElement!==header)header.appendChild(account);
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
function run(){arrangeHeader();fixSavedLinks();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});
setInterval(arrangeHeader,700);
setTimeout(run,400);setTimeout(run,1200);
})();
