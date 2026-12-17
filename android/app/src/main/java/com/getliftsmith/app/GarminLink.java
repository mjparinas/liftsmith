package com.getliftsmith.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Handler;
import android.os.Looper;
import com.garmin.android.connectiq.ConnectIQ;
import com.garmin.android.connectiq.IQApp;
import com.garmin.android.connectiq.IQDevice;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Phone side of the Garmin watch app (garmin/, a Connect IQ app). Through Garmin's Connect IQ SDK, which talks to
 * the watch via the Garmin Connect app: the live workout goes to every paired Garmin watch (GarminMessages.state),
 * the watch app is asked to open when a workout starts (the watch asks the lifter first), and its Log set, +30 s and
 * heart rate come back as the same broadcasts the Wear OS app uses (WatchListenerService), so the web app can't
 * tell them apart. Nothing happens on phones without Garmin Connect. iOS counterpart: GarminLink.swift.
 */
final class GarminLink {

    /** The watch app's id (garmin/manifest.xml). */
    static final String APP_ID = "a818f48482054d7fa025f6b704934614";
    static final String GARMIN_CONNECT = "com.garmin.android.apps.connectmobile";

    interface StatusCallback {
        void done(JSONObject status);
    }

    private static final Object LOCK = new Object();
    private static ConnectIQ ciq;
    private static boolean ready;
    private static Context context;
    private static final List<Runnable> whenReady = new ArrayList<>();
    private static final Handler main = new Handler(Looper.getMainLooper());

    private static Map<String, Object> last;
    private static long lastAt;
    private static String launchedFor;

    private GarminLink() {}

    static boolean garminConnectInstalled(Context ctx) {
        try {
            ctx.getPackageManager().getPackageInfo(GARMIN_CONNECT, 0);
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    /** Starts the SDK once (it binds to Garmin Connect), then runs `then`. Does nothing without Garmin Connect. */
    private static void start(Context ctx, Runnable then) {
        boolean runNow = false;
        boolean shouldInit = false;
        boolean noGarmin = false;
        ConnectIQ instance = null;
        Context app = null;
        synchronized (LOCK) {
            if (ready) {
                runNow = true;
            } else {
                whenReady.add(then);
                if (ciq == null) {
                    context = ctx.getApplicationContext();
                    app = context;
                    if (!garminConnectInstalled(app)) {
                        noGarmin = true;
                    } else {
                        try {
                            ciq = ConnectIQ.getInstance(app, ConnectIQ.IQConnectType.WIRELESS);
                            instance = ciq;
                            shouldInit = true;
                        } catch (Exception e) {
                            ciq = null;
                            noGarmin = true;
                        }
                    }
                }
            }
        }
        if (runNow) {
            then.run();
            return;
        }
        if (noGarmin) {
            flush();
            return;
        }
        if (shouldInit) {
            try {
                instance.initialize(app, false, new ConnectIQ.ConnectIQListener() {
                    @Override
                    public void onSdkReady() {
                        synchronized (LOCK) {
                            ready = true;
                        }
                        listen();
                        flush();
                    }

                    @Override
                    public void onInitializeError(ConnectIQ.IQSdkErrorStatus status) {
                        synchronized (LOCK) {
                            ciq = null;
                            ready = false;
                        }
                        flush();
                    }

                    @Override
                    public void onSdkShutDown() {
                        synchronized (LOCK) {
                            ready = false;
                            ciq = null;
                        }
                    }
                });
            } catch (Exception e) {
                synchronized (LOCK) {
                    ciq = null;
                    ready = false;
                }
                flush();
            }
        }
    }

    private static void flush() {
        List<Runnable> run;
        synchronized (LOCK) {
            run = new ArrayList<>(whenReady);
            whenReady.clear();
        }
        for (Runnable r : run) r.run();
    }

    /** Today's carried plan last sent, so an unchanged plan doesn't cross Bluetooth again. */
    private static String lastCarry;

    /** Log set, +30 s and heart rate from the watch, handled exactly like the Wear OS app's. */
    private static final ConnectIQ.IQApplicationEventListener incoming = (device, app, message, status) -> {
        Context appCtx;
        ConnectIQ instance;
        String carried;
        synchronized (LOCK) {
            appCtx = context;
            instance = ciq;
            carried = lastCarry;
        }
        if (status != ConnectIQ.IQMessageStatus.SUCCESS || appCtx == null) return;
        WatchMessages.Tap tap = GarminMessages.tap(message);
        if (tap != null) {
            WorkoutService.tap(appCtx, tap.action, tap.data);
        }
        // A workout the watch ran with the phone away: kept for the web app, then the watch is told it arrived.
        JSONObject done = GarminMessages.result(message);
        if (done != null && WatchWorkouts.add(appCtx, done.toString())) {
            appCtx.sendBroadcast(new Intent(WatchWorkouts.BROADCAST).setPackage(appCtx.getPackageName()));
            if (instance != null) {
                try {
                    instance.sendMessage(device, new IQApp(APP_ID), GarminMessages.received(WatchWorkouts.idOf(done)), (dev, a, s) -> {});
                } catch (Exception ignored) {
                    // The watch asks again next time it opens.
                }
            }
        }
        // The watch app opened and asks for today's plan again, in case it was closed when the plan last changed.
        if (GarminMessages.wantsCarry(message) && carried != null && !carried.isEmpty()) {
            try {
                send(GarminMessages.carry(new JSONObject(carried)));
            } catch (Exception ignored) {
                // Checked by WatchMessages.carry when it was kept.
            }
        }
        int bpm = GarminMessages.bpm(message);
        if (bpm > 0) {
            appCtx.sendBroadcast(
                new Intent(WatchListenerService.BROADCAST_HR).setPackage(appCtx.getPackageName()).putExtra(WatchListenerService.EXTRA_BPM, bpm)
            );
        }
    };

    private static void listen() {
        ConnectIQ instance;
        synchronized (LOCK) {
            instance = ciq;
        }
        if (instance == null) return;
        try {
            // Garmin Connect delivers to our binding service (works on Android 14+ without a broadcast receiver).
            instance.registerAppToUseBinderService(APP_ID);
            instance.registerForAppEvents(incoming);
        } catch (Exception binderFailed) {
            try {
                for (IQDevice d : instance.getKnownDevices()) instance.registerForAppEvents(d, new IQApp(APP_ID), incoming);
            } catch (Exception ignored) {
                // Garmin Connect went away; the next update starts again.
            }
        }
    }

    private static List<IQDevice> connected() {
        ConnectIQ instance;
        synchronized (LOCK) {
            instance = ciq;
        }
        List<IQDevice> out = new ArrayList<>();
        if (instance == null) return out;
        try {
            for (IQDevice d : instance.getKnownDevices()) {
                if (instance.getDeviceStatus(d) == IQDevice.IQDeviceStatus.CONNECTED) out.add(d);
            }
        } catch (Exception ignored) {
            // No devices.
        }
        return out;
    }

    private static void send(Map<String, Object> message) {
        ConnectIQ instance;
        synchronized (LOCK) {
            instance = ciq;
        }
        if (instance == null) return;
        for (IQDevice d : connected()) {
            try {
                instance.sendMessage(d, new IQApp(APP_ID), message, (dev, app, status) -> {});
            } catch (Exception ignored) {
                // The watch dropped off; the next update tries again.
            }
        }
    }

    /** The workout as the watch shows it (WorkoutSession.update). */
    static void update(Context ctx, JSONObject state) {
        start(ctx, () -> {
            boolean shouldSend = false;
            boolean shouldOpen = false;
            Map<String, Object> next;
            ConnectIQ instance;
            synchronized (LOCK) {
                if (!ready) return;
                long now = System.currentTimeMillis();
                next = GarminMessages.state(state, now);
                if (GarminMessages.worthSending(last, next, now - lastAt)) {
                    last = next;
                    lastAt = now;
                    shouldSend = true;
                }
                String session = state.optString("sessionId", "");
                if (!session.isEmpty() && !session.equals(launchedFor)) {
                    launchedFor = session;
                    shouldOpen = true;
                }
                instance = ciq;
            }
            if (shouldSend) send(next);
            if (shouldOpen && instance != null) {
                for (IQDevice d : connected()) {
                    try {
                        instance.openApplication(d, new IQApp(APP_ID), (dev, app, status) -> {});
                    } catch (Exception ignored) {
                        // Not installed on that watch.
                    }
                }
            }
        });
    }

    /** Today's call last sent, so an unchanged snapshot doesn't cross Bluetooth again. */
    private static String lastToday;

    /** Today's call for the Garmin glance, from the widget's snapshot. Nothing without Garmin Connect. */
    static void today(Context ctx, String snapshot) {
        boolean hasCiq;
        synchronized (LOCK) {
            hasCiq = ciq != null;
        }
        if (!hasCiq && !garminConnectInstalled(ctx)) return;
        JSONObject t = WatchMessages.today(snapshot);
        String key = t == null ? "" : t.toString();
        start(ctx, () -> {
            synchronized (LOCK) {
                if (!ready || key.equals(lastToday)) return;
                lastToday = key;
            }
            send(GarminMessages.today(t));
        });
    }

    /** Today's plan worked out set by set, for a workout on the watch with the phone away. Nothing without Garmin Connect. */
    static void carry(Context ctx, String json) {
        boolean hasCiq;
        synchronized (LOCK) {
            hasCiq = ciq != null;
        }
        if (!hasCiq && !garminConnectInstalled(ctx)) return;
        String c = WatchMessages.carry(json);
        String key = c == null ? "" : c;
        start(ctx, () -> {
            synchronized (LOCK) {
                if (!ready || key.equals(lastCarry)) return;
                lastCarry = key;
            }
            JSONObject o = null;
            try {
                o = c == null ? null : new JSONObject(c);
            } catch (Exception ignored) {
                // Checked by WatchMessages.carry.
            }
            send(GarminMessages.carry(o));
        });
    }

    /** The workout ended, with "Workout done" and its summary for the watch when there is one (WatchMessages.moment). */
    static void stop(Context ctx, JSONObject done) {
        boolean hasCiq;
        synchronized (LOCK) {
            launchedFor = null;
            last = null;
            hasCiq = ciq != null;
        }
        if (!hasCiq) return;
        start(ctx, () -> {
            boolean isReady;
            synchronized (LOCK) {
                isReady = ready;
            }
            if (isReady) send(GarminMessages.end(done));
        });
    }

    /**
     * For Connected apps: {app: "missing" | "ready", devices: [{name, connected, installed}]}. Whether the watch
     * app is installed is asked of each watch; one that doesn't answer in 4 s counts as not installed.
     */
    static void status(Context ctx, StatusCallback cb) {
        start(ctx, () -> {
            boolean isReady;
            ConnectIQ instance;
            synchronized (LOCK) {
                isReady = ready;
                instance = ciq;
            }
            JSONObject out = new JSONObject();
            JSONArray devices = new JSONArray();
            try {
                out.put("app", isReady ? "ready" : "missing");
                out.put("devices", devices);
            } catch (Exception ignored) {
                // Can't happen with these values.
            }
            List<IQDevice> known = new ArrayList<>();
            if (isReady && instance != null) {
                try {
                    known.addAll(instance.getKnownDevices());
                } catch (Exception ignored) {
                    // None.
                }
            }
            if (known.isEmpty()) {
                cb.done(out);
                return;
            }
            final Object statusLock = new Object();
            final int[] left = { known.size() };
            final boolean[] sent = { false };
            Runnable finish = () -> {
                synchronized (statusLock) {
                    if (sent[0]) return;
                    sent[0] = true;
                }
                cb.done(out);
            };
            for (IQDevice d : known) {
                JSONObject row = new JSONObject();
                try {
                    row.put("name", d.getFriendlyName());
                    row.put("connected", instance.getDeviceStatus(d) == IQDevice.IQDeviceStatus.CONNECTED);
                    row.put("installed", false);
                    devices.put(row);
                    instance.getApplicationInfo(APP_ID, d, new ConnectIQ.IQApplicationInfoListener() {
                        @Override
                        public void onApplicationInfoReceived(IQApp app) {
                            boolean doneNow;
                            synchronized (statusLock) {
                                if (!sent[0]) {
                                    try {
                                        row.put("installed", true);
                                    } catch (Exception ignored) {
                                        // Can't happen.
                                    }
                                }
                                doneNow = --left[0] == 0;
                            }
                            if (doneNow) main.post(finish);
                        }

                        @Override
                        public void onApplicationNotInstalled(String id) {
                            boolean doneNow;
                            synchronized (statusLock) {
                                doneNow = --left[0] == 0;
                            }
                            if (doneNow) main.post(finish);
                        }
                    });
                } catch (Exception e) {
                    boolean doneNow;
                    synchronized (statusLock) {
                        doneNow = --left[0] == 0;
                    }
                    if (doneNow) main.post(finish);
                }
            }
            main.postDelayed(finish, 4000);
        });
    }
}
