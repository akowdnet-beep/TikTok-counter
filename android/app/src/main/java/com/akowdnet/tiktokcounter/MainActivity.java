package com.akowdnet.tiktokcounter;
import android.app.*;
import android.content.*;
import android.net.*;
import android.os.*;
import android.webkit.*;
import android.widget.*;
import androidx.core.content.FileProvider;
import java.io.*;
import java.net.*;import org.json.JSONObject;
public class MainActivity extends Activity{
private WebView web;private boolean downloadsActive;
private static final String HOME="https://akowdnet-beep.github.io/TikTok-counter/";
protected void onCreate(Bundle b){super.onCreate(b);web=new WebView(this);setContentView(web);WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setDatabaseEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(true);s.setAllowContentAccess(true);s.setCacheMode(WebSettings.LOAD_DEFAULT);web.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(u.startsWith("http"))return false;try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(Exception e){}return true;}});web.setWebChromeClient(new WebChromeClient());web.setDownloadListener((url,ua,cd,mime,len)->download(url,null));web.addJavascriptInterface(new Bridge(),"AndroidBridge");String shared=sharedText(getIntent());web.loadUrl(HOME);if(shared!=null)web.postDelayed(()->injectShared(shared),2500);if(Build.VERSION.SDK_INT>=33)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},7);}
private String sharedText(Intent i){if(i!=null&&Intent.ACTION_SEND.equals(i.getAction()))return i.getStringExtra(Intent.EXTRA_TEXT);return null;}
protected void onNewIntent(Intent i){super.onNewIntent(i);String t=sharedText(i);if(t!=null)injectShared(t);}
private void injectShared(String t){String q=JSONObject.quote(t);web.evaluateJavascript("(function(){var i=document.querySelector(\"#dlInput\");if(i){i.value="+q+";i.dispatchEvent(new Event(\"input\",{bubbles:true}));var b=document.querySelector(\"#dlOpenBtn\");if(b)b.click();}})()",null);}
public void onBackPressed(){web.evaluateJavascript("(window.__ttBack&&window.__ttBack())?1:0",v->{if(!"1".equals(v)){if(web.canGoBack())web.goBack();else finish();}});}
private String safeName(String n){if(n==null||n.trim().isEmpty())n="tiktok-video.mp4";n=n.replaceAll("[\\\\/:*?\"<>|]","_");if(!n.toLowerCase().endsWith(".mp4"))n+=".mp4";return n;}
private void download(String url,String name){try{DownloadManager.Request r=new DownloadManager.Request(Uri.parse(url));r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,safeName(name));r.allowScanningByMediaScanner();((DownloadManager)getSystemService(DOWNLOAD_SERVICE)).enqueue(r);toast("بدأ التنزيل");}catch(Exception e){toast("تعذر بدء التنزيل");}}
private void toast(String m){runOnUiThread(()->Toast.makeText(this,m,Toast.LENGTH_LONG).show());}
public class Bridge{
@JavascriptInterface public void setDownloadsPageActive(boolean a){downloadsActive=a;}
@JavascriptInterface public void saveVideo(String url,String name){runOnUiThread(()->download(url,name));}
@JavascriptInterface public void notifyDownloadComplete(String name){toast("اكتمل تنزيل: "+safeName(name));}
@JavascriptInterface public void shareVideo(String url,String name,String title){new Thread(()->{try{File dir=new File(getCacheDir(),"shared");dir.mkdirs();File f=new File(dir,safeName(name));HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();c.setRequestProperty("User-Agent","Mozilla/5.0");try(InputStream in=c.getInputStream();OutputStream out=new FileOutputStream(f)){byte[] buf=new byte[8192];int n;while((n=in.read(buf))>0)out.write(buf,0,n);}Uri uri=FileProvider.getUriForFile(MainActivity.this,"com.akowdnet.tiktokcounter.fileprovider",f);Intent i=new Intent(Intent.ACTION_SEND);i.setType("video/mp4");i.putExtra(Intent.EXTRA_STREAM,uri);i.putExtra(Intent.EXTRA_TEXT,title==null?"":title);i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);runOnUiThread(()->startActivity(Intent.createChooser(i,"مشاركة الفيديو")));}catch(Exception e){Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,url);runOnUiThread(()->startActivity(Intent.createChooser(i,"مشاركة")));}}).start();}
}
}
