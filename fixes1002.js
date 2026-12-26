(function(){
if(window.__fixes1002)return;window.__fixes1002=1;
var css=document.createElement('style');css.id='fixes1002-style';
css.textContent=[
'header{position:static!important;top:auto!important;inset:auto!important;border-radius:24px!important;overflow:hidden!important;background-clip:padding-box!important}',
'.header-actions-v1002{display:flex!important;direction:ltr!important;gap:10px!important;align-items:center!important;justify-content:flex-start!important;position:static!important;padding:14px 16px 2px!important;margin:0!important}',
'#bellBtn,#accountOpenBtn{position:static!important;top:auto!important;left:auto!important;right:auto!important;bottom:auto!important;transform:none!important;width:42px!important;height:42px!important;min-width:42px!important;border-radius:50%!important;margin:0!important;flex:0 0 42px!important}',
'.card,.result-card,#dlResult,.dl-result-card,.account-card,.saved-panel,.history-panel,.settings-card{border-radius:22px!important;overflow:hidden!important;background-clip:padding-box!important}',
'.search-box{border-radius:22px!important;background-clip:padding-box!important}',
'.search-box input,.search-box button{border-radius:16px!important}',
'.history-item,.saved-account-item{border-radius:16px!important;overflow:hidden!important}',
'#dlResultTitle{display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important;overflow:hidden!important;max-height:3.1em!important}',
'#dlResultTitle.expanded-v1002{-webkit-line-clamp:unset!important;line-clamp:unset!important;max-height:none!important;overflow:visible!important}',
'#titleMoreBtn{align-items:center!important;justify-content:center!important;width:28px!important;height:22px!important;min-width:28px!important;padding:0!important;margin:4px 0 0!important;border-radius:999px!important;font-size:13px!important;line-height:1!important}'
].join('\n');
document.head.appendChild(css);
function apply(){
 var header=document.querySelector('header');
 var bell=document.getElementById('bellBtn');
 var account=document.getElementById('accountOpenBtn');
 if(header&&(bell||account)){
  var row=header.querySelector('.header-actions-v1002');
  if(!row){row=document.createElement('div');row.className='header-actions-v1002';header.insertBefore(row,header.firstChild);}
  if(account&&account.parentNode!==row)row.appendChild(account);
  if(bell&&bell.parentNode!==row)row.appendChild(bell);
 }
 var title=document.getElementById('dlResultTitle');
 var btn=document.getElementById('titleMoreBtn');
 if(title&&btn){
  var expanded=title.classList.contains('expanded-v1002');
  var long=(title.textContent||'').trim().length>90||title.scrollHeight>title.clientHeight+2;
  btn.style.display=(long||expanded)?'inline-flex':'none';
  btn.textContent=expanded?'\u2303':'\u2304';
  btn.setAttribute('aria-label',expanded?'Collapse title':'Expand title');
  btn.setAttribute('aria-expanded',expanded?'true':'false');
 }
}
document.addEventListener('click',function(e){
 var btn=e.target.closest&&e.target.closest('#titleMoreBtn');
 if(!btn)return;
 var title=document.getElementById('dlResultTitle');
 if(!title)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 title.classList.toggle('expanded-v1002');
 title.classList.remove('expanded');
 apply();
},true);
var suppressUntil=0;
var savedSel='.history-item,.saved-account-item,.saved-link,.saved-item,[data-saved-link],#dlHistoryList>*,#savedAccountsList>*,#searchHistoryList>*';
function blurInputs(){var a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))a.blur();}
document.addEventListener('pointerdown',function(e){
 if(e.target.closest&&e.target.closest('input,textarea,select')){suppressUntil=0;return;}
 if(e.target.closest&&e.target.closest(savedSel)){suppressUntil=Date.now()+1500;blurInputs();}
},true);
document.addEventListener('click',function(e){
 if(e.target.closest&&e.target.closest('input,textarea,select'))return;
 if(e.target.closest&&e.target.closest(savedSel)){
  suppressUntil=Date.now()+1500;
  [0,30,80,200,500,900].forEach(function(ms){setTimeout(blurInputs,ms);});
 }
},true);
document.addEventListener('focusin',function(e){
 if(Date.now()<suppressUntil&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){setTimeout(function(){e.target.blur();},0);}
},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
setInterval(apply,350);
})();
