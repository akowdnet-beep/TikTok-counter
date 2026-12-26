/* v10.0.5 header-bell-first-account-left bell-circular-centered badge-centered-on-bell no-copy-title no-more-button title-two-lines verified-video-save */
(function(){
'use strict';
var css=document.createElement('style');
css.textContent=[
'#bellBtn{order:2!important;margin-inline-start:auto!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;border-radius:50%!important;display:grid!important;place-items:center!important;padding:0!important;position:relative!important;flex:0 0 44px!important}',
'#accountOpenBtn{order:3!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;border-radius:50%!important;display:grid!important;place-items:center!important;padding:0!important;flex:0 0 44px!important}',
'#bellBtn svg,#accountOpenBtn svg{display:block!important;margin:auto!important}',
'#bellBtn .bell-badge,#bellBadge{top:-8px!important;right:auto!important;left:50%!important;inset-inline-start:auto!important;inset-inline-end:auto!important;transform:translateX(-50%)!important;margin:0!important;z-index:3!important}',
'.copy-title-btn,.more-btn,.saved-video-more,#dlCopyTitleBtn{display:none!important}',
'.saved-video-title,#dlResultTitle,.dl-title-wrap .dl-item-title,.dl-title-wrap .dl-title,.dl-item .dl-item-title,.dl-item .dl-title{display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important;overflow:hidden!important;text-overflow:ellipsis!important;max-height:2.9em!important}'
].join('\n');
document.head.appendChild(css);
function clean(){
  document.querySelectorAll('.copy-title-btn,.more-btn,.saved-video-more,#dlCopyTitleBtn').forEach(function(el){el.remove();});
  document.querySelectorAll('button').forEach(function(b){var t=(b.textContent||'').trim();if(t==='نسخ العنوان'||t==='عرض المزيد'||t==='عرض أقل')b.remove();});
  var bell=document.getElementById('bellBtn');if(bell){bell.style.setProperty('width','44px','important');bell.style.setProperty('height','44px','important');bell.style.setProperty('min-width','44px','important');bell.style.setProperty('border-radius','50%','important');bell.style.setProperty('display','grid','important');bell.style.setProperty('place-items','center','important');bell.style.setProperty('padding','0','important');bell.style.setProperty('flex','0 0 44px','important');var bd=document.getElementById('bellBadge')||bell.querySelector('.bell-badge');if(bd){bd.style.setProperty('left','50%','important');bd.style.setProperty('right','auto','important');bd.style.setProperty('top','-8px','important');bd.style.setProperty('transform','translateX(-50%)','important');}}
  if(bell&&bell.parentElement){bell.parentElement.querySelectorAll('button').forEach(function(b){if(b!==bell)b.style.setProperty('border-radius','50%','important');});}
}
clean();
new MutationObserver(clean).observe(document.documentElement,{childList:true,subtree:true});
setInterval(clean,1500);
function uniq(a){return a.filter(function(v,i){return v&&/^https?:\/\//.test(v)&&a.indexOf(v)===i;});}
function nativeSave(url,name){
  return new Promise(function(resolve){
    var done=false;
    var timer=setTimeout(function(){if(!done){done=true;resolve({ok:false,error:'timeout'});}},240000);
    window.__ttSaveResult=function(ok,savedName,bytes,error){if(done)return;done=true;clearTimeout(timer);resolve({ok:!!ok,name:savedName,bytes:Number(bytes)||0,error:error||''});};
    try{window.AndroidBridge.saveVideo(url,name);}catch(e){clearTimeout(timer);resolve({ok:false,error:String(e)});}
  });
}
async function webSave(url,name){
  var r=await fetch(url,{headers:{'Accept':'video/*,*/*'}});
  if(!r.ok)throw new Error('HTTP '+r.status);
  var blob=await r.blob();
  if(!blob||blob.size<10000)throw new Error('empty file '+((blob&&blob.size)||0));
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);
  return {ok:true,name:name,bytes:blob.size};
}
window.downloadItem=async function(item,btn){
  if(!item||item._saving)return;
  item._saving=true;
  var oldText=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent='جارٍ الحفظ والتحقق…';}
  var extra=[];try{extra=[dlData&&dlData.hdplay,dlData&&dlData.play,dlData&&dlData.wmplay];}catch(e){}
  var urls=uniq([item.url,item.altUrl].concat(extra));
  var result={ok:false,error:'no url'};
  for(var i=0;i<urls.length&&!result.ok;i++){
    try{
      if(window.AndroidBridge&&window.AndroidBridge.saveVideo)result=await nativeSave(urls[i],item.fileName||'tiktok-video.mp4');
      else result=await webSave(urls[i],item.fileName||'tiktok-video.mp4');
    }catch(e){result={ok:false,error:String(e&&e.message||e)};}
    if(result.ok&&result.bytes<10000)result={ok:false,error:'saved file too small'};
  }
  item._saving=false;
  if(result.ok){
    item.status='done';item.savedBytes=result.bytes;item.savedName=result.name||item.fileName;
    try{saveDownloads();renderDownloads();}catch(e){}
    try{notifyDownloadComplete(item);}catch(e){}
    try{toast('تم حفظ الفيديو فعليًا في التنزيلات ('+Math.round(result.bytes/1024)+' KB)');}catch(e){}
    if(btn){btn.disabled=false;btn.textContent='تم الحفظ ✓';}
  }else{
    try{var idx=downloads.indexOf(item);if(idx>=0)downloads.splice(idx,1);saveDownloads();renderDownloads();}catch(e){}
    try{toast('لم يتم حفظ الفيديو: '+(result.error||'خطأ في التنزيل')+' — حاول مجددًا');}catch(e){}
    if(btn){btn.disabled=false;btn.textContent=oldText||'حفظ الفيديو';}
  }
  return result;};var __ttBusy=false;async function __ttResolveSave(link,btn){if(__ttBusy||!link)return;__ttBusy=true;var old=btn?btn.textContent:'';var st=document.getElementById('dlStatus');if(btn){btn.disabled=true;btn.textContent='جارٍ الحفظ والتحقق…';}try{var r=await fetch('https://www.tikwm.com/api/?url='+encodeURIComponent(link));var j=await r.json();var d=j&&j.data;if(!d)throw new Error('تعذر جلب رابط الفيديو');var norm=function(u){return u?(u.indexOf('http')===0?u:'https://www.tikwm.com'+u):u;};var urls=uniq([norm(d.hdplay),norm(d.play),norm(d.wmplay)]);var name=((d.author&&d.author.unique_id)||'tiktok')+'-'+(d.id||Date.now())+'.mp4';var result={ok:false,error:'no url'};for(var i=0;i<urls.length&&!result.ok;i++){try{result=(window.AndroidBridge&&window.AndroidBridge.saveVideo)?await nativeSave(urls[i],name):await webSave(urls[i],name);}catch(e){result={ok:false,error:String(e&&e.message||e)};}if(result.ok&&result.bytes<10000)result={ok:false,error:'saved file too small'};}if(!result.ok)throw new Error(result.error||'فشل الحفظ');if(btn)btn.textContent='تم الحفظ ✓';if(st)st.textContent='تم حفظ الفيديو فعليًا ('+Math.round(result.bytes/1024)+' KB)';try{toast('تم حفظ الفيديو فعليًا في التنزيلات');}catch(e){}}catch(e){if(btn)btn.textContent=old||'حفظ الفيديو';if(st)st.textContent='لم يتم حفظ الفيديو: '+(e&&e.message||e)+' — حاول مجددًا';try{toast('لم يتم حفظ الفيديو — حاول مجددًا');}catch(x){}}finally{__ttBusy=false;if(btn)btn.disabled=false;}}document.addEventListener('click',function(ev){var btn=ev.target.closest&&ev.target.closest('#dlSaveBtn');if(btn){ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();var inp=document.getElementById('dlInput');__ttResolveSave(inp&&inp.value.trim(),btn);return;}var mini=ev.target.closest&&ev.target.closest('.hist-item .mini-btn');if(mini){var row=mini.closest('.hist-item');var acts=row?row.querySelectorAll('.mini-btn'):[];if(acts[1]===mini){ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();var title=(row.querySelector('.hist-title')||{}).textContent||'';var hist=[];try{hist=JSON.parse(localStorage.getItem('ttVideoHistory')||'[]');}catch(e){}var item=hist.find(function(x){return x.title===title;})||hist[0];if(item)__ttResolveSave(item.link,mini);}}},true);
})();
