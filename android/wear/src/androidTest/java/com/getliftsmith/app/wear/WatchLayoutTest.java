package com.getliftsmith.app.wear;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Rect;
import android.view.ContextThemeWrapper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.test.platform.app.InstrumentationRegistry;
import java.util.Locale;
import org.junit.Test;

/** Exercise the actual Wear views at the smallest Play review size and on a larger watch. */
public class WatchLayoutTest {

    @Test
    public void roundScreensKeepEveryRowReachable() {
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            for (int dp : new int[] {192, 227}) {
                checkLayout(dp, "en", 1f);
                checkLayout(dp, "de", 1.3f);
                checkLayout(dp, "pl", 1f);
            }
        });
    }

    private void checkLayout(int dp, String language, float fontScale) {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        Configuration config = new Configuration(app.getResources().getConfiguration());
        config.screenLayout = (config.screenLayout & ~Configuration.SCREENLAYOUT_ROUND_MASK) | Configuration.SCREENLAYOUT_ROUND_YES;
        config.setLocale(Locale.forLanguageTag(language));
        config.fontScale = fontScale;
        Context context = new ContextThemeWrapper(app.createConfigurationContext(config), R.style.WatchTheme);
        View root = LayoutInflater.from(context).inflate(R.layout.activity_workout, null);
        int diameter = Math.round(dp * context.getResources().getDisplayMetrics().density);
        WorkoutScrollView scroll = root.findViewById(R.id.scroll);
        for (int id : new int[] {R.id.set, R.id.big, R.id.hr, R.id.add, R.id.log}) root.findViewById(id).setVisibility(View.GONE);
        ((TextView) root.findViewById(R.id.title)).setText(R.string.no_app_title);
        ((TextView) root.findViewById(R.id.sub)).setText(R.string.no_app_body);
        TextView phone = root.findViewById(R.id.phone);
        phone.setText(R.string.install_on_phone);
        phone.setVisibility(View.VISIBLE);
        checkViewport(root, scroll, diameter);

        phone.setVisibility(View.GONE);
        for (int id : new int[] {R.id.set, R.id.adjust, R.id.log, R.id.finish, R.id.note}) root.findViewById(id).setVisibility(View.VISIBLE);
        ((TextView) root.findViewById(R.id.set)).setText("Set 1 of 3");
        ((TextView) root.findViewById(R.id.title)).setText("Single-arm dumbbell overhead press");
        ((TextView) root.findViewById(R.id.weight)).setText("122.5 kg");
        ((TextView) root.findViewById(R.id.reps)).setText("12 reps");
        ((TextView) root.findViewById(R.id.note)).setText(R.string.on_watch);
        checkViewport(root, scroll, diameter);
        assertTrue(scroll.isVerticalScrollBarEnabled());
        assertTrue(root.findViewById(R.id.weight).getWidth() >= root.findViewById(R.id.weightUp).getWidth() - 1);

        scroll.setVisibility(View.GONE);
        WorkoutScrollView summary = root.findViewById(R.id.celebrate);
        summary.setVisibility(View.VISIBLE);
        ((TextView) root.findViewById(R.id.celebrate_title)).setText(R.string.workout_done);
        ((TextView) root.findViewById(R.id.celebrate_line1)).setText(R.string.saved_for_phone);
        ((TextView) root.findViewById(R.id.celebrate_line2)).setText(R.string.week_goal);
        checkViewport(root, summary, diameter);
    }

    private void checkViewport(View root, WorkoutScrollView scroll, int diameter) {
        int size = View.MeasureSpec.makeMeasureSpec(diameter, View.MeasureSpec.EXACTLY);
        root.measure(size, size);
        root.layout(0, 0, diameter, diameter);
        Rect safe = new Rect(scroll.getPaddingLeft(), scroll.getPaddingTop(),
            diameter - scroll.getPaddingRight(), diameter - scroll.getPaddingBottom());
        assertTrue(scroll.getClipToPadding());
        assertTrue(Math.hypot(safe.width(), safe.height()) <= diameter);
        checkRows(scroll, scroll.getChildAt(0), safe);
    }

    private void checkRows(WorkoutScrollView scroll, View view, Rect safe) {
        if (view.getVisibility() != View.VISIBLE) return;
        if (view instanceof ViewGroup group) {
            for (int i = 0; i < group.getChildCount(); i++) checkRows(scroll, group.getChildAt(i), safe);
        } else if (view instanceof TextView text) {
            String label = text.getText().toString();
            if (text.getLayout() != null) {
                assertEquals(label, 0, text.getLayout().getEllipsisCount(text.getLineCount() - 1));
                assertTrue(label, text.getLayout().getHeight() <= text.getHeight() - text.getCompoundPaddingTop() - text.getCompoundPaddingBottom());
                int inner = text.getWidth() - text.getCompoundPaddingLeft() - text.getCompoundPaddingRight();
                for (int line = 0; line < text.getLayout().getLineCount(); line++) {
                    // Wrapped lines can end in a space, which hangs past the edge without drawing anything.
                    float lineWidth = text.getLayout().getLineMax(line);
                    assertTrue(label + " line " + line + " width " + lineWidth + " > inner " + inner, lineWidth <= inner + 1);
                }
            }
            Rect rect = new Rect(0, 0, view.getWidth(), view.getHeight());
            scroll.offsetDescendantRectToMyCoords(view, rect);
            assertTrue(label, rect.left >= safe.left && rect.right <= safe.right);
            // A long paragraph may span screens. Each end must be reachable without crossing the bezel.
            scroll.scrollTo(0, rect.top - safe.top);
            assertTrue(label, rect.top - scroll.getScrollY() >= safe.top);
            scroll.scrollTo(0, rect.bottom - safe.bottom);
            assertTrue(label, rect.bottom - scroll.getScrollY() <= safe.bottom);
        }
    }
}
