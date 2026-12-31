package com.getliftsmith.app.wear;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.os.Build;
import androidx.wear.watchface.complications.data.ComplicationData;
import androidx.wear.watchface.complications.data.ComplicationType;
import androidx.wear.watchface.complications.data.GoalProgressComplicationData;
import androidx.wear.watchface.complications.data.LongTextComplicationData;
import androidx.wear.watchface.complications.data.MonochromaticImage;
import androidx.wear.watchface.complications.data.NoDataComplicationData;
import androidx.wear.watchface.complications.data.PlainComplicationText;
import androidx.wear.watchface.complications.data.RangedValueComplicationData;
import androidx.wear.watchface.complications.data.ShortTextComplicationData;
import androidx.wear.watchface.complications.datasource.ComplicationDataSourceService;
import androidx.wear.watchface.complications.datasource.ComplicationRequest;

/**
 * Today's call on the watch face (Melvin picked it, 2026-11-26): the short slot shows the call with its length
 * ("Push", "45 min"), the long one "Push · 45 min" with readiness, and progress slots show days toward the weekly goal
 * (widget.ts watch.wk / wd / wg). A tap opens the watch app, which shows the same call with Start on phone (a tap on a
 * watch face is too easy to make by accident to start anything by itself). Redrawn when the phone sends a new call
 * (TodayStore) and at most hourly by the system, so it turns stale at midnight.
 */
public class TodayComplicationService extends ComplicationDataSourceService {

    @Override
    public void onComplicationRequest(ComplicationRequest request, ComplicationRequestListener listener) {
        try {
            listener.onComplicationData(data(this, request.getComplicationType(), TodayStore.load(this), System.currentTimeMillis()));
        } catch (Exception ignored) {
            // The watch face went away.
        }
    }

    private static boolean isProgress(ComplicationType type) {
        return type == ComplicationType.RANGED_VALUE || (Build.VERSION.SDK_INT >= 33 && type == ComplicationType.GOAL_PROGRESS);
    }

    @Override
    public ComplicationData getPreviewData(ComplicationType type) {
        if (isProgress(type)) {
            return week(this, type, "This week", 2, 4, "This week");
        }
        return build(this, type, "Push", "45 min", "Push · 45 min · Readiness 82");
    }

    static ComplicationData data(Context context, ComplicationType type, TodayState t, long now) {
        if (t == null || !t.current(now)) {
            String name = context.getString(R.string.app_name);
            return build(context, type, name, "", t == null ? context.getString(R.string.no_today) : t.stale);
        }
        if (isProgress(type) && t.hasWeekGoal() && !t.active()) {
            String label = t.weekLabel.isEmpty() ? context.getString(R.string.week_goal) : t.weekLabel;
            return week(context, type, label, t.weekDone, t.weekGoal, label);
        }
        String line = t.detail().isEmpty() ? t.title : t.call + " · " + t.detail();
        return build(context, type, t.call, t.mins, line);
    }

    private static ComplicationData week(Context context, ComplicationType type, String label, int done, int goal, String title) {
        MonochromaticImage icon = new MonochromaticImage.Builder(Icon.createWithResource(context, R.drawable.ic_workout)).build();
        PendingIntent tap = open(context);
        PlainComplicationText shortText = plain(done + "/" + goal);
        PlainComplicationText content = plain(label.isEmpty() ? (done + "/" + goal) : label);
        float value = (float) done;
        float target = Math.max(1f, (float) goal);
        if (Build.VERSION.SDK_INT >= 33 && type == ComplicationType.GOAL_PROGRESS) {
            // Builder(value, targetValue, contentDescription); text/title via setters (watchface-complications-data 1.2).
            GoalProgressComplicationData.Builder b = new GoalProgressComplicationData.Builder(value, target, content)
                .setText(shortText)
                .setMonochromaticImage(icon)
                .setTapAction(tap);
            if (!title.isEmpty() && !title.equals(label)) b.setTitle(plain(title));
            return b.build();
        }
        if (type == ComplicationType.RANGED_VALUE) {
            float rangedValue = Math.max(0f, Math.min(value, target));
            return new RangedValueComplicationData.Builder(rangedValue, 0f, target, content)
                .setText(shortText)
                .setMonochromaticImage(icon)
                .setTapAction(tap)
                .build();
        }
        return new NoDataComplicationData();
    }

    private static ComplicationData build(Context context, ComplicationType type, String text, String title, String line) {
        PlainComplicationText said = plain(line.isEmpty() ? text : line);
        MonochromaticImage icon = new MonochromaticImage.Builder(Icon.createWithResource(context, R.drawable.ic_workout)).build();
        PendingIntent tap = open(context);
        if (type == ComplicationType.SHORT_TEXT) {
            ShortTextComplicationData.Builder b = new ShortTextComplicationData.Builder(plain(text), said).setMonochromaticImage(icon).setTapAction(tap);
            if (!title.isEmpty()) b.setTitle(plain(title));
            return b.build();
        }
        if (type == ComplicationType.LONG_TEXT) {
            LongTextComplicationData.Builder b = new LongTextComplicationData.Builder(plain(line.isEmpty() ? text : line), said)
                .setMonochromaticImage(icon)
                .setTapAction(tap);
            return b.build();
        }
        if (isProgress(type)) {
            return week(context, type, title, 0, 4, text);
        }
        return new NoDataComplicationData();
    }

    private static PendingIntent open(Context context) {
        return PendingIntent.getActivity(
            context,
            0,
            new Intent(context, WorkoutActivity.class),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
    }

    private static PlainComplicationText plain(String s) {
        return new PlainComplicationText.Builder(s).build();
    }
}