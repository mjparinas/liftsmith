package com.getliftsmith.app;

import android.content.Intent;
import android.net.Uri;
import androidx.core.content.pm.ShortcutInfoCompat;
import androidx.core.content.pm.ShortcutManagerCompat;
import androidx.core.graphics.drawable.IconCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONObject;

/**
 * Puts the lifter's routines and recent exercises on the app icon's long-press menu as dynamic shortcuts
 * (src/lib/systemSearch.ts). Android no longer has an app-fed search surface like Spotlight, so this is the
 * closest equivalent beside the static Start / Log set / +30 s shortcuts. iOS counterpart: SystemSearchPlugin
 * in DelightPlugins.swift (Core Spotlight).
 */
@CapacitorPlugin(name = "SystemSearch")
public class SystemSearchPlugin extends Plugin {

    /** Keep a few slots free for the static shortcuts in res/xml/shortcuts.xml. */
    private static final int MAX = 4;
    private static final String PREFIX = "search:";

    @PluginMethod
    public void index(PluginCall call) {
        JSArray items = call.getArray("items");
        if (items == null) {
            call.resolve();
            return;
        }
        List<ShortcutInfoCompat> next = new ArrayList<>();
        Set<String> ids = new HashSet<>();
        try {
            for (int i = 0; i < items.length() && next.size() < MAX; i++) {
                JSONObject o = items.getJSONObject(i);
                String id = o.optString("id", "");
                String title = o.optString("title", "");
                String url = o.optString("url", "");
                String kind = o.optString("kind", "");
                if (id.isEmpty() || title.isEmpty() || url.isEmpty()) continue;
                String sid = PREFIX + id;
                ids.add(sid);
                int icon = "routine".equals(kind) ? R.drawable.ic_shortcut_start : R.drawable.ic_shortcut_log;
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    .setClass(getContext(), MainActivity.class)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                next.add(
                    new ShortcutInfoCompat.Builder(getContext(), sid)
                        .setShortLabel(trim(title, 25))
                        .setLongLabel(trim(title, 50))
                        .setIcon(IconCompat.createWithResource(getContext(), icon))
                        .setIntent(intent)
                        .setRank(i)
                        .build()
                );
            }
        } catch (Exception e) {
            call.reject("Couldn't index search items");
            return;
        }
        // Drop only our dynamic ones, then push the new set (static XML shortcuts stay).
        List<ShortcutInfoCompat> existing = ShortcutManagerCompat.getDynamicShortcuts(getContext());
        List<String> remove = new ArrayList<>();
        for (ShortcutInfoCompat s : existing) {
            if (s.getId().startsWith(PREFIX) && !ids.contains(s.getId())) remove.add(s.getId());
        }
        if (!remove.isEmpty()) ShortcutManagerCompat.removeDynamicShortcuts(getContext(), remove);
        if (!next.isEmpty()) ShortcutManagerCompat.addDynamicShortcuts(getContext(), next);
        else clearDynamic();
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) {
        clearDynamic();
        call.resolve();
    }

    private void clearDynamic() {
        List<ShortcutInfoCompat> existing = ShortcutManagerCompat.getDynamicShortcuts(getContext());
        List<String> remove = new ArrayList<>();
        for (ShortcutInfoCompat s : existing) {
            if (s.getId().startsWith(PREFIX)) remove.add(s.getId());
        }
        if (!remove.isEmpty()) ShortcutManagerCompat.removeDynamicShortcuts(getContext(), remove);
    }

    private static String trim(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max - 1) + "…";
    }
}
