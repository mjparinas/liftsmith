package com.getliftsmith.app;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONObject;

/**
 * The live workout notification (src/lib/sessionNotify.ts calls it). It keeps WorkoutService running in the
 * foreground with an ongoing notification: a live rest countdown on the lock screen, the next set and its plates,
 * heart rate, and Log set / +30 s buttons. Button taps come back to the web app as "action" events. The same
 * workout goes to a Wear OS watch (WatchLink), whose taps come back the same way and whose heart rate arrives as
 * "heartRate" events.
 * iOS counterpart: ios/App/App/WorkoutSessionPlugin.swift.
 */
@CapacitorPlugin(name = "WorkoutSession", permissions = { @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS }) })
public class WorkoutSessionPlugin extends Plugin {

    /** The plugin of the app's open screen, if any: while there is none, the web app can't hear a notification tap. */
    private static volatile WorkoutSessionPlugin current;
    /**
     * Whether the Capacitor activity is in the foreground (handleOnResume / handleOnPause). Like iOS's
     * `applicationState == .active`: a paused WebView can't hear a tap, so WorkoutService must keep it and advance ahead.
     */
    private static volatile boolean foreground;

    private BroadcastReceiver receiver;
    private BroadcastReceiver watchHr;
    private BroadcastReceiver watchMotion;
    private BroadcastReceiver watchWorkout;

    /**
     * Whether the web app is in the foreground and can take a notification tap (WorkoutService.tapped). True only while
     * the activity is resumed; in the background taps go through WorkoutTaps and the ahead path, matching iOS.
     */
    static boolean isLive() {
        return current != null && foreground;
    }

    @Override
    public void load() {
        receiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                JSObject data = new JSObject();
                data.put("action", intent.getStringExtra(WorkoutService.EXTRA_ACTION));
                // What a watch sent with it (its weight and reps, or a rating), as JSON the web app reads (tapData).
                String extra = intent.getStringExtra(WorkoutService.EXTRA_DATA);
                if (extra != null) data.put("data", extra);
                // When it was tapped, so a set is logged at its own time even if the web app is slow to hear it.
                long at = intent.getLongExtra("at", 0L);
                if (at > 0) data.put("at", at);
                notifyListeners("action", data, true);
            }
        };
        ContextCompat.registerReceiver(getContext(), receiver, new IntentFilter(WorkoutService.BROADCAST_ACTION), ContextCompat.RECEIVER_NOT_EXPORTED);
        // Heart rate from the Wear OS app's sensor (WatchListenerService).
        watchHr = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                JSObject data = new JSObject();
                data.put("bpm", intent.getIntExtra(WatchListenerService.EXTRA_BPM, 0));
                notifyListeners("heartRate", data);
            }
        };
        ContextCompat.registerReceiver(getContext(), watchHr, new IntentFilter(WatchListenerService.BROADCAST_HR), ContextCompat.RECEIVER_NOT_EXPORTED);
        // Motion batches from the Wear OS app (Labs, watch rep counting), counted by the web app.
        watchMotion = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                org.json.JSONObject m = WatchMessages.motion(intent.getStringExtra(WatchListenerService.EXTRA_MOTION));
                if (m == null) return;
                try {
                    notifyListeners("watchMotion", JSObject.fromJSONObject(m));
                } catch (org.json.JSONException ignored) {
                    // Checked above; nothing to send.
                }
            }
        };
        ContextCompat.registerReceiver(
            getContext(),
            watchMotion,
            new IntentFilter(WatchListenerService.BROADCAST_MOTION),
            ContextCompat.RECEIVER_NOT_EXPORTED
        );
        // A workout a watch ran with the phone away reached the phone (WatchWorkouts): the web app saves it.
        watchWorkout = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                notifyListeners("watchWorkout", new JSObject(), true);
            }
        };
        ContextCompat.registerReceiver(getContext(), watchWorkout, new IntentFilter(WatchWorkouts.BROADCAST), ContextCompat.RECEIVER_NOT_EXPORTED);
        // Any still on the Data Layer (the listener service couldn't run when they came).
        WatchLink.collect(getContext(), () -> {});
        // Notification taps made while the app was closed, oldest first, with the time of each (WorkoutTaps).
        // Kept until the web app listens, which logs each at its own time.
        deliverKeptTaps();
        current = this;
        // A shortcut that cold-started the app. The event is kept until the web app listens for it.
        if (getActivity() != null && deliver(getActivity().getIntent())) getActivity().setIntent(new Intent(Intent.ACTION_MAIN));
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        deliver(intent);
    }

    /** Shortcut links: liftsmith://start, log, add30, muscles (the Recovery widget) and coach. Anything else is ignored. */
    static String shortcutAction(Uri uri) {
        if (uri == null || !"liftsmith".equals(uri.getScheme())) return null;
        String a = uri.getHost();
        return "start".equals(a) || "log".equals(a) || "add30".equals(a) || "muscles".equals(a) || "coach".equals(a) ? a : null;
    }

    private boolean deliver(Intent intent) {
        String a = intent == null ? null : shortcutAction(intent.getData());
        if (a == null) return false;
        JSObject data = new JSObject();
        data.put("action", a);
        notifyListeners("action", data, true);
        return true;
    }

    /**
     * Notification and watch taps kept while the app was in the background (WorkoutTaps), oldest first with the time
     * of each, handed to the web app, which logs each at its own time. On load and on every resume, like iOS's
     * becameActive: a warm resume never runs load() again, so without this the taps waited for the next cold start.
     */
    private void deliverKeptTaps() {
        for (org.json.JSONObject tap : WorkoutTaps.drain(getContext())) {
            JSObject data = new JSObject();
            data.put("action", tap.optString("action"));
            data.put("at", tap.optLong("at", 0L));
            String extra = tap.optString("data", "");
            if (!extra.isEmpty()) data.put("data", extra);
            notifyListeners("action", data, true);
        }
    }

    @Override
    protected void handleOnResume() {
        foreground = true;
        super.handleOnResume();
        deliverKeptTaps();
    }

    @Override
    protected void handleOnPause() {
        foreground = false;
        super.handleOnPause();
    }

    @Override
    protected void handleOnDestroy() {
        if (current == this) {
            current = null;
            foreground = false;
        }
        if (receiver != null) getContext().unregisterReceiver(receiver);
        if (watchHr != null) getContext().unregisterReceiver(watchHr);
        if (watchMotion != null) getContext().unregisterReceiver(watchMotion);
        if (watchWorkout != null) getContext().unregisterReceiver(watchWorkout);
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject r = new JSObject();
            r.put("granted", true);
            call.resolve(r);
            return;
        }
        requestPermissionForAlias("notifications", call, "permissionCallback");
    }

    @PermissionCallback
    private void permissionCallback(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", getPermissionState("notifications") == PermissionState.GRANTED);
        call.resolve(r);
    }

    @PluginMethod
    public void update(PluginCall call) {
        Intent i = new Intent(getContext(), WorkoutService.class);
        i.setAction(WorkoutService.ACTION_UPDATE);
        i.putExtra("title", call.getString("title", "Workout"));
        i.putExtra("setLabel", call.getString("setLabel", ""));
        i.putExtra("next", call.getString("next", ""));
        i.putExtra("plates", call.getString("plates", ""));
        Double restUntil = call.getDouble("restUntil");
        i.putExtra("restUntil", restUntil == null ? 0L : restUntil.longValue());
        // The whole rest in seconds (+30 s included), for the rest bar in the notification.
        i.putExtra("restTotal", (long) call.getInt("restTotal", 0));
        Integer hr = call.getInt("hr");
        i.putExtra("hr", hr == null ? 0 : hr);
        i.putExtra("sound", call.getBoolean("sound", true));
        i.putExtra("vibrate", call.getBoolean("vibrate", true));
        i.putExtra("warn", call.getBoolean("warn", false));
        i.putExtra("speak", call.getString("speak", ""));
        i.putExtra("speakLang", call.getString("speakLang", ""));
        i.putExtra("chip", call.getString("chip", ""));
        i.putExtra("done", call.getInt("done", 0));
        i.putExtra("total", call.getInt("total", 0));
        // Working sets per exercise (sessionNotify.ts segs): Android 16 ProgressStyle cuts the bar into one segment each.
        JSArray segs = call.getArray("segs");
        i.putExtra("segs", segs == null ? "[]" : segs.toString());
        // The notification after each of the next Log sets, so its Log set works with the app closed (sessionAhead.ts).
        JSArray ahead = call.getArray("ahead");
        i.putExtra("ahead", ahead == null ? "[]" : ahead.toString());
        // Machine taken (takenSwap.ts): the state after a watch's tap and the sets after it, for a tap with the app closed.
        JSObject takenStep = call.getObject("takenStep");
        i.putExtra("takenStep", takenStep == null ? "" : takenStep.toString());
        i.putExtra("why", call.getString("why", ""));
        // The set timer (holds, carries, cardio), phase by phase, counted down by the service on its own (TimerPhases).
        JSArray timer = call.getArray("timer");
        i.putExtra("timer", timer == null ? "[]" : timer.toString());
        i.putExtra("timerOver", call.getString("timerOver", ""));
        // The watches' weight ladder for this set (watchAdjust.ts), kept by the service for the watches with the app closed.
        JSObject adj = call.getObject("adj");
        i.putExtra("adj", adj == null ? "" : adj.toString());
        // The same workout on a Wear OS watch (WatchLink, android/wear) and a Garmin watch (GarminLink, garmin/), sent
        // before the service starts, so a watch never misses a change because the phone's service couldn't start.
        WatchLink.update(getContext(), call.getData());
        GarminLink.update(getContext(), call.getData());
        ContextCompat.startForegroundService(getContext(), i);
        call.resolve();
    }

    /** The home-screen widget's snapshot (src/lib/widget.ts), drawn by WorkoutWidget. */
    @PluginMethod
    public void setWidget(PluginCall call) {
        String json = call.getString("json");
        if (json != null) {
            WorkoutWidget.save(getContext(), json);
            // The same call on the watches: the Wear OS tile and complication, and the Garmin glance.
            WatchLink.today(getContext(), json);
            GarminLink.today(getContext(), json);
        }
        call.resolve();
    }

    /** Today's plan worked out set by set (src/lib/watchWorkout.ts Carry), for workouts on the watch with the phone away. */
    @PluginMethod
    public void setCarry(PluginCall call) {
        String json = call.getString("json", "");
        WatchLink.carry(getContext(), json);
        GarminLink.carry(getContext(), json);
        call.resolve();
    }

    /** The watch workouts waiting to be saved, as each watch sent them. */
    @PluginMethod
    public void watchWorkouts(PluginCall call) {
        JSArray list = new JSArray();
        for (org.json.JSONObject o : WatchWorkouts.all(getContext())) list.put(o);
        JSObject r = new JSObject();
        r.put("list", list);
        call.resolve(r);
    }

    /** Saved by the web app (or one it can't save): forgotten here. */
    @PluginMethod
    public void doneWatchWorkout(PluginCall call) {
        String id = call.getString("id", "");
        if (!id.isEmpty()) WatchWorkouts.remove(getContext(), id);
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        // Finish sends a summary so the notification ends on "Workout done" for a few minutes (sessionDone.ts);
        // Discard and a plain stop take it down at once.
        JSObject summary = call.getObject("summary");
        if (summary != null) WorkoutService.showSummary(getContext(), summary);
        getContext().stopService(new Intent(getContext(), WorkoutService.class));
        // "Workout done" with its summary for the watches (sessionNotify.ts stopSession), or null for a plain end.
        JSONObject done = WatchMessages.moment(call.getData().optJSONObject("done"));
        WatchLink.stop(getContext(), done);
        GarminLink.stop(getContext(), done);
        call.resolve();
    }
}
