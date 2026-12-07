package com.getliftsmith.app;

import android.content.Intent;
import android.os.Build;
import androidx.activity.BackEventCompat;
import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Whether Android's own back can leave the app with the predictive-back home-screen peek (src/lib/back.ts).
 * Only true on Android 13+ when this task was opened from its launcher icon: then the system would send the
 * app to the background the same way we do with minimizeApp. From a notification, deep link or another app,
 * the system would finish the task instead, so the web layer keeps handling back and minimizes itself.
 *
 * Predictive back for sheets (2026-12-07, src/lib/predictiveBack.ts): while a sheet is open the web layer calls
 * setSheetOpen(true), and the back gesture's start, progress (0 to 1), cancel and commit go to the page as
 * "sheetBack" events, so the sheet follows the finger down and closes on commit or springs back on cancel. Android
 * 14+ sends the progress; older versions only send the commit, which closes the sheet as back always has.
 */
@CapacitorPlugin(name = "SystemBack")
public class SystemBackPlugin extends Plugin {

    /** Ours goes last on the dispatcher each time a sheet opens, so it runs before Capacitor's own back handler. */
    private final OnBackPressedCallback sheetBack = new OnBackPressedCallback(false) {
        @Override
        public void handleOnBackStarted(@NonNull BackEventCompat e) {
            send("start", e.getProgress());
        }

        @Override
        public void handleOnBackProgressed(@NonNull BackEventCompat e) {
            send("progress", e.getProgress());
        }

        @Override
        public void handleOnBackCancelled() {
            send("cancel", 0f);
        }

        @Override
        public void handleOnBackPressed() {
            send("commit", 1f);
        }
    };

    @PluginMethod
    public void homeOnBack(PluginCall call) {
        JSObject out = new JSObject();
        out.put("value", canHandOver());
        call.resolve(out);
    }

    @PluginMethod
    public void setSheetOpen(PluginCall call) {
        boolean open = Boolean.TRUE.equals(call.getBoolean("open", false));
        if (!(getActivity() instanceof AppCompatActivity)) {
            call.resolve();
            return;
        }
        AppCompatActivity activity = (AppCompatActivity) getActivity();
        activity.runOnUiThread(() -> {
            if (open && !sheetBack.isEnabled()) {
                sheetBack.remove();
                activity.getOnBackPressedDispatcher().addCallback(activity, sheetBack);
            }
            sheetBack.setEnabled(open);
            call.resolve();
        });
    }

    private void send(String phase, float progress) {
        JSObject out = new JSObject();
        out.put("phase", phase);
        out.put("progress", (double) progress);
        notifyListeners("sheetBack", out);
    }

    private boolean canHandOver() {
        if (Build.VERSION.SDK_INT < 33 || getActivity() == null) return false;
        Intent intent = getActivity().getIntent();
        if (intent == null) return false;
        return Intent.ACTION_MAIN.equals(intent.getAction())
            && intent.hasCategory(Intent.CATEGORY_LAUNCHER)
            && getActivity().isTaskRoot();
    }
}
