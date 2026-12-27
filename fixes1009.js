/* v10.0.9: force percentage-only save label. Root cause of v10.0.8 failure:
   its regex alternation matched the Arabic 'saving...' text BEFORE the %,
   so the long label survived; plus WebView LOAD_DEFAULT served stale files. */
(function(){
  'use strict';
  var norm=function(s){return String(s||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d);}).replace(/٪/g,'%');};
  var pctOf=function(t){var m=norm(t).match(/(\d+(?:[.,]\d+)?)\s*%/);return m?m[1]+'%':null;};
  window.__tcPctOf=pctOf;
  var css=document.createElement('style');
  css.textContent='.tc-save-pct{white-space:nowrap!important;word-break:normal!important;writing-mode:horizontal-tb!important;min-width:72px!important;width:auto!important;max-width:none!important;overflow:visible!important}';
  (document.head||document.documentElement).appendChild(css);
  function fix(){
    document.querySelectorAll('button').forEach(function(b){
      var t=(b.textContent||'').trim(); if(!t)return;
      var saving=/جار|الحفظ|حفظ/.test(t)&&(b.disabled||/%|٪|جار/.test(t));
      if(!saving)return;
      var p=pctOf(t), label='💾 '+(p||'…');
      b.classList.add('tc-save-pct');
      b.setAttribute('aria-label',t);
      if(t!==label)b.textContent=label;
    });
  }
  fix();
  new MutationObserver(fix).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled']});
  setInterval(fix,200);
})();
