package com.getliftsmith.app.wear;

import android.content.Context;
import android.util.AttributeSet;
import android.view.MotionEvent;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;

/** Full-face scrolling and rotary input, with a viewport that stays inside the bezel (WO-V16). */
public class WorkoutScrollView extends ScrollView {

    private int touchTop, touchBottom;

    public WorkoutScrollView(Context context, AttributeSet attrs) {
        super(context, attrs);
    }

    private boolean roundWatch() {
        return getResources().getBoolean(R.bool.round_watch) || getResources().getConfiguration().isScreenRound();
    }

    @Override
    protected void onMeasure(int widthSpec, int heightSpec) {
        if (roundWatch()) {
            int width = MeasureSpec.getSize(widthSpec);
            int height = MeasureSpec.getSize(heightSpec);
            int diameter = Math.min(width, height);
            if (diameter > 0) {
                // Inscribed square of the circle, then 4dp more so button corners stay inside the bezel.
                int inset = Math.round(4 * getResources().getDisplayMetrics().density);
                int box = (int) Math.floor(diameter / Math.sqrt(2.0)) - 2 * inset;
                int side = Math.max(0, (width - box) / 2);
                int end = Math.max(0, (height - box) / 2);
                setPadding(side, end, side, end);
            }
        }
        super.onMeasure(widthSpec, heightSpec);
    }

    @Override
    protected void onLayout(boolean changed, int left, int top, int right, int bottom) {
        super.onLayout(changed, left, top, right, bottom);
        // WO-V8: keep the position visible whenever the content overflows, including on the idle screen.
        boolean overflow = canScrollVertically(1) || canScrollVertically(-1);
        setVerticalScrollBarEnabled(overflow);
        if (overflow) awakenScrollBars();
        updateRows();
    }

    @Override
    protected void onScrollChanged(int x, int y, int oldX, int oldY) {
        super.onScrollChanged(x, y, oldX, oldY);
        updateRows();
    }

    private void updateRows() {
        touchTop = getPaddingTop();
        touchBottom = getHeight() - getPaddingBottom();
        if (getChildCount() > 0) fadeRow(getChildAt(0), getChildAt(0).getTop() - getScrollY());
    }

    // A vertical stepper block fades as one row, so the number and both buttons appear together.
    // Let long paragraphs scroll a line at a time even when they are taller than the viewport.
    private void fadeRow(View row, int top) {
        if (row.getVisibility() != VISIBLE) return;
        if (row instanceof LinearLayout column && column.getOrientation() == LinearLayout.VERTICAL) {
            for (int i = 0; i < column.getChildCount(); i++) {
                View child = column.getChildAt(i);
                fadeRow(child, top + child.getTop());
            }
            return;
        }
        int height = row.getHeight();
        int bottom = top + height;
        int end = getHeight() - getPaddingBottom();
        int clipped = Math.max(getPaddingTop() - top, bottom - end);
        if (clipped <= 0 || height == 0 || height > (end - getPaddingTop()) / 2) {
            row.setAlpha(1f);
            return;
        }
        // Fade the whole label out before the edge can cut through its middle.
        float alpha = Math.max(0f, 1f - 3f * clipped / height);
        row.setAlpha(alpha);
        if (alpha == 0f) {
            if (top < getPaddingTop()) touchTop = Math.max(touchTop, bottom);
            else touchBottom = Math.min(touchBottom, top);
        }
    }

    @Override
    public boolean onInterceptTouchEvent(MotionEvent event) {
        // Android still hit-tests children behind clipped padding. A swipe can start there, a tap can't log a set.
        if (event.getActionMasked() == MotionEvent.ACTION_DOWN && (event.getY() < touchTop || event.getY() >= touchBottom)) return true;
        return super.onInterceptTouchEvent(event);
    }
}
