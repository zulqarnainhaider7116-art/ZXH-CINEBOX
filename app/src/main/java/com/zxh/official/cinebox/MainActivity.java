package com.zxh.official.cinebox;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.*;
import org.json.*;
import java.util.*;
import java.util.concurrent.*;
import okhttp3.*;

public class MainActivity extends Activity {
    private static final String API = "https://zxh-official-cinebox.pages.dev/api/tmdb/";
    private static final String IMG = "https://image.tmdb.org/t/p/w342";
    private static final int BG=0xFFEEF2F7, INK=0xFF26364D, MUTED=0xFF718096, CORAL=0xFFE47259, WHITE=Color.WHITE;
    private final OkHttpClient http=new OkHttpClient.Builder().callTimeout(20,TimeUnit.SECONDS).build();
    private final ExecutorService worker=Executors.newFixedThreadPool(3);
    private LinearLayout root, content, nav;
    private volatile int screenToken=0;
    private EditText search;
    private final ArrayList<JSONObject> results=new ArrayList<>();
    private JSONObject current;
    private String currentType="movie";
    private int season=1, episode=1;
    private final String[] providers={"Vidly","VidZee","VidRock","VidNest","CineSrc","AnyPlay","MultiEmbed","VidSrcMe","AutoEmbed","2Embed","VidBolt","AnyEmbed","VidLink"};
    
    @Override public void onCreate(Bundle state){super.onCreate(state);getWindow().setStatusBarColor(BG);getWindow().setNavigationBarColor(BG);getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);home();}
    private int dp(float v){return (int)(v*getResources().getDisplayMetrics().density+.5f);}
    private TextView text(String s,int size,int color,boolean bold){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);t.setTypeface(Typeface.DEFAULT,bold?Typeface.BOLD:Typeface.NORMAL);return t;}
    private GradientDrawable bg(int color,int radius){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));return d;}
    private void shell(String title){screenToken++;root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(BG);setContentView(root);
      LinearLayout bar=new LinearLayout(this);bar.setGravity(Gravity.CENTER_VERTICAL);bar.setPadding(dp(18),dp(14),dp(18),dp(12));
      TextView logo=text("▶  ZXH CINEBOX",20,INK,true);bar.addView(logo,new LinearLayout.LayoutParams(0,-2,1));TextView back=text(title,13,CORAL,true);bar.addView(back);root.addView(bar);
      ScrollView scroll=new ScrollView(this);content=new LinearLayout(this);content.setOrientation(LinearLayout.VERTICAL);content.setPadding(dp(16),dp(8),dp(16),dp(28));scroll.addView(content);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
      nav=new LinearLayout(this);nav.setPadding(dp(12),dp(10),dp(12),dp(10));nav.setBackgroundColor(WHITE);String[] tabs={"Home","Movies","Series","Search"};for(String tab:tabs){TextView b=text(tab,13,INK,true);b.setGravity(Gravity.CENTER);b.setPadding(dp(8),dp(8),dp(8),dp(8));nav.addView(b,new LinearLayout.LayoutParams(0,-2,1));b.setOnClickListener(v->{if(tab.equals("Search"))showSearch();else if(tab.equals("Movies"))loadCollection("hollywood","movie");else if(tab.equals("Series"))loadCollection("trending","tv");else home();});}root.addView(nav);}
    private void heading(String s){TextView t=text(s,19,INK,true);t.setPadding(0,dp(18),0,dp(10));content.addView(t);}
    private void home(){shell("");TextView hero=text("Discover your next favourite",24,INK,true);hero.setPadding(dp(18),dp(22),dp(18),dp(20));hero.setBackground(bg(WHITE,22));content.addView(hero);showSearchField();loadCollection("trending","all");loadCollection("hollywood","movie");loadCollection("bollywood","all");}
    private void showSearchField(){search=new EditText(this);search.setSingleLine(true);search.setHint("Search movies & series");search.setTextSize(15);search.setPadding(dp(16),0,dp(16),0);search.setBackground(bg(WHITE,16));content.addView(search,new LinearLayout.LayoutParams(-1,dp(50)));search.setImeOptions(EditorInfo.IME_ACTION_SEARCH);search.setOnEditorActionListener((v,a,e)->{if(a==EditorInfo.IME_ACTION_SEARCH){search(search.getText().toString());return true;}return false;});}
    private void showSearch(){shell("SEARCH");heading("Find a title");showSearchField();}
    private void loadCollection(String slug,String type){final int token=screenToken;request("collection/"+slug+"?page=1",data->{JSONArray arr=data.optJSONArray("results");if(arr==null)return;runOnUiThread(()->{if(token!=screenToken)return;heading(slug.equals("trending")?"Trending Now":slug.equals("hollywood")?"Hollywood":"Bollywood & Hindi");addCards(arr,type);});});}
    private void search(String q){if(q.trim().isEmpty())return;content.removeAllViews();heading("Search results");final int token=screenToken;request("search/multi?query="+Uri.encode(q)+"&include_adult=false",data->{JSONArray a=data.optJSONArray("results");if(a!=null)runOnUiThread(()->{if(token==screenToken)addCards(a,"all");});});}
    private void addCards(JSONArray arr,String filter){LinearLayout row=new LinearLayout(this);row.setOrientation(LinearLayout.HORIZONTAL);row.setPadding(0,0,0,dp(6));for(int i=0;i<arr.length();i++){JSONObject o=arr.optJSONObject(i);if(o==null)continue;String type=o.optString("media_type",filter.equals("all")?"movie":filter);if(!type.equals("movie")&&!type.equals("tv"))continue;if(filter.equals("movie")&&!type.equals("movie"))continue;
      LinearLayout card=new LinearLayout(this);card.setOrientation(LinearLayout.VERTICAL);card.setPadding(dp(5),dp(5),dp(5),dp(8));card.setBackground(bg(WHITE,14));LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(dp(142),dp(245));cp.setMargins(0,0,dp(10),0);row.addView(card,cp);
      ImageView poster=new ImageView(this);poster.setScaleType(ImageView.ScaleType.CENTER_CROP);card.addView(poster,new LinearLayout.LayoutParams(-1,dp(174)));String path=o.optString("poster_path","");if(!path.equals("null")&&!path.isEmpty())loadImage(IMG+path,poster);
      String name=o.optString("title",o.optString("name","Untitled"));TextView label=text(name,13,INK,true);label.setMaxLines(2);label.setPadding(dp(5),dp(8),dp(4),0);card.addView(label);TextView rating=text("★ "+String.format(Locale.US,"%.1f",o.optDouble("vote_average",0)),11,MUTED,false);rating.setPadding(dp(5),dp(4),0,0);card.addView(rating);
      card.setOnClickListener(v->details(o.optInt("id"),type));}
      HorizontalScrollView horizontal=new HorizontalScrollView(this);horizontal.setHorizontalScrollBarEnabled(false);horizontal.addView(row);content.addView(horizontal,new LinearLayout.LayoutParams(-1,-2));}
    private void details(int id,String type){currentType=type;shell("DETAILS");content.removeAllViews();heading("Loading title…");final int token=screenToken;request(type+"/"+id+"?append_to_response=videos%2Ccredits%2Csimilar",d->{runOnUiThread(()->{if(token!=screenToken)return;current=d;renderDetails(d);});});}
    private void renderDetails(JSONObject d){content.removeAllViews();String title=d.optString("title",d.optString("name","Title"));String poster=d.optString("poster_path","");if(!poster.isEmpty()&&!poster.equals("null")){ImageView image=new ImageView(this);image.setScaleType(ImageView.ScaleType.CENTER_CROP);content.addView(image,new LinearLayout.LayoutParams(-1,dp(230)));loadImage("https://image.tmdb.org/t/p/w780"+poster,image);}
      heading(title);TextView overview=text(d.optString("overview","No synopsis available."),14,MUTED,false);content.addView(overview);TextView play=text("CHOOSE SERVER",15,CORAL,true);play.setPadding(0,dp(22),0,dp(8));content.addView(play);
      for(int i=0;i<providers.length;i++){final int ix=i;TextView server=text("SERVER "+(i+1)+"   ·   "+providers[i],14,INK,true);server.setPadding(dp(15),dp(14),dp(15),dp(14));server.setBackground(bg(WHITE,14));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.setMargins(0,dp(4),0,dp(4));content.addView(server,p);server.setOnClickListener(v->openProvider(ix));}
      if(currentType.equals("tv"))loadSeasons(d);}
    private void loadSeasons(JSONObject d){heading("Season & Episodes");JSONArray seasons=d.optJSONArray("seasons");if(seasons==null)return;Spinner spinner=new Spinner(this);ArrayList<String> names=new ArrayList<>();ArrayList<Integer> nums=new ArrayList<>();for(int i=0;i<seasons.length();i++){JSONObject s=seasons.optJSONObject(i);if(s==null)continue;int n=s.optInt("season_number");if(n<=0)continue;nums.add(n);names.add(s.optString("name","Season "+n));}if(names.isEmpty()){TextView empty=text("No regular seasons are listed for this series.",13,MUTED,false);content.addView(empty);return;}season=nums.get(0);episode=1;ArrayAdapter<String> adapter=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,names);spinner.setAdapter(adapter);content.addView(spinner);episodeList=new LinearLayout(this);episodeList.setOrientation(LinearLayout.VERTICAL);content.addView(episodeList);spinner.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onNothingSelected(android.widget.AdapterView<?> p){}public void onItemSelected(android.widget.AdapterView<?> p,View v,int pos,long id){if(pos<nums.size()){season=nums.get(pos);episode=1;loadEpisodes(d.optInt("id"),season);}}});}
    private LinearLayout episodeList;
    private void loadEpisodes(int id,int sn){
      final int token=screenToken;
      request("tv/"+id+"/season/"+sn,data->{JSONArray eps=data.optJSONArray("episodes");if(eps!=null)runOnUiThread(()->{
        if(token!=screenToken||sn!=season||episodeList==null)return;episodeList.removeAllViews();
        for(int i=0;i<eps.length();i++){JSONObject ep=eps.optJSONObject(i);if(ep==null)continue;int n=ep.optInt("episode_number");TextView b=text("EP "+n+"  ·  "+ep.optString("name","Episode"),13,INK,true);b.setPadding(dp(14),dp(13),dp(14),dp(13));b.setBackground(bg(WHITE,12));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.setMargins(0,dp(3),0,dp(3));episodeList.addView(b,p);b.setOnClickListener(v->{episode=n;for(int j=0;j<episodeList.getChildCount();j++){View item=episodeList.getChildAt(j);item.setBackground(bg(WHITE,12));}b.setBackground(bg(0xFFFFE7E0,12));Toast.makeText(this,"Episode "+n+" selected · choose a server",Toast.LENGTH_SHORT).show();});}
      });});
    }
    private String providerUrl(int index){
      if(current==null)return null;
      int id=current.optInt("id");boolean tv="tv".equals(currentType);
      String mediaPath=tv?"tv/"+id+"/"+season+"/"+episode:"movie/"+id;
      switch(index){
        case 0:return "https://vidly.pro/"+mediaPath;
        case 1:return "https://player.vidzee.wtf/embed/"+mediaPath;
        case 2:return "https://vidrock.net/embed/"+mediaPath;
        case 3:return "https://vidnest.fun/"+mediaPath;
        case 4:return tv?"https://cinesrc.st/embed/tv/"+id+"?s="+season+"&e="+episode:"https://cinesrc.st/embed/movie/"+id;
        case 5:return "https://anyplay.stream/embed/"+(tv?"tv/68ca4cf7203ee8afe6ee44cf/"+id+"/"+season+"/"+episode:"movie/68ca4cf7203ee8afe6ee44cf/"+id);
        case 6:return "https://multiembed.mov/?video_id="+id+"&tmdb=1"+(tv?"&s="+season+"&e="+episode:"");
        case 7:return "https://vidsrcme.su/embed/"+mediaPath;
        case 8:return "https://autoembed.co/"+(tv?"tv/tmdb/"+id+"-"+season+"-"+episode:"movie/tmdb/"+id);
        case 9:return "https://www.2embed.cc/"+(tv?"embedtv/"+id+"&s="+season+"&e="+episode:"embed/"+id);
        case 10:return "https://vidbolt.pro/"+mediaPath;
        case 11:return "https://anyembed.xyz/embed/tmdb-"+(tv?"tv-"+id+"-"+season+"-"+episode:"movie-"+id);
        default:return "https://vidlink.pro/"+mediaPath;
      }
    }
    // Call only with an authorized, direct HTTPS MP4 or HLS URL (never a provider HTML page).
    private void openNativePlayer(String directUrl,String title){
      if(directUrl==null||!directUrl.startsWith("https://")){Toast.makeText(this,"A secure direct stream URL is required",Toast.LENGTH_SHORT).show();return;}
      Intent intent=new Intent(this,NativePlayerActivity.class);
      intent.putExtra(NativePlayerActivity.EXTRA_URL,directUrl);
      intent.putExtra(NativePlayerActivity.EXTRA_TITLE,title);
      startActivity(intent);
    }
    private void openProvider(int index){
      String url=providerUrl(index);if(url==null)return;
      Uri uri=Uri.parse(url);
      if(!"https".equalsIgnoreCase(uri.getScheme())||uri.getHost()==null){Toast.makeText(this,"Invalid provider address",Toast.LENGTH_SHORT).show();return;}
      new android.app.AlertDialog.Builder(this)
        .setTitle("External streaming provider")
        .setMessage("This provider is not part of ZXH CINEBOX. It will open in your browser. Its content, availability and privacy practices are controlled by the provider.")
        .setNegativeButton("Cancel",null)
        .setPositiveButton("Continue",(dialog,which)->{
          try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}
          catch(Exception e){Toast.makeText(this,"No browser available",Toast.LENGTH_SHORT).show();}
        }).show();
    }
    private void request(String path,java.util.function.Consumer<JSONObject> ok){worker.execute(()->{Request r=new Request.Builder().url(API+path.replace(" ","%20")).get().build();try(Response response=http.newCall(r).execute()){if(!response.isSuccessful())throw new Exception("HTTP "+response.code());JSONObject data=new JSONObject(response.body().string());ok.accept(data);}catch(Exception e){runOnUiThread(()->Toast.makeText(this,"Connection error: "+e.getMessage(),Toast.LENGTH_LONG).show());}});}
    private void loadImage(String url,ImageView view){worker.execute(()->{try{Request r=new Request.Builder().url(url).build();try(Response res=http.newCall(r).execute()){if(!res.isSuccessful())return;byte[] b=res.body().bytes();android.graphics.BitmapFactory.Options opts=new android.graphics.BitmapFactory.Options();opts.inJustDecodeBounds=true;android.graphics.BitmapFactory.decodeByteArray(b,0,b.length,opts);opts.inJustDecodeBounds=false;opts.inSampleSize=2;android.graphics.Bitmap bm=android.graphics.BitmapFactory.decodeByteArray(b,0,b.length,opts);if(bm!=null)runOnUiThread(()->view.setImageBitmap(bm));}}catch(Exception ignored){}});}
    @Override public void onBackPressed(){home();}
    @Override protected void onDestroy(){worker.shutdownNow();super.onDestroy();}
}