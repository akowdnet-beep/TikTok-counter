package com.akowdnet.tiktokcounter;
import android.app.*;
import android.content.*;
import android.net.*;
import android.os.*;
import android.provider.MediaStore;
import android.database.Cursor;
import android.webkit.*;
import android.widget.*;

import java.io.*;
import java.net.*;import org.json.JSONObject;
public class MainActivity extends Activity{
private WebView web;private boolean downloadsActive;
private static final String HOME="https://akowdnet-beep.github.io/TikTok-counter/";
protected void onCreate(Bundle b){super.onCreate(b);web=new WebView(this);setContentView(web);WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setDatabaseEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(true);s.setAllowContentAccess(true);s.setCacheMode(WebSettings.LOAD_NO_CACHE);web.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(u.startsWith("http"))return false;try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(Exception e){}return true;}});web.setWebChromeClient(new WebChromeClient());web.setDownloadListener((url,ua,cd,mime,len)->download(url,null));web.addJavascriptInterface(new Bridge(),"AndroidBridge");String shared=sharedText(getIntent());web.clearCache(true);web.loadUrl(HOME+"?v=10.0.9&t="+System.currentTimeMillis());if(shared!=null)web.postDelayed(()->injectShared(shared),2500);if(Build.VERSION.SDK_INT>=33)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},7);requestFilesPermission();}
                                  
private String sharedText(Intent i){if(i!=null&&Intent.ACTION_SEND.equals(i.getAction()))return i.getStringExtra(Intent.EXTRA_TEXT);return null;}
protected void onNewIntent(Intent i){super.onNewIntent(i);String t=sharedText(i);if(t!=null)injectShared(t);}
private void injectShared(String t){String q=JSONObject.quote(t);web.evaluateJavascript("(function(){var i=document.querySelector(\"#dlInput\");if(i){i.value="+q+";i.dispatchEvent(new Event(\"input\",{bubbles:true}));var b=document.querySelector(\"#dlOpenBtn\");if(b)b.click();}})()",null);}
public void onBackPressed(){web.evaluateJavascript("(window.__ttBack&&window.__ttBack())?1:0",v->{if(!"1".equals(v)){if(web.canGoBack())web.goBack();else finish();}});}
private String safeName(String n){if(n==null||n.trim().isEmpty())n="tiktok-video.mp4";n=n.replaceAll("[\\\\/:*?\"<>|]","_");if(!n.toLowerCase().endsWith(".mp4"))n+=".mp4";return n;}
private void download(String url,String name){new Thread(()->{String safe=safeName(name);try{long bytes=saveVerified(url,safe);toast("تم حفظ الفيديو في التنزيلات: "+safe);reportSave(true,safe,bytes,"");}catch(Exception e){toast("لم يتم حفظ الفيديو: "+e.getMessage());reportSave(false,safe,0,String.valueOf(e.getMessage()));}}).start();}
private void reportSave(boolean ok,String name,long bytes,String err){runOnUiThread(()->web.evaluateJavascript("window.__ttSaveResult&&window.__ttSaveResult("+ok+","+org.json.JSONObject.quote(name)+","+bytes+","+org.json.JSONObject.quote(err==null?"":err)+")",null));}
private long saveVerified(String url,String safe)throws Exception{Exception last=null;for(int a=0;a<2;a++){try{return saveOnce(url,safe,a);}catch(Exception e){last=e;}}throw last;}
private long saveOnce(String url,String safe,int attempt)throws Exception{
  HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();
  c.setConnectTimeout(20000);c.setReadTimeout(60000);c.setInstanceFollowRedirects(true);
  c.setRequestProperty("User-Agent",attempt==0?"Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36":"Mozilla/5.0");
  if(attempt==0)c.setRequestProperty("Referer","https://www.tiktok.com/");
  c.setRequestProperty("Accept","video/*,*/*");
  int code=c.getResponseCode();if(code<200||code>=300)throw new IOException("HTTP "+code);
  String type=c.getContentType();if(type!=null&&type.contains("text/html"))throw new IOException("not a video");
  long expected=c.getContentLengthLong();
  Uri uri=null;OutputStream out=null;File file=null;
  try{
    if(Build.VERSION.SDK_INT>=29){ContentValues v=new ContentValues();v.put(MediaStore.Downloads.DISPLAY_NAME,safe);v.put(MediaStore.Downloads.MIME_TYPE,"video/mp4");v.put(MediaStore.Downloads.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/TikTokCounter");v.put(MediaStore.Downloads.IS_PENDING,1);uri=getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,v);if(uri==null)throw new IOException("MediaStore insert failed");out=getContentResolver().openOutputStream(uri);}
    else{File dir=new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),"TikTokCounter");dir.mkdirs();file=new File(dir,safe);out=new FileOutputStream(file);}
    if(out==null)throw new IOException("cannot open output");
    long total=0;byte[] buf=new byte[65536];
    try(InputStream in=new BufferedInputStream(c.getInputStream())){int n;while((n=in.read(buf))!=-1){out.write(buf,0,n);total+=n;}}
    out.flush();out.close();out=null;
    if(total<10000)throw new IOException("file too small "+total);
    if(expected>0&&total<expected)throw new IOException("incomplete "+total+"/"+expected);
    if(uri!=null){ContentValues v=new ContentValues();v.put(MediaStore.Downloads.IS_PENDING,0);getContentResolver().update(uri,v,null,null);long stored=-1;try(Cursor cur=getContentResolver().query(uri,new String[]{MediaStore.Downloads.SIZE},null,null,null)){if(cur!=null&&cur.moveToFirst())stored=cur.getLong(0);}if(stored>=0&&stored<10000)throw new IOException("stored file too small "+stored);return stored>0?stored:total;}
    if(file==null||!file.exists()||file.length()<10000)throw new IOException("saved file missing");
    return file.length();
  }catch(Exception e){try{if(out!=null)out.close();}catch(Exception ignored){}if(uri!=null)try{getContentResolver().delete(uri,null,null);}catch(Exception ignored){}if(file!=null)file.delete();throw e;}
  finally{c.disconnect();}
}
private void toast(String m){runOnUiThread(()->Toast.makeText(this,m,Toast.LENGTH_LONG).show());}
public class Bridge{
@JavascriptInterface public void setDownloadsPageActive(boolean a){downloadsActive=a;}
@JavascriptInterface public void saveVideo(String url,String name){runOnUiThread(()->download(url,name));}
@JavascriptInterface public void notifyDownloadComplete(String name){toast("اكتمل تنزيل: "+safeName(name));}
@JavascriptInterface public void shareVideo(String url,String name,String title){new Thread(()->{try{File dir=new File(getCacheDir(),"shared");dir.mkdirs();File f=new File(dir,safeName(name));HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();c.setRequestProperty("User-Agent","Mozilla/5.0");try(InputStream in=c.getInputStream();OutputStream out=new FileOutputStream(f)){byte[] buf=new byte[8192];int n;while((n=in.read(buf))>0)out.write(buf,0,n);}Uri uri=Uri.parse("content://com.akowdnet.tiktokcounter.fileprovider/"+Uri.encode(f.getName()));Intent i=new Intent(Intent.ACTION_SEND);i.setType("video/mp4");i.putExtra(Intent.EXTRA_STREAM,uri);i.putExtra(Intent.EXTRA_TEXT,title==null?"":title);i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);runOnUiThread(()->startActivity(Intent.createChooser(i,"مشاركة الفيديو")));}catch(Exception e){Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,url);runOnUiThread(()->startActivity(Intent.createChooser(i,"مشاركة")));}}).start();}
}

private void requestFilesPermission(){java.util.ArrayList<String>p=new java.util.ArrayList<>();if(Build.VERSION.SDK_INT>=33){p.add("android.permission.READ_MEDIA_IMAGES");p.add("android.permission.READ_MEDIA_VIDEO");p.add("android.permission.READ_MEDIA_AUDIO");}else{p.add("android.permission.READ_EXTERNAL_STORAGE");if(Build.VERSION.SDK_INT<=28)p.add("android.permission.WRITE_EXTERNAL_STORAGE");}java.util.ArrayList<String>need=new java.util.ArrayList<>();for(String s:p)if(checkSelfPermission(s)!=android.content.pm.PackageManager.PERMISSION_GRANTED)need.add(s);if(!need.isEmpty())requestPermissions(need.toArray(new String[0]),8);}

}
