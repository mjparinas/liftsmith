package com.getliftsmith.app.wear;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.VibrationEffect;
import android.os.Vibrator;
import java.util.LinkedHashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * A personal best or "Workout done" on the wrist (docs/decisions/watch-apps.md, sessionNotify.ts WatchMoment): the
 * phone sends the words; the watch shows them briefly, buzzes once, and remembers each id so it never repeats.
 */
final class WorkoutCelebrate {

    static final int MOMENT_CHARS = 80;
    /** Personal best: about one rest length. */
    static final long PR_MS = 3_500L;
    /** "Workout done" before idle. */
    static final long DONE_MS = 4_500L;
    private static final String PREFS = "liftsmith_celebrate";
    private static final String SEEN = "seen";
    private static final int SEEN_MAX = 48;

    final String title;
    final String line1;
    final String line2;
    private final long until;
    private boolean buzz;

    private WorkoutCelebrate(String title, String line1, String line2, long until, boolean buzz) {
        this.title = title;
        this.line1 = line1;
        this.line2 = line2;
        this.until = until;
        this.buzz = buzz;
    }

    /** {id, t, l} from the phone (WatchMessages.moment). */
    static final class Moment {

        final String id;
        final String title;
        final String line1;
        final String line2;

        Moment(String id, String title, String line1, String line2) {
            this.id = id;
            this.title = title;
            this.line1 = line1;
            this.line2 = line2;
        }

        static Moment parse(String json) {
            if (json == null || json.isEmpty()) return null;
            try {
                return parse(new JSONObject(json));
            } catch (JSONException e) {
                return null;
            }
        }

        static Moment parse(JSONObject o) {
            if (o == null) return null;
            String id = o.optString("id", "");
            String title = o.optString("t", "");
            if (id.isEmpty() || id.length() > 120 || title.isEmpty()) return null;
            JSONArray l = o.optJSONArray("l");
            return new Moment(id, cut(title), line(l, 0), line(l, 1));
        }

        private static String line(JSONArray l, int i) {
            return l == null || i >= l.length() ? "" : cut(l.optString(i, ""));
        }

        private static String cut(String s) {
            return s.length() > MOMENT_CHARS ? s.substring(0, MOMENT_CHARS) : s;
        }
    }

    private static WorkoutCelebrate showing;

    static WorkoutCelebrate showing() {
        long now = System.currentTimeMillis();
        if (showing != null && now >= showing.until) showing = null;
        return showing;
    }

    static boolean active() {
        return showing() != null;
    }

    /** Drops an expired overlay; true when it just ended. */
    static boolean tick() {
        if (showing == null) return false;
        if (System.currentTimeMillis() < showing.until) return false;
        showing = null;
        return true;
    }

    /** One stronger buzz after a new moment; read once per show. */
    static boolean consumeBuzz() {
        WorkoutCelebrate s = showing;
        if (s == null || !s.buzz) return false;
        s.buzz = false;
        return true;
    }

    static void showDone(Context context, Moment m) {
        if (m == null) return;
        begin(context, m, DONE_MS, true);
    }

    static void tryPr(Context context, Moment m) {
        if (m == null || seen(context, m.id)) return;
        begin(context, m, PR_MS, false);
        markSeen(context, m.id);
    }

    /** Phone-free finish: the watch builds the same shape the phone sends on stop. */
    static void showLocalDone(Context context, String id, int sets, long startMs, long endMs) {
        if (sets < 1) return;
        long minutes = Math.max(1, Math.round((endMs - startMs) / 60_000.0));
        Moment m = new Moment(id, context.getString(R.string.workout_done), context.getString(R.string.done_summary, sets, minutes), "");
        begin(context, m, DONE_MS, true);
    }

    private static void begin(Context context, Moment m, long ms, boolean markDoneId) {
        long until = System.currentTimeMillis() + ms;
        showing = new WorkoutCelebrate(m.title, m.line1, m.line2, until, true);
        if (markDoneId) markSeen(context, m.id);
    }

    /** Stronger than Log set (juice.ts celebrate haptic). */
    static void buzz(Context context) {
        Vibrator v = context.getApplicationContext().getSystemService(Vibrator.class);
        if (v != null) v.vibrate(VibrationEffect.createWaveform(new long[] { 0, 80, 100, 150, 100, 120 }, -1));
    }

    private static boolean seen(Context context, String id) {
        if (id.isEmpty()) return true;
        return prefs(context).getStringSet(SEEN, Set.of()).contains(id);
    }

    private static void markSeen(Context context, String id) {
        if (id.isEmpty()) return;
        SharedPreferences p = prefs(context);
        Set<String> prev = p.getStringSet(SEEN, null);
        LinkedHashSet<String> next = new LinkedHashSet<>();
        if (prev != null) next.addAll(prev);
        next.add(id);
        while (next.size() > SEEN_MAX) {
            String first = next.iterator().next();
            next.remove(first);
        }
        p.edit().putStringSet(SEEN, next).apply();
    }

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** Clears overlay state between tests. */
    static void reset() {
        showing = null;
    }
}