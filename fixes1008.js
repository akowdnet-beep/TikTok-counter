/* v10.0.8: save box shows only a percentage (1% to 100%), no text. */
(function(){
  if(window.__fixes1008)return;window.__fixes1008=1;
  var st=document.createElement('style');
  st.textContent='#dlSaveBtn{white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important}#dlSaveBtn .save-pct{direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums}.mini-btn.counting svg{display:none!important}.mini-btn .cnt{direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums}';
  document.head.appendChild(st);
  var timer=null,pct=0,running=false,finishing=false,restoreLabel='حفظ في المعرض';
  function btn(){return document.getElementById('dlSaveBtn')}
  function show(b,v){pct=v;b.innerHTML='<span class="save-pct" dir="ltr">'+v+'%</span>';b.setAttribute('aria-label',v+'%')}
  function stop(){if(timer)clearInterval(timer);timer=null;running=false}
  function start(b){
    if(running||finishing)return;running=true;
    if(!/جار|الحفظ والتحقق|Saving/i.test(b.textContent||''))restoreLabel=(b.textContent||'').trim()||restoreLabel;
    show(b,1);
    timer=setInterval(function(){if(pct<99)show(b,pct+1)},100);
  }
  function finish(b){
    stop();finishing=true;show(b,100);
    setTimeout(function(){finishing=false;if(/^100%$/.test((b.textContent||'').trim())){b.textContent=restoreLabel;b.removeAttribute('aria-label')}},900);
  }
  function fail(b){stop();finishing=false;b.textContent=restoreLabel;b.removeAttribute('aria-label')}
  function check(){
    var b=btn();if(!b)return;
    var t=(b.textContent||'').trim();
    if(/^\d+%$/.test(t))return;
    if(/تم الحفظ|Saved to gallery/i.test(t)){finish(b);return}
    if(/تعذر الحفظ|Could not save/i.test(t)){fail(b);return}
    if(/جارٍ الحفظ|جار الحفظ|الحفظ والتحقق|Saving and verifying/i.test(t)){start(b);return}
    if(/حفظ في المعرض|Save to gallery/i.test(t)){restoreLabel=t;stop();finishing=false}
  }
  function formatMini(){
    document.querySelectorAll('.mini-btn .cnt').forEach(function(c){
      var t=(c.textContent||'').trim();
      if(/^\d+$/.test(t))c.textContent=t+'%';
    });
  }
  new MutationObserver(function(){check();formatMini()}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  setInterval(function(){check();formatMini()},250);
  check();
})();
