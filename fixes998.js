/* TikTok Counter v9.9.8 */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var style=document.createElement("style");
style.textContent="html,body{height:auto!important;min-height:100%!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important}body{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}#mainApp,#downloadsApp,#settingsApp,#messagesApp,.page,.app-page{height:auto!important;max-height:none!important;overflow:visible!important;padding-bottom:calc(110px + env(safe-area-inset-bottom,0px))!important;box-sizing:border-box!important}.tt-title-actions{display:flex!important;flex-wrap:wrap!important;gap:8px!important;position:static!important;clear:both!important;margin:8px 0 4px!important;width:100%!important}.tt-title-actions button{position:static!important;float:none!important;transform:none!important;margin:0!important}#dlResultTitle,.hist-title{position:static!important;padding-inline-end:0!important;max-width:100%!important;overflow-wrap:anywhere!important}#settingsBody .cloud-info{display:block!important;margin:0 0 14px!important;width:100%!important;box-sizing:border-box!important}";
document.head.appendChild(style);
function restoreHeader(){var bell=$("#bellBtn"),acc=$("#accountOpenBtn");if(!bell||!acc)return;var p=bell.parentNode;if(acc.parentNode!==p)p.appendChild(acc);if(bell.compareDocumentPosition(acc)&Node.DOCUMENT_POSITION_FOLLOWING)p.insertBefore(acc,bell);}
var cloud=null;
function moveVisitor(){var box=$("#settingsBody");if(!box)return;if(!cloud)cloud=$(".cloud-info");if(cloud&&box.firstChild!==cloud)box.insertBefore(cloud,box.firstChild);}
function isTitleBtn(b){var t=(b.textContent||"")+(b.title||"")+(b.getAttribute("aria-label")||"");return /نسخ العنوان|عرض المزيد|عرض أقل|إظهار المزيد|copy title|show more|show less/i.test(t);}
function placeTitleBtns(scope,title){if(!scope||!title)return;var btns=$$("button",scope).filter(isTitleBtn);if(!btns.length)return;var row=$(".tt-title-actions",scope);if(!row){row=document.createElement("div");row.className="tt-title-actions";}if(title.nextSibling!==row)title.parentNode.insertBefore(row,title.nextSibling);btns.forEach(function(b){if(b.parentNode!==row)row.appendChild(b);});}
function fixTitles(){var t=$("#dlResultTitle");if(t)placeTitleBtns(t.closest(".dl-result")||t.parentNode.parentNode||document,t);$$(".hist-item").forEach(function(it){placeTitleBtns(it,$(".hist-title",it));});}
var modalSel=".modal,.popup,.dialog,.sheet,.overlay,[id$=Modal],[id$=Popup],[role=dialog]";
function visible(el){if(!el||!el.isConnected)return false;var s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=="none"&&s.visibility!=="hidden"&&r.width>0&&r.height>0;}
function openModals(){return $$(modalSel).filter(function(el){return visible(el)&&(el.classList.contains("open")||el.classList.contains("show")||el.classList.contains("active")||el.style.display==="flex"||el.style.display==="block"||getComputedStyle(el).position==="fixed");});}
function hideModal(el){if(!el)return;el.classList.remove("open","show","active","visible");el.style.display="none";el.setAttribute("aria-hidden","true");document.body.classList.remove("modal-open","no-scroll","overflow-hidden");document.body.style.overflow="";document.documentElement.style.overflow="";}
function closeTop(){var m=openModals();if(!m.length)return false;hideModal(m[m.length-1]);return true;}
document.addEventListener("click",function(e){var b=e.target.closest("button,a,[role=button]");if(!b)return;var t=((b.textContent||"").trim())+" "+(b.title||"")+" "+(b.getAttribute("aria-label")||"")+" "+(b.className||"");var modal=b.closest(modalSel);if(modal&&/إغلاق|close|×|✕|✖|data-close/i.test(t)||b.hasAttribute("data-close")){setTimeout(function(){if(visible(modal))hideModal(modal);},60);}if(e.target.classList&&/(modal|popup|overlay)/.test(e.target.className)&&e.target===modal){setTimeout(function(){if(visible(modal))hideModal(modal);},60);}},true);
window.__ttBack=function(){if(closeTop())return true;var main=$("#mainApp");var others=["#downloadsApp","#settingsApp","#messagesApp"].map(function(s){return $(s)}).filter(visible);if(others.length&&main&&!visible(main)){var nav=$$("button,a").filter(function(b){return /الرئيسية|العداد|home/i.test(b.textContent||"")})[0];if(nav){nav.click();return true;}}return false;};
window.addEventListener("popstate",function(){window.__ttBack();});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeTop();});
function histItems(){try{var a=JSON.parse(localStorage.getItem("ttVideoHistory")||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
function srcOf(it){return it&&(it.sourceUrl||it.url||it.link||it.originalUrl||it.tiktokUrl||it.shareUrl||"");}
function actionOf(b){var t=((b.textContent||"")+" "+(b.title||"")+" "+(b.getAttribute("aria-label")||"")).toLowerCase();if(/مشاركة|share/.test(t))return "share";if(/تنزيل|تحميل|download|save/.test(t))return "download";if(/نسخ|copy/.test(t))return "copy";if(/فتح|open|tiktok/.test(t))return "open";return "";}
var busy=false;
function reAdd(src,act){if(busy||!src)return;busy=true;var input=$("#dlInput"),add=$("#dlOpenBtn");if(!input||!add){busy=false;return;}input.focus();input.value=src;input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}));add.click();var tries=0;var iv=setInterval(function(){tries++;var map={share:"#dlShareBtn",download:"#dlSaveBtn",copy:"#dlCopyBtn",open:"#dlTikTokBtn"};var btn=$(map[act]);var res=$("#dlResult");if(btn&&!btn.disabled&&visible(btn)&&(!res||visible(res))){clearInterval(iv);busy=false;btn.click();}else if(tries>120){clearInterval(iv);busy=false;}},500);}
document.addEventListener("click",function(e){var item=e.target.closest("#dlHistory .hist-item,.hist-item");if(!item)return;var b=e.target.closest("button");if(!b||isTitleBtn(b))return;var act=actionOf(b);if(!act)return;var items=$$(".hist-item");var idx=items.indexOf(item);var data=histItems();var src=srcOf(data[idx]);if(!src){var title=($(".hist-title",item)||{}).textContent||"";var found=data.filter(function(x){return x&&x.title===title})[0];src=srcOf(found);}if(!src)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();reAdd(src,act);},true);
var lastModalCount=0;
function apply(){restoreHeader();moveVisitor();fixTitles();var c=openModals().length;if(c>lastModalCount){try{history.pushState({ttModal:true},"")}catch(e){}}lastModalCount=c;}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply);else apply();
new MutationObserver(function(){clearTimeout(window.__tt998t);window.__tt998t=setTimeout(apply,80);}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style"]});
setInterval(apply,1500);
})();
