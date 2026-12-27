/* TikTok Counter v10.1.0 test: save card like the top card; history trash only; tap anywhere on a history name/item to open save/share/copy data and return its link to the search box without opening the keyboard. */
(function(){
'use strict'; var suppressAutoSaveUntil=0;
var $=function(id){return document.getElementById(id);};
function addStyle(){
  if($('fixes1010Style'))return;
  var s=document.createElement('style');s.id='fixes1010Style';
  s.textContent=[
    '#dlResult.panel{padding:21px;border-radius:var(--radius);background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,.012));border:1px solid var(--line);box-shadow:var(--shadow)}',
    '#dlHistPanel .hist-item{cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#dlHistPanel .hist-acts{display:flex!important;align-items:center;justify-content:center;min-width:44px}',
    '#dlHistPanel .hist-acts .mini-btn:not(.del){display:none!important}',
    '#dlHistPanel .hist-acts .mini-btn.del{width:40px;height:40px;font-size:17px}'
  ].join('\n');
  document.head.appendChild(s);
}
function placeSaveCard(){
  var result=$('dlResult'),input=$('dlInput');
  if(!result||!input)return;
  var top=input.closest('.panel');
  if(!top||!top.parentElement)return;
  result.classList.add('panel');
  ['margin','padding','border','border-top','background','box-shadow','border-radius'].forEach(function(p){result.style.removeProperty(p);});
  if(result.parentElement!==top.parentElement||result.previousElementSibling!==top)top.after(result);
}
function linkForRow(row){
  var rows=Array.prototype.slice.call(document.querySelectorAll('#dlHistPanel .hist-item'));
  var i=rows.indexOf(row);
  try{
    var history=JSON.parse(localStorage.getItem('ttVideoHistory')||'[]');
    return (history[i]&&history[i].link)||'';
  }catch(e){return '';}
}
function showSaveCardWhenReady(){
  var tries=0;
  var timer=setInterval(function(){
    tries++;
    var result=$('dlResult');
    if(result&&!result.hidden){
      clearInterval(timer);
      placeSaveCard();
      result.scrollIntoView({behavior:'smooth',block:'start'});
    }else if(tries>60)clearInterval(timer);
  },250);
}
function openHistoryRow(row){
  var link=linkForRow(row),input=$('dlInput'),openBtn=$('dlOpenBtn');
  if(!link||!input||!openBtn)return;
  input.value=link;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  input.blur();
  placeSaveCard();
  suppressAutoSaveUntil=Date.now()+30000; openBtn.click();
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  input.blur();
  showSaveCardWhenReady();
}
document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return; if(!e.isTrusted&&Date.now()<suppressAutoSaveUntil&&e.target.closest('#dlSaveBtn')){e.preventDefault();e.stopPropagation();suppressAutoSaveUntil=0;return;}
  var row=e.target.closest('#dlHistPanel .hist-item');
  if(!row)return;
  if(e.target.closest('.mini-btn.del'))return;
  e.preventDefault();
  e.stopPropagation();
  openHistoryRow(row);
},true);
function init(){
  addStyle();
  placeSaveCard();
  document.querySelectorAll('#setVersion,.version,#appVersion').forEach(function(el){
    if(el.textContent.indexOf('10.0.9')>-1)el.textContent=el.textContent.replace(/10\.0\.9/g,'10.1.0');
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
