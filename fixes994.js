(function(){
const css=document.createElement('style');css.textContent=`
header{transform:translateY(-4px)}
#bellBtn{transform:translateY(-2px)}
.dl-actions button,.history-actions button,.mini-btn{background:#20304a!important;color:#fff!important;border:1px solid #35507a!important}
#dlSaveBtn{background:linear-gradient(135deg,#00c2a8,#0077ff)!important;border:none!important}
#dlShareBtn{background:linear-gradient(135deg,#fe2c55,#ff7a45)!important;border:none!important}
#dlCopyBtn{background:#2b3f63!important}
#dlResultTitle{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
#dlResultTitle.expanded{-webkit-line-clamp:unset}
.clear-wrap{position:relative;flex:1;display:flex}
.clear-wrap input{flex:1;width:100%;padding-inline-end:42px!important}
.clear-x{position:absolute;inset-inline-end:6px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:50%;border:none;background:#334155;color:#fff;font-size:18px;line-height:1;display:none;cursor:pointer;z-index:3}
#saveProgressWrap{display:none;margin:12px 0;background:#16233a;border:1px solid #2b3f63;border-radius:14px;padding:12px}
#saveProgressBar{height:14px;background:#0b1220;border-radius:99px;overflow:hidden}
#saveProgressFill{height:100%;width:1%;background:linear-gradient(90deg,#00c2a8,#fe2c55);transition:width .25s}
#saveProgressText{margin-top:8px;font-weight:800}
#accountOpenBtn{width:42px!important;height:42px!important;min-width:42px;border-radius:50%!important;padding:0!important;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.18)!important;color:#fff!important;transform:translateY(-2px)}
.app-icon-img{width:44px;height:44px;object-fit:contain;border-radius:12px;flex:0 0 auto}
`;document.head.appendChild(css);
function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn):fn()}
ready(function(){const g=document.getElementById('authGoogleBtn');if(g)g.style.display='none';document.querySelectorAll('button').forEach(b=>{if(/Google|جوجل/.test(b.textContent))b.style.display='none'});
 // header icon complete uncropped
 document.querySelectorAll('header img,header svg').forEach(function(el,i){if(i===0){const img=document.createElement('img');img.src='1000141986_22_r71f.png';img.alt='';img.className='app-icon-img';el.replaceWith(img)}});
 // account person icon in header like bell
 const acc=document.getElementById('accountOpenBtn'),header=document.querySelector('header'),bell=document.getElementById('bellBtn');
 if(acc&&header){acc.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>';acc.setAttribute('aria-label','الحساب');acc.title='الحساب';if(bell&&bell.parentNode===header)bell.after(acc);else header.appendChild(acc)}
 // clear X
 document.querySelectorAll('#dlInput,#usernameInput,input[type="email"],#authEmail,#authPassword,input[name="email"],input[name="password"]').forEach(function(inp){
  if(inp.dataset.clearX)return;inp.dataset.clearX='1';const wrap=document.createElement('span');wrap.className='clear-wrap';inp.parentNode.insertBefore(wrap,inp);wrap.appendChild(inp);
  const x=document.createElement('button');x.type='button';x.className='clear-x';x.textContent='×';x.setAttribute('aria-label','مسح');wrap.appendChild(x);
  const sync=()=>x.style.display=inp.value?'block':'none';inp.addEventListener('input',sync);sync();
  x.onclick=()=>{inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));inp.focus();sync()};
 });
 // title more + copy title
 const title=document.getElementById('dlResultTitle');
 if(title&&!document.getElementById('titleMoreBtn')){
  const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:8px 0';
  const more=document.createElement('button');more.id='titleMoreBtn';more.type='button';more.className='mini-btn';more.textContent='عرض المزيد';
  more.onclick=()=>{const ex=title.classList.toggle('expanded');more.textContent=ex?'عرض أقل':'عرض المزيد'};
  const copy=document.createElement('button');copy.id='copyTitleBtn';copy.type='button';copy.className='mini-btn';copy.textContent='نسخ العنوان';
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(title.textContent.trim());copy.textContent='تم نسخ العنوان ✓'}catch(e){copy.textContent='تعذر النسخ'}setTimeout(()=>copy.textContent='نسخ العنوان',1800)};
  row.append(more,copy);title.after(row);
  new MutationObserver(()=>{title.classList.remove('expanded');more.textContent='عرض المزيد';more.style.display=title.scrollHeight>title.clientHeight+4?'':'none'}).observe(title,{childList:true,characterData:true,subtree:true});
 }
 // save progress 1-100
 const result=document.getElementById('dlResult');let wrap=document.getElementById('saveProgressWrap');
 if(result&&!wrap){wrap=document.createElement('div');wrap.id='saveProgressWrap';wrap.innerHTML='<div id="saveProgressBar"><div id="saveProgressFill"></div></div><div id="saveProgressText">جارٍ الحفظ… 1%</div>';result.appendChild(wrap)}
 let saving=false;
 window.__saveProgress=function(p){saving=true;if(!wrap)return;wrap.style.display='block';p=Math.max(1,Math.min(100,Math.round(p)));document.getElementById('saveProgressFill').style.width=p+'%';document.getElementById('saveProgressText').textContent='جارٍ الحفظ… '+p+'%'};
 window.__saveComplete=function(ok,msg){window.__saveProgress(ok?100:1);const t=document.getElementById('saveProgressText');if(t)t.textContent=msg||(ok?'اكتمل الحفظ 100% ✓':'تعذر الحفظ');const onDownloads=document.getElementById('page-downloads')?.classList.contains('active');if(ok&&(!onDownloads||document.hidden)&&window.AndroidBridge&&AndroidBridge.notifyDownloadComplete)AndroidBridge.notifyDownloadComplete();setTimeout(()=>{if(wrap)wrap.style.display='none';saving=false},3500)};
 const vb=document.createElement('button');vb.id='resendVerifyBtn';vb.type='button';vb.className='mini-btn';vb.textContent='إعادة إرسال رابط تحقق البريد';vb.onclick=()=>window.__resendVerification&&window.__resendVerification();const am=document.getElementById('authMessage')||document.querySelector('.auth-message');if(am)am.after(vb);const pw=document.querySelector('input[type="password"]');if(pw&&!document.getElementById('authConfirmPassword')){const cp=pw.cloneNode();cp.id='authConfirmPassword';cp.name='confirmPassword';cp.placeholder='تأكيد كلمة المرور';cp.autocomplete='new-password';const lab=document.createElement('label');lab.textContent='تأكيد كلمة المرور';lab.appendChild(cp);(pw.closest('label')||pw).after(lab)}const saveBtn=document.getElementById('dlSaveBtn');if(saveBtn)saveBtn.addEventListener('click',()=>{window.__saveProgress(1);if(window.AndroidBridge&&AndroidBridge.adAction)AndroidBridge.adAction()},true);
 // tell Android whether downloads page active (for completion notification rule)
 function reportPage(){const on=document.getElementById('page-downloads')?.classList.contains('active');if(window.AndroidBridge&&AndroidBridge.setDownloadsPageActive)AndroidBridge.setDownloadsPageActive(!!on)}
 document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>setTimeout(reportPage,50)));reportPage();
 // history: ensure play/share/download use same handlers by delegating mini buttons without data-act
 document.addEventListener('click',function(e){const b=e.target.closest('#dlHistoryList button');if(!b)return;const item=b.closest('.history-item');if(!item)return;const url=item.dataset.url||item.querySelector('a')?.href;if(!url)return;const label=(b.textContent||'').trim();
  if(/تشغيل|▶|play/i.test(label)){let v=item.querySelector('video');if(!v){v=document.createElement('video');v.controls=true;v.playsInline=true;v.style.cssText='width:100%;max-height:420px;border-radius:14px;margin-top:10px;background:#000';item.appendChild(v)}v.src=url;v.play().catch(()=>{})}
  else if(/مشاركة|share/i.test(label)){if(window.AndroidBridge&&AndroidBridge.shareVideo)AndroidBridge.shareVideo(url,'tiktok-video.mp4',item.textContent.trim().slice(0,80));else if(navigator.share)navigator.share({url}).catch(()=>{})}
  else if(/حفظ|تنزيل|download/i.test(label)){window.__saveProgress(1);if(window.AndroidBridge&&AndroidBridge.saveVideo)AndroidBridge.saveVideo(url,'tiktok-video.mp4')}
 },true);
});
})();
setInterval(function(){var h=document.querySelector('header'),b=document.getElementById('bellBtn'),a=document.getElementById('accountOpenBtn');if(b)b.style.display='inline-flex';if(a&&h&&a.parentNode!==h){if(b&&b.parentNode===h)b.after(a);else h.appendChild(a)}},600);
setInterval(function(){var b=document.getElementById('bellBtn'),a=document.getElementById('accountOpenBtn');if(b){b.style.cssText='position:fixed;top:14px;left:14px;z-index:9999;display:inline-flex;width:42px;height:42px;border-radius:50%;align-items:center;justify-content:center'}if(a){a.style.cssText='position:fixed;top:14px;left:64px;z-index:9999;display:inline-flex;width:42px;height:42px;border-radius:50%;align-items:center;justify-content:center;background:#20304a;color:#fff;border:1px solid #35507a'}},600);
