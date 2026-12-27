/* TikTok Tracker v10.1.1 - counter fix, thin save bar, bell/account swap + working */
(function(){
'use strict';
if(window.__fixes1011)return;window.__fixes1011=true;
var css='.cloud-panel,.account-panel{padding:7px 12px!important;margin-bottom:10px!important;gap:10px!important;border-radius:14px!important}'+'.cloud-avatar,.cloud-panel img,.account-panel .avatar{width:34px!important;height:34px!important;flex-basis:34px!important;font-size:18px!important}'+'.cloud-panel *,.account-panel *{line-height:1.3!important}'+'.saved-toggle{padding:9px 14px!important}'+'.saved-icon{width:32px!important;height:32px!important;flex-basis:32px!important}';
var st=document.createElement('style');st.id='fixes1011-style';st.textContent=css;(document.head||document.documentElement).appendChild(st);
function txt(el){return ((el.getAttribute&&((el.getAttribute('aria-label')||'')+' '+(el.getAttribute('title')||'')))||'')+' '+(el.textContent||'');}
function findAccount(bell){var hs=document.querySelectorAll('button,a');for(var i=0;i<hs.length;i++){var b=hs[i];if(b!==bell&&/الحساب/.test(txt(b))){var r=b.getBoundingClientRect();if(r.top<160&&r.width>0)return b;}}return null;}
function swap(){var bell=document.getElementById('bellBtn');if(!bell||bell.dataset.swap1011)return false;var acc=findAccount(bell);if(!acc)return false;var p1=document.createComment('s1'),p2=document.createComment('s2');bell.parentNode.insertBefore(p1,bell);acc.parentNode.insertBefore(p2,acc);p1.parentNode.insertBefore(acc,p1);p2.parentNode.insertBefore(bell,p2);p1.remove();p2.remove();bell.dataset.swap1011='1';acc.dataset.swap1011='1';return true;}
function openModal(m){if(!m)return false;m.classList.add('open');m.style.display='flex';document.body.classList.add('modal-open');return true;}
function closeModal(m){if(!m)return;m.classList.remove('open');m.style.display='';if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-open');}
function accountModal(){var ms=document.querySelectorAll('.modal');for(var i=0;i<ms.length;i++){if(/الحساب والمزامنة/.test(ms[i].textContent||''))return ms[i];}return null;}
document.addEventListener('click',function(e){
 var bell=e.target.closest&&e.target.closest('#bellBtn');
 if(bell){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var m=document.getElementById('msgModal');if(m){var l=document.getElementById('msgList');if(l&&!l.children.length)l.innerHTML='<div class="empty">لا توجد إشعارات بعد.</div>';openModal(m);var bd=document.getElementById('bellDot');if(bd)bd.style.display='none';}return;}
 var close=e.target.closest&&e.target.closest('[data-close],.modal-close,.close-btn');
 if(close){var mm=close.closest('.modal');setTimeout(function(){closeModal(mm);},60);return;}
 if(e.target.classList&&e.target.classList.contains('modal')){closeModal(e.target);return;}
 var acc=e.target.closest&&e.target.closest('button,a');
 if(acc&&acc.id!=='bellBtn'&&/الحساب/.test(txt(acc))&&acc.getBoundingClientRect().top<160){setTimeout(function(){var am=accountModal();if(am&&!am.classList.contains('open'))openModal(am);},350);}
},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){document.querySelectorAll('.modal.open').forEach(closeModal);}});
var tries=0;
function counterWatch(){var n=document.getElementById('followers');var v=n?(n.textContent||'').trim():'';if(v&&/\d/.test(v))return;if(tries>=3)return;tries++;var r=document.getElementById('refreshBtn');if(r&&!r.disabled)r.click();setTimeout(counterWatch,9000);}
function version(){if(!document.body)return;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var node;while(node=w.nextNode()){if(/10\.1\.0/.test(node.nodeValue))node.nodeValue=node.nodeValue.replace(/10\.1\.0/g,'10.1.1');}}
function init(){swap();version();setTimeout(swap,800);setTimeout(swap,2500);setTimeout(version,1200);setTimeout(counterWatch,7000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
var mo=new MutationObserver(function(){if(swap())mo.disconnect();});mo.observe(document.documentElement,{childList:true,subtree:true});setTimeout(function(){mo.disconnect();},15000);
})();
