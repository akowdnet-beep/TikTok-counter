package com.akowdnet.tiktokcounter;
import android.content.*;
import android.database.*;
import android.net.*;
import android.os.*;
import java.io.*;
public class ShareProvider extends ContentProvider{
public boolean onCreate(){return true;}
public Cursor query(Uri u,String[] p,String s,String[] a,String o){MatrixCursor c=new MatrixCursor(new String[]{"_display_name","_size"});File f=file(u);c.addRow(new Object[]{f.getName(),f.length()});return c;}
public String getType(Uri u){return "video/mp4";}
public Uri insert(Uri u,ContentValues v){return null;}
public int delete(Uri u,String s,String[] a){return 0;}
public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
public ParcelFileDescriptor openFile(Uri u,String m)throws FileNotFoundException{return ParcelFileDescriptor.open(file(u),ParcelFileDescriptor.MODE_READ_ONLY);}
private File file(Uri u){return new File(new File(getContext().getCacheDir(),"shared"),u.getLastPathSegment());}
}
