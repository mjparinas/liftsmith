package com.getliftsmith.app;

import android.content.Intent;
import android.os.Build;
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
 */
@CapacitorPlugin(name = "SystemBack")
public class SystemBackPlugin extends Plugin {

    @PluginMethod
    public void homeOnBack(PluginCall call) {
        JSObject out = new JSObject();
        out.put("value", canHandOver());
        call.resolve(out);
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
