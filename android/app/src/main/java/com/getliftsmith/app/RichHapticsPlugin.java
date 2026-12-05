package com.getliftsmith.app;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Named celebration patterns for personal bests, level-ups, finishing a workout and opening a crate
 * (src/lib/juice.ts RICH_HAPTICS). Uses VibrationEffect.Composition primitives on Android 11+; older phones
 * and devices without a vibrator answer { played: false } so juice falls back to the plain buzz. iOS
 * counterpart: RichHapticsPlugin in DelightPlugins.swift (Core Haptics).
 */
@CapacitorPlugin(name = "RichHaptics")
public class RichHapticsPlugin extends Plugin {

    @PluginMethod
    public void play(PluginCall call) {
        String pattern = call.getString("pattern", "");
        JSObject out = new JSObject();
        Vibrator vibrator = vibrator();
        if (vibrator == null || !vibrator.hasVibrator() || Build.VERSION.SDK_INT < 30) {
            out.put("played", false);
            call.resolve(out);
            return;
        }
        try {
            VibrationEffect effect = effect(pattern);
            if (effect == null) {
                out.put("played", false);
                call.resolve(out);
                return;
            }
            vibrator.vibrate(effect);
            out.put("played", true);
            call.resolve(out);
        } catch (Exception e) {
            out.put("played", false);
            call.resolve(out);
        }
    }

    /**
     * pr: a rise into a slam; levelUp: three climbing taps and a swell; finish: a long swell that settles;
     * crate: a rattle and a pop.
     */
    private static VibrationEffect effect(String pattern) {
        VibrationEffect.Composition c = VibrationEffect.startComposition();
        switch (pattern) {
            case "pr":
                c.addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, 0.4f, 0)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_QUICK_RISE, 0.7f, 40)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_CLICK, 1f, 30);
                break;
            case "levelUp":
                c.addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, 0.35f, 0)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, 0.55f, 70)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_CLICK, 0.8f, 70)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_QUICK_RISE, 1f, 40);
                break;
            case "finish":
                c.addPrimitive(VibrationEffect.Composition.PRIMITIVE_SLOW_RISE, 0.85f, 0)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_QUICK_FALL, 0.6f, 20);
                break;
            case "crate":
                c.addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, 0.45f, 0)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, 0.55f, 45)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, 0.65f, 45)
                    .addPrimitive(VibrationEffect.Composition.PRIMITIVE_CLICK, 1f, 60);
                break;
            default:
                return null;
        }
        return c.compose();
    }

    private Vibrator vibrator() {
        Context ctx = getContext();
        if (ctx == null) return null;
        if (Build.VERSION.SDK_INT >= 31) {
            VibratorManager mgr = ctx.getSystemService(VibratorManager.class);
            return mgr == null ? null : mgr.getDefaultVibrator();
        }
        return ctx.getSystemService(Vibrator.class);
    }
}
