package com.zxh.official.cinebox;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.ViewGroup;
import android.widget.TextView;
import android.widget.Toast;
import android.graphics.Color;
import android.view.Gravity;

import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.PlayerView;

/** Native player for direct HTTPS media URLs the app is authorized to play. */
public final class NativePlayerActivity extends Activity {
    public static final String EXTRA_URL = "com.zxh.official.cinebox.extra.STREAM_URL";
    public static final String EXTRA_TITLE = "com.zxh.official.cinebox.extra.STREAM_TITLE";
    private ExoPlayer player;
    private PlayerView playerView;
    private Uri mediaUri;
    private String mediaPath;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        String playerTitle = getIntent().getStringExtra(EXTRA_TITLE);
        if (playerTitle != null && !playerTitle.trim().isEmpty()) setTitle(playerTitle);
        String raw = getIntent().getStringExtra(EXTRA_URL);
        if (raw == null) { showMessage("No direct media stream was supplied."); return; }
        mediaUri = Uri.parse(raw);
        if (!"https".equalsIgnoreCase(mediaUri.getScheme()) || mediaUri.getHost() == null) {
            mediaUri = null;
            showMessage("Only secure HTTPS media URLs are supported."); return;
        }
        mediaPath = mediaUri.getPath() == null ? "" : mediaUri.getPath().toLowerCase(java.util.Locale.ROOT);
        if (!(mediaPath.endsWith(".mp4") || mediaPath.endsWith(".m3u8"))) {
            mediaUri = null;
            showMessage("Native playback accepts direct MP4 or HLS (.m3u8) media URLs only. Provider embed pages are not direct media streams."); return;
        }
        playerView = new PlayerView(this);
        playerView.setLayoutParams(new ViewGroup.LayoutParams(-1, -1));
        playerView.setUseController(true);
        playerView.setBackgroundColor(Color.BLACK);
        setContentView(playerView);
    }

    @Override protected void onStart() {
        super.onStart();
        if (mediaUri == null || player != null || playerView == null) return;
        player = new ExoPlayer.Builder(this).build();
        playerView.setPlayer(player);
        player.addListener(new androidx.media3.common.Player.Listener() {
            @Override public void onPlayerError(androidx.media3.common.PlaybackException error) {
                Toast.makeText(NativePlayerActivity.this, "Playback failed: " + error.getErrorCodeName(), Toast.LENGTH_LONG).show();
            }
        });
        MediaItem.Builder item = new MediaItem.Builder().setUri(mediaUri);
        if (mediaPath.endsWith(".m3u8")) item.setMimeType(MimeTypes.APPLICATION_M3U8);
        player.setMediaItem(item.build());
        player.prepare();
        player.play();
    }

    private void showMessage(String message) {
        TextView view = new TextView(this);
        view.setText(message);
        view.setTextColor(Color.WHITE);
        view.setTextSize(16);
        view.setGravity(Gravity.CENTER);
        view.setPadding(32, 32, 32, 32);
        view.setBackgroundColor(Color.rgb(38, 54, 77));
        setContentView(view);
    }

    @Override protected void onStop() {
        releasePlayer();
        super.onStop();
    }

    private void releasePlayer() {
        if (playerView != null) playerView.setPlayer(null);
        if (player != null) { player.release(); player = null; }
    }
}
