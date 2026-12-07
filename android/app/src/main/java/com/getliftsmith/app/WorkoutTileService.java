package com.getliftsmith.app;

import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;
import org.json.JSONObject;

/**
 * Quick Settings tile (swipe down twice, edit, drag in "Liftsmith"). The label and icon follow state: "Start
 * workout" opens today's workout, or "Log set" while one is running and logs the set as planned. iOS counterpart:
 * StartWorkoutControl.swift (Control Center), and the App Shortcuts in ShortcutIntents.swift.
 *
 * The subtitle (Android 10+) is today's call from the home-screen widget's snapshot (src/lib/widget.ts `tile`):
 * "Push · 45 min", "Rest day", "In progress" or "Done today". Once today's workout is done the tile is inactive and
 * a tap opens the app on Today instead of starting the same workout again. Without a snapshot for today (an older
 * app, or the day has passed) it says the app's name, as before. Read from SharedPreferences when the shade opens:
 * no polling.
 */
public class WorkoutTileService extends TileService {

    @Override
    public void onStartListening() {
        Tile tile = getQsTile();
        if (tile == null) return;
        boolean on = WorkoutService.running;
        boolean done = !on && "done".equals(kind());
        tile.setState(on ? Tile.STATE_ACTIVE : Tile.STATE_INACTIVE);
        tile.setLabel(getString(on ? R.string.shortcut_log_short : R.string.shortcut_start_short));
        if (Build.VERSION.SDK_INT >= 29) {
            String line = on ? "" : subtitle();
            tile.setSubtitle(line.isEmpty() ? getString(R.string.app_name) : line);
            tile.setIcon(Icon.createWithResource(this, on ? R.drawable.ic_shortcut_log : R.drawable.ic_shortcut_start));
        }
        String described = getString(on ? R.string.shortcut_log_long : R.string.shortcut_start_long);
        String line = subtitle();
        tile.setContentDescription(on || line.isEmpty() ? described : done ? line : described + ". " + line);
        tile.updateTile();
    }

    /** Today's snapshot, or null when there's none or it was built for another day. */
    private JSONObject todaySnapshot() {
        JSONObject s = WorkoutWidget.snapshot(this);
        return s != null && WorkoutWidget.today().equals(s.optString("day")) ? s : null;
    }

    private String kind() {
        JSONObject s = todaySnapshot();
        return s == null ? "" : s.optString("kind");
    }

    private String subtitle() {
        JSONObject s = todaySnapshot();
        return s == null ? "" : s.optString("tile", "");
    }

    @Override
    public void onClick() {
        boolean on = WorkoutService.running;
        Intent i;
        if (!on && "done".equals(kind())) {
            i = new Intent(this, MainActivity.class).setAction(Intent.ACTION_MAIN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        } else {
            i = new Intent(Intent.ACTION_VIEW, Uri.parse(on ? "liftsmith://log" : "liftsmith://start"))
                .setClass(this, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        }
        Runnable open = () -> launch(i);
        if (isLocked()) unlockAndRun(open);
        else open.run();
    }

    @SuppressWarnings("deprecation")
    private void launch(Intent i) {
        if (Build.VERSION.SDK_INT >= 34) {
            startActivityAndCollapse(PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        } else {
            startActivityAndCollapse(i);
        }
    }
}
