/* v10.0.7: save-button overflow + phone-back/X close popup or page */
(function(){
'use strict';
var css=document.createElement('style');
css.textContent=[
'#dlSaveBtn,.save-btn,[id*="Save"],[id*="save"],button.tc-save-long{box-sizing:border-box!important;max-width:100%!important;min-width:0!important;white-space:normal!important;overflow:hidden!important;text-overflow:ellipsis!important;overflow-wrap:anywhere!important;word-break:break-word!important;line-height:1.35!important;height:auto!important;min-height:52px!important;padding:10px 14px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;gap:8px}',
'#dlSaveBtn *,button.tc-save-long *{min-width:0!important;max-width:100%!important;white-space:normal!important;overflow:hidden!important;text-overflow:ellipsis!important}',
'.modal,.popup,[role="dialog"]{box-sizing:border-box;max-width:100vw}'
].join('\n');
document.head.appendChild(css);
function isVisible(el){if(!el)return false;var s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0;}
function popupCandidates(){
 var sel='.modal.open,.modal.show,.modal.active,.popup.open,.popup.show,.popup.active,[role="dialog"],[id$="Modal"],[id$="modal"],[id$="Popup"],[id$="popup"],.sheet.open,.drawer.open';
 return Array.prototype.slice.call(document.querySelectorAll(sel)).filter(isVisible);
}
function closeEl(el){
 if(!el)return false;
 el.classList.remove('open','show','active','visible');
 el.setAttribute('aria-hidden','true');
 if(el.tagName==='DIALOG'&&el.close)try{el.close()}catch(e){}
 el.style.display='none';
 document.body.classList.remove('modal-open','popup-open','no-scroll');
 document.body.style.overflow='';
 return true;
}
function closeTopPopup(){
 var list=popupCandidates();
 if(!list.length)return false;
 return closeEl(list[list.length-1]);
}
function activePage(){
 var p=document.querySelector('.page.active,.tab-page.active,[data-page].active,section.active');
 return p;
}
function goHome(){
 var home=document.querySelector('[data-tab="home"],[data-page="home"],#navHome,.nav-home');
 if(home){home.click();return true;}
 return false;
}
window.__tcHandleBack=function(){
 if(closeTopPopup())return true;
 var p=activePage();
 var id=p&&(p.id||p.getAttribute('data-page')||'');
 if(p&&!/home|main|عداد/i.test(id))return goHome();
 return false;
};
window.addEventListener('popstate',function(){window.__tcHandleBack();});
document.addEventListener('click',function(e){
 var btn=e.target.closest&&e.target.closest('button,a,[role="button"]');
 if(!btn)return;
 var label=(btn.getAttribute('aria-label')||btn.title||btn.textContent||'').trim();
 var isX=/^(×|✕|✖|x|X)$/.test(label)||/إغلاق|close/i.test(label)||btn.classList.contains('close')||btn.classList.contains('modal-close')||btn.hasAttribute('data-close');
 if(!isX)return;
 var popup=btn.closest('.modal,.popup,[role="dialog"],[id$="Modal"],[id$="modal"],[id$="Popup"],[id$="popup"],.sheet,.drawer');
 if(popup){e.preventDefault();e.stopPropagation();closeEl(popup);}
},true);
function fixSaveButtons(root){
 var btns=(root||document).querySelectorAll?Array.prototype.slice.call((root||document).querySelectorAll('button')):[];
 btns.forEach(function(b){
  var t=(b.textContent||'').trim();
  if(/جار.*الحفظ.*التحقق|الحفظ والتحقق|جار.*الحفظ/.test(t)){b.classList.add('tc-save-long');b.title=t;}
 });
}
fixSaveButtons(document);
new MutationObserver(function(ms){ms.forEach(function(m){fixSaveButtons(document);});}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
})();
