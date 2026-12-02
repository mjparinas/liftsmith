package com.getliftsmith.app.wear;

import android.content.Context;
import android.util.AttributeSet;
import android.widget.ScrollView;

/**
 * ScrollView that can show its scrollbar from the activity. {@link #awakenScrollBars()} is protected
 * on View, so Play's WO-V8 bar needs this thin subclass (WorkoutActivity.showScrollBarIfNeeded).
 */
public class WorkoutScrollView extends ScrollView {

    public WorkoutScrollView(Context context) {
        super(context);
    }

    public WorkoutScrollView(Context context, AttributeSet attrs) {
        super(context, attrs);
    }

    public WorkoutScrollView(Context context, AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
    }

    /** Show the vertical scrollbar while content can scroll (fadeScrollbars stays false in the layout). */
    public void showBar() {
        awakenScrollBars();
    }
}
