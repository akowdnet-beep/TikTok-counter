/* TikTok Tracker v10.1.1 - counter fix, thin save bar, bell/account swap + working */
(function(){
'use strict';
if(window.__fixes1011)return;window.__fixes1011=true;
var css='.account-panel{padding:8px 12px!important;margin-bottom:10px!important;gap:10px!important;border-radius:14px!important}'+'.account-panel .avatar,.account-panel img,.account-panel .saved-icon{width:34px!important;height:34px!important;flex-basis:34px!important}'+'.account-panel *{line-height:1.35!important}'+'.saved-toggle{padding:9px 14px!important}'+'.saved-icon{width:32px!important;height:32px!important;flex-basis:32px!important}'+'.saved-panel{margin-bottom:10px!important}';
var st=document.createElement('style');st.id='fixes1011-style';st.textContent=css;(document.head||document.documentElement).appendChild(st);
function txt(el){return ((el.getAttribute&&((el.getAttribute('aria-label')||'')+' '+(el.getAttribute('title')||'')))||'')+' '+(el.textContent||'');}
function findAccount(bell){var hs=document.querySelectorAll('header button,header a,.topbar button,.header button');for(var i=0;i<hs.length;i++){var b=hs[i];if(b!==bell&&/الحساب/.test(txt(b)))return b;}return null;}
function swap(){var bell=document.getElementById('bellBtn');if(!bell)return false;var acc=findAccount(bell);if(!acc||acc.dataset.swap1011)return !!acc;if(bell.parentNode!==acc.parentNode)return false;var ph=document.createComment('swap1011');bell.parentNode.insertBefore(ph,bell);acc.parentNode.insertBefore(bell,acc);ph.parentNode.insertBefore(acc,ph);ph.remove();bell.dataset.swap1011='1';acc.dataset.swap1011='1';return true;}
function openModal(m){if(!m)return false;m.classList.add('open');m.style.display='flex';document.body.classList.add('modal-open');return true;}
function closeModal(m){if(!m)return;m.classList.remove('open');m.style.display='';if(!document.querySelector('.modal.open'))document.body.classList.remove('modal-open');}
function accountModal(){var ms=document.querySelectorAll('.modal');for(var i=0;i<ms.length;i++){if(/الحساب والمزامنة/.test(ms[i].textContent||''))return ms[i];}return null;}
document.addEventListener('click',function(e){
 var bell=e.target.closest&&e.target.closest('#bellBtn');
 if(bell){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var m=document.getElementById('msgModal');if(m){var l=document.getElementById('msgList');if(l&&!l.children.length)l.innerHTML='<div class="empty">لا توجد إشعارات بعد.</div>';openModal(m);var bd=document.getElementById('bellDot');if(bd)bd.style.display='none';}return;}
 var close=e.target.closest&&e.target.closest('[data-close],.modal-close,.close-btn');
 if(close){var mm=close.closest('.modal');setTimeout(function(){closeModal(mm);},60);return;}
 if(e.target.classList&&e.target.classList.contains('modal')){closeModal(e.target);return;}
 var acc=e.target.closest&&e.target.closest('header button,header a');
 if(acc&&acc.id!=='bellBtn'&&/الحساب/.test(txt(acc))){setTimeout(function(){var am=accountModal();if(am&&!am.classList.contains('open'))openModal(am);},350);}
},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){document.querySelectorAll('.modal.open').forEach(closeModal);}});
var tries=0;
function counterWatch(){var n=document.getElementById('followers');var v=n?(n.textContent||'').trim():'';if(v&&v!=='—'&&v!=='-'&&/\d/.test(v))return;if(tries>=3)return;tries++;var r=document.getElementById('refreshBtn');if(r&&!r.disabled)r.click();setTimeout(counterWatch,9000);}
function version(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var node;while(node=w.nextNode()){if(/10\.1\.0/.test(node.nodeValue))node.nodeValue=node.nodeValue.replace(/10\.1\.0/g,'10.1.1');}}
function init(){swap();version();setTimeout(swap,800);setTimeout(swap,2500);setTimeout(version,1200);setTimeout(counterWatch,7000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
new MutationObserver(function(){swap();}).observe(document.documentElement,{childList:true,subtree:true});
})();
