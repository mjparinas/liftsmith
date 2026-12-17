package com.getliftsmith.app.wear;

import android.content.Context;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * What a phone-free workout keeps on the watch (docs/decisions/watch-apps.md "Phone-free workouts"): today's plan as
 * the phone carried it (Data Layer "/liftsmith/carry"), the run in progress, so closing the app loses nothing, and the
 * ids of finished runs still on their way to the phone. A finished run goes as a Data Layer item of its own,
 * "/liftsmith/done/<id>", which the system keeps until the phone is near; the phone deletes it once it's safe, and that
 * tells the watch it arrived (PhoneListenerService).
 */
final class CarryStore {

    static final String PATH_CARRY = "/liftsmith/carry";
    static final String PATH_DONE = "/liftsmith/done/";
    private static final String PREFS = "carry";
    private static String cachedCarryRaw;
    private static boolean carryLoaded;
    private static org.json.JSONObject cachedCarryPlan;
    private static String cachedCarryDay;
    private static Set<String> cachedWaiting;

    private CarryStore() {}

    private static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** The watch's own date, like the phone's dayKey (src/lib/random.ts: "2026-11-5", no leading zeros). */
    static String today(long now) {
        return new SimpleDateFormat("yyyy-M-d", Locale.ROOT).format(new Date(now));
    }

    static synchronized void saveCarry(Context c, String json) {
        cachedCarryRaw = json;
        carryLoaded = true;
        cachedCarryPlan = null;
        cachedCarryDay = null;
        prefs(c).edit().putString("plan", json).apply();
    }

    static synchronized String rawCarry(Context c) {
        if (!carryLoaded) {
            cachedCarryRaw = prefs(c).getString("plan", null);
            carryLoaded = true;
        }
        return cachedCarryRaw;
    }

    /** Today's parsed carried plan, cached in memory until the plan or calendar day changes. */
    static synchronized org.json.JSONObject carried(Context c, String day) {
        String raw = rawCarry(c);
        if (raw == null || raw.isEmpty()) return null;
        if (day.equals(cachedCarryDay)) return cachedCarryPlan;
        cachedCarryDay = day;
        cachedCarryPlan = WatchRun.plan(raw, day);
        return cachedCarryPlan;
    }

    static void saveRun(Context c, WatchRun run) {
        prefs(c).edit().putString("run", run == null ? null : run.save()).apply();
    }

    static WatchRun loadRun(Context c) {
        return WatchRun.restore(prefs(c).getString("run", null));
    }

    static synchronized Set<String> waiting(Context c) {
        if (cachedWaiting == null) {
            cachedWaiting = new HashSet<>(prefs(c).getStringSet("waiting", new HashSet<>()));
        }
        return new HashSet<>(cachedWaiting);
    }

    static synchronized void addWaiting(Context c, String id) {
        Set<String> w = waiting(c);
        w.add(id);
        cachedWaiting = new HashSet<>(w);
        prefs(c).edit().putStringSet("waiting", w).apply();
    }

    static synchronized void arrived(Context c, String id) {
        Set<String> w = waiting(c);
        if (w.remove(id)) {
            cachedWaiting = new HashSet<>(w);
            prefs(c).edit().putStringSet("waiting", w).apply();
        }
    }
}
